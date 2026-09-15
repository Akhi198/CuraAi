import { useState, useRef, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Send,
  Bot,
  User,
  AlertTriangle,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  MessageSquare,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { useConsultationStore } from '@/store/consultationStore';
import { consultationService } from '@/services/consultationService';
import { diseasePredictionEngine } from '@/services/diseasePredictionEngine';
import { useToast } from '@/components/ui/toaster';
import { SUPPORTED_LANGUAGES } from '@/store/appStore';
import HumeVoiceAssistant from '@/components/consultation/HumeVoiceAssistant';
import type { ConversationMessage } from '@/types';

export default function AIConsultationPage() {
  const { toast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  // Mode: 'voice' (Hume AI) or 'chat' (Text Chat)
  const initialMode = searchParams.get('mode') === 'chat' ? 'chat' : 'voice';
  const [activeTab, setActiveTab] = useState<'voice' | 'chat'>(initialMode);

  const {
    state,
    messages,
    extraction,
    assessment,
    language,
    isVoiceMode,
    setState,
    addMessage,
    setExtraction,
    setAssessment,
    setLanguage,
    setVoiceMode,
  } = useConsultationStore();

  const [input, setInput] = useState('');
  const [showAssessment, setShowAssessment] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, activeTab]);

  const handleTabChange = (tab: 'voice' | 'chat') => {
    setActiveTab(tab);
    setSearchParams(tab === 'voice' ? { mode: 'voice' } : { mode: 'chat' });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim()) return;

    const userMessage: ConversationMessage = {
      id: Date.now().toString(),
      conversationId: '',
      role: 'user',
      content: input,
      language,
      createdAt: new Date().toISOString(),
    };

    addMessage(userMessage);
    const currentInput = input;
    setInput('');
    setState('thinking');

    try {
      // 1. Client-side instant disease prediction & symptom extraction fallback
      const history = messages.map((m) => ({ role: m.role, content: m.content }));
      const clientResult = diseasePredictionEngine.extractSymptomsFromText(currentInput, history);
      if (clientResult.symptoms.length > 0 && !clientResult.symptoms.includes('general_malaise')) {
        setExtraction(clientResult);
        const predictedAssessment = diseasePredictionEngine.predictDiseases(clientResult);
        setAssessment(predictedAssessment);
      }

      // 2. Attempt backend extraction if reachable
      try {
        if (messages.length === 0) {
          const detected = await consultationService.detectLanguage(currentInput);
          if (detected?.detectedLanguage?.code) {
            setLanguage(detected.detectedLanguage.code);
          }
        }
        const result = await consultationService.extractSymptoms(currentInput, history);
        if (result && result.symptoms.length > 0) {
          setExtraction(result);
        }
      } catch (err) {
        // Backend offline: seamlessly continue using client prediction engine
      }

      // Add AI response
      const aiMessage: ConversationMessage = {
        id: (Date.now() + 1).toString(),
        conversationId: '',
        role: 'assistant',
        content: '',
        language,
        createdAt: new Date().toISOString(),
      };

      if (clientResult.symptoms.length > 0 && !clientResult.symptoms.includes('general_malaise')) {
        aiMessage.content = `I understand your symptoms (${clientResult.symptoms.join(', ')}). How severe is the discomfort, and are you noticing any other symptoms like fever or dizziness?`;
      } else {
        aiMessage.content = 'Could you describe your symptoms in more detail? For example, "I have fever and headache for 2 days."';
      }

      addMessage(aiMessage);
      setState('idle');
    } catch (error: any) {
      toast({
        title: 'Error',
        description: 'Failed to process your message. Please try again.',
        variant: 'destructive',
      });
      setState('idle');
    }
  };

  const handleEndConsultation = async () => {
    if (!extraction) {
      toast({
        title: 'Cannot generate assessment',
        description: 'Please provide more information about your symptoms.',
        variant: 'destructive',
      });
      return;
    }

    setState('thinking');

    try {
      const result = diseasePredictionEngine.predictDiseases(extraction);
      setAssessment(result);
      setShowAssessment(true);
      setState('idle');

      toast({
        title: 'Assessment Ready',
        description: 'Your AI health assessment has been generated.',
        variant: 'success',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to generate assessment. Please try again.',
        variant: 'destructive',
      });
      setState('idle');
    }
  };

  const startVoiceRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) {
          chunksRef.current.push(e.data);
        }
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/webm' });
        const text = await transcribeAudio(audioBlob);
        if (text) {
          setInput(text);
          handleSubmit();
        }
        stream.getTracks().forEach((track) => track.stop());
      };

      mediaRecorder.start();
      setState('listening');
      setVoiceMode(true);
    } catch (error) {
      toast({
        title: 'Microphone Error',
        description: 'Could not access your microphone. Please check permissions.',
        variant: 'destructive',
      });
    }
  };

  const stopVoiceRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state === 'recording') {
      mediaRecorderRef.current.stop();
    }
    setState('idle');
    setVoiceMode(false);
  };

  const transcribeAudio = async (_blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
      if (!SpeechRecognition) {
        resolve('');
        return;
      }
      const recognition = new SpeechRecognition();
      recognition.continuous = false;
      recognition.interimResults = false;

      recognition.onresult = (event: any) => {
        resolve(event.results[0][0].transcript);
      };

      recognition.onerror = () => {
        resolve('');
      };

      recognition.start();
    });
  };

  const getRiskColor = (level: string) => {
    switch (level) {
      case 'LOW':
        return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'MEDIUM':
        return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20';
      case 'HIGH':
        return 'text-orange-600 bg-orange-100 dark:bg-orange-900/20';
      case 'CRITICAL':
        return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header with Mode Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-display font-bold">AI Consultation & Disease Prediction</h1>
            <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary/10 text-primary border border-primary/20 flex items-center gap-1">
              <Sparkles className="w-3 h-3" /> Hume EVI Powered
            </span>
          </div>
          <p className="text-sm text-muted-foreground mt-0.5">
            Real-time empathic voice diagnosis and symptom prediction
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Tabs: Voice vs Chat */}
          <div className="p-1 rounded-xl bg-accent border border-border/60 flex items-center">
            <button
              onClick={() => handleTabChange('voice')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'voice'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <Mic className="w-3.5 h-3.5 text-primary" />
              <span>Hume Voice Doctor</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            </button>
            <button
              onClick={() => handleTabChange('chat')}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all ${
                activeTab === 'chat'
                  ? 'bg-card text-foreground shadow-sm'
                  : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Text Chat</span>
            </button>
          </div>

          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="h-9 px-3 rounded-xl border border-input bg-background text-xs"
          >
            {SUPPORTED_LANGUAGES.map((lang) => (
              <option key={lang.code} value={lang.code}>
                {lang.name}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Main Content Body */}
      {activeTab === 'voice' ? (
        /* Hume Voice AI Doctor Interface */
        <HumeVoiceAssistant
          onAssessmentGenerated={(newAssessment) => setAssessment(newAssessment)}
          initialLanguage={language}
        />
      ) : (
        /* Traditional Text Chat Interface */
        <div className="grid lg:grid-cols-3 gap-6 h-[calc(100vh-14rem)]">
          {/* Chat Area */}
          <div className="lg:col-span-2 flex flex-col bg-card rounded-2xl border border-border/50 overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-6 space-y-4">
              {messages.length === 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="h-full flex flex-col items-center justify-center text-center"
                >
                  <div className="w-20 h-20 rounded-3xl hero-gradient flex items-center justify-center mb-6">
                    <Bot className="w-10 h-10 text-white" />
                  </div>
                  <h2 className="text-xl font-semibold mb-2">AI Health Assistant</h2>
                  <p className="text-muted-foreground max-w-md mb-6">
                    Describe your symptoms in your own words. For example: "I have fever and cough for 3 days"
                  </p>
                  <div className="flex flex-wrap gap-2 justify-center">
                    {['Fever', 'Cough', 'Headache', 'Body pain'].map((symptom) => (
                      <button
                        key={symptom}
                        onClick={() => setInput(`I have ${symptom.toLowerCase()}`)}
                        className="px-4 py-2 rounded-full bg-accent hover:bg-accent/80 text-sm transition-colors"
                      >
                        {symptom}
                      </button>
                    ))}
                  </div>
                </motion.div>
              )}

              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex items-start gap-3 ${
                      message.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`w-10 h-10 rounded-2xl flex items-center justify-center flex-shrink-0 ${
                        message.role === 'user' ? 'bg-primary text-white' : 'bg-secondary text-white'
                      }`}
                    >
                      {message.role === 'user' ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
                    </div>
                    <div className={`max-w-[70%] ${message.role === 'user' ? 'text-right' : ''}`}>
                      <div
                        className={`rounded-2xl p-4 ${
                          message.role === 'user' ? 'bg-primary text-white' : 'bg-accent'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{message.content}</p>
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">
                        {new Date(message.createdAt).toLocaleTimeString()}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Voice Wave Animation */}
              {state === 'listening' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-1 justify-center py-4"
                >
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1 h-8 bg-brand-primary rounded-full"
                      animate={{
                        scaleY: [0.3, 1, 0.3],
                      }}
                      transition={{
                        duration: 0.6,
                        repeat: Infinity,
                        delay: i * 0.1,
                      }}
                    />
                  ))}
                </motion.div>
              )}

              {state === 'thinking' && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex items-center gap-2 text-muted-foreground"
                >
                  <Bot className="w-5 h-5" />
                  <span className="text-sm">Thinking...</span>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Input Area */}
            <div className="p-4 border-t border-border/50">
              <form onSubmit={handleSubmit} className="flex items-end gap-3">
                <div className="flex-1">
                  <Textarea
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Describe your symptoms..."
                    className="min-h-[56px] max-h-32 resize-none"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleSubmit();
                      }
                    }}
                  />
                </div>
                <div className="flex gap-2">
                  {isVoiceMode ? (
                    <Button
                      type="button"
                      size="icon"
                      variant="destructive"
                      onClick={stopVoiceRecording}
                    >
                      <MicOff className="w-5 h-5" />
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      size="icon"
                      variant="outline"
                      onClick={startVoiceRecording}
                    >
                      <Mic className="w-5 h-5" />
                    </Button>
                  )}
                  <Button type="submit" size="icon" disabled={!input.trim() || state !== 'idle'}>
                    <Send className="w-5 h-5" />
                  </Button>
                </div>
              </form>
              {extraction && extraction.symptoms.length > 0 && (
                <div className="mt-3 flex gap-2">
                  <Button
                    onClick={handleEndConsultation}
                    className="flex-1 gap-2"
                    disabled={state !== 'idle'}
                  >
                    Generate Assessment
                    <ArrowRight className="w-4 h-4" />
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Assessment Panel */}
          <div className="space-y-4">
            {/* Detected Symptoms */}
            {extraction && (
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-4 flex items-center gap-2">
                    <CheckCircle2 className="w-5 h-5 text-brand-secondary" />
                    Detected Symptoms
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {extraction.symptoms.map((symptom) => (
                      <span
                        key={symptom}
                        className="px-3 py-1 rounded-full bg-brand-primary/10 text-brand-primary text-sm"
                      >
                        {symptom.replace(/_/g, ' ')}
                      </span>
                    ))}
                  </div>
                  {extraction.duration && (
                    <p className="text-sm text-muted-foreground mt-3">
                      Duration: {extraction.duration}
                    </p>
                  )}
                  {extraction.severity && (
                    <p className="text-sm text-muted-foreground">
                      Severity: {extraction.severity}
                    </p>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Assessment Result */}
            {showAssessment && assessment && (
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card className="border-brand-primary/50">
                  <CardContent className="p-6">
                    <h3 className="font-semibold mb-4">AI Health Assessment</h3>

                    {/* Risk Level */}
                    <div
                      className={`inline-flex items-center gap-2 px-3 py-1 rounded-full ${getRiskColor(
                        assessment.riskLevel
                      )} mb-4`}
                    >
                      <AlertTriangle className="w-4 h-4" />
                      <span className="text-sm font-medium">
                        Risk Level: {assessment.riskLevel}
                      </span>
                    </div>

                    {/* Confidence */}
                    <div className="mb-4">
                      <p className="text-sm text-muted-foreground mb-1">Confidence Score</p>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-2 bg-accent rounded-full overflow-hidden">
                          <div
                            className="h-full hero-gradient"
                            style={{ width: `${assessment.confidenceScore * 100}%` }}
                          />
                        </div>
                        <span className="text-sm font-medium">
                          {Math.round(assessment.confidenceScore * 100)}%
                        </span>
                      </div>
                    </div>

                    {/* Possible Conditions */}
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">Possible Conditions</p>
                      <div className="space-y-2">
                        {assessment.possibleConditions.slice(0, 3).map((condition, i) => (
                          <div
                            key={i}
                            className="flex items-center justify-between p-3 rounded-xl bg-accent/50"
                          >
                            <div>
                              <p className="font-medium text-sm">{condition.name}</p>
                              <p className="text-xs text-muted-foreground">{condition.description}</p>
                            </div>
                            <span className="text-sm font-medium">
                              {Math.round(condition.probability * 100)}%
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Recommended Tests */}
                    <div className="mb-4">
                      <p className="text-sm font-medium mb-2">Recommended Tests</p>
                      <ul className="space-y-1">
                        {assessment.recommendedTests.map((test, i) => (
                          <li
                            key={i}
                            className="text-sm text-muted-foreground flex items-center gap-2"
                          >
                            <CheckCircle2 className="w-4 h-4 text-brand-secondary" />
                            {test}
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Disclaimer */}
                    <div className="p-4 rounded-xl bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800">
                      <div className="flex items-start gap-2">
                        <AlertTriangle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
                        <p className="text-xs text-yellow-800 dark:text-yellow-200">
                          {assessment.disclaimer}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
