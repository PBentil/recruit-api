import { IsEmail, IsOptional, IsString } from 'class-validator';

export class OAuthLoginDto {
  @IsString()
  provider: 'GOOGLE' | 'APPLE';

  @IsString()
  providerId: string;

  @IsEmail()
  email: string;

  @IsString()
  firstName: string;

  @IsString()
  lastName: string;

  @IsOptional()
  @IsString()
  avatarUrl?: string;
}