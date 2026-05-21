import { Module } from '@nestjs/common';
import { ApplicationController } from './application.controller';
import { ApplicationsService } from './application.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Application } from './entities/application';
import { Job } from '../jobs/entities/job';

@Module({
  imports: [
    TypeOrmModule.forFeature([Application, Job])
  ],
  controllers: [ApplicationController],
  providers: [ApplicationsService],
})
export class ApplicationModule {}
