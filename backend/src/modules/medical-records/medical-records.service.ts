import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class MedicalRecordsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    userId: string;
    title: string;
    description?: string;
    type: string;
    source?: string;
    fileUrl?: string;
    metadata?: any;
    relatedRecordId?: string;
  }) {
    const record = await this.prisma.medicalRecord.create({
      data: {
        userId: data.userId,
        title: data.title,
        description: data.description,
        type: data.type,
        source: data.source,
        fileUrl: data.fileUrl,
        metadata: data.metadata,
        relatedRecordId: data.relatedRecordId,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return record;
  }

  async findByUserId(userId: string, filters?: {
    type?: string;
    page?: number;
    limit?: number;
    startDate?: Date;
    endDate?: Date;
  }) {
    const where: any = { userId };
    if (filters?.type) where.type = filters.type;
    if (filters?.startDate || filters?.endDate) {
      where.createdAt = {};
      if (filters.startDate) where.createdAt.gte = filters.startDate;
      if (filters.endDate) where.createdAt.lte = filters.endDate;
    }

    const page = filters?.page || 1;
    const limit = filters?.limit || 20;
    const skip = (page - 1) * limit;

    const [records, total] = await Promise.all([
      this.prisma.medicalRecord.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.medicalRecord.count({ where }),
    ]);

    return {
      records,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const record = await this.prisma.medicalRecord.findUnique({
      where: { id },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    if (!record) {
      throw new NotFoundException('Medical record not found');
    }

    return record;
  }

  async update(id: string, data: any) {
    const record = await this.prisma.medicalRecord.update({
      where: { id },
      data,
    });
    return record;
  }

  async delete(id: string) {
    await this.prisma.medicalRecord.delete({ where: { id } });
    return { message: 'Medical record deleted successfully' };
  }

  async getTimeline(userId: string) {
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
        metadata: true,
      },
    });

    // Group records by date for timeline view
    const timeline = records.reduce((acc, record) => {
      const date = record.createdAt.toISOString().split('T')[0];
      if (!acc[date]) {
        acc[date] = [];
      }
      acc[date].push(record);
      return acc;
    }, {} as Record<string, typeof records>);

    return { timeline, records };
  }

  async getSummary(userId: string) {
    const [totalRecords, recordsByType] = await Promise.all([
      this.prisma.medicalRecord.count({ where: { userId } }),
      this.prisma.medicalRecord.groupBy({
        by: ['type'],
        where: { userId },
        _count: { id: true },
      }),
    ]);

    const prescriptions = await this.prisma.prescription.findMany({
      where: { userId },
      include: { doctor: { select: { id: true, user: { select: { name: true } } } } },
      orderBy: { createdAt: 'desc' },
      take: 5,
    });

    return {
      totalRecords,
      recordsByType: recordsByType.map(r => ({ type: r.type, count: r._count.id })),
      recentPrescriptions: prescriptions,
    };
  }
}
