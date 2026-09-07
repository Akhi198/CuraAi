import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../../database/prisma.service';

export interface ABHAProfile {
  abhaId: string;
  phoneNumber: string;
  name?: string;
  yearOfBirth?: number;
  gender?: string;
  address?: string;
  email?: string;
  profilePhoto?: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING_VERIFICATION';
}

export interface HealthRecord {
  id: string;
  type: string;
  title: string;
  description?: string;
  date: Date;
  doctorName?: string;
  hospitalName?: string;
  fileUrl?: string;
}

export interface ConsentRequest {
 hipId: string;
  hipName: string;
  purpose: string;
  requestedRecords: string[];
  validity: string;
}

@Injectable()
export class ABHAService {
  private readonly baseUrl: string;
  private readonly clientId: string;
  private readonly clientSecret: string;
  private accessToken: string | null = null;
  private tokenExpiry: Date | null = null;

  constructor(
    private configService: ConfigService,
    private prisma: PrismaService,
  ) {
    this.baseUrl = this.configService.get<string>('ABHA_BASE_URL', 'https://abha.gov.in/api');
    this.clientId = this.configService.get<string>('ABHA_CLIENT_ID', '');
    this.clientSecret = this.configService.get<string>('ABHA_CLIENT_SECRET', '');
  }

  /**
   * Generate ABHA ID
   */
  async generateAbhaId(phoneNumber: string, name?: string): Promise<{ abhaId: string; txmId: string }> {
    // In production, this would call the actual ABDM API
    // For now, we simulate the ABHA generation

    // Validate phone number (Indian format)
    if (!/^[6-9]\d{9}$/.test(phoneNumber.replace(/\D/g, ''))) {
      throw new BadRequestException('Invalid Indian phone number');
    }

    // Generate a dummy ABHA ID in format: XX-XXXX-XXXX-XXXX
    const part1 = Math.floor(Math.random() * 90 + 10);
    const part2 = Math.floor(Math.random() * 9000 + 1000);
    const part3 = Math.floor(Math.random() * 9000 + 1000);
    const part4 = Math.floor(Math.random() * 9000 + 1000);
    const abhaId = `${part1}-${part2}-${part3}-${part4}`;

    // Generate transaction ID
    const txmId = `TXN${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    return { abhaId, txmId };
  }

  /**
   * Link existing ABHA ID to user account
   */
  async linkAbhaId(userId: string, abhaId: string, phoneNumber: string): Promise<ABHAProfile> {
    // Validate ABHA ID format
    if (!/^\d{2}-\d{4}-\d{4}-\d{4}$/.test(abhaId)) {
      throw new BadRequestException('Invalid ABHA ID format. Expected: XX-XXXX-XXXX-XXXX');
    }

    // Check if ABHA ID is already linked
    const existingUser = await this.prisma.user.findUnique({
      where: { abhaId },
    });

    if (existingUser && existingUser.id !== userId) {
      throw new BadRequestException('ABHA ID is already linked to another account');
    }

    // Update user's ABHA ID
    await this.prisma.user.update({
      where: { id: userId },
      data: { abhaId },
    });

    // Create or update ABHA profile
    let profile = await this.prisma.aBHAProfile.findUnique({
      where: { abhaId },
    });

    if (!profile) {
      profile = await this.prisma.aBHAProfile.create({
        data: {
          userId,
          abhaId,
          phoneNumber,
          verified: false,
        },
      });
    }

    return {
      abhaId: profile.abhaId,
      phoneNumber: profile.phoneNumber,
      status: profile.verified ? 'ACTIVE' : 'PENDING_VERIFICATION',
    };
  }

  /**
   * Get ABHA profile
   */
  async getProfile(userId: string): Promise<ABHAProfile> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { abhaProfile: true },
    });

    if (!user || !user.abhaId) {
      throw new NotFoundException('ABHA profile not found. Please link your ABHA ID first.');
    }

    const profile = await this.prisma.aBHAProfile.findUnique({
      where: { abhaId: user.abhaId },
    });

    if (!profile) {
      throw new NotFoundException('ABHA profile not found');
    }

    return {
      abhaId: profile.abhaId,
      phoneNumber: profile.phoneNumber,
      status: profile.verified ? 'ACTIVE' : 'PENDING_VERIFICATION',
    };
  }

  /**
   * Verify ABHA ID
   */
  async verifyAbhaId(abhaId: string, otp: string): Promise<{ verified: boolean }> {
    // In production, this would verify with ABDM API using OTP
    // For now, we simulate verification

    if (otp.length !== 6) {
      throw new BadRequestException('Invalid OTP format');
    }

    // Update profile verification status
    await this.prisma.aBHAProfile.update({
      where: { abhaId },
      data: { verified: true },
    });

    return { verified: true };
  }

  /**
   * Get consent requests
   */
  async getConsentRequests(userId: string): Promise<ConsentRequest[]> {
    // This would fetch from ABDM gateway in production
    return [];
  }

  /**
   * Grant consent to healthcare provider
   */
  async grantConsent(userId: string, hipId: string, purpose: string, validityDays: number): Promise<{ consentId: string }> {
    // In production, this would call ABDM consent API
    const consentId = `CONSENT${Date.now()}${Math.random().toString(36).substr(2, 9).toUpperCase()}`;
    return { consentId };
  }

  /**
   * Revoke consent
   */
  async revokeConsent(userId: string, consentId: string): Promise<{ success: boolean }> {
    // In production, this would call ABDM consent API
    return { success: true };
  }

  /**
   * Sync health records from ABHA
   */
  async syncHealthRecords(userId: string): Promise<{ records: HealthRecord[] }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { abhaProfile: true },
    });

    if (!user || !user.abhaProfile) {
      throw new NotFoundException('ABHA profile not found');
    }

    // In production, this would call ABDM health records API
    // For now, return existing records from database
    const records = await this.prisma.healthRecord.findMany({
      where: { abhaProfileId: user.abhaProfile.id },
      orderBy: { createdAt: 'desc' },
    });

    return {
      records: records.map(r => ({
        id: r.id,
        type: r.type,
        title: r.title,
        description: r.description || undefined,
        date: r.createdAt,
        fileUrl: r.fileUrl || undefined,
      })),
    };
  }

  /**
   * Get health record timeline
   */
  async getHealthRecordTimeline(userId: string): Promise<{ timeline: any }> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const records = await this.prisma.medicalRecord.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        description: true,
        type: true,
        source: true,
        createdAt: true,
      },
    });

    // Group by date
    const timeline = records.reduce((acc, record) => {
      const date = record.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(record);
      return acc;
    }, {} as Record<string, typeof records>);

    return { timeline };
  }

  /**
   * Search healthcare providers
   */
  async searchHealthcareProviders(filters: {
    type?: string;
    city?: string;
    state?: string;
    specialty?: string;
  }): Promise<Array<{ hipId: string; name: string; type: string; address: string }>> {
    // This would search ABDM HIEs in production
    return [];
  }
}
