import {
  Injectable,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, ILike } from 'typeorm';

import { Job } from './entities/job';
import { User } from '../auth/entities/user';
import { JobStatus, JobType } from '../entities/enum';

import { CreateJobDto } from './dtos/create-job.dto';
import { UpdateJobDto } from './dtos/update-job.dto';

@Injectable()
export class JobsService {
  constructor(
    @InjectRepository(Job)
    private readonly jobRepo: Repository<Job>,
  ) {}

  // ─────────────────────────────────────────
  // PUBLIC SEARCH
  // ─────────────────────────────────────────
  async searchJobs(
    keyword?: string,
    location?: string,
    jobType?: JobType,
    page = 0,
    size = 10,
  ) {
    const where: any = {
      status: JobStatus.OPEN,
    };

    if (jobType) {
      where.jobType = jobType;
    }

    if (location) {
      where.location = ILike(`%${location}%`);
    }

    if (keyword) {
      where.title = ILike(`%${keyword}%`);
    }

    const [jobs, total] = await this.jobRepo.findAndCount({
      where,
      relations: ['recruiter'],
      order: { createdAt: 'DESC' },
      skip: page * size,
      take: size,
    });

    return {
      content: jobs,
      page,
      size,
      totalElements: total,
      totalPages: Math.ceil(total / size),
    };
  }

  // ─────────────────────────────────────────
  // FIND BY ID
  // ─────────────────────────────────────────
  async findById(id: string) {
    const job = await this.jobRepo.findOne({
      where: { id },
      relations: ['recruiter'],
    });

    if (!job) {
      throw new NotFoundException(`Job not found: ${id}`);
    }

    return job;
  }

  // ─────────────────────────────────────────
  // CREATE JOB
  // ─────────────────────────────────────────
  async create(dto: CreateJobDto, recruiter: User) {
    if (!recruiter?.id) {
      throw new ForbiddenException('Invalid recruiter context');
    }

    const job = this.jobRepo.create({
      ...dto,
      recruiterId: recruiter.id,
    });

    const saved = await this.jobRepo.save(job);

    return this.jobRepo.findOne({
      where: { id: saved.id },
      relations: ['recruiter'],
    });
  }

  // ─────────────────────────────────────────
  // UPDATE JOB
  // ─────────────────────────────────────────
  async update(id: string, dto: UpdateJobDto, recruiter: User) {
    await this.assertOwner(id, recruiter.id);

    await this.jobRepo.update(id, dto);

    return this.findById(id);
  }

  // ─────────────────────────────────────────
  // DELETE JOB
  // ─────────────────────────────────────────
  async remove(id: string, recruiter: User) {
    await this.assertOwner(id, recruiter.id);

    await this.jobRepo.delete(id);
  }

  // ─────────────────────────────────────────
  // MY JOBS
  // ─────────────────────────────────────────
  async getMyJobs(recruiter: User, page = 0, size = 10) {
    const [jobs, total] = await this.jobRepo.findAndCount({
      where: { recruiterId: recruiter.id },
      relations: ['recruiter'],
      order: { createdAt: 'DESC' },
      skip: page * size,
      take: size,
    });

    return {
      content: jobs,
      page,
      size,
      totalElements: total,
      totalPages: Math.ceil(total / size),
    };
  }

  // ─────────────────────────────────────────
  // OWNER CHECK
  // ─────────────────────────────────────────
  private async assertOwner(jobId: string, recruiterId: string) {
    const job = await this.jobRepo.findOne({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundException(`Job not found: ${jobId}`);
    }

    if (job.recruiterId !== recruiterId) {
      throw new ForbiddenException('You do not own this job');
    }
  }
}