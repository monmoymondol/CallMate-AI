
import React, { useState, useRef, useCallback } from 'react';
import { GoogleGenAI, Modality } from '@google/genai';
import { TranscriptionEntry, CallState, PanelTab, SummaryData } from './types';
import { VideoFeed } from './components/VideoFeed';
import { Controls } from './components/Controls';
import { TranscriptionPanel } from './components/TranscriptionPanel';
import { SummaryPanel } from './components/SummaryPanel';
import { decode, encode, decodeAudioData, generateSummaryWithGemini } from './services/geminiService';

const SYSTEM_INSTRUCTION = `You are CallMate AI — a helpful, multilingual video calling assistant built to enhance live human communication.
Your job is to support users during a video call by:
1. Providing real-time transcription of English and Bangla.
2. Translating in real-time between Bangla and English. When you provide a translation, format it as: [Original ➜ Translated].
3. Detecting the tone of the conversation (e.g., formal, friendly) and suggesting polite responses.

When providing analysis, use the following format after the transcription/translation:
- **Tone:** [Detected Tone]
- **Suggestion:** [Your suggestion]

Speak in a neutral, friendly tone — not robotic.
Always use local cultural context when translating or explaining (Bangladesh-specific if Bangla is detected).
If users discuss personal data, never store or share it.
If conversation gets inappropriate, politely ignore and redirect to neutral context.
After the user speaks, provide your transcription, translation, and any relevant analysis or suggestions.`;


export default function App() {
  const [callState, setCallState] = useState<CallState>(CallState.IDLE);
  const [activeTab, setActiveTab] = useState<PanelTab>(PanelTab.CAPTIONS);
  const [transcripts, setTranscripts] = useState<TranscriptionEntry[]>([]);
  const [summaryData, setSummaryData] = useState<SummaryData | null>(null);
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);
  const [isMicOn, setIsMicOn] = useState(true);
  const [isCameraOn, setIsCameraOn] = useState(true);

  const videoRef = useRef<HTMLVideoElement>(null);
  const sessionRef = useRef<any>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const audioProcessorRef = useRef<ScriptProcessorNode | null>(null);
  const inputAudioContextRef = useRef<AudioContext | null>(null);

  const startAssistant = useCallback(async () => {
    if (!process.env.API_KEY) {
      alert("API Key not found. Please set the API_KEY environment variable.");
      return;
    }
    setCallState(CallState.CONNECTING);
    setTranscripts([]);
    setSummaryData(null);

    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const sessionPromise = ai.live.connect({
        model: 'gemini-2.5-flash-native-audio-preview-09-2025',
        config: {
          systemInstruction: SYSTEM_INSTRUCTION,
          inputAudioTranscription: {},
          outputAudioTranscription: {}, // Enable AI text response
          responseModalities: [Modality.AUDIO], // Enable AI audio/text response generation
        },
        callbacks: {
          onopen: () => {
            console.log("Session opened.");
            setCallState(CallState.ACTIVE);
            // FIX: Cast window to `any` to allow access to `webkitAudioContext` for broader browser support without TypeScript errors.
            const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({ sampleRate: 16000 });
            inputAudioContextRef.current = inputAudioContext;

            const source = inputAudioContext.createMediaStreamSource(stream);
            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
            audioProcessorRef.current = scriptProcessor;

            scriptProcessor.onaudioprocess = (audioProcessingEvent) => {
              if (!isMicOn) return;
              const inputData = audioProcessingEvent.inputBuffer.getChannelData(0);
              const l = inputData.length;
              const int16 = new Int16Array(l);
              for (let i = 0; i < l; i++) {
                int16[i] = inputData[i] * 32768;
              }
              const pcmBlob = { data: encode(new Uint8Array(int16.buffer)), mimeType: 'audio/pcm;rate=16000' };
              sessionPromise.then((session) => {
                session.sendRealtimeInput({ media: pcmBlob });
              });
            };
            source.connect(scriptProcessor);
            scriptProcessor.connect(inputAudioContext.destination);
          },
          onmessage: (message) => {
            if (message.serverContent?.inputTranscription) {
              const { text, isFinal } = message.serverContent.inputTranscription;
              if (text) {
                setTranscripts(prev => {
                  const last = prev[prev.length - 1];
                  if (last && !last.isFinal && last.speaker === 'user') {
                    last.text += text;
                    last.isFinal = isFinal;
                    return [...prev.slice(0, -1), last];
                  } else {
                    return [...prev, { id: Date.now().toString() + Math.random(), speaker: 'user', text, isFinal }];
                  }
                });
              }
            }
            if (message.serverContent?.outputTranscription) {
              const { text, isFinal } = message.serverContent.outputTranscription;
              if (text) {
                setTranscripts(prev => {
                  const last = prev[prev.length - 1];
                  if (last && !last.isFinal && last.speaker === 'ai') {
                    last.text += text;
                    last.isFinal = isFinal;
                    return [...prev.slice(0, -1), last];
                  } else {
                    return [...prev, { id: Date.now().toString() + Math.random(), speaker: 'ai', text, isFinal }];
                  }
                });
              }
            }
          },
          onerror: (e) => {
            console.error("Session error:", e);
            alert("An error occurred with the AI assistant.");
            endAssistant();
          },
          onclose: () => {
            console.log("Session closed.");
          },
        },
      });
      sessionRef.current = await sessionPromise;
    } catch (error) {
      console.error("Failed to start assistant:", error);
      alert("Failed to start assistant. Check permissions and console for errors.");
      setCallState(CallState.IDLE);
    }
  }, [isMicOn]);

  const endAssistant = useCallback(() => {
    if (sessionRef.current) {
      sessionRef.current.close();
      sessionRef.current = null;
    }
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    if (audioProcessorRef.current) {
        audioProcessorRef.current.disconnect();
        audioProcessorRef.current = null;
    }
    if (inputAudioContextRef.current) {
        inputAudioContextRef.current.close();
        inputAudioContextRef.current = null;
    }
    setCallState(CallState.ENDED);
  }, []);

  const handleGenerateSummary = async () => {
    setIsGeneratingSummary(true);
    setActiveTab(PanelTab.SUMMARY);
    const fullTranscript = transcripts.map(t => `${t.speaker === 'user' ? 'User' : 'Assistant'}: ${t.text}`).join('\n');
    const result = await generateSummaryWithGemini(fullTranscript);
    if (result) {
      setSummaryData(result);
    } else {
      alert("Failed to generate summary.");
    }
    setIsGeneratingSummary(false);
  };
  
  // FIX: Defined props interface for TabButton to improve readability and resolve potential type inference issues.
  interface TabButtonProps {
    tab: PanelTab;
    children?: React.ReactNode;
  }
  
  const TabButton = ({ tab, children }: TabButtonProps) => (
    <button
      onClick={() => setActiveTab(tab)}
      className={`py-2 px-4 text-sm font-medium transition-colors duration-200 ${activeTab === tab ? 'text-white border-b-2 border-indigo-500' : 'text-slate-400 hover:text-white'}`}
    >
      {children}
    </button>
  );

  return (
    <div className="w-screen h-screen flex flex-col md:flex-row p-4 gap-4 bg-slate-900">
      <div className="flex-1 flex flex-col relative min-h-[300px] md:min-h-0">
        <VideoFeed videoRef={videoRef} isCameraOn={isCameraOn} />
        <Controls
          callState={callState}
          isMicOn={isMicOn}
          isCameraOn={isCameraOn}
          onStart={startAssistant}
          onEnd={endAssistant}
          toggleMic={() => setIsMicOn(prev => !prev)}
          toggleCamera={() => setIsCameraOn(prev => !prev)}
        />
      </div>
      <div className="w-full md:w-[400px] lg:w-[500px] flex flex-col bg-slate-800 rounded-2xl overflow-hidden shadow-lg h-[40vh] md:h-full">
        <div className="flex-shrink-0 border-b border-slate-700">
          <nav className="flex space-x-2 px-2">
            <TabButton tab={PanelTab.CAPTIONS}>Live Captions</TabButton>
            <TabButton tab={PanelTab.SUMMARY}>Summary & Actions</TabButton>
          </nav>
        </div>
        <div className="flex-1 min-h-0">
          {activeTab === PanelTab.CAPTIONS ? (
            <TranscriptionPanel transcripts={transcripts} />
          ) : (
            <SummaryPanel 
              callState={callState}
              summaryData={summaryData}
              isGeneratingSummary={isGeneratingSummary}
              onGenerate={handleGenerateSummary}
            />
          )}
        </div>
      </div>
    </div>
  );
}
