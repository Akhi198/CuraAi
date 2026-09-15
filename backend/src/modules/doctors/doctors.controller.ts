import {
  Controller,
  Get,
  Patch,
  Query,
  Param,
  UseGuards,
  Body,
  Post,
  UseInterceptors,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags, ApiQuery } from '@nestjs/swagger';
import { DoctorsService } from './doctors.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { SpecialistType, AvailabilityStatus } from '@prisma/client';
import { ResponseInterceptorImpl } from '../../common/interceptors/response.interceptor';

@ApiTags('doctors')
@Controller('doctors')
@UseInterceptors(new ResponseInterceptorImpl<any>())
export class DoctorsController {
  constructor(private readonly doctorsService: DoctorsService) {}

  @Get()
  @ApiOperation({ summary: 'Get all doctors with filtering' })
  async findAll(
    @Query('specialization') specialization?: SpecialistType,
    @Query('availability') availability?: AvailabilityStatus,
    @Query('city') city?: string,
    @Query('languages') languages?: string,
    @Query('consultationType') consultationType?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
  ) {
    return await this.doctorsService.findAll({
      specialization,
      availability,
      city,
      languages: languages ? languages.split(',') : undefined,
      consultationType: consultationType as any,
      page: page ? parseInt(String(page)) : 1,
      limit: limit ? parseInt(String(limit)) : 10,
    });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get doctor details by ID' })
  async findById(@Param('id') id: string) {
    return await this.doctorsService.findById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get('availability/:id')
  @ApiOperation({ summary: 'Get doctor availability' })
  async getAvailability(@Param('id') id: string) {
    return await this.doctorsService.getAvailability(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Patch(':id/availability')
  @ApiOperation({ summary: 'Update doctor availability' })
  async updateAvailability(@Param('id') id: string, @Body('status') status: AvailabilityStatus) {
    return await this.doctorsService.updateAvailability(id, status);
  }
}
