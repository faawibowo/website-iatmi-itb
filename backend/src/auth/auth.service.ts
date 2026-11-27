import { randomUUID } from 'node:crypto';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service.js';
import { UsersService } from '../users/users.service.js';
import type { AuthUser } from '../common/types/auth-user.type.js';
import { parseDurationToSeconds } from '../common/utils/duration.util.js';

const REFRESH_TOKEN_SALT_ROUNDS = 10;

interface RefreshTokenPayload {
  sub: string;
  jti: string;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private usersService: UsersService,
    private jwtService: JwtService,
    private config: ConfigService,
  ) {}

  async login(email: string, password: string) {
    const user = await this.usersService.findByEmail(email);
    if (!user || !user.isActive) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(password, user.passwordHash);
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const profile = await this.usersService.getAuthProfile(user.id);
    if (!profile) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.issueTokens(profile);
  }

  async refresh(refreshTokenRaw: string) {
    let payload: RefreshTokenPayload;
    try {
      payload = this.jwtService.verify<RefreshTokenPayload>(refreshTokenRaw, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const record = await this.prisma.refreshToken.findUnique({ where: { id: payload.jti } });
    if (!record || record.revoked || record.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    const hashMatches = await bcrypt.compare(refreshTokenRaw, record.tokenHash);
    if (!hashMatches) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    await this.prisma.refreshToken.update({ where: { id: record.id }, data: { revoked: true } });

    const profile = await this.usersService.getAuthProfile(payload.sub);
    if (!profile) {
      throw new UnauthorizedException('User is inactive or no longer exists');
    }

    return this.issueTokens(profile);
  }

  async logout(refreshTokenRaw: string) {
    try {
      const payload = this.jwtService.verify<RefreshTokenPayload>(refreshTokenRaw, {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
      await this.prisma.refreshToken.updateMany({ where: { id: payload.jti }, data: { revoked: true } });
    } catch {
      // Invalid/expired token: nothing to revoke, treat logout as a no-op success.
    }
    return { success: true };
  }

  private async issueTokens(profile: AuthUser) {
    const accessToken = this.jwtService.sign(
      { sub: profile.id, email: profile.email },
      {
        secret: this.config.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: parseDurationToSeconds(this.config.get<string>('JWT_ACCESS_EXPIRES') ?? '15m'),
      },
    );

    const tokenId = randomUUID();
    const refreshToken = this.jwtService.sign(
      { sub: profile.id, jti: tokenId },
      {
        secret: this.config.getOrThrow<string>('JWT_REFRESH_SECRET'),
        expiresIn: parseDurationToSeconds(this.config.get<string>('JWT_REFRESH_EXPIRES') ?? '7d'),
      },
    );

    const decoded = this.jwtService.decode<{ exp: number }>(refreshToken);
    const expiresAt = new Date(decoded.exp * 1000);
    const tokenHash = await bcrypt.hash(refreshToken, REFRESH_TOKEN_SALT_ROUNDS);

    await this.prisma.refreshToken.create({
      data: { id: tokenId, userId: profile.id, tokenHash, expiresAt },
    });

    return { accessToken, refreshToken, user: profile };
  }
}
