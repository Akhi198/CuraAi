import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Query,
  Body,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppointmentsService } from './appointments.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { AppointmentStatus, ConsultationType } from '@prisma/client';
import { ResponseInterceptorImpl } from '../../common/interceptors/response.interceptor';

@ApiTags('appointments')
@Controller('appointments')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@UseInterceptors(new ResponseInterceptorImpl<any>())
export class AppointmentsController {
  constructor(private readonly appointmentsService: AppointmentsService) {}

  @Post()
  @ApiOperation({ summary: 'Book a new appointment' })
  async create(@Body() body: {
    doctorId: string;
    appointmentType: ConsultationType;
    startTime: string;
    endTime: string;
    reason?: string;
    symptoms?: string;
  }, @Req() req: any) {
    return await this.appointmentsService.create({
      patientId: req.user.id,
      doctorId: body.doctorId,
      appointmentType: body.appointmentType,
      startTime: new Date(body.startTime),
      endTime: new Date(body.endTime),
      reason: body.reason,
      symptoms: body.symptoms,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get appointments for current user' })
  async findAll(
    @Req() req: any,
    @Query('status') status?: AppointmentStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.appointmentsService.findByPatientId(req.user.id, { status, page, limit });
  }

  @Get('doctor')
  @ApiOperation({ summary: 'Get appointments for current doctor' })
  async findByDoctor(
    @Req() req: any,
    @Query('status') status?: AppointmentStatus,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    // First, find the doctor profile for this user
    // This would need proper implementation based on user role
    return { appointments: [], total: 0, page: 1, limit: 10, totalPages: 0 };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get appointment by ID' })
  async findById(@Param('id') id: string, @Req() req: any) {
    const appointment = await this.appointmentsService.findById(id);
    // Verify the user has access to this appointment
    if (appointment.patientId !== req.user.id && appointment.doctorId !== req.user.doctorId) {
      throw new Error('Unauthorized access to appointment');
    }
    return appointment;
  }

  @Patch(':id/cancel')
  @ApiOperation({ summary: 'Cancel an appointment' })
  async cancel(@Param('id') id: string, @Req() req: any, @Body('reason') reason?: string) {
    const appointment = await this.appointmentsService.findById(id);
    if (appointment.patientId !== req.user.id) {
      throw new Error('Only the patient can cancel the appointment');
    }
    return await this.appointmentsService.cancel(id, reason);
  }

  @Patch(':id/confirm')
  @ApiOperation({ summary: 'Confirm an appointment (doctor only)' })
  async confirm(@Param('id') id: string) {
    return await this.appointmentsService.confirm(id);
  }

  @Patch(':id/complete')
  @ApiOperation({ summary: 'Mark appointment as completed' })
  async complete(@Param('id') id: string) {
    return await this.appointmentsService.complete(id);
  }

  @Patch(':id/no-show')
  @ApiOperation({ summary: 'Mark patient as no-show' })
  async markNoShow(@Param('id') id: string) {
    return await this.appointmentsService.markNoShow(id);
  }
}
