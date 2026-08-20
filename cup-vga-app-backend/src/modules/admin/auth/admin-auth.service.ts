import { createHmac, randomUUID } from 'crypto';
import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { BcryptService } from '../../../shared/providers';
import { AdminDocument } from './models/admin.schema';
import {
  AdminLoginDto,
  ChangeAdminPasswordDto,
  UpdateAdminLanguageDto,
  UpdateAdminProfileDto,
} from './dto';
import {
  AdminAuthResult,
  AdminProfile,
  AdminRefreshPrincipal,
  AdminTokens,
} from './interfaces';
import { ADMIN_AUTH_KEYS } from './constants';
import { AdminLanguage, AdminTokenType } from './enums';

@Injectable()
export class AdminAuthService implements OnModuleInit {
  private readonly logger = new Logger(AdminAuthService.name);

  constructor(
    @InjectModel(AdminDocument.name)
    private readonly adminModel: Model<AdminDocument>,
    private readonly bcryptService: BcryptService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
  ) {}

  async onModuleInit(): Promise<void> {
    await this.seedFromEnv();
  }

  async login(dto: AdminLoginDto): Promise<AdminAuthResult> {
    const admin = await this.adminModel
      .findOne({ email: dto.email.toLowerCase() })
      .select('+password')
      .exec();

    if (!admin) {
      throw new UnauthorizedException(
        this.t(ADMIN_AUTH_KEYS.INVALID_CREDENTIALS),
      );
    }

    const matches = await this.bcryptService.compare(
      dto.password,
      admin.password,
    );

    if (!matches) {
      throw new UnauthorizedException(
        this.t(ADMIN_AUTH_KEYS.INVALID_CREDENTIALS),
      );
    }

    const tokens = await this.issueTokens(admin._id, dto.rememberMe ?? false);

    return { ...tokens, user: this.toProfile(admin) };
  }

  async refresh(principal: AdminRefreshPrincipal): Promise<AdminTokens> {
    return this.issueTokens(principal.admin._id, principal.remember);
  }

  async logout(admin: AdminDocument): Promise<{ message: string }> {
    await this.adminModel
      .findByIdAndUpdate(admin._id, { $unset: { refreshTokenHash: '' } })
      .exec();

    return { message: this.t(ADMIN_AUTH_KEYS.SIGNED_OUT) };
  }

  getProfile(admin: AdminDocument): AdminProfile {
    return this.toProfile(admin);
  }

  async updateProfile(
    admin: AdminDocument,
    dto: UpdateAdminProfileDto,
  ): Promise<AdminProfile> {
    const updated = await this.adminModel
      .findByIdAndUpdate(
        admin._id,
        { fullName: dto.fullName, profilePicture: dto.profilePicture },
        { new: true },
      )
      .exec();

    if (!updated) {
      throw new NotFoundException(this.t(ADMIN_AUTH_KEYS.NOT_FOUND));
    }

    return this.toProfile(updated);
  }

  async changePassword(
    admin: AdminDocument,
    dto: ChangeAdminPasswordDto,
  ): Promise<{ message: string }> {
    if (dto.newPassword !== dto.confirmPassword) {
      throw new BadRequestException(
        this.t(ADMIN_AUTH_KEYS.PASSWORD_CONFIRM_MISMATCH),
      );
    }

    const current = await this.findByIdWithSecrets(admin._id);

    if (!current) {
      throw new NotFoundException(this.t(ADMIN_AUTH_KEYS.NOT_FOUND));
    }

    const matches = await this.bcryptService.compare(
      dto.currentPassword,
      current.password,
    );

    if (!matches) {
      throw new BadRequestException(
        this.t(ADMIN_AUTH_KEYS.CURRENT_PASSWORD_INVALID),
      );
    }

    const passwordHash = await this.bcryptService.hash(dto.newPassword);

    // New password invalidates existing refresh sessions.
    await this.adminModel
      .findByIdAndUpdate(admin._id, {
        password: passwordHash,
        $unset: { refreshTokenHash: '' },
      })
      .exec();

    return { message: this.t(ADMIN_AUTH_KEYS.PASSWORD_UPDATED) };
  }

  async updateLanguage(
    admin: AdminDocument,
    dto: UpdateAdminLanguageDto,
  ): Promise<{ language: AdminLanguage }> {
    await this.adminModel
      .findByIdAndUpdate(admin._id, { language: dto.language })
      .exec();

    return { language: dto.language };
  }

  findById(id: string | Types.ObjectId): Promise<AdminDocument | null> {
    return this.adminModel.findById(id).exec();
  }

  findByIdWithSecrets(
    id: string | Types.ObjectId,
  ): Promise<AdminDocument | null> {
    return this.adminModel
      .findById(id)
      .select('+password +refreshTokenHash')
      .exec();
  }

  hashRefreshToken(token: string): string {
    const appSecret = this.configService.get<string>('APP_SECRET')!;
    return createHmac('sha256', appSecret).update(token).digest('hex');
  }

  private async issueTokens(
    adminId: Types.ObjectId,
    remember: boolean,
  ): Promise<AdminTokens> {
    const sub = adminId.toString();

    const accessToken = await this.jwtService.signAsync(
      { sub, type: AdminTokenType.ACCESS, jti: randomUUID() },
      {
        secret: this.configService.get<string>('JWT_ADMIN_ACCESS_SECRET')!,
        expiresIn: this.configService.get<string>(
          'JWT_ADMIN_ACCESS_TTL',
        )! as unknown as number,
      },
    );

    const refreshTtl = remember
      ? this.configService.get<string>('JWT_ADMIN_REFRESH_TTL_REMEMBER')!
      : this.configService.get<string>('JWT_ADMIN_REFRESH_TTL')!;

    const refreshToken = await this.jwtService.signAsync(
      { sub, type: AdminTokenType.REFRESH, remember, jti: randomUUID() },
      {
        secret: this.configService.get<string>('JWT_ADMIN_REFRESH_SECRET')!,
        expiresIn: refreshTtl as unknown as number,
      },
    );

    const refreshTokenHash = this.hashRefreshToken(refreshToken);
    await this.adminModel
      .findByIdAndUpdate(adminId, { refreshTokenHash })
      .exec();

    return { accessToken, refreshToken };
  }

  private async seedFromEnv(): Promise<void> {
    const email = this.configService.get<string>('ADMIN_SEED_EMAIL');
    const password = this.configService.get<string>('ADMIN_SEED_PASSWORD');

    if (!email || !password) {
      return;
    }

    const normalized = email.toLowerCase();
    const exists = await this.adminModel.exists({ email: normalized }).exec();

    if (exists) {
      return;
    }

    const passwordHash = await this.bcryptService.hash(password);
    await this.adminModel.create({
      fullName: this.configService.get<string>('ADMIN_SEED_NAME') ?? 'Admin',
      email: normalized,
      password: passwordHash,
    });

    this.logger.log(`Seeded default admin account: ${normalized}`);
  }

  private toProfile(admin: AdminDocument): AdminProfile {
    return {
      id: admin._id.toString(),
      fullName: admin.fullName,
      email: admin.email,
      profilePicture: admin.profilePicture,
      language: admin.language,
      role: 'admin',
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
