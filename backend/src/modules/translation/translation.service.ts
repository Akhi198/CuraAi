import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { HttpService } from '@nestjs/axios';

export interface Language {
  code: string;
  name: string;
  nativeName: string;
}

export const SUPPORTED_LANGUAGES: Language[] = [
  { code: 'en', name: 'English', nativeName: 'English' },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
];

@Injectable()
export class TranslationService {
  private readonly provider: string;

  constructor(
    private configService: ConfigService,
    private httpService: HttpService,
  ) {
    this.provider = this.configService.get<string>('TRANSLATION_PROVIDER', 'libretranslate');
  }

  async translate(text: string, targetLang: string, sourceLang?: string): Promise<string> {
    if (!text) return text;
    if (!targetLang || targetLang === 'en') return text;

    switch (this.provider) {
      case 'google':
        return this.translateWithGoogle(text, targetLang, sourceLang);
      case 'azure':
        return this.translateWithAzure(text, targetLang, sourceLang);
      case 'libretranslate':
      default:
        return this.translateWithLibreTranslate(text, targetLang, sourceLang);
    }
  }

  async translateBatch(texts: string[], targetLang: string, sourceLang?: string): Promise<string[]> {
    if (!texts.length) return texts;
    if (!targetLang || targetLang === 'en') return texts;

    const results = await Promise.all(
      texts.map(text => this.translate(text, targetLang, sourceLang))
    );
    return results;
  }

  async detectLanguage(text: string): Promise<string> {
    // Simple language detection based on character patterns
    // In production, use a proper language detection library
    if (/[ఀ-౿]/.test(text)) return 'te'; // Telugu
    if (/[஀-௿]/.test(text)) return 'ta'; // Tamil
    if (/[ಀ-೿]/.test(text)) return 'kn'; // Kannada
    if (/[ഀ-ൿ]/.test(text)) return 'ml'; // Malayalam
    if (/[ऀ-ॿ]/.test(text)) return 'hi'; // Hindi/Devanagari
    if (/[਀-੿]/.test(text)) return 'pa'; // Punjabi/Gurmukhi
    if (/[઀-૿]/.test(text)) return 'gu'; // Gujarati
    if (/[ঀ-৿]/.test(text)) return 'bn'; // Bengali
    if (/[ऀ-ॿ]/.test(text)) return 'mr'; // Marathi (uses Devanagari)

    return 'en';
  }

  getSupportedLanguages(): Language[] {
    return SUPPORTED_LANGUAGES;
  }

  private async translateWithLibreTranslate(
    text: string,
    targetLang: string,
    sourceLang?: string,
  ): Promise<string> {
    const url = this.configService.get<string>('LIBRETRANSLATE_URL', 'https://libretranslate.com');

    try {
      const response = await this.httpService.post(`${url}/translate`, {
        q: text,
        source: sourceLang || 'auto',
        target: targetLang,
        format: 'text',
      }).toPromise();

      return (response?.data as any)?.translatedText || text;
    } catch (error) {
      console.error('LibreTranslate error:', error.message);
      return text; // Fallback to original text
    }
  }

  private async translateWithGoogle(
    text: string,
    targetLang: string,
    sourceLang?: string,
  ): Promise<string> {
    const apiKey = this.configService.get<string>('GOOGLE_TRANSLATE_API_KEY');

    if (!apiKey) {
      throw new BadRequestException('Google Translate API key not configured');
    }

    try {
      const response = await this.httpService.post(
        `https://translation.googleapis.com/language/translate/v2?key=${apiKey}`,
        {
          q: text,
          target: targetLang,
          source: sourceLang,
          format: 'text',
        }
      ).toPromise();

      return response?.data?.data?.translations?.[0]?.translatedText || text;
    } catch (error) {
      console.error('Google Translate error:', error.message);
      return text;
    }
  }

  private async translateWithAzure(
    text: string,
    targetLang: string,
    sourceLang?: string,
  ): Promise<string> {
    const key = this.configService.get<string>('AZURE_TRANSLATOR_KEY');
    const endpoint = this.configService.get<string>('AZURE_TRANSLATOR_ENDPOINT');
    const region = this.configService.get<string>('AZURE_TRANSLATOR_REGION');

    if (!key || !endpoint) {
      throw new BadRequestException('Azure Translator not configured');
    }

    try {
      const response = await this.httpService.post(
        `${endpoint}/translate?api-version=3.0&to=${targetLang}`,
        [{ Text: text }],
        {
          headers: {
            'Ocp-Apim-Subscription-Key': key,
            'Ocp-Apim-Subscription-Region': region,
            'Content-Type': 'application/json',
          },
        }
      ).toPromise();

      return (response?.data as any)?.[0]?.translations?.[0]?.text || text;
    } catch (error) {
      console.error('Azure Translator error:', error.message);
      return text;
    }
  }
}
