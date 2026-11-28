import React, { useEffect, useRef, useState } from 'react';
import { Mic, Square, Volume2, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import { useCivic } from '../context/CivicContext';

interface VoiceRecorderProps {
  transcript: string;
  onTranscriptChange: (value: string) => void;
  onInputModeVoice: () => void;
}

const WAVE_BARS = [
  32, 58, 82, 46, 94, 68, 40, 88, 72, 52, 96, 62, 44, 84, 70, 48, 90, 60, 38, 76, 54, 80, 42, 64,
];

export const VoiceRecorder: React.FC<VoiceRecorderProps> = ({
  transcript,
  onTranscriptChange,
  onInputModeVoice,
}) => {
  const { t, language } = useCivic();
  const [isRecording, setIsRecording] = useState(false);
  const [seconds, setSeconds] = useState(0);
  const [speechError, setSpeechError] = useState('');

  const timerRef = useRef<number | null>(null);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      recognitionRef.current?.stop();
    };
  }, []);

  const stopRecording = () => {
    setIsRecording(false);
    if (timerRef.current) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    recognitionRef.current?.stop();
  };

  const startBrowserRecording = () => {
    const browserWindow = window as typeof window & {
      SpeechRecognition?: new () => any;
      webkitSpeechRecognition?: new () => any;
    };
    const Recognition = browserWindow.SpeechRecognition ?? browserWindow.webkitSpeechRecognition;
    if (!Recognition) {
      setSpeechError(
        'Browser speech recognition is unavailable in this environment. Please enter your complaint in the text field below.'
      );
      return;
    }

    setSpeechError('');
    stopRecording();
    onInputModeVoice();
    setIsRecording(true);
    setSeconds(0);

    const recognition = new Recognition();
    recognition.lang = language === 'te' ? 'te-IN' : language === 'hi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onresult = (event: any) => {
      let captured = '';
      for (let index = event.resultIndex; index < event.results.length; index += 1) {
        captured += event.results[index][0].transcript;
      }
      if (captured.trim()) {
        onTranscriptChange(captured.trim());
      }
    };

    recognition.onerror = (event: { error?: string }) => {
      setSpeechError(
        event.error === 'not-allowed'
          ? 'Microphone access was denied. Please enable microphone permission or type your complaint below.'
          : 'Voice capture interrupted. You can continue typing your complaint below.'
      );
      stopRecording();
    };

    recognition.onend = () => {
      setIsRecording(false);
      if (timerRef.current) {
        window.clearInterval(timerRef.current);
        timerRef.current = null;
      }
    };

    recognitionRef.current = recognition;
    timerRef.current = window.setInterval(() => setSeconds((prev) => prev + 1), 1000);
    recognition.start();
  };

  const formatTimer = (sec: number) => {
    const mins = Math.floor(sec / 60)
      .toString()
      .padStart(2, '0');
    const rem = (sec % 60).toString().padStart(2, '0');
    return `${mins}:${rem}`;
  };

  return (
    <section
      aria-label="Voice Complaint Recorder"
      className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-[#FFF7ED]/80 via-white to-[#F8F7F4] border border-[#E5E2DC] p-6 sm:p-8 shadow-physical"
    >
      {/* Top badge + timer */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <span className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#FFF7ED] text-[#C2410C] text-xs font-bold border border-[#FED7AA]">
          <Volume2 className="w-4 h-4 text-[#C2410C]" aria-hidden="true" />
          <span>{t.portal.voiceBadge}</span>
        </span>

        <div
          aria-live="polite"
          className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs tabular-mono font-bold border ${
            isRecording
              ? 'bg-[#FEE2E2] text-[#B91C1C] border-[#FECACA]'
              : 'bg-[#F1F5F9] text-[#334155] border-[#CBD5E1]'
          }`}
        >
          <span
            className={`w-2.5 h-2.5 rounded-full ${
              isRecording ? 'bg-[#B91C1C] animate-pulse' : 'bg-[#78716C]'
            }`}
          />
          <span>{isRecording ? `REC ${formatTimer(seconds)}` : formatTimer(seconds)}</span>
        </div>
      </div>

      {/* Central Microphone Interaction */}
      <div className="flex flex-col items-center text-center py-2">
        <div className="relative flex items-center justify-center">
          {isRecording && (
            <>
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.55, 1], opacity: [0.45, 0, 0.45] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                className="absolute w-32 h-32 rounded-full bg-[#C2410C]/25"
              />
              <motion.span
                aria-hidden="true"
                animate={{ scale: [1, 1.85, 1], opacity: [0.3, 0, 0.3] }}
                transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut', delay: 0.4 }}
                className="absolute w-36 h-36 rounded-full bg-[#B45309]/20"
              />
            </>
          )}

          <motion.button
            type="button"
            whileHover={{ scale: 1.04 }}
            whileTap={{ scale: 0.96 }}
            onClick={() => (isRecording ? stopRecording() : startBrowserRecording())}
            aria-label={isRecording ? t.portal.stopRecording : t.portal.tapToSpeak}
            className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center transition-colors shadow-terracotta ${
              isRecording
                ? 'bg-[#B91C1C] hover:bg-[#991B1B] text-white'
                : 'bg-[#C2410C] hover:bg-[#9A3412] text-white'
            }`}
          >
            {isRecording ? (
              <Square className="w-9 h-9 fill-current" aria-hidden="true" />
            ) : (
              <Mic className="w-11 h-11" aria-hidden="true" />
            )}
          </motion.button>
        </div>

        <h2 className="mt-5 text-xl sm:text-2xl font-extrabold text-[#1C1917]">
          {isRecording ? t.portal.listeningLabel : t.portal.tapToSpeak}
        </h2>
        <p className="mt-1.5 text-sm sm:text-base text-[#57534E] max-w-md">
          {t.portal.voiceSupport}
        </p>

        {speechError && (
          <p
            role="alert"
            className="mt-3 px-4 py-2 rounded-xl bg-[#FEF3C7] border border-[#FDE68A] text-xs font-semibold text-[#B45309]"
          >
            {speechError}
          </p>
        )}

        {/* Animated Waveform */}
        <div
          aria-hidden="true"
          className="mt-6 h-12 flex items-center justify-center gap-1.5 px-4"
        >
          {WAVE_BARS.map((heightPct, idx) => (
            <span
              key={idx}
              className={`w-1.5 rounded-full transition-all duration-300 ${
                isRecording
                  ? 'bg-[#C2410C] animate-wave'
                  : transcript
                  ? 'bg-[#15803D]/70'
                  : 'bg-[#E5E2DC]'
              }`}
              style={{
                height: isRecording
                  ? `${heightPct}%`
                  : transcript
                  ? `${Math.max(24, heightPct * 0.45)}%`
                  : '22%',
                animationDelay: `${(idx % 6) * 110}ms`,
              }}
            />
          ))}
        </div>

        {isRecording && (
          <button
            type="button"
            onClick={stopRecording}
            className="mt-4 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#B91C1C] hover:bg-[#991B1B] text-white text-sm font-bold shadow-sm transition-colors"
          >
            <Square className="w-4 h-4 fill-current" aria-hidden="true" />
            <span>{t.portal.stopRecording}</span>
          </button>
        )}
      </div>

      {/* Live Transcription Preview */}
      <div className="mt-6 pt-5 border-t border-[#E5E2DC]">
        <div className="flex items-center justify-between gap-2 mb-2">
          <label
            htmlFor="voice-transcription-preview"
            className="block text-xs font-bold uppercase tracking-wider text-[#57534E]"
          >
            {t.portal.transcriptionTitle}
          </label>
          {transcript && !isRecording && (
            <button
              type="button"
              onClick={() => onTranscriptChange('')}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#57534E] hover:text-[#1C1917]"
            >
              <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
              <span>Clear</span>
            </button>
          )}
        </div>
        <div
          id="voice-transcription-preview"
          aria-live="polite"
          className={`min-h-[84px] rounded-2xl border p-4 text-sm sm:text-base leading-relaxed transition-colors ${
            transcript
              ? 'bg-white border-[#BBF7D0] text-[#1C1917] shadow-sm'
              : 'bg-[#F8F7F4] border-dashed border-[#E5E2DC] text-[#78716C] italic'
          }`}
        >
          {transcript ||
            'Tap the microphone button above to dictate your civic grievance in your selected language.'}
        </div>
      </div>
    </section>
  );
};
