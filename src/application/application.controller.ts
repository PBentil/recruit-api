import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpCode,
  HttpStatus,
  Req,
  UseGuards, Query, Patch,
} from '@nestjs/common';
import { ApplicationsService } from './application.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth/guards/auth.guard';
import { Role } from '../entities/enum';
import { ApplyDto } from './dto/apply.dto';
import { UpdateStatusDto } from './dto/update-status.dto';

@Controller('application')
export class ApplicationController {
  constructor(private readonly applicationService: ApplicationsService) {}

  @Post('jobs/:jobId/apply')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CANDIDATE)
  @HttpCode(HttpStatus.CREATED)
  apply(@Param('jobId') jobId: string, @Body() dto: ApplyDto, @Req() req: any) {
    return this.applicationService.apply(jobId, dto.coverLetter, req.user);
  }

  @Get('applications/my')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.CANDIDATE)
  getMyApplications(@Req() req: any, @Query('page') page = 0, @Query('size') size = 10) {
    return this.applicationService.getMyApplications(req.user, +page, +size);
  }

  @Get('jobs/:jobId/applications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  getApplicationsForJob(
    @Param('jobId') jobId: string,
    @Req() req: any,
    @Query('page') page = 0,
    @Query('size') size = 10,
  ) {
    return this.applicationService.getApplicationsForJob(jobId, req.user, +page, +size);
  }

  @Patch('applications/:id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.RECRUITER)
  updateStatus(@Param('id') id: string, @Body() dto: UpdateStatusDto, @Req() req: any) {
    return this.applicationService.updateStatus(id, dto.status, req.user);
  }

}
