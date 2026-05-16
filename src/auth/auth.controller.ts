import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { RegisterDto } from './dtos/register.dto';
import { AppleAuthGuard, GoogleAuthGuard, LocalAuthGuard } from './guards/auth.guard';
import express from 'express';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {
  }


  @Post('register')
  @HttpCode(HttpStatus.CREATED)
  register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('login')
  @UseGuards(LocalAuthGuard)
  @HttpCode(HttpStatus.OK)
  login(@Req() req: any) {
    return this.authService.login(req.user);
  }

  @Get('google')
  @UseGuards(GoogleAuthGuard)
  googleLogin() {
  }


  @Get('google/callback')
  @UseGuards(GoogleAuthGuard)
  async googleCallback(@Req() req: any, @Res() res: express.Response) {
    const { accessToken, user } = this.authService.buildOAuthResponse(req.user);
    return this.redirectToFrontend(res, accessToken, user);
  }

  @Get('apple')
  @UseGuards(AppleAuthGuard)
  appleLogin() {
  }

  @Get('apple/callback')
  @UseGuards(AppleAuthGuard)
  async appleCallback(@Req() req: any, @Res() res: express.Response) {
    const { accessToken, user } = this.authService.buildOAuthResponse(req.user);
    return this.redirectToFrontend(res, accessToken, user);
  }


  private redirectToFrontend(res: express.Response, token: string, user: any) {
    const frontendUrl = process.env.OAUTH2_REDIRECT_URI ?? 'http://localhost:3000/oauth2/callback';
    const params = new URLSearchParams({
      token,
      email: user.email,
      role: user.role,
      firstName: user.firstName,
    });

    // Use fragment (#) so token never hits any server
    return res.redirect(`${frontendUrl}#${params.toString()}`);
  }
}
