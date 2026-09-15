import { Injectable, UnauthorizedException, BadRequestException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../../database/prisma.service';
import * as bcrypt from 'bcrypt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly usersService: UsersService,
  ) {}

  async register(registerDto: RegisterDto) {
    // Check if user already exists
    const existingUser = await this.usersService.findByEmail(registerDto.email);
    if (existingUser) {
      throw new BadRequestException('User with this email already exists');
    }

    // Hash password
    const saltOrRounds = Number(this.configService.get('SALT_ROUNDS')) || 12;
    const hashedPassword = await bcrypt.hash(registerDto.password, saltOrRounds);

    // Create user
    const user = await this.usersService.create({
      name: registerDto.name,
      email: registerDto.email,
      password: hashedPassword,
      role: registerDto.role || 'PATIENT',
      phoneNumber: registerDto.phoneNumber,
      dateOfBirth: registerDto.dateOfBirth ? new Date(registerDto.dateOfBirth) : undefined,
      gender: registerDto.gender,
      address: registerDto.address,
    });

    // Generate verification email (optional)
    await this.sendVerificationEmail(user.email);

    // Generate tokens
    const tokens = await this.generateTokens(user.id);
    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        abhaId: user.abhaId,
        accountStatus: user.accountStatus,
      },
      ...tokens,
    };
  }

  async login(loginDto: LoginDto, request: any) {
    const user = await this.validateUser(loginDto.email, loginDto.password);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    // Update last login
    await this.usersService.updateLastLogin(user.id);

    // Generate tokens
    const tokens = await this.generateTokens(user.id);

    // Store refresh token hash in database (hashed for security)
    const refreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.prisma.refreshToken.create({
      data: {
        userId: user.id,
        token: refreshTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        abhaId: user.abhaId,
        accountStatus: user.accountStatus,
      },
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async validateUser(email: string, password: string): Promise<any> {
    const user = await this.usersService.findByEmail(email);
    if (user && (await bcrypt.compare(password, user.password))) {
      const { password, ...result } = user;
      return result;
    }
    return null;
  }

  async generateTokens(userId: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { userId },
        {
          secret: this.configService.get<string>('JWT_SECRET'),
          expiresIn: this.configService.get<string>('JWT_EXPIRES_IN', '15m'),
        },
      ),
      this.jwtService.signAsync(
        { userId },
        {
          secret: this.configService.get<string>('REFRESH_TOKEN_SECRET'),
          expiresIn: this.configService.get<string>('REFRESH_TOKEN_EXPIRES_IN', '7d'),
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }

  async refreshTokens(refreshToken: string) {
    // Verify refresh token JWT
    let payload: any;
    try {
      payload = await this.jwtService.verifyAsync(refreshToken, {
        secret: this.configService.get<string>('REFRESH_TOKEN_SECRET'),
      });
    } catch (error) {
      throw new UnauthorizedException('Invalid or expired refresh token');
    }

    const userId = payload.userId;
    const storedToken = await this.prisma.refreshToken.findFirst({
      where: { userId },
    });

    if (!storedToken) {
      throw new UnauthorizedException('Refresh token not found');
    }

    const isMatch = await bcrypt.compare(refreshToken, storedToken.token);
    if (!isMatch) {
      throw new UnauthorizedException('Invalid refresh token');
    }

    // Check if token is expired
    if (storedToken.expiresAt < new Date()) {
      await this.prisma.refreshToken.delete({ where: { id: storedToken.id } });
      throw new UnauthorizedException('Refresh token expired');
    }

    // Generate new tokens
    const tokens = await this.generateTokens(userId);

    // Update refresh token in database (rotate refresh tokens)
    const newRefreshTokenHash = await bcrypt.hash(tokens.refreshToken, 10);
    await this.prisma.refreshToken.update({
      where: { id: storedToken.id },
      data: {
        token: newRefreshTokenHash,
        expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days
      },
    });

    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async logout(userId: string) {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
    return { message: 'Successfully logged out' };
  }

  async updatePassword(userId: string, body: { currentPassword: string; newPassword: string }) {
    const user = await this.usersService.findById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }

    // Get full user with password
    const fullUser = await this.usersService.findByEmail(user.email);
    if (!fullUser) {
      throw new UnauthorizedException('User not found');
    }

    // Verify current password
    const isMatch = await bcrypt.compare(body.currentPassword, fullUser.password);
    if (!isMatch) {
      throw new UnauthorizedException('Current password is incorrect');
    }

    // Hash new password
    const saltOrRounds = Number(this.configService.get('SALT_ROUNDS')) || 12;
    const hashedPassword = await bcrypt.hash(body.newPassword, saltOrRounds);

    // Update password
    await this.usersService.update(userId, { password: hashedPassword });

    // Invalidate all refresh tokens for security (force re-login)
    await this.prisma.refreshToken.deleteMany({ where: { userId } });

    return { message: 'Password updated successfully' };
  }

  async sendVerificationEmail(email: string) {
    // This would send a verification email
    console.log(`Verification email sent to ${email}`);
  }
}
