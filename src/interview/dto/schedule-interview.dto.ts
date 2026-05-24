import { InterviewType } from '../../entities/enum';

export class ScheduleInterviewDto {
  applicationId : string;
  scheduleAt : Date;
  durationMins?: number;
  interviewType?: InterviewType;
  meetingLink?: string;
  notes?: string;
}
