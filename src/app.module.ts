import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'
import databaseConfig from './Config/db.config'
import { typeOrmConfig } from './Config/typeorm.config';
import { AuthModule } from './auth/auth.module';
import appConfig from './Config/app.config';
import jwtConfig from './Config/jwt.config';
import mailConfig from './Config/mail.config';
import redisConfig from './Config/redis.config';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JobsModule } from './jobs/jobs.module';
import { ApplicationModule } from './application/application.module';
import { InterviewModule } from './interview/interview.module';
import { MailService } from './mail/mail.service';
import { MailModule } from './mail/mail.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,

      load: [
        appConfig,
        databaseConfig,
        jwtConfig,
        mailConfig,
        redisConfig,
      ]
    }),
    typeOrmConfig,
    AuthModule,
    JobsModule,
    ApplicationModule,
    InterviewModule,
    MailModule,
  ],
  controllers: [AppController],
  providers: [AppService, MailService],
})
export class AppModule {}
