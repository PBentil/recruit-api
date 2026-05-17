import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Job } from '../entities/job';
import { InterviewSlot } from '../entities/interviewSlot';
import { RefreshToken } from '../entities/refreshToken';
import { User } from '../entities/user';
import { Application } from '../entities/application';

export const typeOrmConfig = TypeOrmModule.forRootAsync({
  inject: [ConfigService],

  useFactory: (config: ConfigService) => ({
    type: 'postgres',

    host: config.get<string>('DB_HOST'),
    port: config.get<number>('DB_PORT'),

    username: config.get<string>('DB_USER'),
    password: config.get<string>('DB_PASSWORD'),

    database: config.get<string>('DB_NAME'),
    entities :[
      User,
      Job,
      Application,
      InterviewSlot,
      RefreshToken
    ],
    synchronize: true,
  }),
});