import { useState, useEffect, useRef, useCallback } from 'react';
import { generateAiSpeech } from '../services/geminiService';

interface UseSpeechSynthesisOptions {
  useAiVoice?: boolean;
  voiceName?: string;
  defaultRate?: number;
}

const SILENT_WAV_DATA_URL =
  'data:audio/wav;base64,UklGRigAAABXQVZFZm10IBIAAAABAAEARKwAAIhYAQACABAAAABkYXRhAgAAAAEA';

function decodeBase64ToArrayBuffer(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const len = binary.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

export function useSpeechSynthesis({
  useAiVoice = false,
  voiceName = 'Kore',
  defaultRate = 1.0,
}: UseSpeechSynthesisOptions = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const audioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const playbackCtxRef = useRef<AudioContext | null>(null);
  const activeBufferSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);
  const speakGenerationRef = useRef(0);
  const browserSpeakTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const pendingResolveRef = useRef<(() => void) | null>(null);
  const speechPrimedRef = useRef(false);
  const audioElementUnlockedRef = useRef(false);

  const settlePendingSpeak = useCallback(() => {
    if (pendingResolveRef.current) {
      const resolve = pendingResolveRef.current;
      pendingResolveRef.current = null;
      resolve();
    }
  }, []);

  // Load available browser voices
  useEffect(() => {
    if (typeof window === 'undefined' || !window.speechSynthesis) return;

    const loadVoices = () => {
      const list = window.speechSynthesis.getVoices();
      if (list && list.length > 0) {
        setVoices(list);
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;
  }, []);

  const getOrCreatePersistentAudio = useCallback((): HTMLAudioElement | null => {
    if (typeof window === 'undefined' || typeof Audio === 'undefined') return null;
    if (!audioPlayerRef.current) {
      const el = new Audio();
      el.setAttribute('playsinline', 'true');
      el.preload = 'auto';
      audioPlayerRef.current = el;
    }
    return audioPlayerRef.current;
  }, []);

  // Call synchronously inside user tap/click gestures so async speech/audio playback is never blocked on mobile
  const unlockAudio = useCallback(() => {
    if (typeof window === 'undefined') return;

    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (AudioCtx) {
        if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
          playbackCtxRef.current = new AudioCtx();
        }
        const ctx = playbackCtxRef.current;
        if (ctx.state === 'suspended') {
          ctx.resume().catch(() => {});
        }
        try {
          const buffer = ctx.createBuffer(1, 1, 22050);
          const source = ctx.createBufferSource();
          source.buffer = buffer;
          source.connect(ctx.destination);
          source.start(0);
        } catch {}
      }
    } catch {}

    if (!audioElementUnlockedRef.current) {
      try {
        const el = getOrCreatePersistentAudio();
        const genAtUnlock = speakGenerationRef.current;
        if (el && el.paused) {
          el.muted = true;
          el.src = SILENT_WAV_DATA_URL;
          const p = el.play();
          if (p && typeof p.then === 'function') {
            p.then(() => {
              audioElementUnlockedRef.current = true;
              if (
                speakGenerationRef.current === genAtUnlock &&
                el.src === SILENT_WAV_DATA_URL
              ) {
                el.pause();
                el.currentTime = 0;
                el.muted = false;
              }
            }).catch(() => {
              el.muted = false;
            });
          }
        }
      } catch {}
    }

    if (window.speechSynthesis) {
      try {
        if (window.speechSynthesis.paused) {
          window.speechSynthesis.resume();
        }
        window.speechSynthesis.getVoices();
        if (
          !speechPrimedRef.current &&
          !window.speechSynthesis.speaking &&
          !window.speechSynthesis.pending
        ) {
          speechPrimedRef.current = true;
          const primer = new SpeechSynthesisUtterance(' ');
          primer.volume = 0;
          primer.rate = 10;
          window.speechSynthesis.speak(primer);
        }
      } catch {}
    }
  }, [getOrCreatePersistentAudio]);

  const stop = useCallback(() => {
    speakGenerationRef.current += 1;
    if (browserSpeakTimerRef.current) {
      clearTimeout(browserSpeakTimerRef.current);
      browserSpeakTimerRef.current = null;
    }
    if (typeof window !== 'undefined' && window.speechSynthesis) {
      if (window.speechSynthesis.speaking || window.speechSynthesis.pending) {
        window.speechSynthesis.cancel();
      }
    }
    if (activeBufferSourceRef.current) {
      try {
        activeBufferSourceRef.current.onended = null;
        activeBufferSourceRef.current.stop();
        activeBufferSourceRef.current.disconnect();
      } catch {}
      activeBufferSourceRef.current = null;
    }
    if (audioPlayerRef.current) {
      audioPlayerRef.current.onended = null;
      audioPlayerRef.current.onerror = null;
      try {
        audioPlayerRef.current.pause();
        audioPlayerRef.current.currentTime = 0;
      } catch {}
    }
    activeUtteranceRef.current = null;
    setIsSpeaking(false);
    settlePendingSpeak();
  }, [settlePendingSpeak]);

  const fallbackBrowserSpeak = useCallback(
    (text: string, langCode: string, rate: number, generation: number): Promise<boolean> => {
      return new Promise<boolean>((resolve) => {
        if (typeof window === 'undefined' || !window.speechSynthesis) {
          resolve(false);
          return;
        }

        let settled = false;
        let didStart = false;
        let startWatchdog: ReturnType<typeof setTimeout> | null = null;
        let resumeHeartbeat: ReturnType<typeof setInterval> | null = null;
        let safetyTimer: ReturnType<typeof setTimeout> | null = null;

        const finish = (ok: boolean) => {
          if (settled) return;
          settled = true;
          if (startWatchdog) clearTimeout(startWatchdog);
          if (resumeHeartbeat) clearInterval(resumeHeartbeat);
          if (safetyTimer) clearTimeout(safetyTimer);
          if (pendingResolveRef.current === forceResolve) {
            pendingResolveRef.current = null;
          }
          activeUtteranceRef.current = null;
          resolve(ok);
        };

        const forceResolve = () => finish(true);
        pendingResolveRef.current = forceResolve;

        const startUtterance = () => {
          if (speakGenerationRef.current !== generation) {
            finish(true);
            return;
          }

          try {
            if (window.speechSynthesis.paused) {
              window.speechSynthesis.resume();
            }

            const utterance = new SpeechSynthesisUtterance(text);
            // Retain reference so Chromium GC cannot drop the utterance mid-sentence
            activeUtteranceRef.current = utterance;
            utterance.volume = 1;
            utterance.rate = Math.max(0.7, Math.min(1.5, rate));
            utterance.lang = langCode;

            const currentVoices =
              voices.length > 0 ? voices : window.speechSynthesis.getVoices() || [];
            const langPrefix = langCode.split('-')[0].toLowerCase();
            const matchVoice =
              currentVoices.find((v) => v.lang.toLowerCase() === langCode.toLowerCase()) ||
              currentVoices.find((v) => v.lang.toLowerCase().startsWith(langPrefix));

            if (matchVoice) {
              utterance.voice = matchVoice;
            }

            // Detect silent blocks (mobile Safari/Chrome/WebViews without local TTS voice or autoplay block)
            startWatchdog = setTimeout(() => {
              if (!didStart && speakGenerationRef.current === generation) {
                try {
                  window.speechSynthesis.cancel();
                } catch {}
                finish(false);
              }
            }, 1100);

            // Chromium sometimes pauses long SpeechSynthesis utterances after ~14s unless resumed periodically
            resumeHeartbeat = setInterval(() => {
              if (window.speechSynthesis?.paused) {
                window.speechSynthesis.resume();
              }
            }, 4000);

            const maxWaitMs = Math.min(25000, Math.max(4500, text.length * 140));
            safetyTimer = setTimeout(() => {
              finish(didStart);
            }, maxWaitMs);

            utterance.onstart = () => {
              didStart = true;
              if (startWatchdog) {
                clearTimeout(startWatchdog);
                startWatchdog = null;
              }
            };

            utterance.onend = () => {
              // If browser immediately fires onend without ever emitting onstart, treat as silent failure so AI voice plays
              finish(didStart);
            };

            utterance.onerror = (e: any) => {
              if (e?.error === 'canceled' || e?.error === 'interrupted') {
                finish(true);
                return;
              }
              console.warn('Utterance error:', e?.error || e);
              finish(false);
            };

            window.speechSynthesis.speak(utterance);
          } catch (err) {
            console.warn('Browser TTS failed:', err);
            finish(false);
          }
        };

        // On Android Chrome, calling speak() in the exact same tick after cancel() aborts the utterance
        const wasBusy = window.speechSynthesis.speaking || window.speechSynthesis.pending;
        if (wasBusy) {
          window.speechSynthesis.cancel();
          browserSpeakTimerRef.current = setTimeout(startUtterance, 75);
        } else {
          startUtterance();
        }
      });
    },
    [voices]
  );

  const playViaWebAudio = useCallback(
    async (base64Audio: string, targetSpeed: number, generation: number): Promise<boolean> => {
      try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return false;
        if (!playbackCtxRef.current || playbackCtxRef.current.state === 'closed') {
          playbackCtxRef.current = new AudioCtx();
        }
        const ctx = playbackCtxRef.current;
        if (ctx.state === 'suspended') {
          await ctx.resume();
        }
        if (speakGenerationRef.current !== generation) return false;

        const arrayBuffer = decodeBase64ToArrayBuffer(base64Audio);
        const audioBuffer = await ctx.decodeAudioData(arrayBuffer);
        if (speakGenerationRef.current !== generation) return false;

        return await new Promise<boolean>((resolve) => {
          try {
            const source = ctx.createBufferSource();
            source.buffer = audioBuffer;
            source.playbackRate.value = Math.max(0.7, Math.min(1.5, targetSpeed));
            source.connect(ctx.destination);
            activeBufferSourceRef.current = source;

            const finish = (ok: boolean) => {
              if (activeBufferSourceRef.current === source) {
                activeBufferSourceRef.current = null;
              }
              if (pendingResolveRef.current === forceResolve) {
                pendingResolveRef.current = null;
              }
              resolve(ok);
            };
            const forceResolve = () => finish(true);
            pendingResolveRef.current = forceResolve;

            source.onended = () => finish(true);
            source.start(0);
          } catch {
            resolve(false);
          }
        });
      } catch (err) {
        console.warn('WebAudio WAV fallback notice:', err);
        return false;
      }
    },
    []
  );

  const playAudioDataUrl = useCallback(
    async (base64Audio: string, targetSpeed: number, generation: number): Promise<boolean> => {
      const htmlAudioPlayed = await new Promise<boolean>((resolve) => {
        try {
          const audio = getOrCreatePersistentAudio();
          if (!audio) {
            resolve(false);
            return;
          }

          let settled = false;
          const cleanup = (ok: boolean) => {
            if (settled) return;
            settled = true;
            audio.onended = null;
            audio.onerror = null;
            if (pendingResolveRef.current === forceResolve) {
              pendingResolveRef.current = null;
            }
            resolve(ok);
          };
          const forceResolve = () => cleanup(true);
          pendingResolveRef.current = forceResolve;

          if (speakGenerationRef.current !== generation) {
            cleanup(false);
            return;
          }

          audio.muted = false;
          audio.volume = 1;
          audio.src = `data:audio/wav;base64,${base64Audio}`;
          audio.playbackRate = Math.max(0.7, Math.min(1.5, targetSpeed));
          audio.onended = () => cleanup(true);
          audio.onerror = () => cleanup(false);

          audio.play().catch((playErr) => {
            console.warn('HTMLAudio play blocked/failed, trying WebAudio:', playErr);
            cleanup(false);
          });
        } catch {
          resolve(false);
        }
      });

      if (htmlAudioPlayed || speakGenerationRef.current !== generation) {
        return htmlAudioPlayed;
      }

      // If HTMLAudioElement was blocked by mobile autoplay policy, play via unlocked AudioContext
      return await playViaWebAudio(base64Audio, targetSpeed, generation);
    },
    [getOrCreatePersistentAudio, playViaWebAudio]
  );

  const speak = useCallback(
    async (
      text: string,
      langCode: string = 'en-US',
      options?: {
        speed?: number;
        preferAi?: boolean;
        cachedAudioBase64?: string;
      }
    ): Promise<void> => {
      if (!text || !text.trim()) return;

      stop();
      const generation = speakGenerationRef.current;
      setIsSpeaking(true);

      const targetSpeed = options?.speed ?? defaultRate;
      const shouldUseAi = options?.preferAi ?? useAiVoice;

      try {
        // 1. Precomputed AI WAV audio base64
        if (options?.cachedAudioBase64) {
          const played = await playAudioDataUrl(options.cachedAudioBase64, targetSpeed, generation);
          if (played || speakGenerationRef.current !== generation) return;
        }

        // 2. Explicit AI voice if enabled
        if (shouldUseAi) {
          try {
            const aiAudioBase64 = await generateAiSpeech(text, voiceName);
            if (speakGenerationRef.current !== generation) return;
            if (aiAudioBase64) {
              const played = await playAudioDataUrl(aiAudioBase64, targetSpeed, generation);
              if (played || speakGenerationRef.current !== generation) return;
            }
          } catch (err) {
            console.warn('AI voice generation fallback to browser:', err);
          }
        }

        if (speakGenerationRef.current !== generation) return;

        // 3. Fast local browser SpeechSynthesis
        const browserSpoke = await fallbackBrowserSpeak(text, langCode, targetSpeed, generation);
        if (browserSpoke || speakGenerationRef.current !== generation) return;

        // 4. Automatic AI voice rescue when browser SpeechSynthesis is blocked, silent, or lacks voice
        try {
          const rescueAudioBase64 = await generateAiSpeech(text, voiceName);
          if (speakGenerationRef.current !== generation) return;
          if (rescueAudioBase64) {
            await playAudioDataUrl(rescueAudioBase64, targetSpeed, generation);
          }
        } catch (err) {
          console.warn('AI rescue TTS failed:', err);
        }
      } finally {
        if (speakGenerationRef.current === generation) {
          setIsSpeaking(false);
        }
      }
    },
    [defaultRate, fallbackBrowserSpeak, playAudioDataUrl, stop, useAiVoice, voiceName]
  );

  useEffect(() => {
    return () => {
      stop();
      if (playbackCtxRef.current && playbackCtxRef.current.state !== 'closed') {
        playbackCtxRef.current.close().catch(() => {});
        playbackCtxRef.current = null;
      }
    };
  }, [stop]);

  return {
    isSpeaking,
    speak,
    stop,
    unlockAudio,
    availableVoicesCount: voices.length,
  };
}
