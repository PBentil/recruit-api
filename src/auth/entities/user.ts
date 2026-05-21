import { Column, CreateDateColumn, Entity, OneToMany, PrimaryGeneratedColumn, UpdateDateColumn } from 'typeorm';
import { AuthProvider, Role } from '../../entities/enum';
import { Job } from '../../jobs/entities/job';
import { Application } from '../../application/entities/application';
import { RefreshToken } from '../../entities/refreshToken';


@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'varchar', unique: true })
  email: string;

  @Column({ type: 'varchar', nullable: true })
  password: string | null;

  @Column({ type: 'varchar' })
  firstName: string;

  @Column({ type: 'varchar' })
  lastName: string;

  @Column({ type: 'enum', enum: Role, default: Role.CANDIDATE })
  role: Role;

  @Column({ type: 'enum', enum: AuthProvider, default: AuthProvider.LOCAL })
  provider: AuthProvider;

  @Column({ type: 'varchar', nullable: true })
  providerId: string | null;

  @Column({ type: 'varchar', nullable: true })
  avatarUrl: string | null;

  @Column({ type: 'boolean', default: false })
  emailVerified: boolean;

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;

  @OneToMany(() => Job, (job) => job.recruiter, { onDelete: 'CASCADE' })
  jobs: Job[];

  @OneToMany(()=> Application, (app) => app.candidate)
  applications: Application[];

  @OneToMany(()=> RefreshToken,(rt) => rt.user)
  refreshTokens : RefreshToken[];
}