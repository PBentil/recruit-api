import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Application } from '../../application/entities/application';
import { InterviewSlotStatus, InterviewType } from '../../entities/enum';

@Entity('interview_slots')
export class InterviewSlot {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  applicationId: string;

  @Column()
  scheduledAt: Date;

  @Column({ default: 60 })
  durationMins: number;

  @Column({ type: 'enum', enum: InterviewType, default: InterviewType.AI_TEXT })
  interviewType: InterviewType;

  @Column({ type: 'enum', enum: InterviewSlotStatus, default: InterviewSlotStatus.SCHEDULED })
  status: InterviewSlotStatus;

  @Column({ nullable: true })
  meetingLink: string;

  @Column({ nullable: true, type: 'text' })
  notes: string;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Application, (app) => app.interviewSlots, { onDelete: 'CASCADE' })
  application: Application;
}