import {
  Controller, Get, Post, Patch, Delete,
  Body, Param, Query, UseGuards, Req, HttpCode, HttpStatus,
} from '@nestjs/common';
import { JobsService } from './jobs.service';
import { JwtAuthGuard, RolesGuard, Roles } from '../auth/guards/auth.guard';
import { Module } from '@nestjs/common';
import { JobType, Role } from '../entities/enum';
import { CreateJobDto } from './dtos/create-job.dto';
import { UpdateJobDto } from './dtos/update-job.dto';

@Controller('jobs')
export class JobsController {
  constructor(private jobsService: JobsService) {}

  @Get()
  searchJobs(
    @Query('keyword') keyword?: string,
    @Query('location') location?: string,
    @Query('jobType') jobType?: JobType,
    @Query('page') page = 0,
    @Query('size') size = 10,
  ) {
    return this.jobsService.searchJobs(keyword, location, jobType, +page, +size);
  }

  @Get('my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  getMyJobs(@Req() req: any, @Query('page') page = 0, @Query('size') size = 10) {
    return this.jobsService.getMyJobs(req.user, +page, +size);
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.jobsService.findById(id);
  }


  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  @HttpCode(HttpStatus.CREATED)
  create(@Body() dto: CreateJobDto, @Req() req: any) {
    return this.jobsService.create(dto, req.user);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  update(@Param('id') id: string, @Body() dto: UpdateJobDto, @Req() req: any) {
    return this.jobsService.update(id, dto, req.user);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string, @Req() req: any) {
    return this.jobsService.remove(id, req.user);
  }
}
