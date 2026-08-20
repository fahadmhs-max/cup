import { Module } from '@nestjs/common';
import { DatabaseModule } from '../database';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserDocument, UserSchema } from './models/user.schema';

@Module({
  imports: [
    DatabaseModule.forFeature([
      { name: UserDocument.name, schema: UserSchema },
    ]),
  ],
  controllers: [UserController],
  providers: [UserService],
  exports: [UserService],
})
export class UserModule {}
