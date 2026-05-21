import {
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { JobStatus, JobType } from '../../entities/enum';
import { User } from '../../auth/entities/user';
import { Application } from '../../application/entities/application';


@Entity('jobs')
export class Job {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  recruiterId: string;

  @Column()
  title: string;

  @Column('text')
  description: string;

  @Column({ nullable: true , type: 'text' })
  requirements : string;

  @Column({ nullable: true })
  location : string;

  @Column({ type: 'enum', enum: JobType, nullable: true })
  jobType: JobType;

  @Column({type: 'decimal', precision: 12, scale: 2, nullable: true})
  salaryMin: number;

  @Column({type: 'decimal', precision: 12, scale: 2, nullable: true})
  salaryMax: number;

  @Column({type: 'enum', enum: JobStatus, default: JobStatus.OPEN})
  status: JobStatus;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @ManyToOne(() => User, (user) => user.jobs, { onDelete: 'CASCADE' })
  recruiter: User;

  @OneToMany(() => Application, (app) => app.job)
  applications: Application[];
}