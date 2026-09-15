import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Param,
  Query,
  Body,
  UseGuards,
  UseInterceptors,
  Req,
} from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { MedicalRecordsService } from './medical-records.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ResponseInterceptorImpl } from '../../common/interceptors/response.interceptor';

@ApiTags('medical-records')
@Controller('medical-records')
@UseGuards(JwtAuthGuard)
@ApiBearerAuth()
@UseInterceptors(new ResponseInterceptorImpl<any>())
export class MedicalRecordsController {
  constructor(private readonly medicalRecordsService: MedicalRecordsService) {}

  @Post()
  @ApiOperation({ summary: 'Create a new medical record' })
  async create(@Body() body: {
    title: string;
    description?: string;
    type: string;
    source?: string;
    fileUrl?: string;
    metadata?: any;
    relatedRecordId?: string;
  }, @Req() req: any) {
    return await this.medicalRecordsService.create({
      ...body,
      userId: req.user.id,
    });
  }

  @Get()
  @ApiOperation({ summary: 'Get all medical records for current user' })
  async findAll(
    @Req() req: any,
    @Query('type') type?: string,
    @Query('page') page?: number,
    @Query('limit') limit?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    return await this.medicalRecordsService.findByUserId(req.user.id, {
      type,
      page,
      limit,
      startDate: startDate ? new Date(startDate) : undefined,
      endDate: endDate ? new Date(endDate) : undefined,
    });
  }

  @Get('timeline')
  @ApiOperation({ summary: 'Get medical records timeline' })
  async getTimeline(@Req() req: any) {
    return await this.medicalRecordsService.getTimeline(req.user.id);
  }

  @Get('summary')
  @ApiOperation({ summary: 'Get medical records summary' })
  async getSummary(@Req() req: any) {
    return await this.medicalRecordsService.getSummary(req.user.id);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get medical record by ID' })
  async findById(@Param('id') id: string, @Req() req: any) {
    const record = await this.medicalRecordsService.findById(id);
    if (record.userId !== req.user.id) {
      throw new Error('Unauthorized access to medical record');
    }
    return record;
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update medical record' })
  async update(@Param('id') id: string, @Body() body: any, @Req() req: any) {
    const record = await this.medicalRecordsService.findById(id);
    if (record.userId !== req.user.id) {
      throw new Error('Unauthorized access to medical record');
    }
    return await this.medicalRecordsService.update(id, body);
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete medical record' })
  async delete(@Param('id') id: string, @Req() req: any) {
    const record = await this.medicalRecordsService.findById(id);
    if (record.userId !== req.user.id) {
      throw new Error('Unauthorized access to medical record');
    }
    return await this.medicalRecordsService.delete(id);
  }
}
