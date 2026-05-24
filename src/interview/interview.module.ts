import { Module } from '@nestjs/common';
import { InterviewService } from './interview.service';
import { InterviewController } from './interview.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { InterviewSlot } from './entities/interview.entity';
import { Application } from '../application/entities/application';
import { MailModule } from '../mail/mail.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([InterviewSlot, Application]),
    MailModule
  ],
  controllers: [InterviewController],
  providers: [InterviewService],
})
export class InterviewModule {}
