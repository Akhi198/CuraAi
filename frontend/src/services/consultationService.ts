import api from './api';
import type {
  ConversationWithMessages,
  SymptomExtractionResult,
  MedicalAssessment,
  ConversationMessage,
} from '../types';

export const consultationService = {
  async extractSymptoms(
    message: string,
    conversationHistory: Array<{ role: string; content: string }> = []
  ): Promise<SymptomExtractionResult> {
    const response = await api.post<SymptomExtractionResult>('/medical-engine/extract-symptoms', {
      message,
      conversationHistory,
    });
    return response.data;
  },

  async generateFollowUpQuestions(
    extraction: SymptomExtractionResult,
    conversationHistory: Array<{ role: string; content: string }> = []
  ): Promise<{ questions: string[] }> {
    const response = await api.post<{ questions: string[] }>('/medical-engine/generate-questions', {
      extraction,
      conversationHistory,
    });
    return response.data;
  },

  async generateAssessment(
    extraction: SymptomExtractionResult,
    targetLanguage: string = 'en'
  ): Promise<MedicalAssessment> {
    const response = await api.post<MedicalAssessment>('/medical-engine/assess', {
      extraction,
      targetLanguage,
    });
    return response.data;
  },

  async translateText(
    text: string,
    targetLanguage: string,
    sourceLanguage?: string
  ): Promise<{ translatedText: string; targetLanguage: string; sourceLanguage?: string }> {
    const response = await api.post('/translation/translate', {
      text,
      targetLanguage,
      sourceLanguage,
    });
    return response.data;
  },

  async detectLanguage(text: string): Promise<{ detectedLanguage: { code: string; name: string; nativeName: string } }> {
    const response = await api.post('/translation/detect', { text });
    return response.data;
  },

  async getSupportedLanguages(): Promise<Array<{ code: string; name: string; nativeName: string }>> {
    const response = await api.get('/translation/languages');
    return response.data;
  },
};
