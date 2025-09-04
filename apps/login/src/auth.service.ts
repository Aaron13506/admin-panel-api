import {
  ConflictException,
  Inject,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dtos/login.dto';
import { User } from '@prisma/client';
import { firstValueFrom } from 'rxjs';
import { JwtService } from '@nestjs/jwt';
import { RefreshDto } from './dtos/refresh.dto';
import { ValidateLoginDto } from './dtos/validateLogin.dto';
import { ConfigService } from '@nestjs/config';
import * as bcrypt from 'bcryptjs';
import { SqlService } from '@app/sql';
import { Config } from '../../../libs/config.module';
const config = new Config();
@Injectable()
export class AuthService {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private prisma: SqlService,
  ) {}

  async signIn(loginDto: LoginDto, natsHeaders: Map<string, string>) {
    try {
      const user = await this.prisma.user.findUnique({
        where: { email: loginDto.email },
        include: {
          role: {
            include: {
              permissions: true,
            },
          },
        },
      });
      if (!user) throw new UnauthorizedException();

      if (!(await bcrypt.compare(loginDto.password, user.password)))
        throw new UnauthorizedException();

      const { accessToken, renovationToken, expiresAt, userData } =
        await this.generateTokens(user, natsHeaders);

      return {
        access_token: accessToken,
        refresh_token: renovationToken,
        expires_at: expiresAt,
        user: userData,
      };
    } catch (error) {
      console.error(error);
    }
  }

  async refreshAccessToken(
    model: RefreshDto,
    natsHeaders: Map<string, string>,
  ) {
    const refreshToken = model.refresh_token;

    const token = await this.getRenovationToken({
      renovationToken: refreshToken,
    });
    if (!token) throw new ConflictException("Refresh token doesn't exist");
    const payload = await this.jwtService.verifyAsync(token.token);

    const user = await this.prisma.user.findUnique({
      where: { id: payload.userId },
      include: {
        role: {
          include: {
            permissions: true,
          },
        },
      },
    });
    if (!user) throw new UnauthorizedException();

    const days15 = 15 * 24 * 3600 * 1000;
    const refreshRefreshToken =
      token.expiresAt.getTime() <= Date.now() + days15;

    const { accessToken, renovationToken, expiresAt, userData } =
      await this.generateTokens(user, natsHeaders, refreshRefreshToken);

    return {
      access_token: accessToken,
      refresh_token: refreshRefreshToken ? renovationToken : null,
      expires_at: expiresAt,
      user: userData,
    };
  }

  async revokeToken(renovationToken: string) {
    const token = await this.getRenovationToken({ renovationToken });
    if (!token) throw new ConflictException("Refresh token doesn't exist");

    await this.prisma.renovationToken.update({
      where: { id: token.id },
      data: { expiresAt: new Date(Date.now() - 1) },
    });
  }

  async validateLogin(validateLoginDto: ValidateLoginDto) {
    if (!validateLoginDto.access_token) false;
    const payload = await this.jwtService.verifyAsync(
      validateLoginDto.access_token,
    );
    if (!payload) false;
    return true;
  }

  private async generateTokens(
    user: User & { role?: { permissions: any[] } },
    natsHeaders: Map<string, string>,
    renovate = true,
  ) {
    const ipAddress = natsHeaders?.get?.('clientIp') || 'unknown';
    const device = natsHeaders?.get?.('userAgent') || 'unknown';

    const userData = {
      id: user.id,
      username: user.name,
      email: user.email,
      createdAt: user.created_at,
      updatedAt: user.updated_at,
      roleId: user.roleId,
      role: {
        permissions: user.role?.permissions || [],
      },
    };
    const accessPayload = {
      userId: user.id,
      username: user.name,
      role: user.roleId,
    };
    const refreshPayload = {
      userId: user.id,
      ipAddress,
      device,
      isActive: user.status,
    };

    const renovationToken = await this.jwtService.signAsync(refreshPayload, {
      expiresIn: '30d',
      secret: config.JWT_SECRET ?? 'Other secret',
    });

    const accessToken = await this.jwtService.signAsync(accessPayload, {
      expiresIn: '4h',
    });

    if (renovate)
      this.storageRenovationToken({
        renovationToken: renovationToken,
        userId: user.id,
        expiresAt:
          this.jwtService.decode<{ exp: number }>(renovationToken).exp * 1000,
        clientIpAddress: ipAddress,
      });

    return {
      accessToken,
      renovationToken,
      expiresAt: new Date(
        this.jwtService.decode<{ exp: number }>(accessToken).exp * 1000,
      ),
      userData,
    };
  }

  // private async isSamePassword(hash: string, raw: string) {
  //   // acá se utiliza luego la función de encriptación...
  //   return await firstValueFrom(
  //     this.userClient.send('encrypt.compare.hash', { hash, raw }),
  //   );
  // }

  private async getRenovationToken({
    renovationToken,
    userId,
  }: {
    renovationToken?: string;
    userId?: number;
  }) {
    if (renovationToken) {
      return await this.prisma.renovationToken.findUnique({
        where: { token: renovationToken },
      });
    } else if (userId) {
      return await this.prisma.renovationToken.findFirst({
        where: { userId },
      });
    }
    return null;
  }

  private async storageRenovationToken({
    expiresAt,
    renovationToken,
    userId,
    clientIpAddress,
  }: {
    renovationToken: string;
    userId: number;
    expiresAt: number | Date;
    clientIpAddress: string;
  }) {
    const token = await this.getRenovationToken({ renovationToken });
    if (token) throw new ConflictException('Refresh token was exist');

    return this.prisma.renovationToken.create({
      data: {
        token: renovationToken,
        userId,
        expiresAt: new Date(expiresAt),
        clientIpAddress,
      },
    });
  }
}
