import { Body, Controller, Get, HttpCode, HttpStatus, Param, Patch, Post, Req, UseGuards } from '@nestjs/common';
import { InterviewService } from './interview.service';
import { JwtAuthGuard, Roles, RolesGuard } from '../auth/guards/auth.guard';
import { Role } from '../entities/enum';
import { ScheduleInterviewDto } from './dto/schedule-interview.dto';

@Controller('interview')
@UseGuards(JwtAuthGuard)
export class InterviewController {
  constructor(private readonly interviewService: InterviewService) {}

  @Post()
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  @HttpCode(HttpStatus.CREATED)
  schedule(@Body() dto: ScheduleInterviewDto, @Req() req: any){
    return this.interviewService.Schedule(dto, req.user)
  }

  @Get('application/:applicationId')
  getSlots(@Param('applicationId') applicationId: string, @Req() req: any){
    return this.interviewService.getSlotsForApplication(applicationId, req.user)
  }

  @Patch(':id/cancel')
  @UseGuards(RolesGuard)
  @Roles(Role.RECRUITER)
  cancel(@Param('id') id: string, @Req() req: any){
    return this.interviewService.cancel(id, req.user)
  }

}
