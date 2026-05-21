import { IsEnum, IsNotEmpty, IsOptional } from 'class-validator';
import { ApplicationStatus } from '../../entities/enum';

export class ApplyDto {
  @IsEnum(ApplicationStatus)
  @IsOptional()
  coverLetter?: string;
}
