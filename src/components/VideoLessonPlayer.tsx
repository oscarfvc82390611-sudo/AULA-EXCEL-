import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  RotateCcw,
  CheckCircle2,
  Captions,
} from 'lucide-react';
import { VideoScene } from '../types/excel';

interface VideoLessonPlayerProps {
  title: string;
  scenes: VideoScene[];
  watched: boolean;
  onComplete: () => void;
}

export const VideoLessonPlayer: React.FC<VideoLessonPlayerProps> = ({
  title,
  scenes,
  watched,
  onComplete,
}) => {
  const [sceneIdx, setSceneIdx] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [captionsEnabled, setCaptionsEnabled] = useState(true);
  const [speed, setSpeed] = useState<1 | 1.25>(1);

  const currentScene = scenes[sceneIdx] ?? scenes[0];
  const timerRef = useRef<number | null>(null);

  const stopSpeech = () => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  };

  const speakScene = (scene: VideoScene) => {
    if (!voiceEnabled || typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    stopSpeech();
    try {
      const utter = new SpeechSynthesisUtterance(scene.narration);
      utter.lang = 'es-ES';
      utter.rate = speed;
      window.speechSynthesis.speak(utter);
    } catch {
      // Gracefully ignore speech synthesis errors
    }
  };

  useEffect(() => {
    return () => {
      stopSpeech();
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!isPlaying) {
      if (timerRef.current) window.clearInterval(timerRef.current);
      stopSpeech();
      return;
    }

    speakScene(currentScene);
    const stepMs = 200;
    timerRef.current = window.setInterval(() => {
      setElapsedSec((prev) => {
        const next = prev + (stepMs / 1000) * speed;
        if (next >= currentScene.durationSec) {
          if (sceneIdx < scenes.length - 1) {
            setSceneIdx((idx) => idx + 1);
            return 0;
          } else {
            setIsPlaying(false);
            onComplete();
            return currentScene.durationSec;
          }
        }
        return next;
      });
    }, stepMs);

    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
    };
  }, [isPlaying, sceneIdx, speed, voiceEnabled]);

  const progressRatio = Math.min(1, elapsedSec / Math.max(1, currentScene.durationSec));
  const typedFormula = currentScene.demoFormula
    ? currentScene.demoFormula.slice(
        0,
        Math.max(1, Math.ceil(currentScene.demoFormula.length * Math.min(1, progressRatio * 1.6)))
      )
    : '';

  const handleSelectScene = (idx: number) => {
    stopSpeech();
    setSceneIdx(idx);
    setElapsedSec(0);
    if (idx === scenes.length - 1) {
      onComplete();
    }
  };

  const togglePlay = () => {
    if (!isPlaying && sceneIdx === scenes.length - 1 && elapsedSec >= currentScene.durationSec) {
      setSceneIdx(0);
      setElapsedSec(0);
    }
    setIsPlaying((p) => !p);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Header */}
      <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
        <div>
          <h3 className="font-display text-sm sm:text-base font-bold text-slate-900">{title}</h3>
          <p className="text-xs text-slate-500">
            Escena {sceneIdx + 1} de {scenes.length} · Video-lección interactiva con voz y subtítulos
          </p>
        </div>
        {watched && (
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#0B5E31]">
            <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
            <span>Video completado</span>
          </span>
        )}
      </div>

      {/* Animated Excel Stage */}
      <div className="relative bg-[#0F172A] text-white p-5 sm:p-7 min-h-[280px] flex flex-col justify-between overflow-hidden">
        {/* Top cue */}
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
          <span className="font-semibold text-emerald-300">{currentScene.title}</span>
          <span className="font-mono text-slate-400 tabular-nums">
            {Math.floor(elapsedSec)}s / {currentScene.durationSec}s
          </span>
        </div>

        {/* Visual Demonstration Mockup */}
        <div className="my-5 bg-slate-900/90 border border-slate-700/80 rounded-lg p-4 sm:p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              <span className="w-2.5 h-2.5 rounded-full bg-slate-600" />
              <span className="font-mono text-xs text-emerald-300">
                {currentScene.highlightLabel}
              </span>
            </div>
            <span className="text-[11px] font-mono text-slate-400">Microsoft Excel</span>
          </div>

          {currentScene.demoFormula ? (
            <div className="space-y-3">
              <div className="flex items-center bg-slate-950 border border-emerald-500/40 rounded px-3 py-2 font-mono text-sm">
                <span className="text-emerald-400 italic mr-2.5">fx</span>
                <span className="text-white tracking-wide">
                  {isPlaying ? typedFormula : currentScene.demoFormula}
                </span>
                {isPlaying && <span className="ml-0.5 w-1.5 h-4 bg-emerald-400 inline-block animate-pulse" />}
              </div>
              <div className="grid grid-cols-3 gap-2 text-xs font-mono">
                <div className="bg-slate-800/80 border border-slate-700 rounded p-2.5">
                  <div className="text-slate-400 text-[10px]">Fórmula escrita</div>
                  <div className="text-emerald-300 font-semibold mt-0.5 truncate">
                    {currentScene.demoFormula}
                  </div>
                </div>
                <div className="bg-slate-800/80 border border-slate-700 rounded p-2.5">
                  <div className="text-slate-400 text-[10px]">Acción de Excel</div>
                  <div className="text-slate-200 mt-0.5">Evalúa al pulsar Enter</div>
                </div>
                <div className="bg-emerald-950/60 border border-emerald-600/50 rounded p-2.5">
                  <div className="text-emerald-300 text-[10px]">Resultado en celda</div>
                  <div className="text-white font-bold text-sm mt-0.5 tabular-nums">
                    {currentScene.demoResult}
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="bg-slate-800/80 border border-slate-700 rounded p-3">
                <div className="text-emerald-300 font-semibold mb-1">Paso clave</div>
                <p className="text-slate-200 leading-relaxed">{currentScene.highlightLabel}</p>
              </div>
              <div className="sm:col-span-2 bg-emerald-950/50 border border-emerald-700/40 rounded p-3 flex flex-col justify-center">
                <div className="text-emerald-300 text-[11px] font-medium mb-1">Idea para recordar</div>
                <p className="text-white text-sm leading-relaxed">{currentScene.keyTakeaway}</p>
              </div>
            </div>
          )}
        </div>

        {/* Subtitles Box */}
        {captionsEnabled && (
          <div className="bg-slate-950/85 border border-slate-800 rounded-lg px-4 py-3 text-xs sm:text-sm text-slate-100 leading-relaxed">
            {currentScene.narration}
          </div>
        )}
      </div>

      {/* Controls & Progress */}
      <div className="bg-slate-50 border-t border-slate-200 px-4 py-3 space-y-3">
        {/* Progress bar */}
        <div className="w-full h-1.5 bg-slate-200 rounded-full overflow-hidden">
          <div
            className="h-full bg-[#107C41] transition-all duration-200"
            style={{ width: `${Math.round(progressRatio * 100)}%` }}
          />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={togglePlay}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#107C41] hover:bg-[#0B5E31] text-white text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
              <span>{isPlaying ? 'Pausar' : 'Reproducir video'}</span>
            </button>

            <button
              type="button"
              disabled={sceneIdx === 0}
              onClick={() => handleSelectScene(Math.max(0, sceneIdx - 1))}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              title="Escena anterior"
            >
              <SkipBack className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              disabled={sceneIdx === scenes.length - 1}
              onClick={() => handleSelectScene(Math.min(scenes.length - 1, sceneIdx + 1))}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100 disabled:opacity-40"
              title="Siguiente escena"
            >
              <SkipForward className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setElapsedSec(0);
                if (isPlaying) speakScene(currentScene);
              }}
              className="p-2 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-100"
              title="Repetir escena"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              type="button"
              onClick={() => {
                if (voiceEnabled) stopSpeech();
                setVoiceEnabled((v) => !v);
              }}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                voiceEnabled
                  ? 'bg-white border-slate-300 text-slate-800'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
              title="Activar o silenciar narración de voz en español"
            >
              {voiceEnabled ? <Volume2 className="w-3.5 h-3.5 text-[#107C41]" /> : <VolumeX className="w-3.5 h-3.5" />}
              <span>{voiceEnabled ? 'Voz activa' : 'Sin voz'}</span>
            </button>

            <button
              type="button"
              onClick={() => setCaptionsEnabled((v) => !v)}
              className={`inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
                captionsEnabled
                  ? 'bg-white border-slate-300 text-slate-800'
                  : 'bg-slate-100 border-slate-200 text-slate-500'
              }`}
            >
              <Captions className="w-3.5 h-3.5" />
              <span>Subtítulos</span>
            </button>

            <button
              type="button"
              onClick={() => setSpeed((s) => (s === 1 ? 1.25 : 1))}
              className="px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-slate-700 font-mono font-medium"
            >
              {speed}x
            </button>
          </div>
        </div>

        {/* Chapter selector */}
        <div className="flex flex-wrap gap-1.5 pt-1">
          {scenes.map((sc, i) => (
            <button
              key={sc.id}
              type="button"
              onClick={() => handleSelectScene(i)}
              className={`px-2.5 py-1 text-xs rounded-md border transition-colors text-left ${
                i === sceneIdx
                  ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] font-semibold'
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {sc.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
