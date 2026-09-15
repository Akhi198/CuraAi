export interface HumeVoiceMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
}

export type HumeVoiceStatus =
  | 'idle'
  | 'connecting'
  | 'connected'
  | 'listening'
  | 'speaking'
  | 'error';

export interface HumeVoiceCallbacks {
  onStatusChange?: (status: HumeVoiceStatus, message?: string) => void;
  onMessage?: (message: HumeVoiceMessage) => void;
  onAudioLevel?: (level: number) => void;
  onError?: (error: string) => void;
}

const DEFAULT_HUME_API_KEY =
  (import.meta as any).env?.VITE_HUME_API_KEY ||
  'J3xPYutyrxdO9AULqEr1QviYZdhc9lbTWZn9uIwZ63tmqU09';

export class HumeVoiceService {
  private socket: WebSocket | null = null;
  private mediaRecorder: MediaRecorder | null = null;
  private audioStream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private analyser: AnalyserNode | null = null;
  private animFrameId: number | null = null;
  private audioQueue: HTMLAudioElement[] = [];
  private isPlayingAudio = false;
  private currentAudio: HTMLAudioElement | null = null;
  private status: HumeVoiceStatus = 'idle';
  private callbacks: HumeVoiceCallbacks = {};
  private sessionMessages: HumeVoiceMessage[] = [];
  private apiKey: string = DEFAULT_HUME_API_KEY;
  private configId: string = '';

  constructor(callbacks: HumeVoiceCallbacks = {}) {
    this.callbacks = callbacks;
  }

  public setCallbacks(callbacks: HumeVoiceCallbacks) {
    this.callbacks = callbacks;
  }

  public setConfig(apiKey?: string, configId?: string) {
    if (apiKey) this.apiKey = apiKey;
    if (configId !== undefined) this.configId = configId;
  }

  public getStatus(): HumeVoiceStatus {
    return this.status;
  }

  public getMessages(): HumeVoiceMessage[] {
    return this.sessionMessages;
  }

  private updateStatus(status: HumeVoiceStatus, detail?: string) {
    this.status = status;
    this.callbacks.onStatusChange?.(status, detail);
  }

  public async start(): Promise<void> {
    if (this.status === 'connected' || this.status === 'listening' || this.status === 'speaking') {
      return;
    }

    if (!this.apiKey) {
      this.updateStatus('error', 'Hume AI API key is missing');
      this.callbacks.onError?.('Please provide a valid Hume AI API key in configuration.');
      return;
    }

    try {
      this.updateStatus('connecting', 'Connecting to Hume Voice AI...');

      // 1. Check secure context – mediaDevices requires HTTPS or localhost
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        const msg =
          window.location.protocol === 'http:' && !['localhost', '127.0.0.1'].includes(window.location.hostname)
            ? '🔒 Microphone access requires HTTPS. Please open the app via the HTTPS address (https://...) shown in your terminal.'
            : 'Your browser does not support microphone access. Please use Chrome or Edge.';
        this.updateStatus('error', msg);
        this.callbacks.onError?.(msg);
        return;
      }

      // 2. Get audio stream with echo cancellation & noise suppression
      this.audioStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
          echoCancellation: true,
          noiseSuppression: true,
        },
      });

      // 2. Setup Web Audio Analyser for reactive voice orb animation
      try {
        const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
        this.audioContext = new AudioCtx();
        const sourceNode = this.audioContext.createMediaStreamSource(this.audioStream);
        this.analyser = this.audioContext.createAnalyser();
        this.analyser.fftSize = 64;
        sourceNode.connect(this.analyser);
        this.startAudioLevelLoop();
      } catch (err) {
        console.warn('AudioContext analyser not initialized:', err);
      }

      // 3. Construct WebSocket URL
      let wsUrl = `wss://api.hume.ai/v0/assistant/chat?apikey=${encodeURIComponent(this.apiKey)}`;
      if (this.configId) {
        wsUrl += `&config_id=${encodeURIComponent(this.configId)}`;
      }

      this.socket = new WebSocket(wsUrl);

      this.socket.onopen = () => {
        this.updateStatus('listening', 'Connected! Listening... Speak naturally');
        this.startMicrophoneRecording();
      };

      this.socket.onmessage = (event: MessageEvent) => {
        if (event.data instanceof Blob) {
          this.playAudioBlob(event.data);
          return;
        }

        try {
          const data = JSON.parse(event.data);
          this.handleSocketEvent(data);
        } catch (err) {
          console.error('Failed to parse Hume message:', err);
        }
      };

      this.socket.onerror = (err) => {
        console.error('Hume WebSocket error:', err);
        this.updateStatus('error', 'Connection to Hume AI failed.');
        this.callbacks.onError?.('Failed to connect to Hume Voice Assistant. Please verify network and API key.');
      };

      this.socket.onclose = () => {
        if (this.status !== 'idle' && this.status !== 'error') {
          this.updateStatus('idle', 'Voice session ended');
        }
        this.cleanup();
      };
    } catch (error: any) {
      console.error('Failed to start Hume Voice Assistant:', error);
      this.updateStatus('error', error?.message || 'Microphone access denied or connection failed');
      this.callbacks.onError?.(error?.message || 'Microphone access denied or connection failed');
      this.cleanup();
    }
  }

  private startMicrophoneRecording() {
    if (!this.audioStream) return;

    let mimeType = 'audio/webm;codecs=opus';
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = MediaRecorder.isTypeSupported('audio/webm') ? 'audio/webm' : '';
    }

    try {
      this.mediaRecorder = mimeType
        ? new MediaRecorder(this.audioStream, { mimeType })
        : new MediaRecorder(this.audioStream);

      this.mediaRecorder.ondataavailable = async (event: BlobEvent) => {
        if (
          event.data &&
          event.data.size > 0 &&
          this.socket &&
          this.socket.readyState === WebSocket.OPEN
        ) {
          const reader = new FileReader();
          reader.onload = () => {
            const result = reader.result as string;
            const base64Audio = result.split(',')[1];
            if (base64Audio && this.socket && this.socket.readyState === WebSocket.OPEN) {
              this.socket.send(
                JSON.stringify({
                  type: 'audio_input',
                  data: base64Audio,
                })
              );
            }
          };
          reader.readAsDataURL(event.data);
        }
      };

      this.mediaRecorder.start(100);
    } catch (err) {
      console.error('Failed to initialize MediaRecorder:', err);
      this.updateStatus('error', 'Audio recording could not be started');
    }
  }

  private handleSocketEvent(data: any) {
    if (data.type === 'user_message' || data.type === 'user_interruption') {
      const content = data.message?.content || data.text || '';
      if (content.trim()) {
        const msg: HumeVoiceMessage = {
          id: `usr_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          role: 'user',
          content,
          timestamp: new Date().toISOString(),
        };
        this.sessionMessages.push(msg);
        this.callbacks.onMessage?.(msg);
      }

      // If user interrupted, stop any currently playing assistant audio
      if (data.type === 'user_interruption') {
        this.clearAudioQueue();
        this.updateStatus('listening', 'Listening to you...');
      }
    } else if (data.type === 'assistant_message' || data.type === 'assistant_end') {
      const content = data.message?.content || data.text || '';
      if (content.trim()) {
        const msg: HumeVoiceMessage = {
          id: `ast_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
          role: 'assistant',
          content,
          timestamp: new Date().toISOString(),
        };
        this.sessionMessages.push(msg);
        this.callbacks.onMessage?.(msg);
      }
    } else if (data.type === 'audio_output') {
      if (data.data) {
        this.playBase64Audio(data.data);
      }
    } else if (data.type === 'error') {
      console.error('Hume AI server error:', data);
      this.callbacks.onError?.(data.message || 'Hume AI reported an error');
    }
  }

  private playBase64Audio(base64Audio: string) {
    try {
      const binaryString = atob(base64Audio);
      const len = binaryString.length;
      const bytes = new Uint8Array(len);
      for (let i = 0; i < len; i++) {
        bytes[i] = binaryString.charCodeAt(i);
      }
      const blob = new Blob([bytes], { type: 'audio/wav' });
      this.playAudioBlob(blob);
    } catch (err) {
      console.error('Error decoding audio chunk:', err);
    }
  }

  private playAudioBlob(blob: Blob) {
    try {
      const audioUrl = URL.createObjectURL(blob);
      const audio = new Audio(audioUrl);
      this.audioQueue.push(audio);

      if (!this.isPlayingAudio) {
        this.playNextInQueue();
      }
    } catch (err) {
      console.error('Audio blob creation error:', err);
    }
  }

  private playNextInQueue() {
    if (this.audioQueue.length === 0) {
      this.isPlayingAudio = false;
      this.currentAudio = null;
      if (this.status !== 'idle' && this.status !== 'error') {
        this.updateStatus('listening', 'Listening... You may speak anytime');
      }
      return;
    }

    this.isPlayingAudio = true;
    this.updateStatus('speaking', 'AI Doctor is speaking...');
    const audio = this.audioQueue.shift()!;
    this.currentAudio = audio;

    audio.onended = () => {
      URL.revokeObjectURL(audio.src);
      this.playNextInQueue();
    };

    audio.onerror = () => {
      URL.revokeObjectURL(audio.src);
      this.playNextInQueue();
    };

    audio.play().catch((err) => {
      console.warn('Audio playback error / blocked by browser:', err);
      this.playNextInQueue();
    });
  }

  private clearAudioQueue() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      URL.revokeObjectURL(this.currentAudio.src);
      this.currentAudio = null;
    }
    while (this.audioQueue.length > 0) {
      const item = this.audioQueue.pop();
      if (item) URL.revokeObjectURL(item.src);
    }
    this.isPlayingAudio = false;
  }

  private startAudioLevelLoop() {
    if (!this.analyser) return;

    const buffer = new Uint8Array(this.analyser.frequencyBinCount);
    const loop = () => {
      if (!this.analyser) return;
      this.analyser.getByteFrequencyData(buffer);
      let sum = 0;
      for (let i = 0; i < buffer.length; i++) {
        sum += buffer[i];
      }
      const avg = sum / buffer.length;
      const normalized = Math.min(1, avg / 128);
      this.callbacks.onAudioLevel?.(normalized);
      this.animFrameId = requestAnimationFrame(loop);
    };
    this.animFrameId = requestAnimationFrame(loop);
  }

  public stop(): void {
    this.updateStatus('idle', 'Consultation stopped');
    this.cleanup();
  }

  private cleanup() {
    if (this.animFrameId) {
      cancelAnimationFrame(this.animFrameId);
      this.animFrameId = null;
    }

    this.clearAudioQueue();

    if (this.mediaRecorder && this.mediaRecorder.state !== 'inactive') {
      try {
        this.mediaRecorder.stop();
      } catch (e) {}
      this.mediaRecorder = null;
    }

    if (this.audioStream) {
      this.audioStream.getTracks().forEach((track) => track.stop());
      this.audioStream = null;
    }

    if (this.audioContext && this.audioContext.state !== 'closed') {
      try {
        this.audioContext.close();
      } catch (e) {}
      this.audioContext = null;
      this.analyser = null;
    }

    if (this.socket) {
      try {
        this.socket.close();
      } catch (e) {}
      this.socket = null;
    }
  }

  /**
   * Export conversation and assessment data as JSON file (matches feature from hume-ai-tau)
   */
  public downloadSessionData(extraData?: Record<string, any>): void {
    const payload = {
      app: 'CuraAI Voice Assistant (Powered by Hume AI)',
      timestamp: new Date().toISOString(),
      messages: this.sessionMessages,
      extra: extraData || {},
    };

    const blob = new Blob([JSON.stringify(payload, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `curaai-voice-consultation-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  }
}
