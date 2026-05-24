import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { InterviewSlot } from './entities/interview.entity';
import { Repository } from 'typeorm';
import { Application } from '../application/entities/application';
import { MailService } from '../mail/mail.service';
import { ScheduleInterviewDto } from './dto/schedule-interview.dto';
import { User } from '../auth/entities/user';
import { InterviewSlotStatus, InterviewType } from '../entities/enum';

@Injectable()
export class InterviewService {
  constructor(
    @InjectRepository(InterviewSlot)
    private interviewSlotsRepository: Repository<InterviewSlot>,

    @InjectRepository(Application)
    private applicationRepository: Repository<Application>,

    private mailService: MailService

  ) {}

  async Schedule(dto: ScheduleInterviewDto, recruiter: User){
    const application = await this.applicationRepository.findOne({
      where: { id: dto.applicationId},
      relations : [
        'job',
        'candidate',
      ]
    });

    if(!application){
      throw new NotFoundException('Application not found');
    }

    if(application.job.recruiterId !== recruiter.id){
      throw new ForbiddenException();
    }

    const slot = await this.interviewSlotsRepository.create({
      applicationId : application.id,
      scheduledAt : new Date(dto.scheduleAt),
      durationMins : dto.durationMins ?? 60,
      interviewType : dto.interviewType ?? InterviewType.AI_TEXT,
      meetingLink : dto.meetingLink,
      notes : dto.notes,
      status : InterviewSlotStatus.SCHEDULED
    });

    const saved = await this.interviewSlotsRepository.save(slot);
    const fullSlot = await this.interviewSlotsRepository.findOne({
      where: { id: saved.id },
      relations : [
        'application',
        'application.job',
        'application.candidate',
      ]
    });

    this.mailService
      .sendInterviewInviteEmail(fullSlot)
      .catch(console.error);

    return fullSlot;
  }

  async getSlotsForApplication(applicationId : string , user: User){
    const application = await this.applicationRepository.findOne({
      where: { id: applicationId },
      relations : [
        'job'
      ]
    });

    if(!application){
      throw new NotFoundException('Application not found');
    }
    const isRecruiter = application.job.recruiterId === user.id;

    const isCandidate = application.candidateId === user.id;

    if(!isRecruiter && !isCandidate){
      throw new ForbiddenException();
    }

    return this.interviewSlotsRepository.find({
      where: {  applicationId },
      relations : [
        'application',
        'application.job',
        'application.candidate',
      ],
      order: {
        scheduledAt: 'asc',
      }
    });
  }

  async cancel(slodId:string, recruiter:User) {
    const slot = await this.interviewSlotsRepository.findOne({
      where: { id: slodId },
      relations: [
        'application',
        'application.job',
        'application.candidate',
      ],
    });

    if (!slot) {
      throw new NotFoundException('Interview slot not found');
    }
    ;

    if (slot.application.job.recruiterId !== recruiter.id) {
      throw new ForbiddenException();
    }
    ;

    slot.status = InterviewSlotStatus.CANCELLED;

    const updated = await this.interviewSlotsRepository.save(slot);

    this.mailService
      .sendCancellationNotice(updated)
      .catch(console.error);

    return updated;
  }
}
