import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config'
import databaseConfig from './Config/db.config'
import { typeOrmConfig } from './Config/typeorm.config';
import appConfig from './Config/app.config';
import jwtConfig from './Config/jwt.config';
import mailConfig from './Config/mail.config';
import redisConfig from './Config/redis.config';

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
  ]
})
export class AppModule {}
