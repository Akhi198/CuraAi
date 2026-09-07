import { Injectable, NotFoundException, BadRequestException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../../database/prisma.service';
import { AppointmentStatus, ConsultationType } from '@prisma/client';

@Injectable()
export class AppointmentsService {
  constructor(private prisma: PrismaService) {}

  async create(data: {
    patientId: string;
    doctorId: string;
    appointmentType: ConsultationType;
    startTime: Date;
    endTime: Date;
    reason?: string;
    symptoms?: string;
  }) {
    // Check if patient exists
    const patient = await this.prisma.user.findUnique({
      where: { id: data.patientId },
    });
    if (!patient) throw new NotFoundException('Patient not found');

    // Check if doctor exists
    const doctor = await this.prisma.doctor.findUnique({
      where: { id: data.doctorId },
    });
    if (!doctor) throw new NotFoundException('Doctor not found');

    // Check for time conflicts with existing appointments
    const conflict = await this.prisma.appointment.findFirst({
      where: {
        doctorId: data.doctorId,
        OR: [
          {
            startTime: { lte: data.startTime },
            endTime: { gt: data.startTime },
          },
          {
            startTime: { lt: data.endTime },
            endTime: { gte: data.endTime },
          },
          {
            startTime: { gte: data.startTime },
            endTime: { lte: data.endTime },
          },
        ],
        status: {
          in: ['PENDING', 'CONFIRMED'],
        },
      },
    });

    if (conflict) {
      throw new ConflictException('Time slot is not available');
    }

    const appointment = await this.prisma.appointment.create({
      data: {
        patientId: data.patientId,
        doctorId: data.doctorId,
        appointmentType: data.appointmentType,
        startTime: data.startTime,
        endTime: data.endTime,
        reason: data.reason,
        symptoms: data.symptoms,
        status: 'PENDING',
      },
      include: {
        patient: { select: { id: true, name: true, email: true, phoneNumber: true } },
        doctor: {
          select: {
            id: true,
            specialization: true,
            fees: true,
            hospitalName: true,
            rating: true,
            user: { select: { name: true } },
          },
        },
      },
    });

    return appointment;
  }

  async findById(id: string) {
    const appointment = await this.prisma.appointment.findUnique({
      where: { id },
      include: {
        patient: { select: { id: true, name: true, email: true, phoneNumber: true } },
        doctor: {
          select: {
            id: true,
            specialization: true,
            fees: true,
            hospitalName: true,
            rating: true,
            user: { select: { name: true } },
          },
        },
      },
    });

    if (!appointment) {
      throw new NotFoundException('Appointment not found');
    }

    return appointment;
  }

  async findByPatientId(patientId: string, filters?: {
    status?: AppointmentStatus;
    page?: number;
    limit?: number;
  }) {
    const where: any = { patientId };
    if (filters?.status) where.status = filters.status;

    const limit = filters?.limit || 10;
    const page = filters?.page || 1;

    const [appointments, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        include: {
          doctor: {
            select: {
              id: true,
              specialization: true,
              fees: true,
              hospitalName: true,
              rating: true,
              user: { select: { name: true } },
            },
          },
        },
        orderBy: { startTime: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      appointments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async findByDoctorId(doctorId: string, filters?: {
    status?: AppointmentStatus;
    page?: number;
    limit?: number;
  }) {
    const where: any = { doctorId };
    if (filters?.status) where.status = filters.status;

    const limit = filters?.limit || 10;
    const page = filters?.page || 1;

    const [appointments, total] = await Promise.all([
      this.prisma.appointment.findMany({
        where,
        include: {
          patient: { select: { id: true, name: true, email: true, phoneNumber: true } },
        },
        orderBy: { startTime: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
      }),
      this.prisma.appointment.count({ where }),
    ]);

    return {
      appointments,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  }

  async update(id: string, data: any) {
    const appointment = await this.prisma.appointment.update({
      where: { id },
      data,
      include: {
        patient: { select: { id: true, name: true, email: true, phoneNumber: true } },
        doctor: {
          select: {
            id: true,
            specialization: true,
            fees: true,
            hospitalName: true,
            rating: true,
            user: { select: { name: true } },
          },
        },
      },
    });
    return appointment;
  }

  async cancel(id: string, reason?: string) {
    return await this.prisma.appointment.update({
      where: { id },
      data: {
        status: 'CANCELLED',
        cancelledAt: new Date(),
        cancelledReason: reason,
      },
    });
  }

  async confirm(id: string) {
    return await this.prisma.appointment.update({
      where: { id },
      data: { status: 'CONFIRMED' },
    });
  }

  async complete(id: string) {
    return await this.prisma.appointment.update({
      where: { id },
      data: { status: 'COMPLETED' },
    });
  }

  async markNoShow(id: string) {
    return await this.prisma.appointment.update({
      where: { id },
      data: { status: 'NO_SHOW' },
    });
  }
}