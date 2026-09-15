import { Controller, Post, Body, Get, Query, UseGuards, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { MedicalEngineService } from './medical-engine.service';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { ResponseInterceptorImpl } from '../../common/interceptors/response.interceptor';

@ApiTags('medical-engine')
@Controller('medical-engine')
@UseInterceptors(new ResponseInterceptorImpl<any>())
export class MedicalEngineController {
  constructor(private readonly medicalEngineService: MedicalEngineService) {}

  @Post('extract-symptoms')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Extract symptoms from user message' })
  async extractSymptoms(@Body() body: {
    message: string;
    conversationHistory?: Array<{ role: string; content: string }>;
  }) {
    return await this.medicalEngineService.extractSymptoms(
      body.message,
      body.conversationHistory || []
    );
  }

  @Post('generate-questions')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Generate follow-up questions based on current symptoms' })
  async generateQuestions(@Body() body: {
    extraction: any;
    conversationHistory?: Array<{ role: string; content: string }>;
  }) {
    const questions = this.medicalEngineService.generateFollowUpQuestions(
      body.extraction,
      body.conversationHistory || []
    );
    return { questions };
  }

  @Post('assess')
  @UseGuards(JwtAuthGuard)
  @ApiOperation({ summary: 'Generate final medical assessment' })
  async generateAssessment(@Body() body: {
    extraction: any;
    targetLanguage?: string;
  }) {
    return await this.medicalEngineService.generateAssessment(
      body.extraction,
      body.targetLanguage || 'en'
    );
  }

  @Get('specializations')
  @ApiOperation({ summary: 'Get list of medical specializations' })
  getSpecializations() {
    return [
      { code: 'GENERAL_PRACTITIONER', name: 'General Practitioner' },
      { code: 'CARDIOLOGIST', name: 'Cardiologist' },
      { code: 'NEUROLOGIST', name: 'Neurologist' },
      { code: 'PULMONOLOGIST', name: 'Pulmonologist' },
      { code: 'DERMATOLOGIST', name: 'Dermatologist' },
      { code: 'ORTHOPEDIST', name: 'Orthopedist' },
      { code: 'PSYCHIATRIST', name: 'Psychiatrist' },
      { code: 'PEDIATRICIAN', name: 'Pediatrician' },
      { code: 'GYNAECOLOGIST', name: 'Gynecologist' },
      { code: 'OPHTHALMOLOGIST', name: 'Ophthalmologist' },
      { code: 'GASTROENTEROLOGIST', name: 'Gastroenterologist' },
      { code: 'ENDOCRINOLOGIST', name: 'Endocrinologist' },
    ];
  }
}
