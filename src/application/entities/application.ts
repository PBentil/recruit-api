import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
  Unique,
} from 'typeorm';
import { ApplicationStatus } from '../../entities/enum';
import { Job } from '../../jobs/entities/job';
import { User } from '../../auth/entities/user';
import { InterviewSlot } from '../../interview/entities/interview.entity';


@Entity('applications')
@Unique(['jobId', 'candidateId'])
export class Application {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  jobId: string;

  @Column()
  candidateId: string;

  @Column({ type: 'enum', enum: ApplicationStatus, default: ApplicationStatus.APPLIED })
  status: ApplicationStatus;

  @Column({ nullable: true, type: 'text' })
  coverLetter: string;

  @Column({ nullable: true })
  resumeUrl: string;

  @CreateDateColumn()
  appliedAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => Job, (job) => job.applications, { onDelete: 'CASCADE' })
  job: Job;

  @ManyToOne(() => User, (user) => user.applications, { onDelete: 'CASCADE' })
  candidate: User;

  @OneToMany(() => InterviewSlot, (slot) => slot.application)
  interviewSlots: InterviewSlot[];
}