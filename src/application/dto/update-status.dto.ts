import { IsEnum } from 'class-validator';
import { ApplicationStatus } from '../../entities/enum';

export class UpdateStatusDto  {
  @IsEnum(ApplicationStatus)
  status: ApplicationStatus;
}
