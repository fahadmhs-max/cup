import { hash, compare } from 'bcrypt';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class BcryptService {
  private readonly saltRounds: number;

  constructor(configService: ConfigService) {
    this.saltRounds = configService.get<number>('BCRYPT_SALT_ROUNDS') ?? 12;
  }

  hash(value: string): Promise<string> {
    return hash(value, this.saltRounds);
  }

  compare(value: string, hashed: string): Promise<boolean> {
    return compare(value, hashed);
  }
}
