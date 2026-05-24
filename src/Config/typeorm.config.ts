import { TypeOrmModule } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { Job } from '../jobs/entities/job';
import { RefreshToken } from '../entities/refreshToken';
import { User } from '../auth/entities/user';
import { Application } from '../application/entities/application';
import { InterviewSlot } from '../interview/entities/interview.entity';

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