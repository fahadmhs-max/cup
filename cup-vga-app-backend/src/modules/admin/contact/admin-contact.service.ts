import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { I18nContext } from 'nestjs-i18n';
import { UserService } from '../../user/user.service';
import { ContactCampaignDocument } from './models/contact-campaign.schema';
import { CreateCampaignDto } from './dto';
import { ContactAudience } from './enums';
import { SentCampaign } from './interfaces';
import { ADMIN_AUTH_KEYS } from '../auth/constants';

@Injectable()
export class AdminContactService {
  constructor(
    @InjectModel(ContactCampaignDocument.name)
    private readonly campaignModel: Model<ContactCampaignDocument>,
    private readonly userService: UserService,
  ) {}

  async send(dto: CreateCampaignDto): Promise<{ queued: number }> {
    const userIds =
      dto.audience === ContactAudience.SELECTED ? (dto.userIds ?? []) : [];

    if (dto.audience === ContactAudience.SELECTED && userIds.length === 0) {
      throw new BadRequestException(
        this.t(ADMIN_AUTH_KEYS.CAMPAIGN_RECIPIENTS_REQUIRED),
      );
    }

    const recipientCount =
      dto.audience === ContactAudience.ALL
        ? await this.userService.count()
        : userIds.length;

    // NOTE: actual email/notification delivery is integrated once a mail
    // provider is available. For now we persist the campaign + recipient count.
    const created = await this.campaignModel.create({
      subject: dto.subject,
      body: dto.body,
      audience: dto.audience,
      userIds: userIds.map((id) => new Types.ObjectId(id)),
      recipientCount,
    });

    return { queued: created.recipientCount };
  }

  async history(): Promise<SentCampaign[]> {
    const campaigns = await this.campaignModel
      .find()
      .sort({ createdAt: -1 })
      .exec();

    return campaigns.map((campaign) => this.toSentCampaign(campaign));
  }

  private toSentCampaign(campaign: ContactCampaignDocument): SentCampaign {
    return {
      id: campaign._id.toString(),
      subject: campaign.subject,
      body: campaign.body,
      audience: campaign.audience,
      userIds:
        campaign.audience === ContactAudience.SELECTED
          ? campaign.userIds.map((id) => id.toString())
          : undefined,
      recipientCount: campaign.recipientCount,
      sentAt: campaign.createdAt,
    };
  }

  private t(key: string): string {
    return I18nContext.current()?.t(key) ?? key;
  }
}
