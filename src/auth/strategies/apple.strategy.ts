import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import Strategy from 'passport-apple';
import * as fs from 'fs';

import { AuthService } from '../auth.service';
import { AuthProvider } from '../../entities/enum';

@Injectable()
export class AppleStrategy extends PassportStrategy(Strategy, 'apple') {
  constructor(private authService: AuthService) {
    const privateKeyPath = process.env.APPLE_PRIVATE_KEY_PATH || '';

    super({
      clientID: process.env.APPLE_CLIENT_ID as string,
      teamID: process.env.APPLE_TEAM_ID as string,
      keyID: process.env.APPLE_KEY_ID as string,

      privateKeyString: fs.existsSync(privateKeyPath)
        ? fs.readFileSync(privateKeyPath, 'utf8')
        : process.env.APPLE_PRIVATE_KEY || '',

      callbackURL: process.env.APPLE_CALLBACK_URL as string,

      scope: ['name', 'email'],

      passReqToCallback: true,
    });
  }

  async validate(
    req: any,
    accessToken: string,
    refreshToken: string,
    idToken: any,
    profile: any,
    done: (err: any, user?: any) => void,
  ) {
    const email = idToken?.email ?? profile?.email;

    const firstName =
      profile?.name?.firstName ??
      email?.split('@')[0] ??
      'Apple';

    const lastName =
      profile?.name?.lastName ??
      'User';

    const user = await this.authService.findOrCreateOAuthUser({
      provider: AuthProvider.APPLE,
      providerId: idToken?.sub,
      email,
      firstName,
      lastName,
      avatarUrl: null,
    });

    done(null, user);
  }
}