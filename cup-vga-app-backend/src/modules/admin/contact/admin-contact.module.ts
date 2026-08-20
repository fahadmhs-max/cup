import { Module } from '@nestjs/common';
import { DatabaseModule } from '../../database';
import { UserModule } from '../../user/user.module';
import { AdminContactController } from './admin-contact.controller';
import { AdminContactService } from './admin-contact.service';
import {
  ContactCampaignDocument,
  ContactCampaignSchema,
} from './models/contact-campaign.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: ContactCampaignDocument.name, schema: ContactCampaignSchema },
    ]),
    UserModule,
  ],
  controllers: [AdminContactController],
  providers: [AdminContactService],
  exports: [AdminContactService],
})
export class AdminContactModule {}
