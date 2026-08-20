import { ContactAudience } from '../enums';

export interface SentCampaign {
  id: string;
  subject: string;
  body: string;
  audience: ContactAudience;
  userIds?: string[];
  recipientCount: number;
  sentAt: Date;
}
