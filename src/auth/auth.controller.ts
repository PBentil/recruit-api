import {
  Body,
  Controller,
  Get,
  HttpCode,
  HttpStatus,
  Post,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';

import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { RegisterDto } from './dtos/register.dto';
import {
  AppleAuthGuard,
  GoogleAuthGuard,
  LocalAuthGuard,
} from './guards/auth.guard';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  async register(
    @Body() dto: RegisterDto,
    @Res() res: Response,
  ) {
    const result = await this.authService.register(dto);

    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    });

    return res.json({
      user: result.user,
    });
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  async login(
    @Req() req: Request & { user: any },
    @Res() res: Response,
  ) {
    const result = await this.authService.login(req.user);

    res.cookie('accessToken', result.accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    });

    return res.json({
      user: result.user,
    });
  }

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleLogin() {}

  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleCallback(
    @Req() req: Request & { user: any },
    @Res() res: Response,
  ) {
    const { accessToken } =
      this.authService.buildOAuthResponse(req.user);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    });

    return res.redirect(
      process.env.FRONTEND_URL || 'http://localhost:5173',
    );
  }

  @Get('apple')
  @UseGuards(AppleAuthGuard)
  appleLogin() {}

  @Get('apple/callback')
  @UseGuards(AppleAuthGuard)
  async appleCallback(
    @Req() req: Request & { user: any },
    @Res() res: Response,
  ) {
    const { accessToken } =
      this.authService.buildOAuthResponse(req.user);

    res.cookie('accessToken', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 1000 * 60 * 60 * 24,
    });

    return res.redirect(
      process.env.FRONTEND_URL || 'http://localhost:5173',
    );
  }

  @Post('logout')
  logout(@Res() res: Response) {
    res.clearCookie('accessToken');

    return res.json({
      message: 'Logged out successfully',
    });
  }
}