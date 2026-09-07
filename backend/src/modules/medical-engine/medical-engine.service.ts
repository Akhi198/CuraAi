import { Injectable, BadRequestException } from '@nestjs/common';
import { TranslationService } from '../translation/translation.service';
import { SpecialistType } from '@prisma/client';

export interface MedicalAssessment {
  symptoms: string[];
  possibleConditions: Array<{
    name: string;
    probability: number;
    description: string;
  }>;
  confidenceScore: number;
  riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  recommendedSpecialist: SpecialistType;
  recommendedTests: string[];
  disclaimer: string;
  followUpQuestions?: string[];
  language: string;
  originalLanguage: string;
}

export interface SymptomExtractionResult {
  symptoms: string[];
  duration?: string;
  severity?: 'MILD' | 'MODERATE' | 'SEVERE';
  age?: number;
  gender?: string;
  medicalHistory?: string[];
  medications?: string[];
  allergies?: string[];
}

@Injectable()
export class MedicalEngineService {
  constructor(private translationService: TranslationService) {}

  /**
   * Extract symptoms from user input using pattern matching
   * In production, this would use a sophisticated NLP model or medical LLM
   */
  async extractSymptoms(
    userMessage: string,
    conversationHistory: Array<{ role: string; content: string }> = []
  ): Promise<SymptomExtractionResult> {
    // Detect the original language
    const originalLanguage = await this.translationService.detectLanguage(userMessage);

    // Translate to English for analysis
    const englishMessage = originalLanguage !== 'en'
      ? await this.translationService.translate(userMessage, 'en', originalLanguage)
      : userMessage;

    // Extract symptoms using pattern matching
    const symptomPatterns: { [key: string]: RegExp[] } = {
      fever: [/fever|high temperature|temperature|hot/i, /\b\d+°/i, /\b\d+ degrees/i],
      cough: [/cough|coughing/i],
      cold: [/cold|runny nose|sneezing/i, /runny nose|nasal/i],
      headache: [/headache|head pain|migraine/i, /head hurts/i],
      body_ache: [/body ache|body pain|aches/i, /muscle pain/i, /joint pain/i],
      fatigue: [/tired|fatigue|exhausted/i, /weakness/i],
      breathing: [/breath|breathing difficulty|short of breath/i, /dyspnea/i],
      nausea: [/nausea|vomiting|throw up|feel sick/i],
      diarrhea: [/diarrhea|loose stools|watery stool/i],
      abdominal_pain: [/stomach|abdominal|belly/i, /tummy/i],
      sore_throat: [/sore throat|throat pain/i, /throat/i],
      chest_pain: [/chest pain|chest hurts/i, /chest pressure/i],
      dizziness: [/dizzy|dizziness|lightheaded/i],
      skin: [/rash|skin|itching|allergic/i],
    };

    const extractedSymptoms: string[] = [];
    Object.entries(symptomPatterns).forEach(([symptom, patterns]) => {
      if (patterns.some(p => p.test(englishMessage))) {
        extractedSymptoms.push(symptom);
      }
    });

    // Extract additional info from conversation
    const allText = [
      englishMessage,
      ...conversationHistory.map(m => m.content)
    ].join(' ');

    // Extract duration
    const durationMatch = allText.match(/(\d+)\s*(day|days|week|weeks|month|months|year|years)/i);
    const duration = durationMatch ? `${durationMatch[1]} ${durationMatch[2]}` : undefined;

    // Extract age
    const ageMatch = allText.match(/(?:i am|i'm|im)\s*(\d+)\s*(?:years old|yrs|y\.o\.)/i);
    const age = ageMatch ? parseInt(ageMatch[1]) : undefined;

    // Extract severity
    let severity: 'MILD' | 'MODERATE' | 'SEVERE' | undefined;
    if (/severe|terrible|unbearable|worst/i.test(allText)) severity = 'SEVERE';
    else if (/moderate|uncomfortable/i.test(allText)) severity = 'MODERATE';
    else if (/mild|slight|bit/i.test(allText)) severity = 'MILD';

    // Extract medical history
    const medicalHistory: string[] = [];
    if (/diabetes|diabetic/i.test(allText)) medicalHistory.push('diabetes');
    if (/hypertension|high blood pressure|bp/i.test(allText)) medicalHistory.push('hypertension');
    if (/asthma/i.test(allText)) medicalHistory.push('asthma');
    if (/heart|cardiac/i.test(allText)) medicalHistory.push('heart disease');

    // Extract allergies
    const allergies: string[] = [];
    if (/allergy|allergic/i.test(allText)) {
      const allergyMatch = allText.match(/allergic to ([^.,;]+)/i);
      if (allergyMatch) allergies.push(allergyMatch[1].trim());
    }

    return {
      symptoms: extractedSymptoms.length > 0 ? extractedSymptoms : ['general_symptoms'],
      duration,
      severity,
      age,
      gender: this.extractGender(allText),
      medicalHistory: medicalHistory.length > 0 ? medicalHistory : undefined,
      allergies: allergies.length > 0 ? allergies : undefined,
    };
  }

  /**
   * Generate follow-up questions based on current symptoms
   */
  generateFollowUpQuestions(
    extraction: SymptomExtractionResult,
    conversationHistory: Array<{ role: string; content: string }> = []
  ): string[] {
    const askedQuestions = conversationHistory
      .filter(m => m.role === 'assistant')
      .map(m => m.content.toLowerCase());

    const allQuestions: string[] = [];

    // Age question (if not asked)
    if (!extraction.age && !askedQuestions.some(q => q.includes('how old') || q.includes('age'))) {
      allQuestions.push('How old are you?');
    }

    // Duration question
    if (!extraction.duration && !askedQuestions.some(q => q.includes('long') || q.includes('when'))) {
      allQuestions.push('How long have you been experiencing these symptoms?');
    }

    // Symptom-specific questions
    if (extraction.symptoms.includes('fever') && !askedQuestions.some(q => q.includes('temperature'))) {
      allQuestions.push('What is your current temperature if you have measured it?');
    }

    if (extraction.symptoms.includes('cough') && !askedQuestions.some(q => q.includes('dry or wet'))) {
      allQuestions.push('Is your cough dry or are you producing phlegm?');
    }

    if (extraction.symptoms.includes('breathing') && !askedQuestions.some(q => q.includes('breath'))) {
      allQuestions.push('Do you have any difficulty breathing right now?');
    }

    if (extraction.symptoms.includes('body_ache') && !askedQuestions.some(q => q.includes('body'))) {
      allQuestions.push('Where in your body do you feel the most pain?');
    }

    // Medical history
    if (!extraction.medicalHistory && !askedQuestions.some(q => q.includes('diabetes'))) {
      allQuestions.push('Do you have any medical conditions like diabetes, hypertension, or asthma?');
    }

    // Allergies
    if (!extraction.allergies && !askedQuestions.some(q => q.includes('allerg'))) {
      allQuestions.push('Do you have any known allergies to medications or foods?');
    }

    // Medications
    if (!askedQuestions.some(q => q.includes('medication'))) {
      allQuestions.push('Are you currently taking any medications?');
    }

    return allQuestions.slice(0, 1); // Return only 1 question at a time
  }

  /**
   * Generate medical assessment based on extracted symptoms
   */
  async generateAssessment(
    extraction: SymptomExtractionResult,
    targetLanguage: string = 'en'
  ): Promise<MedicalAssessment> {
    // Detect the original language of the conversation
    const originalLanguage = targetLanguage;

    // Determine risk level based on symptoms
    const riskLevel = this.determineRiskLevel(extraction);

    // Identify possible conditions
    const possibleConditions = await this.identifyConditions(extraction);

    // Determine recommended specialist
    const recommendedSpecialist = this.determineSpecialist(extraction);

    // Recommend tests
    const recommendedTests = this.recommendTests(extraction);

    // Calculate confidence score
    const confidenceScore = this.calculateConfidenceScore(extraction, possibleConditions);

    const disclaimer = 'This is an AI-assisted health assessment based on the symptoms you described. ' +
      'It is NOT a confirmed medical diagnosis. ' +
      'Please consult a qualified healthcare professional for proper diagnosis and treatment. ' +
      'If you are experiencing a medical emergency, please call your local emergency number immediately.';

    // Translate results if target language is not English
    let translatedConditions = possibleConditions;
    if (targetLanguage !== 'en') {
      translatedConditions = await Promise.all(
        possibleConditions.map(async (condition) => ({
          ...condition,
          description: await this.translationService.translate(condition.description, targetLanguage, 'en'),
        }))
      );
    }

    return {
      symptoms: extraction.symptoms,
      possibleConditions: translatedConditions,
      confidenceScore,
      riskLevel,
      recommendedSpecialist,
      recommendedTests,
      disclaimer,
      language: targetLanguage,
      originalLanguage,
    };
  }

  private determineRiskLevel(extraction: SymptomExtractionResult): 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' {
    const criticalSymptoms = ['chest_pain', 'breathing'];
    const highRiskSymptoms = ['fever', 'severe', 'vomiting'];

    if (extraction.symptoms.some(s => criticalSymptoms.includes(s)) && extraction.severity === 'SEVERE') {
      return 'CRITICAL';
    }
    if (extraction.symptoms.some(s => criticalSymptoms.includes(s))) {
      return 'HIGH';
    }
    if (extraction.symptoms.some(s => highRiskSymptoms.includes(s)) || extraction.severity === 'SEVERE') {
      return 'MEDIUM';
    }
    return 'LOW';
  }

  private async identifyConditions(extraction: SymptomExtractionResult): Promise<Array<{name: string; probability: number; description: string}>> {
    const conditions: Array<{name: string; probability: number; description: string}> = [];

    // Pattern matching for common conditions
    if (extraction.symptoms.includes('fever') && extraction.symptoms.includes('cough')) {
      conditions.push({
        name: 'Common Cold / Upper Respiratory Infection',
        probability: 0.75,
        description: 'A viral infection affecting the nose and throat, usually harmless and resolves within 7-10 days.',
      });
      conditions.push({
        name: 'Influenza (Flu)',
        probability: 0.65,
        description: 'A contagious respiratory illness caused by influenza viruses, more severe than common cold.',
      });
    }

    if (extraction.symptoms.includes('fever') && extraction.symptoms.includes('body_ache')) {
      conditions.push({
        name: 'Viral Fever',
        probability: 0.70,
        description: 'A fever caused by viral infection, often accompanied by body aches and fatigue.',
      });
    }

    if (extraction.symptoms.includes('fever') && extraction.symptoms.includes('headache')) {
      conditions.push({
        name: 'Dengue Fever',
        probability: 0.45,
        description: 'A mosquito-borne viral infection causing flu-like symptoms. Seek medical attention.',
      });
    }

    if (extraction.symptoms.includes('breathing') && extraction.medicalHistory?.includes('asthma')) {
      conditions.push({
        name: 'Asthma Exacerbation',
        probability: 0.80,
        description: 'Worsening of asthma symptoms requiring immediate medical attention.',
      });
    }

    if (extraction.symptoms.includes('chest_pain')) {
      conditions.push({
        name: 'Cardiac Issue',
        probability: 0.50,
        description: 'Chest pain can indicate various cardiac conditions requiring immediate evaluation.',
      });
    }

    if (extraction.symptoms.includes('sore_throat') && extraction.symptoms.includes('fever')) {
      conditions.push({
        name: 'Strep Throat / Tonsillitis',
        probability: 0.60,
        description: 'Bacterial infection of the throat requiring antibiotic treatment.',
      });
    }

    if (extraction.symptoms.includes('headache') && !extraction.symptoms.includes('fever')) {
      conditions.push({
        name: 'Tension Headache',
        probability: 0.65,
        description: 'Common type of headache often related to stress, poor posture, or eye strain.',
      });
      conditions.push({
        name: 'Migraine',
        probability: 0.40,
        description: 'Recurring headache that can cause throbbing pain, often accompanied by nausea.',
      });
    }

    if (extraction.symptoms.includes('abdominal_pain')) {
      conditions.push({
        name: 'Gastritis',
        probability: 0.55,
        description: 'Inflammation of the stomach lining, often caused by infection or medications.',
      });
    }

    // If no specific conditions identified, return general assessment
    if (conditions.length === 0) {
      conditions.push({
        name: 'General Health Concern',
        probability: 0.50,
        description: 'Based on the symptoms provided, a general medical consultation is recommended for proper evaluation.',
      });
    }

    // Sort by probability
    return conditions.sort((a, b) => b.probability - a.probability);
  }

  private determineSpecialist(extraction: SymptomExtractionResult): SpecialistType {
    if (extraction.symptoms.includes('chest_pain') || extraction.symptoms.includes('breathing')) {
      return 'CARDIOLOGIST';
    }
    if (extraction.symptoms.includes('headache') && extraction.severity === 'SEVERE') {
      return 'NEUROLOGIST';
    }
    if (extraction.symptoms.includes('cough') || extraction.symptoms.includes('breathing')) {
      return 'PULMONOLOGIST';
    }
    if (extraction.symptoms.includes('skin')) {
      return 'DERMATOLOGIST';
    }
    if (extraction.symptoms.includes('abdominal_pain') || extraction.symptoms.includes('nausea')) {
      return 'GASTROENTEROLOGIST';
    }
    if (extraction.symptoms.includes('sore_throat')) {
      return 'OTORHINOLARYNGOLOGIST';
    }
    if (extraction.symptoms.includes('body_ache') && extraction.symptoms.includes('fever')) {
      return 'GENERAL_PRACTITIONER';
    }
    return 'GENERAL_PRACTITIONER';
  }

  private recommendTests(extraction: SymptomExtractionResult): string[] {
    const tests: string[] = [];

    if (extraction.symptoms.includes('fever')) {
      tests.push('Complete Blood Count (CBC)');
      tests.push('C-Reactive Protein (CRP)');
    }
    if (extraction.symptoms.includes('cough') || extraction.symptoms.includes('breathing')) {
      tests.push('Chest X-Ray');
      tests.push('Pulmonary Function Test');
    }
    if (extraction.symptoms.includes('chest_pain')) {
      tests.push('ECG / Echocardiogram');
      tests.push('Cardiac Enzymes');
    }
    if (extraction.symptoms.includes('headache')) {
      tests.push('CT Scan (if severe)');
      tests.push('Blood Pressure Measurement');
    }
    if (extraction.symptoms.includes('sore_throat')) {
      tests.push('Throat Swab Culture');
    }
    if (extraction.symptoms.includes('abdominal_pain')) {
      tests.push('Abdominal Ultrasound');
    }

    return tests.length > 0 ? tests : ['General Health Checkup'];
  }

  private calculateConfidenceScore(
    extraction: SymptomExtractionResult,
    conditions: Array<{ probability: number }>
  ): number {
    let score = 0.5; // Base confidence

    if (extraction.symptoms.length > 1) score += 0.1;
    if (extraction.duration) score += 0.1;
    if (extraction.severity) score += 0.1;
    if (extraction.medicalHistory && extraction.medicalHistory.length > 0) score += 0.1;
    if (extraction.age) score += 0.05;

    // Cap at 0.95 (never 100% certain)
    return Math.min(score, 0.95);
  }

  private extractGender(text: string): string | undefined {
    if (/\b(male|man|boy|gentleman)\b/i.test(text)) return 'male';
    if (/\b(female|woman|girl|lady)\b/i.test(text)) return 'female';
    return undefined;
  }
}