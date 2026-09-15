import {
  Controller,
  Get,
  Patch,
  Query,
  UseGuards,
  Body,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

import { UsersService } from './users.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';

@ApiTags('users')
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('profile')
  @ApiOperation({ summary: 'Get current user profile' })
  async getProfile(@Req() req: any) {
    return this.usersService.findById(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('profile')
  @ApiOperation({ summary: 'Update user profile' })
  async updateProfile(@Req() req: any, @Body() body: any) {
    return this.usersService.update(req.user.id, body);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('abha')
  @ApiOperation({ summary: 'Get ABHA profile' })
  async getAbhaProfile(@Req() req: any) {
    return this.usersService.findById(req.user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch('abha/link')
  @ApiOperation({ summary: 'Link ABHA ID' })
  async linkAbha(
    @Req() req: any,
    @Body() body: { abhaId: string },
  ) {
    return this.usersService.linkAbhaId(
      req.user.id,
      body.abhaId,
    );
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('search')
  @ApiOperation({ summary: 'Search users' })
  async searchUsers(
    @Query('q') q: string,
    @Query('role') role?: string,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ) {
    return this.usersService.findAll({
      skip: skip ? Number(skip) : undefined,
      take: take ? Number(take) : undefined,
      where: {
        name: {
          contains: q,
        },
        role: role as any,
      },
    });
  }
}