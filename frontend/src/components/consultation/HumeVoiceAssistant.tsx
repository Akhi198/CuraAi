import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Activity,
  AlertTriangle,
  CheckCircle2,
  Download,
  Settings,
  Stethoscope,
  Volume2,
  Calendar,
  Sparkles,
  Info,
  RotateCcw,
  Bot,
  User,
  ShieldAlert,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { useToast } from '@/components/ui/toaster';
import {
  HumeVoiceService,
  HumeVoiceMessage,
  HumeVoiceStatus,
} from '@/services/humeVoiceService';
import { diseasePredictionEngine } from '@/services/diseasePredictionEngine';
import { useNavigate } from 'react-router-dom';
import type { MedicalAssessment, SymptomExtractionResult } from '@/types';

interface HumeVoiceAssistantProps {
  onAssessmentGenerated?: (assessment: MedicalAssessment) => void;
  initialLanguage?: string;
}

export default function HumeVoiceAssistant({
  onAssessmentGenerated,
}: HumeVoiceAssistantProps) {
  const { toast } = useToast();
  const navigate = useNavigate();

  const [status, setStatus] = useState<HumeVoiceStatus>('idle');
  const [statusMessage, setStatusMessage] = useState<string>('Click the microphone to start voice diagnosis');
  const [messages, setMessages] = useState<HumeVoiceMessage[]>([]);
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [extraction, setExtraction] = useState<SymptomExtractionResult | null>(null);
  const [assessment, setAssessment] = useState<MedicalAssessment | null>(null);
  const [showSettings, setShowSettings] = useState(false);

  // Settings
  const [customApiKey, setCustomApiKey] = useState(
    localStorage.getItem('curaai_hume_api_key') ||
      (import.meta as any).env?.VITE_HUME_API_KEY ||
      'J3xPYutyrxdO9AULqEr1QviYZdhc9lbTWZn9uIwZ63tmqU09'
  );
  const [customConfigId, setCustomConfigId] = useState(
    localStorage.getItem('curaai_hume_config_id') || ''
  );

  const voiceServiceRef = useRef<HumeVoiceService | null>(null);
  const transcriptContainerRef = useRef<HTMLDivElement>(null);

  // Initialize service
  useEffect(() => {
    const service = new HumeVoiceService({
      onStatusChange: (newStatus, msg) => {
        setStatus(newStatus);
        if (msg) setStatusMessage(msg);
      },
      onMessage: (message) => {
        setMessages((prev) => [...prev, message]);
        // Trigger live disease prediction extraction
        handleNewMessageForPrediction(message);
      },
      onAudioLevel: (level) => {
        setAudioLevel(level);
      },
      onError: (err) => {
        toast({
          title: 'Voice Assistant Notice',
          description: err,
          variant: 'destructive',
        });
      },
    });

    service.setConfig(customApiKey, customConfigId);
    voiceServiceRef.current = service;

    return () => {
      service.stop();
    };
  }, []);

  // Update config when credentials change
  const handleSaveSettings = () => {
    localStorage.setItem('curaai_hume_api_key', customApiKey.trim());
    localStorage.setItem('curaai_hume_config_id', customConfigId.trim());
    if (voiceServiceRef.current) {
      voiceServiceRef.current.setConfig(customApiKey.trim(), customConfigId.trim());
    }
    setShowSettings(false);
    toast({
      title: 'Settings Saved',
      description: 'Hume AI configuration updated.',
      variant: 'success',
    });
  };

  // Scroll transcript to bottom
  useEffect(() => {
    if (transcriptContainerRef.current) {
      transcriptContainerRef.current.scrollTop = transcriptContainerRef.current.scrollHeight;
    }
  }, [messages]);

  // Handle disease prediction when new messages come in
  const handleNewMessageForPrediction = (newMsg: HumeVoiceMessage) => {
    const history = messages.map((m) => ({ role: m.role, content: m.content }));
    const result = diseasePredictionEngine.extractSymptomsFromText(newMsg.content, history);

    if (result.symptoms.length > 0 && !result.symptoms.includes('general_malaise')) {
      setExtraction(result);
      const medicalAssessment = diseasePredictionEngine.predictDiseases(result);
      setAssessment(medicalAssessment);
      onAssessmentGenerated?.(medicalAssessment);
    }
  };

  const toggleVoiceSession = async () => {
    if (!voiceServiceRef.current) return;

    if (status === 'connected' || status === 'listening' || status === 'speaking') {
      voiceServiceRef.current.stop();
      setStatus('idle');
      setStatusMessage('Voice session paused. Click to speak again.');
    } else {
      try {
        await voiceServiceRef.current.start();
      } catch (e: any) {
        toast({
          title: 'Connection Error',
          description: e?.message || 'Unable to connect to Hume Voice Assistant',
          variant: 'destructive',
        });
      }
    }
  };

  const handleSimulatePrompt = (promptText: string) => {
    const userMsg: HumeVoiceMessage = {
      id: `sim_${Date.now()}`,
      role: 'user',
      content: promptText,
      timestamp: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMsg]);
    handleNewMessageForPrediction(userMsg);

    // Provide immediate empathic doctor response feedback
    setTimeout(() => {
      const assistantMsg: HumeVoiceMessage = {
        id: `sim_doc_${Date.now()}`,
        role: 'assistant',
        content: `I hear your concern. Based on your symptoms of ${promptText.toLowerCase().replace('i have ', '')}, I am running a diagnostic risk assessment and recommending clinical tests. Please tell me if you feel dizzy or have other pains.`,
        timestamp: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMsg]);
    }, 600);
  };

  const handleDownloadSession = () => {
    if (voiceServiceRef.current) {
      voiceServiceRef.current.downloadSessionData({
        detectedSymptoms: extraction?.symptoms || [],
        assessment,
      });
    }
  };

  const handleClearSession = () => {
    if (status !== 'idle') {
      voiceServiceRef.current?.stop();
    }
    setMessages([]);
    setExtraction(null);
    setAssessment(null);
    setStatus('idle');
    setStatusMessage('Voice session reset. Click the microphone to start.');
  };

  const getRiskBadge = (level: string) => {
    switch (level) {
      case 'CRITICAL':
        return 'bg-red-500/15 text-red-500 border-red-500/30';
      case 'HIGH':
        return 'bg-amber-500/15 text-amber-500 border-amber-500/30';
      case 'MEDIUM':
        return 'bg-yellow-500/15 text-yellow-600 border-yellow-500/30';
      default:
        return 'bg-emerald-500/15 text-emerald-600 border-emerald-500/30';
    }
  };

  const isActive = status === 'listening' || status === 'speaking' || status === 'connected';

  return (
    <div className="grid lg:grid-cols-12 gap-6 h-full">
      {/* Left / Center: Interactive Hume Voice Assistant Interface (7 cols) */}
      <div className="lg:col-span-7 flex flex-col bg-card rounded-2xl border border-border/60 shadow-xl overflow-hidden backdrop-blur-sm">
        {/* Top bar */}
        <div className="p-4 border-b border-border/50 flex items-center justify-between bg-accent/20">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white shadow-md">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="font-display font-semibold text-foreground text-base">
                  Hume Voice AI Doctor
                </h2>
                <span className="text-[10px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20">
                  EVI 2.0 Live
                </span>
              </div>
              <p className="text-xs text-muted-foreground">
                Empathic voice analysis & continuous disease prediction
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowSettings(true)}
              className="h-8 px-2.5 text-xs gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" />
              Settings
            </Button>
            {messages.length > 0 && (
              <>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={handleDownloadSession}
                  className="h-8 px-2.5 text-xs gap-1.5"
                  title="Download session training & diagnosis data (JSON)"
                >
                  <Download className="w-3.5 h-3.5" />
                  Export
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearSession}
                  className="h-8 px-2 text-xs text-muted-foreground hover:text-foreground"
                  title="Reset consultation"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                </Button>
              </>
            )}
          </div>
        </div>

        {/* Voice Visualizer Section */}
        <div className="p-8 flex flex-col items-center justify-center bg-gradient-to-b from-accent/30 via-background to-background relative overflow-hidden">
          {/* Background Ambient Glows */}
          <div
            className={`absolute w-72 h-72 rounded-full blur-3xl transition-opacity duration-700 pointer-events-none ${
              isActive ? 'bg-primary/20 opacity-100' : 'bg-primary/5 opacity-40'
            }`}
          />

          {/* Central Pulsing Glowing Orb Button */}
          <div className="relative z-10 flex flex-col items-center">
            {/* Ripple rings while active */}
            {isActive && (
              <>
                <motion.div
                  className="absolute -inset-4 rounded-full border border-primary/40"
                  animate={{ scale: [1, 1.25, 1], opacity: [0.6, 0.1, 0.6] }}
                  transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                />
                <motion.div
                  className="absolute -inset-8 rounded-full border border-purple-500/20"
                  animate={{ scale: [1, 1.4, 1], opacity: [0.4, 0.05, 0.4] }}
                  transition={{ duration: 2.4, repeat: Infinity, delay: 0.3, ease: 'easeInOut' }}
                />
              </>
            )}

            <motion.button
              onClick={toggleVoiceSession}
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className={`w-28 h-28 rounded-full flex items-center justify-center text-white transition-all duration-300 shadow-2xl relative ${
                isActive
                  ? status === 'speaking'
                    ? 'bg-gradient-to-tr from-purple-600 via-indigo-600 to-blue-500 shadow-indigo-500/40'
                    : 'bg-gradient-to-tr from-emerald-500 via-teal-600 to-cyan-500 shadow-emerald-500/40 animate-pulse'
                  : 'bg-gradient-to-tr from-indigo-500 via-purple-600 to-pink-500 shadow-primary/30 hover:shadow-primary/50'
              }`}
            >
              {isActive ? (
                status === 'speaking' ? (
                  <Volume2 className="w-12 h-12 animate-bounce" />
                ) : (
                  <Mic className="w-12 h-12" />
                )
              ) : (
                <Mic className="w-12 h-12" />
              )}
            </motion.button>

            {/* Dynamic Waveform Visualizer */}
            <div className="h-10 flex items-center gap-1 mt-6">
              {[...Array(16)].map((_, i) => {
                const heightMult = isActive
                  ? Math.max(0.15, Math.sin((i / 16) * Math.PI) * (audioLevel * 3 + 0.4))
                  : 0.15;
                return (
                  <motion.div
                    key={i}
                    className={`w-1 rounded-full ${
                      status === 'speaking'
                        ? 'bg-purple-500'
                        : isActive
                        ? 'bg-emerald-500'
                        : 'bg-muted-foreground/30'
                    }`}
                    animate={{
                      scaleY: isActive ? [heightMult * 0.8, heightMult * 1.3, heightMult * 0.8] : 0.2,
                    }}
                    transition={{
                      duration: 0.4 + (i % 3) * 0.1,
                      repeat: Infinity,
                    }}
                    style={{ height: '32px' }}
                  />
                );
              })}
            </div>

            {/* Status Indicator */}
            <div className="mt-4 flex flex-col items-center text-center">
              <span
                className={`inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-semibold border ${
                  status === 'speaking'
                    ? 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20'
                    : status === 'listening'
                    ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20'
                    : status === 'connecting'
                    ? 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20'
                    : status === 'error'
                    ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20'
                    : 'bg-accent text-muted-foreground border-border/50'
                }`}
              >
                <span
                  className={`w-2 h-2 rounded-full ${
                    status === 'speaking'
                      ? 'bg-purple-500 animate-ping'
                      : status === 'listening'
                      ? 'bg-emerald-500 animate-pulse'
                      : status === 'connecting'
                      ? 'bg-amber-500 animate-spin'
                      : 'bg-muted-foreground'
                  }`}
                />
                {statusMessage}
              </span>
              <p className="text-xs text-muted-foreground mt-2 max-w-sm">
                {isActive
                  ? 'Speak openly about your fever, pain, duration, and feelings.'
                  : 'Tap the glowing microphone to speak with Hume Voice Assistant.'}
              </p>
            </div>
          </div>
        </div>

        {/* Quick Symptom Prompts */}
        <div className="px-6 py-3 border-t border-b border-border/40 bg-accent/10 flex items-center gap-2 overflow-x-auto text-xs">
          <span className="text-muted-foreground whitespace-nowrap font-medium flex items-center gap-1">
            <Activity className="w-3.5 h-3.5 text-primary" />
            Quick Try:
          </span>
          {[
            'Fever & severe headache for 3 days',
            'Dry cough, chest tightness & breathlessness',
            'Sharp stomach pain and vomiting',
            'Throat pain, chills and body aches',
          ].map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSimulatePrompt(prompt)}
              className="px-3 py-1 rounded-full bg-card hover:bg-primary/10 hover:text-primary border border-border/60 transition-colors whitespace-nowrap"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Live Conversation Transcript Feed */}
        <div
          ref={transcriptContainerRef}
          className="flex-1 overflow-y-auto p-5 space-y-3 min-h-[220px] max-h-[340px] bg-card/50"
        >
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 text-muted-foreground">
              <Bot className="w-10 h-10 text-muted-foreground/40 mb-2" />
              <p className="text-sm font-medium">No spoken dialogue yet</p>
              <p className="text-xs text-muted-foreground/70 max-w-xs mt-1">
                Start the Hume voice session and state your symptoms. Transcripts and live disease predictions will appear here in real-time.
              </p>
            </div>
          ) : (
            messages.map((m) => (
              <motion.div
                key={m.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                className={`flex items-start gap-2.5 ${
                  m.role === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs flex-shrink-0 ${
                    m.role === 'user'
                      ? 'bg-primary text-white'
                      : 'bg-gradient-to-tr from-purple-600 to-indigo-600 text-white'
                  }`}
                >
                  {m.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>
                <div
                  className={`max-w-[78%] rounded-2xl px-4 py-2.5 text-sm ${
                    m.role === 'user'
                      ? 'bg-primary text-white rounded-tr-none'
                      : 'bg-accent/80 border border-border/50 text-foreground rounded-tl-none'
                  }`}
                >
                  <p className="leading-relaxed">{m.content}</p>
                  <span
                    className={`block text-[10px] mt-1 ${
                      m.role === 'user' ? 'text-white/70 text-right' : 'text-muted-foreground'
                    }`}
                  >
                    {new Date(m.timestamp).toLocaleTimeString([], {
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>

      {/* Right Column: Real-time Disease Prediction & Triage Panel (5 cols) */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        {/* Real-time Disease Prediction Card */}
        <Card className="border-border/60 shadow-lg bg-card overflow-hidden">
          <div className="p-4 border-b border-border/40 bg-gradient-to-r from-primary/10 via-purple-500/10 to-transparent flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Stethoscope className="w-5 h-5 text-primary" />
              <div>
                <h3 className="font-semibold text-sm">Live Disease Prediction</h3>
                <p className="text-[11px] text-muted-foreground">Continuous AI symptom diagnostic analysis</p>
              </div>
            </div>
            {assessment && (
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-bold border ${getRiskBadge(
                  assessment.riskLevel
                )}`}
              >
                Risk: {assessment.riskLevel}
              </span>
            )}
          </div>

          <CardContent className="p-5 space-y-5">
            {/* Detected Symptoms */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider flex items-center gap-1.5">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                  Detected Symptoms
                </span>
                {extraction?.severity && (
                  <span className="text-[11px] font-semibold text-amber-500 uppercase bg-amber-500/10 px-2 py-0.5 rounded">
                    Severity: {extraction.severity}
                  </span>
                )}
              </div>

              {extraction && extraction.symptoms.length > 0 ? (
                <div className="flex flex-wrap gap-1.5">
                  {extraction.symptoms.map((symptom) => (
                    <span
                      key={symptom}
                      className="px-2.5 py-1 rounded-lg text-xs font-medium bg-primary/10 text-primary border border-primary/20 capitalize flex items-center gap-1"
                    >
                      <Activity className="w-3 h-3" />
                      {symptom.replace(/_/g, ' ')}
                    </span>
                  ))}
                  {extraction.duration && (
                    <span className="px-2.5 py-1 rounded-lg text-xs font-medium bg-accent text-muted-foreground border border-border/50">
                      ⏱️ {extraction.duration}
                    </span>
                  )}
                </div>
              ) : (
                <p className="text-xs text-muted-foreground italic bg-accent/40 rounded-xl p-3 border border-border/40">
                  Speak to Hume AI or select a prompt to begin automated symptom detection...
                </p>
              )}
            </div>

            {/* Disease Predictions & Probabilities */}
            <div>
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  Predicted Conditions & Probability
                </span>
                {assessment && (
                  <span className="text-xs font-bold text-primary">
                    {Math.round(assessment.confidenceScore * 100)}% Confidence
                  </span>
                )}
              </div>

              {assessment && assessment.possibleConditions.length > 0 ? (
                <div className="space-y-2.5">
                  {assessment.possibleConditions.slice(0, 3).map((condition, idx) => {
                    const probPct = Math.round(condition.probability * 100);
                    return (
                      <div
                        key={condition.name}
                        className="p-3 rounded-xl bg-accent/30 border border-border/50 transition-all hover:border-primary/40"
                      >
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="font-semibold text-xs text-foreground flex items-center gap-1.5">
                            <span className="w-4 h-4 rounded-full bg-primary/20 text-primary text-[10px] flex items-center justify-center font-bold">
                              {idx + 1}
                            </span>
                            {condition.name}
                          </span>
                          <span
                            className={`text-xs font-bold ${
                              probPct >= 75
                                ? 'text-primary'
                                : probPct >= 60
                                ? 'text-amber-500'
                                : 'text-muted-foreground'
                            }`}
                          >
                            {probPct}% Match
                          </span>
                        </div>

                        {/* Probability Progress Bar */}
                        <div className="w-full h-1.5 bg-accent rounded-full overflow-hidden mb-1.5">
                          <motion.div
                            initial={{ width: 0 }}
                            animate={{ width: `${probPct}%` }}
                            transition={{ duration: 0.6 }}
                            className={`h-full rounded-full ${
                              probPct >= 75
                                ? 'bg-gradient-to-r from-primary to-purple-500'
                                : probPct >= 60
                                ? 'bg-amber-500'
                                : 'bg-muted-foreground'
                            }`}
                          />
                        </div>

                        <p className="text-[11px] text-muted-foreground leading-relaxed">
                          {condition.description}
                        </p>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="text-center py-6 px-4 rounded-xl border border-dashed border-border text-muted-foreground text-xs">
                  <AlertTriangle className="w-6 h-6 mx-auto mb-1.5 text-muted-foreground/50" />
                  Diagnostic differential will compute automatically as symptoms stream in.
                </div>
              )}
            </div>

            {/* Recommended Specialist & Diagnostic Tests */}
            {assessment && (
              <div className="pt-2 border-t border-border/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 text-primary flex items-center justify-center">
                      <Stethoscope className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[11px] text-muted-foreground">Recommended Specialist</p>
                      <p className="text-xs font-bold capitalize text-foreground">
                        {assessment.recommendedSpecialist.replace(/_/g, ' ')}
                      </p>
                    </div>
                  </div>

                  <Button
                    size="sm"
                    className="h-8 text-xs gap-1.5 bg-gradient-to-r from-primary to-purple-600 hover:from-primary/90 hover:to-purple-600/90 text-white shadow"
                    onClick={() => navigate('/doctors')}
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    Book Doctor
                  </Button>
                </div>

                {assessment.recommendedTests.length > 0 && (
                  <div>
                    <p className="text-[11px] font-semibold text-muted-foreground mb-1.5">
                      Suggested Diagnostic Tests:
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {assessment.recommendedTests.map((test) => (
                        <span
                          key={test}
                          className="px-2 py-0.5 rounded-md bg-accent text-[11px] text-muted-foreground border border-border/40"
                        >
                          🧪 {test}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Disclaimer / Guidance Card */}
        <div className="p-3.5 rounded-xl bg-amber-500/5 border border-amber-500/20 text-xs text-muted-foreground flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 text-amber-500 flex-shrink-0 mt-0.5" />
          <p className="text-[11px] leading-relaxed text-muted-foreground">
            <strong className="text-foreground">Clinical Notice:</strong> Hume Voice AI assists in symptom categorization and disease risk prediction. It does not issue medical prescriptions. If facing chest distress or high emergency risk, dial local emergency services immediately.
          </p>
        </div>
      </div>

      {/* Settings Modal (To view/change Hume API Key or Config ID) */}
      <AnimatePresence>
        {showSettings && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="w-full max-w-md bg-card rounded-2xl border border-border p-6 shadow-2xl"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-primary" />
                  <h3 className="font-semibold text-base">Hume AI Voice Configuration</h3>
                </div>
                <button
                  onClick={() => setShowSettings(false)}
                  className="text-muted-foreground hover:text-foreground text-sm"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-muted-foreground mb-4">
                Configure your Hume AI WebSocket credentials (sourced from{' '}
                <code className="text-primary">https://hume-ai-tau.vercel.app/</code>).
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">
                    Hume API Key
                  </label>
                  <input
                    type="password"
                    value={customApiKey}
                    onChange={(e) => setCustomApiKey(e.target.value)}
                    placeholder="Enter your Hume API key"
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs font-mono"
                  />
                  <p className="text-[10px] text-muted-foreground mt-1">
                    Pre-configured with default key from hume-ai-tau.
                  </p>
                </div>

                <div>
                  <label className="block text-xs font-semibold mb-1 text-foreground">
                    Config ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={customConfigId}
                    onChange={(e) => setCustomConfigId(e.target.value)}
                    placeholder="Optional Hume EVI Config ID"
                    className="w-full h-10 px-3 rounded-xl border border-input bg-background text-xs"
                  />
                </div>

                <div className="flex justify-end gap-2 pt-2">
                  <Button variant="outline" size="sm" onClick={() => setShowSettings(false)}>
                    Cancel
                  </Button>
                  <Button size="sm" onClick={handleSaveSettings}>
                    Save Credentials
                  </Button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
