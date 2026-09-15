import { Controller, Get, Post, Patch, Body, Query, UseGuards, UseInterceptors, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ABHAService } from './abha.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ResponseInterceptorImpl } from '../../common/interceptors/response.interceptor';

@ApiTags('abha')
@Controller('abha')
@UseInterceptors(new ResponseInterceptorImpl<any>())
export class ABHAController {
  constructor(private readonly abhaService: ABHAService) {}

  @Post('generate')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate new ABHA ID' })
  async generateAbhaId(@Body() body: { phoneNumber: string; name?: string }, @Req() req: any) {
    const result = await this.abhaService.generateAbhaId(body.phoneNumber, body.name);
    return {
      abhaId: result.abhaId,
      txmId: result.txmId,
      message: 'ABHA ID generated successfully. Please complete verification.',
    };
  }

  @Post('link')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Link existing ABHA ID to user account' })
  async linkAbhaId(@Body() body: { abhaId: string; phoneNumber: string }, @Req() req: any) {
    return await this.abhaService.linkAbhaId(req.user.id, body.abhaId, body.phoneNumber);
  }

  @Get('profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get ABHA profile' })
  async getProfile(@Req() req: any) {
    return await this.abhaService.getProfile(req.user.id);
  }

  @Post('verify')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Verify ABHA ID with OTP' })
  async verifyAbhaId(@Body() body: { abhaId: string; otp: string }) {
    return await this.abhaService.verifyAbhaId(body.abhaId, body.otp);
  }

  @Get('consent-requests')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get pending consent requests' })
  async getConsentRequests(@Req() req: any) {
    return await this.abhaService.getConsentRequests(req.user.id);
  }

  @Post('grant-consent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Grant consent to healthcare provider' })
  async grantConsent(@Body() body: { hipId: string; purpose: string; validityDays?: number }, @Req() req: any) {
    return await this.abhaService.grantConsent(
      req.user.id,
      body.hipId,
      body.purpose,
      body.validityDays || 30
    );
  }

  @Post('revoke-consent')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Revoke consent' })
  async revokeConsent(@Body() body: { consentId: string }, @Req() req: any) {
    return await this.abhaService.revokeConsent(req.user.id, body.consentId);
  }

  @Post('sync-records')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sync health records from ABHA' })
  async syncHealthRecords(@Req() req: any) {
    return await this.abhaService.syncHealthRecords(req.user.id);
  }

  @Get('health-record-timeline')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get health record timeline' })
  async getHealthRecordTimeline(@Req() req: any) {
    return await this.abhaService.getHealthRecordTimeline(req.user.id);
  }

  @Get('search-providers')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Search healthcare providers' })
  async searchProviders(
    @Query('type') type?: string,
    @Query('city') city?: string,
    @Query('state') state?: string,
    @Query('specialty') specialty?: string,
  ) {
    return await this.abhaService.searchHealthcareProviders({ type, city, state, specialty });
  }
}
