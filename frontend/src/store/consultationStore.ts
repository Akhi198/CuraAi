import { create } from 'zustand';
import type { ConversationMessage, SymptomExtractionResult, MedicalAssessment, ConsultationState } from '../types';

interface ConsultationStore {
  state: ConsultationState;
  sessionId: string | null;
  messages: ConversationMessage[];
  extraction: SymptomExtractionResult | null;
  assessment: MedicalAssessment | null;
  language: string;
  isVoiceMode: boolean;
  isTyping: boolean;

  setState: (state: ConsultationState) => void;
  setSessionId: (id: string | null) => void;
  addMessage: (message: ConversationMessage) => void;
  setMessages: (messages: ConversationMessage[]) => void;
  setExtraction: (extraction: SymptomExtractionResult | null) => void;
  setAssessment: (assessment: MedicalAssessment | null) => void;
  setLanguage: (language: string) => void;
  setVoiceMode: (isVoice: boolean) => void;
  setTyping: (isTyping: boolean) => void;
  reset: () => void;
}

const initialState = {
  state: 'idle' as ConsultationState,
  sessionId: null,
  messages: [],
  extraction: null,
  assessment: null,
  language: 'en',
  isVoiceMode: false,
  isTyping: false,
};

export const useConsultationStore = create<ConsultationStore>((set) => ({
  ...initialState,

  setState: (state) => set({ state }),

  setSessionId: (sessionId) => set({ sessionId }),

  addMessage: (message) =>
    set((store) => ({
      messages: [...store.messages, message],
    })),

  setMessages: (messages) => set({ messages }),

  setExtraction: (extraction) => set({ extraction }),

  setAssessment: (assessment) => set({ assessment }),

  setLanguage: (language) => set({ language }),

  setVoiceMode: (isVoiceMode) => set({ isVoiceMode }),

  setTyping: (isTyping) => set({ isTyping }),

  reset: () => set(initialState),
}));
