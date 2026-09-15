import type { MedicalAssessment, SymptomExtractionResult, SpecialistType } from '../types';

interface SymptomPattern {
  name: string;
  patterns: RegExp[];
  weight: number;
}

const SYMPTOM_DEFINITIONS: SymptomPattern[] = [
  { name: 'fever', patterns: [/fever|high temperature|chills|burning up|pyrexia|\b\d{2,3}°|\b\d{2,3} degrees/i], weight: 1.0 },
  { name: 'cough', patterns: [/cough|coughing|hacking|dry cough|wet cough|phlegm|sputum/i], weight: 0.9 },
  { name: 'cold', patterns: [/cold|runny nose|sneezing|congestion|stuffy nose|blocked nose/i], weight: 0.8 },
  { name: 'headache', patterns: [/headache|head pain|throbbing head|migraine|head hurts/i], weight: 0.85 },
  { name: 'body_ache', patterns: [/body ache|body pain|muscle ache|myalgia|joint pain|soreness/i], weight: 0.8 },
  { name: 'fatigue', patterns: [/tired|fatigue|exhausted|lethargic|drained|weakness|no energy/i], weight: 0.7 },
  { name: 'breathing', patterns: [/shortness of breath|breathless|hard to breathe|breathing difficulty|dyspnea|wheezing|chest tight/i], weight: 1.2 },
  { name: 'chest_pain', patterns: [/chest pain|chest pressure|tightness in chest|angina|hurts in my chest/i], weight: 1.3 },
  { name: 'nausea', patterns: [/nausea|vomiting|puking|throw up|queasy|feel sick to stomach/i], weight: 0.8 },
  { name: 'diarrhea', patterns: [/diarrhea|loose motion|loose stools|watery stool/i], weight: 0.8 },
  { name: 'abdominal_pain', patterns: [/stomach ache|abdominal pain|belly ache|tummy hurt|cramps in stomach/i], weight: 0.85 },
  { name: 'sore_throat', patterns: [/sore throat|throat hurts|scratchy throat|difficulty swallowing|pharyngitis/i], weight: 0.85 },
  { name: 'dizziness', patterns: [/dizzy|dizziness|lightheaded|vertigo|faint|unsteady/i], weight: 0.85 },
  { name: 'skin_rash', patterns: [/rash|hives|itching|skin spots|red patches|dermatitis/i], weight: 0.75 },
  { name: 'loss_of_taste_smell', patterns: [/loss of taste|loss of smell|can't taste|can't smell|anosmia/i], weight: 0.9 },
];

export class DiseasePredictionEngine {
  /**
   * Extract medical symptoms and metadata from conversation text
   */
  public extractSymptomsFromText(text: string, history: Array<{ role: string; content: string }> = []): SymptomExtractionResult {
    const combined = [
      text,
      ...history.map(m => m.content)
    ].join(' ').toLowerCase();

    const detectedSymptoms: string[] = [];

    for (const def of SYMPTOM_DEFINITIONS) {
      if (def.patterns.some(p => p.test(combined))) {
        detectedSymptoms.push(def.name);
      }
    }

    // Extract duration (e.g., "for 3 days", "since 2 weeks")
    const durationMatch = combined.match(/(?:for|since|last|past)?\s*(\d+|a few|several)\s*(day|days|week|weeks|month|months|year|years|hours)/i);
    const duration = durationMatch ? durationMatch[0].trim() : undefined;

    // Extract severity
    let severity: 'MILD' | 'MODERATE' | 'SEVERE' | undefined;
    if (/(severe|terrible|unbearable|excruciating|extreme|very high|worst)/i.test(combined)) {
      severity = 'SEVERE';
    } else if (/(moderate|quite bad|uncomfortable|bothersome)/i.test(combined)) {
      severity = 'MODERATE';
    } else if (/(mild|slight|bit of|minor|little)/i.test(combined)) {
      severity = 'MILD';
    }

    // Extract age
    const ageMatch = combined.match(/(?:i am|i'm|age is|age)\s*(\d{1,2})\s*(?:years old|yrs|y\/o)?/i);
    const age = ageMatch ? parseInt(ageMatch[1], 10) : undefined;

    // Extract medical history
    const medicalHistory: string[] = [];
    if (/diabetes|diabetic|high sugar/i.test(combined)) medicalHistory.push('diabetes');
    if (/hypertension|high blood pressure|bp/i.test(combined)) medicalHistory.push('hypertension');
    if (/asthma|asthmatic/i.test(combined)) medicalHistory.push('asthma');
    if (/heart disease|cardiac|previous heart attack/i.test(combined)) medicalHistory.push('heart disease');

    return {
      symptoms: detectedSymptoms.length > 0 ? detectedSymptoms : ['general_malaise'],
      duration,
      severity,
      age,
      medicalHistory: medicalHistory.length > 0 ? medicalHistory : undefined,
    };
  }

  /**
   * Predict diseases and possible conditions with probabilities and clinical recommendations
   */
  public predictDiseases(extraction: SymptomExtractionResult): MedicalAssessment {
    const symptoms = extraction.symptoms;
    const severity = extraction.severity;
    const history = extraction.medicalHistory || [];
    const conditions: Array<{ name: string; probability: number; description: string }> = [];

    // Dengue Fever
    if (symptoms.includes('fever') && (symptoms.includes('headache') || symptoms.includes('body_ache'))) {
      const prob = symptoms.includes('headache') && symptoms.includes('body_ache') ? 0.82 : 0.65;
      conditions.push({
        name: 'Dengue Fever / Vector-Borne Infection',
        probability: prob,
        description: 'Acute febrile illness marked by severe headache, retro-orbital pain, and muscular aching.',
      });
    }

    // Viral Fever
    if (symptoms.includes('fever') && (symptoms.includes('body_ache') || symptoms.includes('fatigue'))) {
      conditions.push({
        name: 'Viral Fever & Systemic Infection',
        probability: 0.78,
        description: 'Systemic immune response characterized by elevated body temperature, generalized aches, and fatigue.',
      });
    }

    // COVID-19 / Influenza
    if (symptoms.includes('fever') && symptoms.includes('cough')) {
      conditions.push({
        name: 'Influenza (Flu) / Respiratory Viral Infection',
        probability: 0.85,
        description: 'Contagious respiratory illness affecting the throat, lungs, and bronchial tubes.',
      });
      conditions.push({
        name: 'COVID-19 / Acute Bronchitis',
        probability: symptoms.includes('loss_of_taste_smell') || symptoms.includes('breathing') ? 0.88 : 0.60,
        description: 'Viral respiratory syndrome presenting with persistent cough, fever, and chest discomfort.',
      });
    }

    // Upper Respiratory Infection / Common Cold
    if (symptoms.includes('cold') || (symptoms.includes('cough') && symptoms.includes('sore_throat'))) {
      conditions.push({
        name: 'Upper Respiratory Tract Infection (Common Cold)',
        probability: 0.80,
        description: 'Mild viral infection causing mucosal inflammation, nasal congestion, and sore throat.',
      });
    }

    // Cardiac Issue / Angina (Critical Check)
    if (symptoms.includes('chest_pain')) {
      const prob = symptoms.includes('breathing') || severity === 'SEVERE' ? 0.90 : 0.65;
      conditions.push({
        name: 'Potential Cardiac Event / Angina Pectoris',
        probability: prob,
        description: 'Immediate clinical evaluation required to rule out acute coronary syndrome or myocardial strain.',
      });
    }

    // Asthma / Bronchospasm
    if (symptoms.includes('breathing') && (history.includes('asthma') || symptoms.includes('cough'))) {
      conditions.push({
        name: 'Asthma Exacerbation / Bronchospasm',
        probability: history.includes('asthma') ? 0.88 : 0.72,
        description: 'Narrowing of bronchial airways causing dyspnea, wheezing, and chest tightness.',
      });
    }

    // Strep Throat / Tonsillitis
    if (symptoms.includes('sore_throat') && symptoms.includes('fever')) {
      conditions.push({
        name: 'Acute Pharyngitis / Strep Throat',
        probability: 0.74,
        description: 'Bacterial or viral inflammation of the pharyngeal mucosa causing pain during swallowing.',
      });
    }

    // Migraine / Tension Headache
    if (symptoms.includes('headache') && !symptoms.includes('fever')) {
      if (symptoms.includes('nausea') || severity === 'SEVERE') {
        conditions.push({
          name: 'Migraine with Neurological Sensitivity',
          probability: 0.76,
          description: 'Neurovascular headache disorder causing unilateral or pulsating pain often with sensory sensitivity.',
        });
      }
      conditions.push({
        name: 'Tension-Type Headache',
        probability: 0.70,
        description: 'Muscle-contraction headache linked to stress, screen fatigue, or cervical strain.',
      });
    }

    // Gastritis / Gastroenteritis
    if (symptoms.includes('abdominal_pain') || symptoms.includes('nausea') || symptoms.includes('diarrhea')) {
      conditions.push({
        name: 'Acute Gastritis / Gastroenteritis',
        probability: 0.73,
        description: 'Inflammation of gastric or intestinal mucosa presenting with cramps, nausea, or altered motility.',
      });
    }

    // Fallback if no specific condition triggered
    if (conditions.length === 0) {
      conditions.push({
        name: 'Undifferentiated Symptom Complex',
        probability: 0.50,
        description: 'Early-stage or atypical symptom pattern requiring general physician differential diagnosis.',
      });
    }

    // Sort by probability descending
    conditions.sort((a, b) => b.probability - a.probability);

    // Determine Risk Level
    let riskLevel: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL' = 'LOW';
    if (symptoms.includes('chest_pain') || (symptoms.includes('breathing') && severity === 'SEVERE')) {
      riskLevel = 'CRITICAL';
    } else if (symptoms.includes('breathing') || severity === 'SEVERE' || (symptoms.includes('fever') && symptoms.includes('dizziness'))) {
      riskLevel = 'HIGH';
    } else if (symptoms.includes('fever') || severity === 'MODERATE' || symptoms.includes('vomiting')) {
      riskLevel = 'MEDIUM';
    }

    // Determine Recommended Specialist
    let specialist: SpecialistType = 'GENERAL_PRACTITIONER';
    if (symptoms.includes('chest_pain')) {
      specialist = 'CARDIOLOGIST';
    } else if (symptoms.includes('breathing') || (symptoms.includes('cough') && severity === 'SEVERE')) {
      specialist = 'PULMONOLOGIST';
    } else if (symptoms.includes('headache') && severity === 'SEVERE') {
      specialist = 'NEUROLOGIST';
    } else if (symptoms.includes('abdominal_pain') || symptoms.includes('nausea') || symptoms.includes('diarrhea')) {
      specialist = 'GASTROENTEROLOGIST';
    } else if (symptoms.includes('sore_throat')) {
      specialist = 'OTORHINOLARYNGOLOGIST';
    } else if (symptoms.includes('skin_rash')) {
      specialist = 'DERMATOLOGIST';
    }

    // Recommend Diagnostic Tests
    const tests: string[] = ['Complete Blood Count (CBC)'];
    if (symptoms.includes('fever')) tests.push('ESR & C-Reactive Protein (CRP)', 'Dengue NS1 Antigen Test / Malaria Smear');
    if (symptoms.includes('cough') || symptoms.includes('breathing')) tests.push('Chest X-Ray (PA View)', 'Spirometry / Peak Flow');
    if (symptoms.includes('chest_pain')) tests.push('12-Lead Electrocardiogram (ECG)', 'Serum Troponin I / Cardiac Enzymes');
    if (symptoms.includes('abdominal_pain')) tests.push('Abdominal Ultrasound', 'Liver & Renal Function Tests (LFT/KFT)');
    if (symptoms.includes('headache') && severity === 'SEVERE') tests.push('Non-Contrast Brain CT / MRI');

    const topConfidence = conditions[0]?.probability || 0.6;
    const confidenceScore = Math.min(0.96, Math.max(0.55, topConfidence + (symptoms.length > 2 ? 0.08 : 0)));

    return {
      symptoms,
      possibleConditions: conditions,
      confidenceScore,
      riskLevel,
      recommendedSpecialist: specialist,
      recommendedTests: Array.from(new Set(tests)).slice(0, 4),
      disclaimer:
        'This AI health assessment is powered by Hume Voice AI & CuraAI Clinical Engine for informational triage. It does not replace in-person examination by a licensed medical practitioner. In severe or emergency situations, seek immediate hospital care.',
      language: 'en',
      originalLanguage: 'en',
    };
  }
}

export const diseasePredictionEngine = new DiseasePredictionEngine();
