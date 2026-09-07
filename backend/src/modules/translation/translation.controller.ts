import { Controller, Get, Post, Body, Query, UseInterceptors } from '@nestjs/common';
import { ApiOperation, ApiTags } from '@nestjs/swagger';
import { TranslationService, SUPPORTED_LANGUAGES } from './translation.service';
import { ResponseInterceptorImpl } from '../../common/interceptors/response.interceptor';

@ApiTags('translation')
@Controller('translation')
@UseInterceptors(new ResponseInterceptorImpl<any>())
export class TranslationController {
  constructor(private readonly translationService: TranslationService) {}

  @Get('languages')
  @ApiOperation({ summary: 'Get all supported languages' })
  getLanguages() {
    return this.translationService.getSupportedLanguages();
  }

  @Post('translate')
  @ApiOperation({ summary: 'Translate text to target language' })
  async translate(@Body() body: {
    text: string;
    targetLanguage: string;
    sourceLanguage?: string;
  }) {
    return {
      translatedText: await this.translationService.translate(
        body.text,
        body.targetLanguage,
        body.sourceLanguage,
      ),
      sourceLanguage: body.sourceLanguage,
      targetLanguage: body.targetLanguage,
    };
  }

  @Post('translate-batch')
  @ApiOperation({ summary: 'Translate multiple texts' })
  async translateBatch(@Body() body: {
    texts: string[];
    targetLanguage: string;
    sourceLanguage?: string;
  }) {
    const translated = await this.translationService.translateBatch(
      body.texts,
      body.targetLanguage,
      body.sourceLanguage,
    );
    return { translatedTexts: translated, targetLanguage: body.targetLanguage };
  }

  @Post('detect')
  @ApiOperation({ summary: 'Detect language of given text' })
  async detectLanguage(@Body('text') text: string) {
    const detectedCode = await this.translationService.detectLanguage(text);
    const language = SUPPORTED_LANGUAGES.find(l => l.code === detectedCode);
    return {
      detectedLanguage: language || { code: detectedCode, name: 'Unknown', nativeName: 'Unknown' },
    };
  }
}
