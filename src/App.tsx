import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  CheckCircle2,
  Menu,
  X,
  PlayCircle,
  Award,
  RotateCcw,
} from 'lucide-react';
import { CURRICULUM_MODULES } from './data/curriculum';
import { useStudentProgress } from './hooks/useStudentProgress';
import { AppSection } from './types/excel';
import { ModuleView } from './components/ModuleView';
import { SimulatorStudio } from './components/SimulatorStudio';
import { FormulasStudio } from './components/FormulasStudio';
import { ShortcutsStudio } from './components/ShortcutsStudio';
import { GradesTranscript } from './components/GradesTranscript';
import { FinalProjectCertificate } from './components/FinalProjectCertificate';
import { ExcelAnatomyExplorer } from './components/ExcelAnatomyExplorer';
import { PWAInstallButton, OfflineIndicator } from './components/PWAInstallButton';

export default function App() {
  const {
    progress,
    setStudentName,
    markVideoWatched,
    markExerciseCompleted,
    recordExamResult,
    markShortcutMastered,
    saveFinalProjectWorkbook,
    completeFinalProject,
    saveCustomWorkbook,
    deleteCustomWorkbook,
    resetAllProgress,
  } = useStudentProgress();

  const [section, setSection] = useState<AppSection>('ruta');
  const [activeModuleId, setActiveModuleId] = useState<string>(CURRICULUM_MODULES[0].id);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);

  const activeModuleIdx = useMemo(
    () => Math.max(0, CURRICULUM_MODULES.findIndex((m) => m.id === activeModuleId)),
    [activeModuleId]
  );
  const activeModule = CURRICULUM_MODULES[activeModuleIdx] ?? CURRICULUM_MODULES[0];

  const openModule = (modId: string) => {
    setActiveModuleId(modId);
    setSection('modulo');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const navigate = (target: AppSection) => {
    setSection(target);
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Summary counts for route overview
  const totalExercises = CURRICULUM_MODULES.reduce((a, m) => a + m.exercises.length, 0);
  const completedExercises = CURRICULUM_MODULES.reduce(
    (a, m) => a + (progress.modules[m.id]?.completedExercises.length ?? 0),
    0
  );
  const passedExams = CURRICULUM_MODULES.filter((m) => {
    const score = progress.modules[m.id]?.bestExamScore;
    return score !== null && score !== undefined && score >= m.examPassingScore;
  }).length;

  const navItems: Array<{ id: AppSection; label: string }> = [
    { id: 'ruta', label: 'Ruta' },
    { id: 'simulador', label: 'Simulador' },
    { id: 'formulas', label: 'Fórmulas' },
    { id: 'atajos', label: 'Atajos' },
    { id: 'notas', label: 'Notas' },
  ];

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-slate-900">
      {/* Strict 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-element Brand Wordmark */}
          <button
            type="button"
            onClick={() => navigate('ruta')}
            className="font-display text-xl font-extrabold tracking-tight text-[#0B5E31] whitespace-nowrap shrink-0 cursor-pointer"
          >
            ExcelPaso
          </button>

          {/* Zone 2: 5 concise single-line text nav links */}
          <nav
            aria-label="Navegación principal"
            className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-600"
          >
            {navItems.map((item) => {
              const isCurrent =
                section === item.id || (section === 'modulo' && item.id === 'ruta');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 transition-colors border-b-2 cursor-pointer ${
                    isCurrent
                      ? 'text-slate-950 border-[#107C41] font-semibold'
                      : 'border-transparent hover:text-slate-950 hover:border-slate-300'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary CTA button (+ mobile toggle) */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => navigate('proyecto')}
              className="hidden sm:inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#107C41] hover:bg-[#0B5E31] rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Proyecto Final</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label="Abrir menú de navegación"
              className="md:hidden p-2 rounded-lg text-slate-700 hover:bg-slate-100"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-slate-200 bg-white px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.id)}
                className={`block w-full text-left px-3 py-2 rounded-lg text-sm font-medium ${
                  section === item.id
                    ? 'bg-emerald-50 text-[#0B5E31] font-semibold'
                    : 'text-slate-700 hover:bg-slate-50'
                }`}
              >
                {item.label}
              </button>
            ))}
            <button
              type="button"
              onClick={() => navigate('proyecto')}
              className="block w-full text-center mt-2 px-4 py-2.5 rounded-lg text-sm font-semibold bg-[#107C41] text-white"
            >
              Proyecto Final y Certificado
            </button>
          </div>
        )}
      </header>

      {/* Main Content Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8 sm:py-10">
        {section === 'ruta' && (
          <div className="space-y-12">
            {/* Hero 2-Column Split (items-stretch) */}
            <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <div className="lg:col-span-7 flex flex-col justify-center space-y-5">
                <p className="text-xs font-semibold text-[#0B5E31]">
                  Academia Interactiva para Principiantes · {CURRICULUM_MODULES.length} Niveles con Certificado
                </p>
                <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.12]">
                  Aprende Excel desde cero haciendo facturas, inventarios y nóminas reales
                </h1>
                <p className="text-base text-slate-600 leading-relaxed max-w-2xl">
                  Empieza sin complicaciones desde cómo moverte con el teclado, dar formato visual, usar autorrelleno y funciones básicas, hasta crear tablas con filtros, gráficos sencillos, tu presupuesto personal e imprimir sin cortes.
                </p>

                <div className="flex flex-wrap items-center gap-4 pt-1">
                  <button
                    type="button"
                    onClick={() => openModule(CURRICULUM_MODULES[0].id)}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#107C41] hover:bg-[#0B5E31] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Comenzar Nivel 1</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => navigate('simulador')}
                    className="inline-flex items-center gap-2 px-5 py-3 bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    <span>Abrir Simulador Libre</span>
                  </button>

                  <PWAInstallButton variant="hero" />
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="h-full min-h-[260px] rounded-2xl overflow-hidden border border-slate-200 bg-white">
                  <img
                    src="/src/assets/images/hero_excel_academy_1796700842920.jpg"
                    alt="Escritorio de estudio con computador mostrando hojas de cálculo financieras y gráficos de Excel"
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </section>

            {/* Full-Width 4-Column Summary Strip below Hero */}
            <section className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-500">Niveles Aprobados</div>
                <div className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {passedExams} / {CURRICULUM_MODULES.length}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Con video-lección y examen</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-500">Ejercicios Completados</div>
                <div className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
                  {completedExercises} / {totalExercises}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Autoevaluados en simulador</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-500">Formatos de Exportación</div>
                <div className="font-display text-xl font-bold text-slate-900 mt-1">
                  XLSX · CSV · PDF
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Descarga real de tus documentos</div>
              </div>

              <div className="bg-white border border-slate-200 rounded-xl p-4">
                <div className="text-xs text-slate-500">Certificación Final</div>
                <div className="font-display text-xl font-bold text-[#0B5E31] mt-1">
                  {progress.finalProject.completed ? 'Obtenido' : 'Proyecto 3 Hojas'}
                </div>
                <button
                  type="button"
                  onClick={() => navigate('proyecto')}
                  className="text-xs font-semibold text-slate-700 hover:text-[#0B5E31] mt-0.5 inline-flex items-center gap-1"
                >
                  <span>{progress.finalProject.completed ? 'Descargar PDF' : 'Ver requisitos'}</span>
                  <ArrowRight className="w-3 h-3" />
                </button>
              </div>
            </section>

            {/* 6-Level Learning Path Grid */}
            <section className="space-y-5">
              <div className="flex flex-wrap items-end justify-between gap-3">
                <div>
                  <h2 className="font-display text-2xl font-bold text-slate-900">
                    Ruta de Aprendizaje Paso a Paso
                  </h2>
                  <p className="text-sm text-slate-600 mt-1">
                    Cada nivel incluye video-lección explicativa, guía práctica, 3 ejercicios interactivos y examen de Verdadero/Falso y lista desplegable.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigate('notas')}
                  className="text-sm font-semibold text-[#0B5E31] hover:underline whitespace-nowrap"
                >
                  Ver registro de calificaciones
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {CURRICULUM_MODULES.map((mod) => {
                  const rec = progress.modules[mod.id];
                  const doneEx = rec?.completedExercises.length ?? 0;
                  const bestScore = rec?.bestExamScore;
                  const examPassed =
                    bestScore !== null &&
                    bestScore !== undefined &&
                    bestScore >= mod.examPassingScore;
                  const pct = Math.round(
                    ((doneEx + (examPassed ? 1 : 0) + (rec?.videoWatched ? 1 : 0)) /
                      (mod.exercises.length + 2)) *
                      100
                  );

                  return (
                    <div
                      key={mod.id}
                      onClick={() => openModule(mod.id)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault();
                          openModule(mod.id);
                        }
                      }}
                      className="group bg-white border border-slate-200 hover:border-[#107C41] rounded-xl p-5 flex flex-col justify-between gap-4 transition-all cursor-pointer text-left"
                    >
                      <div className="space-y-2.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                          <span>
                            Nivel {mod.number} · {mod.durationMinutes} min · {mod.exercises.length} ejercicios
                          </span>
                          {examPassed && (
                            <CheckCircle2
                              className="w-4 h-4 text-[#107C41] shrink-0"
                              aria-label="Nivel aprobado"
                            />
                          )}
                        </div>

                        <h3 className="font-display text-lg font-bold text-slate-900 group-hover:text-[#0B5E31] transition-colors">
                          {String(mod.number).padStart(2, '0')}. {mod.shortTitle}
                        </h3>

                        <p className="text-sm text-slate-600 leading-relaxed line-clamp-3">
                          {mod.subtitle}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100">
                        <div className="flex items-center justify-between text-xs text-slate-600 tabular-nums">
                          <span>
                            Ejercicios: <strong>{doneEx}/{mod.exercises.length}</strong>
                          </span>
                          <span>
                            Examen:{' '}
                            <strong className={examPassed ? 'text-[#0B5E31]' : 'text-slate-800'}>
                              {bestScore !== null && bestScore !== undefined
                                ? `${bestScore}%`
                                : 'Pendiente'}
                            </strong>
                          </span>
                        </div>

                        <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                          <div
                            className="h-full bg-[#107C41] transition-all duration-300"
                            style={{ width: `${pct}%` }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs font-semibold text-[#0B5E31]">
                          <span className="inline-flex items-center gap-1.5">
                            <PlayCircle className="w-4 h-4" />
                            <span>{pct > 0 ? 'Continuar nivel' : 'Iniciar nivel'}</span>
                          </span>
                          <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Interactive Anatomy & Basics Reference directly accessible on Home */}
            <section className="space-y-5 pt-4 border-t border-slate-200">
              <div className="max-w-3xl">
                <p className="text-xs font-semibold text-[#0B5E31] mb-1">
                  Antes de comenzar · Guía Visual Interactiva
                </p>
                <h2 className="font-display text-2xl font-bold text-slate-900">
                  Conoce todas las partes de Excel, sus límites y cómo empezar
                </h2>
                <p className="text-sm text-slate-600 mt-1">
                  Explora cuántas filas, columnas y hojas trae un libro nuevo y haz clic sobre cada zona de la ventana de Excel para descubrir qué hace.
                </p>
              </div>
              <ExcelAnatomyExplorer />
            </section>

            {/* Final Project Callout Strip */}
            <section className="bg-white border border-slate-200 rounded-xl p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div className="space-y-1.5 max-w-2xl">
                <div className="flex items-center gap-2 text-xs font-semibold text-[#0B5E31]">
                  <Award className="w-4 h-4" />
                  <span>Proyecto Final Integrador</span>
                </div>
                <h3 className="font-display text-xl sm:text-2xl font-bold text-slate-900">
                  Construye un libro completo con Factura, Inventario y Nómina para recibir tu certificado
                </h3>
                <p className="text-sm text-slate-600">
                  Al finalizar tus niveles presentarás un proyecto práctico de 3 hojas evaluado automáticamente y podrás descargar tu certificado oficial en PDF.
                </p>
              </div>

              <button
                type="button"
                onClick={() => navigate('proyecto')}
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#107C41] hover:bg-[#0B5E31] text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <span>Ir al Proyecto Final</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </section>
          </div>
        )}

        {section === 'modulo' && (
          <ModuleView
            module={activeModule}
            record={progress.modules[activeModule.id]}
            hasPrev={activeModuleIdx > 0}
            hasNext={activeModuleIdx < CURRICULUM_MODULES.length - 1}
            onBack={() => navigate('ruta')}
            onPrevModule={() => openModule(CURRICULUM_MODULES[activeModuleIdx - 1].id)}
            onNextModule={() => openModule(CURRICULUM_MODULES[activeModuleIdx + 1].id)}
            onVideoComplete={() => markVideoWatched(activeModule.id)}
            onExerciseComplete={(exId) => markExerciseCompleted(activeModule.id, exId)}
            onExamSubmit={(score) => recordExamResult(activeModule.id, score)}
          />
        )}

        {section === 'simulador' && (
          <SimulatorStudio
            savedWorkbooks={progress.savedWorkbooks}
            onSaveWorkbook={saveCustomWorkbook}
            onDeleteWorkbook={deleteCustomWorkbook}
          />
        )}

        {section === 'formulas' && <FormulasStudio />}

        {section === 'atajos' && (
          <ShortcutsStudio
            masteredShortcuts={progress.masteredShortcuts}
            onMasterShortcut={markShortcutMastered}
          />
        )}

        {section === 'notas' && (
          <GradesTranscript
            progress={progress}
            onUpdateStudentName={setStudentName}
            onOpenModule={openModule}
            onOpenFinalProject={() => navigate('proyecto')}
          />
        )}

        {section === 'proyecto' && (
          <FinalProjectCertificate
            progress={progress}
            onUpdateStudentName={setStudentName}
            onSaveProjectWorkbook={saveFinalProjectWorkbook}
            onCompleteProject={completeFinalProject}
            onOpenModule={openModule}
          />
        )}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="border-t border-slate-200 bg-white mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
          <div>
            ExcelPaso · Academia Interactiva de Excel Básico para Principiantes
          </div>
          <div className="flex items-center gap-4 flex-wrap">
            <PWAInstallButton variant="compact" />
            <button
              type="button"
              onClick={() => navigate('formulas')}
              className="hover:text-slate-900 transition-colors"
            >
              Guía de Fórmulas
            </button>
            <button
              type="button"
              onClick={() => navigate('atajos')}
              className="hover:text-slate-900 transition-colors"
            >
              Atajos de Teclado
            </button>
            {!confirmReset ? (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-1 text-slate-400 hover:text-red-600 transition-colors"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Reiniciar progreso</span>
              </button>
            ) : (
              <span className="inline-flex items-center gap-2 text-red-700 font-medium">
                <span>¿Borrar notas?</span>
                <button
                  type="button"
                  onClick={() => {
                    resetAllProgress();
                    setConfirmReset(false);
                  }}
                  className="underline font-semibold"
                >
                  Sí, reiniciar
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="text-slate-600 hover:underline"
                >
                  Cancelar
                </button>
              </span>
            )}
          </div>
        </div>
      </footer>
      <OfflineIndicator />
    </div>
  );
}
