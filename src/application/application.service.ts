import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  ConflictException,
} from '@nestjs/common';

import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Job } from '../jobs/entities/job';
import { User } from '../auth/entities/user';

import {
  ApplicationStatus,
  JobStatus,
} from '../entities/enum';
import { Application } from './entities/application';

@Injectable()
export class ApplicationsService {
  constructor(
    @InjectRepository(Application)
    private applicationRepo: Repository<Application>,

    @InjectRepository(Job)
    private jobRepo: Repository<Job>,
  ) {}

  async apply(
    jobId: string,
    coverLetter: string | undefined,
    candidate: User,
  ) {
    const job = await this.jobRepo.findOne({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundException(`Job not found: ${jobId}`);
    }

    if (job.status !== JobStatus.OPEN) {
      throw new BadRequestException(
        'This job is no longer open',
      );
    }

    const alreadyApplied =
      await this.applicationRepo.findOne({
        where: {
          jobId,
          candidateId: candidate.id,
        },
      });

    if (alreadyApplied) {
      throw new ConflictException(
        'You have already applied to this job',
      );
    }

    const application = this.applicationRepo.create({
      jobId,
      candidateId: candidate.id,
      coverLetter,
      status: ApplicationStatus.PENDING,
    });

    const saved =
      await this.applicationRepo.save(application);

    return this.applicationRepo.findOne({
      where: { id: saved.id },
      relations: ['job', 'candidate'],
    });
  }

  async getMyApplications(
    candidate: User,
    page = 0,
    size = 10,
  ) {
    const [applications, total] =
      await this.applicationRepo.findAndCount({
        where: {
          candidateId: candidate.id,
        },

        relations: ['job', 'candidate'],

        order: {
          appliedAt: 'DESC',
        },

        skip: page * size,
        take: size,
      });

    return {
      content: applications,
      page,
      size,
      totalElements: total,
      totalPages: Math.ceil(total / size),
    };
  }


  async getApplicationsForJob(
    jobId: string,
    recruiter: User,
    page = 0,
    size = 10,
  ) {
    await this.assertJobOwner(
      jobId,
      recruiter.id,
    );

    const [applications, total] =
      await this.applicationRepo.findAndCount({
        where: {
          jobId,
        },

        relations: ['job', 'candidate'],

        order: {
          appliedAt: 'DESC',
        },

        skip: page * size,
        take: size,
      });

    return {
      content: applications,
      page,
      size,
      totalElements: total,
      totalPages: Math.ceil(total / size),
    };
  }


  async updateStatus(
    applicationId: string,
    status: ApplicationStatus,
    recruiter: User,
  ) {
    const application =
      await this.applicationRepo.findOne({
        where: { id: applicationId },
        relations: ['job'],
      });

    if (!application) {
      throw new NotFoundException(
        `Application not found: ${applicationId}`,
      );
    }

    if (
      application.job.recruiterId !== recruiter.id
    ) {
      throw new ForbiddenException(
        'Access denied',
      );
    }

    application.status = status;

    await this.applicationRepo.save(application);

    return this.applicationRepo.findOne({
      where: { id: applicationId },
      relations: ['job', 'candidate'],
    });
  }

  private async assertJobOwner(
    jobId: string,
    recruiterId: string,
  ) {
    const job = await this.jobRepo.findOne({
      where: { id: jobId },
    });

    if (!job) {
      throw new NotFoundException(
        `Job not found: ${jobId}`,
      );
    }

    if (job.recruiterId !== recruiterId) {
      throw new ForbiddenException(
        'Access denied',
      );
    }
  }
}