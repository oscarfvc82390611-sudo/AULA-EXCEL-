import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Circle,
  HelpCircle,
  PlayCircle,
  BookOpen,
  Table2,
  ClipboardCheck,
  Lightbulb,
} from 'lucide-react';
import { LearningModule, ModuleGradeRecord, WorkbookData } from '../types/excel';
import { cloneWorkbook } from '../data/templates';
import { evaluateExerciseChecks } from '../utils/exerciseChecker';
import { VideoLessonPlayer } from './VideoLessonPlayer';
import { ExcelAnatomyExplorer } from './ExcelAnatomyExplorer';
import { ExcelSimulator } from './ExcelSimulator';
import { ModuleExam } from './ModuleExam';

interface ModuleViewProps {
  module: LearningModule;
  record: ModuleGradeRecord;
  hasPrev: boolean;
  hasNext: boolean;
  onBack: () => void;
  onPrevModule: () => void;
  onNextModule: () => void;
  onVideoComplete: () => void;
  onExerciseComplete: (exerciseId: string) => void;
  onExamSubmit: (scorePercent: number) => void;
}

type ModuleTab = 'video' | 'guia' | 'ejercicios' | 'examen';

export const ModuleView: React.FC<ModuleViewProps> = ({
  module,
  record,
  hasPrev,
  hasNext,
  onBack,
  onPrevModule,
  onNextModule,
  onVideoComplete,
  onExerciseComplete,
  onExamSubmit,
}) => {
  const [activeTab, setActiveTab] = useState<ModuleTab>('video');
  const [activeExerciseIdx, setActiveExerciseIdx] = useState(0);
  const [exerciseWorkbooks, setExerciseWorkbooks] = useState<Record<string, WorkbookData>>({});
  const [openHintId, setOpenHintId] = useState<string | null>(null);

  // Reset tab and exercise index when switching module
  useEffect(() => {
    setActiveTab('video');
    setActiveExerciseIdx(0);
    setOpenHintId(null);
  }, [module.id]);

  const currentExercise = module.exercises[activeExerciseIdx] ?? module.exercises[0];
  const currentWorkbook: WorkbookData =
    exerciseWorkbooks[currentExercise.id] ?? cloneWorkbook(currentExercise.starterWorkbook);

  const checkResults = useMemo(
    () => evaluateExerciseChecks(currentWorkbook, currentExercise.checks),
    [currentWorkbook, currentExercise.checks]
  );

  const allChecksPassed =
    checkResults.length > 0 && checkResults.every((c) => c.passed);

  useEffect(() => {
    if (allChecksPassed && !record.completedExercises.includes(currentExercise.id)) {
      onExerciseComplete(currentExercise.id);
    }
  }, [allChecksPassed, currentExercise.id, record.completedExercises, onExerciseComplete]);

  const handleWorkbookChange = (wb: WorkbookData) => {
    setExerciseWorkbooks((prev) => ({
      ...prev,
      [currentExercise.id]: wb,
    }));
  };

  const handleResetExercise = () => {
    setExerciseWorkbooks((prev) => ({
      ...prev,
      [currentExercise.id]: cloneWorkbook(currentExercise.starterWorkbook),
    }));
  };

  return (
    <div className="space-y-6">
      {/* Breadcrumb & Module Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-slate-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Volver a la Ruta de Aprendizaje</span>
        </button>

        <div className="flex items-center gap-2 text-xs">
          {hasPrev && (
            <button
              type="button"
              onClick={onPrevModule}
              className="px-3 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 font-medium whitespace-nowrap"
            >
              Nivel anterior
            </button>
          )}
          {hasNext && (
            <button
              type="button"
              onClick={onNextModule}
              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#107C41] hover:bg-[#0B5E31] text-white font-medium whitespace-nowrap"
            >
              <span>Siguiente nivel</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Title Block */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 mb-1.5">
          <span className="font-semibold text-[#0B5E31]">{module.levelLabel}</span>
          <span aria-hidden="true">·</span>
          <span>Duración estimada: {module.durationMinutes} min</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Ejercicios: {record.completedExercises.length}/{module.exercises.length}
          </span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">
            Examen:{' '}
            {record.bestExamScore !== null ? `${record.bestExamScore}%` : 'Pendiente'}
          </span>
        </div>

        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          {module.number}. {module.title}
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-2 max-w-3xl leading-relaxed">
          {module.subtitle}
        </p>

        {/* Segmented Tabs inside Module */}
        <div className="mt-5 pt-4 border-t border-slate-200 flex flex-wrap items-center gap-1.5">
          {[
            { id: 'video' as const, label: '1. Video-Lección', icon: PlayCircle },
            { id: 'guia' as const, label: '2. Guía Paso a Paso', icon: BookOpen },
            {
              id: 'ejercicios' as const,
              label: `3. Ejercicios (${record.completedExercises.length}/${module.exercises.length})`,
              icon: Table2,
            },
            {
              id: 'examen' as const,
              label: `4. Examen del Nivel`,
              icon: ClipboardCheck,
            },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2 text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#107C41] text-white'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200/80'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* TAB 1: VIDEO LESSON (+ Anatomy Explorer for Level 1) */}
      {activeTab === 'video' && (
        <div className="space-y-6">
          <VideoLessonPlayer
            title={module.videoTitle}
            scenes={module.videoScenes}
            watched={record.videoWatched}
            onComplete={onVideoComplete}
          />

          <div className="bg-white border border-slate-200 rounded-xl p-5">
            <h3 className="font-display text-base font-bold text-slate-900 mb-3">
              Lo que dominarás en este nivel
            </h3>
            <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-slate-700">
              {module.goals.map((goal, i) => (
                <li key={i} className="flex items-start gap-2.5">
                  <CheckCircle2 className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                  <span>{goal}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 pt-4 border-t border-slate-100 flex flex-wrap items-center justify-end gap-3">
              <button
                type="button"
                onClick={() => setActiveTab('guia')}
                className="px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
              >
                Leer Guía Paso a Paso
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('ejercicios')}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-[#107C41] hover:bg-[#0B5E31] text-white"
              >
                Ir a los Ejercicios Prácticos
              </button>
            </div>
          </div>

          {module.number === 1 && <ExcelAnatomyExplorer />}
        </div>
      )}

      {/* TAB 2: STEP-BY-STEP GUIDE */}
      {activeTab === 'guia' && (
        <div className="space-y-6">
          {module.number === 1 && <ExcelAnatomyExplorer />}

          <div className="space-y-4">
            {module.lessons.map((lesson, idx) => (
              <div key={idx} className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6 space-y-3">
                <h3 className="font-display text-lg font-bold text-slate-900">
                  {idx + 1}. {lesson.title}
                </h3>
                <p className="text-sm text-slate-600 leading-relaxed">{lesson.summary}</p>

                {lesson.steps && (
                  <ol className="space-y-2 text-sm text-slate-700 list-decimal pl-5 pt-1">
                    {lesson.steps.map((st, sIdx) => (
                      <li key={sIdx} className="leading-relaxed">
                        {st}
                      </li>
                    ))}
                  </ol>
                )}

                {lesson.formulaExample && (
                  <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <div className="text-slate-500 mb-0.5">Fórmula modelo</div>
                      <code className="font-mono text-sm font-bold text-[#0B5E31]">
                        {lesson.formulaExample.formula}
                      </code>
                    </div>
                    <div>
                      <div className="text-slate-500 mb-0.5">Qué hace paso a paso</div>
                      <p className="text-slate-700">{lesson.formulaExample.meaning}</p>
                    </div>
                    <div>
                      <div className="text-slate-500 mb-0.5">Resultado esperado</div>
                      <p className="font-semibold text-slate-900">{lesson.formulaExample.result}</p>
                    </div>
                  </div>
                )}

                {lesson.tip && (
                  <div className="flex items-start gap-2.5 pt-2 text-xs text-slate-700 bg-emerald-50/50 border border-emerald-200/70 rounded-lg p-3">
                    <Lightbulb className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                    <p>
                      <strong className="text-[#0B5E31]">Consejo práctico:</strong> {lesson.tip}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => setActiveTab('ejercicios')}
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5E31] text-white text-sm font-semibold rounded-lg transition-colors"
            >
              <span>Practicar en el Simulador</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* TAB 3: INTERACTIVE EXERCISES IN LIVE SIMULATOR */}
      {activeTab === 'ejercicios' && (
        <div className="space-y-5">
          {/* Exercise Selector Strip */}
          <div className="flex flex-wrap items-center gap-2">
            {module.exercises.map((ex, i) => {
              const isDone = record.completedExercises.includes(ex.id);
              const isSelected = i === activeExerciseIdx;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => {
                    setActiveExerciseIdx(i);
                    setOpenHintId(null);
                  }}
                  className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border text-xs sm:text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
                    isSelected
                      ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] font-semibold'
                      : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  {isDone ? (
                    <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                  ) : (
                    <Circle className="w-4 h-4 text-slate-300" />
                  )}
                  <span>Ejercicio {module.number}.{i + 1}</span>
                </button>
              );
            })}
          </div>

          {/* Two-Zone Sandbox Layout (Instructions/Checks + Interactive Excel Grid) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Instructions & Live Auto-Grader */}
            <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
              <div>
                <div className="text-xs text-slate-500 mb-1">
                  Práctica guiada · {currentExercise.difficulty}
                </div>
                <h3 className="font-display text-base font-bold text-slate-900">
                  {currentExercise.title}
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 mt-1">
                  {currentExercise.objective}
                </p>
              </div>

              <div className="space-y-1.5">
                <div className="text-xs font-semibold text-slate-800">Instrucciones paso a paso:</div>
                <ol className="space-y-1.5 text-xs text-slate-600 list-decimal pl-4">
                  {currentExercise.instructions.map((ins, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {ins}
                    </li>
                  ))}
                </ol>
              </div>

              {/* Automated Verification Checklist */}
              <div className="pt-3 border-t border-slate-200 space-y-2.5">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-slate-800">Verificación automática:</span>
                  <span className="font-mono font-semibold text-[#0B5E31] tabular-nums">
                    {checkResults.filter((c) => c.passed).length}/{checkResults.length}
                  </span>
                </div>

                <div className="space-y-2">
                  {checkResults.map((chk) => (
                    <div
                      key={chk.id}
                      className={`p-2.5 rounded-lg border text-xs transition-colors ${
                        chk.passed
                          ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                          : 'bg-slate-50 border-slate-200 text-slate-700'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-start gap-2">
                          {chk.passed ? (
                            <CheckCircle2 className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
                          ) : (
                            <Circle className="w-4 h-4 text-slate-400 shrink-0 mt-0.5" />
                          )}
                          <span className={chk.passed ? 'font-medium' : ''}>{chk.label}</span>
                        </div>
                        {!chk.passed && (
                          <button
                            type="button"
                            onClick={() => setOpenHintId(openHintId === chk.id ? null : chk.id)}
                            className="text-slate-400 hover:text-[#107C41] shrink-0"
                            title="Ver pista"
                          >
                            <HelpCircle className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                      {!chk.passed && openHintId === chk.id && (
                        <p className="mt-2 pt-2 border-t border-slate-200 text-[11px] text-[#0B5E31]">
                          <strong>Pista:</strong> {chk.hint}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {allChecksPassed && (
                <div className="p-3.5 rounded-lg bg-emerald-50 border border-emerald-300 text-emerald-950 space-y-2">
                  <p className="text-xs font-bold text-[#0B5E31]">
                    ¡Ejercicio completado con éxito!
                  </p>
                  <p className="text-xs leading-relaxed">{currentExercise.solutionNotes}</p>
                  {activeExerciseIdx < module.exercises.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        setActiveExerciseIdx((i) => i + 1);
                        setOpenHintId(null);
                      }}
                      className="w-full py-2 bg-[#107C41] hover:bg-[#0B5E31] text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      Pasar al siguiente ejercicio
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setActiveTab('examen')}
                      className="w-full py-2 bg-[#107C41] hover:bg-[#0B5E31] text-white text-xs font-semibold rounded-md transition-colors"
                    >
                      Presentar Examen del Nivel {module.number}
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Live Excel Simulator */}
            <div className="lg:col-span-8">
              <ExcelSimulator
                workbook={currentWorkbook}
                onChange={handleWorkbookChange}
                onReset={handleResetExercise}
                compact
                showChartByDefault={Boolean(currentExercise.starterWorkbook.sheets[0]?.chartConfig?.enabled)}
              />
              <p className="text-xs text-slate-500 mt-2">
                Las celdas resaltadas en color crema suave son donde debes escribir tus fórmulas o datos. Haz doble clic en cualquier celda o escribe en la barra <code className="font-mono">fx</code> y pulsa Enter.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: MODULE EXAM (True/False + Dropdown Select) */}
      {activeTab === 'examen' && (
        <ModuleExam
          title={module.examTitle}
          passingScore={module.examPassingScore}
          questions={module.examQuestions}
          bestScore={record.bestExamScore}
          onSubmitResult={onExamSubmit}
        />
      )}
    </div>
  );
};
