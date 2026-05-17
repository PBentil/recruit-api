import { BadRequestException, Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { JwtService } from '@nestjs/jwt';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';

import { User } from '../entities/user';
import { RegisterDto } from './dtos/register.dto';
import { AuthProvider, Role } from '../entities/enum';

interface OAuthUserPayload {
  provider: AuthProvider;
  providerId: string;
  email?: string;
  firstName: string;
  lastName: string;
  avatarUrl?: string | null;
}

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private jwtService: JwtService,
  ) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();

    // 1. Check if user already exists
    const exists = await this.userRepository.findOne({
      where: { email },
    });

    if (exists) {
      throw new BadRequestException('Email already registered');
    }

    let role = Role.CANDIDATE;

    if (dto.role === Role.RECRUITER) {
      role = Role.RECRUITER;
    }

    if (dto.role === Role.ADMIN) {
      role = Role.ADMIN;
    }

    const hashedPassword = await bcrypt.hash(dto.password, 12);
    const user = this.userRepository.create({
      email,
      password: hashedPassword,
      firstName: dto.firstName,
      lastName: dto.lastName,
      role,
      provider: AuthProvider.LOCAL,
      emailVerified: false,
    });

    await this.userRepository.save(user);

    return this.buildAuthResponse(user);
  }


  async validateLocalUser(email: string, password: string) {
    const normalizedEmail = email.toLowerCase().trim();

    const user = await this.userRepository.findOne({
      where: { email: normalizedEmail },
    });

    if (!user || !user.password) return null;

    const isValid = await bcrypt.compare(password, user.password);

    return isValid ? user : null;
  }

  async login(user: User) {
    return this.buildAuthResponse(user);
  }

  async findOrCreateOAuthUser(payload: OAuthUserPayload): Promise<User> {
    const {
      provider,
      providerId,
      email,
      firstName,
      lastName,
      avatarUrl,
    } = payload;

    let user = await this.userRepository.findOne({
      where: { provider, providerId },
    });

    if (user) {
      user.avatarUrl = avatarUrl ?? user.avatarUrl;
      return this.userRepository.save(user);
    }

    if (email) {
      const normalizedEmail = email.toLowerCase().trim();

      const existing = await this.userRepository.findOne({
        where: { email: normalizedEmail },
      });

      if (existing) {
        existing.provider = provider;
        existing.providerId = providerId;
        existing.emailVerified = true;
        existing.avatarUrl = avatarUrl ?? existing.avatarUrl;

        return this.userRepository.save(existing);
      }
    }

    const newUser: User = this.userRepository.create({
      email: email ? email.toLowerCase().trim() : `${provider}_${providerId}`,
      firstName,
      lastName,
      avatarUrl: avatarUrl ?? null,
      provider,
      providerId,
      role: Role.CANDIDATE,
      emailVerified: true,
      password: null,
    });

    return this.userRepository.save(newUser);
  }

  buildOAuthResponse(user: User) {
    return this.buildAuthResponse(user);
  }


  private buildAuthResponse(user: User) {
    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };

    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        role: user.role,
        provider: user.provider,
        avatarUrl: user.avatarUrl,
      },
    };
  }
}