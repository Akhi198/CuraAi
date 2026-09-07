import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { SpecialistType, ConsultationType, AvailabilityStatus } from '@prisma/client';

@Injectable()
export class DoctorsService {
  constructor(private prisma: PrismaService) {}

  async findAll(filters: {
    specialization?: SpecialistType;
    availability?: AvailabilityStatus;
    city?: string;
    languages?: string[];
    consultationType?: ConsultationType;
    page?: number;
    limit?: number;
  }) {
    const { specialization, availability, city, languages, consultationType, page = 1, limit = 10 } = filters;

    const where: any = {};
    if (specialization) where.specialization = specialization;
    if (availability) where.availabilityStatus = availability;
    if (consultationType) where.consultationType = consultationType;
    if (languages && languages.length > 0) {
      where.languages = { hasSome: languages };
    }

    const skip = (page - 1) * limit;

    const [doctors, total] = await Promise.all([
      this.prisma.doctor.findMany({
        where,
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
              phoneNumber: true,
              dateOfBirth: true,
              gender: true,
              address: true,
            },
          },
          _count: { select: { appointments: true } },
        },
        skip,
        take: limit,
        orderBy: { rating: 'desc' },
      }),
      this.prisma.doctor.count({ where }),
    ]);

    return {
      doctors,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findById(id: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      include: {
        user: true,
        appointments: {
          where: { status: 'PENDING' },
          include: { patient: { select: { id: true, name: true, phoneNumber: true } } },
        },
        consultations: {
          orderBy: { startTime: 'desc' },
          take: 5,
        },
        _count: { select: { appointments: true, consultations: true } },
      },
    });

    if (!doctor) {
      throw new NotFoundException('Doctor not found');
    }

    return doctor;
  }

  async update(id: string, data: any) {
    const doctor = await this.prisma.doctor.update({
      where: { id },
      data,
    });
    return doctor;
  }

  async getAvailability(id: string) {
    const doctor = await this.prisma.doctor.findUnique({
      where: { id },
      select: { availabilityStatus: true, consultationType: true },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');
    return doctor;
  }

  async updateAvailability(id: string, status: AvailabilityStatus) {
    return await this.prisma.doctor.update({
      where: { id },
      data: { availabilityStatus: status },
    });
  }
}