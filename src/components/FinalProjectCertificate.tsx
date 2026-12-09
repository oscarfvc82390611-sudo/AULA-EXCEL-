import React, { useMemo, useState } from 'react';
import {
  Award,
  CheckCircle2,
  Circle,
  Download,
  HelpCircle,
  Lock,
  Sparkles,
  FileSpreadsheet,
} from 'lucide-react';
import { CURRICULUM_MODULES, FINAL_PROJECT_CHECKS } from '../data/curriculum';
import { cloneWorkbook, FINAL_PROJECT_STARTER } from '../data/templates';
import { StudentProgress, WorkbookData } from '../types/excel';
import { evaluateExerciseChecks } from '../utils/exerciseChecker';
import { exportCertificatePDF, exportWorkbookToXLSX } from '../utils/exportEngine';
import { ExcelSimulator } from './ExcelSimulator';

interface FinalProjectCertificateProps {
  progress: StudentProgress;
  onUpdateStudentName: (name: string) => void;
  onSaveProjectWorkbook: (wb: WorkbookData) => void;
  onCompleteProject: (wb: WorkbookData, score: number) => void;
  onOpenModule: (moduleId: string) => void;
}

export const FinalProjectCertificate: React.FC<FinalProjectCertificateProps> = ({
  progress,
  onUpdateStudentName,
  onSaveProjectWorkbook,
  onCompleteProject,
  onOpenModule,
}) => {
  const [workbook, setWorkbook] = useState<WorkbookData>(
    () => progress.finalProject.workbook ?? cloneWorkbook(FINAL_PROJECT_STARTER)
  );
  const [openHintId, setOpenHintId] = useState<string | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);

  const checkResults = useMemo(
    () => evaluateExerciseChecks(workbook, FINAL_PROJECT_CHECKS),
    [workbook]
  );

  const passedChecksCount = checkResults.filter((c) => c.passed).length;
  const projectScore = Math.round((passedChecksCount / checkResults.length) * 100);
  const projectPassed = projectScore >= 80; // At least 12 of 14 checks (86%+) or all 14!

  const passedLevels = CURRICULUM_MODULES.filter((m) => {
    const s = progress.modules[m.id]?.bestExamScore;
    return s !== null && s !== undefined && s >= m.examPassingScore;
  });

  const allLevelsPassed = passedLevels.length === CURRICULUM_MODULES.length;

  const overallAverage = useMemo(() => {
    const scores = CURRICULUM_MODULES.map((m) => progress.modules[m.id]?.bestExamScore).filter(
      (s): s is number => s !== null && s !== undefined
    );
    const combined = [...scores, progress.finalProject.completed ? progress.finalProject.score : projectScore];
    if (combined.length === 0) return projectScore;
    return Math.round(combined.reduce((a, b) => a + b, 0) / combined.length);
  }, [progress.modules, progress.finalProject, projectScore]);

  const handleWorkbookUpdate = (updated: WorkbookData) => {
    setWorkbook(updated);
    onSaveProjectWorkbook(updated);
  };

  const handleSubmitFinalProject = () => {
    if (!progress.studentName.trim()) {
      setSubmitMessage('Por favor escribe tu nombre completo antes de emitir el certificado.');
      return;
    }
    if (!projectPassed) {
      setSubmitMessage(
        `Tu proyecto lleva ${passedChecksCount} de ${checkResults.length} puntos (${projectScore}%). Completa al menos el 80% de las fórmulas en las 3 hojas para aprobar.`
      );
      return;
    }
    onCompleteProject(workbook, projectScore);
    setSubmitMessage(null);
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#0B5E31] mb-1">
          Evaluación Integradora Final · Certificación ExcelPaso
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Proyecto Final Integrador y Certificado Oficial
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
          Demuestra todo lo aprendido en los {CURRICULUM_MODULES.length} niveles completando un libro empresarial de 3 hojas
          (<strong>Factura</strong>, <strong>Inventario</strong> y <strong>Nómina</strong>) con
          fórmulas reales y renombrando tu libro. Al aprobarlo desbloquearás tu certificado oficial
          descargable en PDF.
        </p>
      </div>

      {/* Prerequisite Progress Bar across all levels */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <h3 className="font-display text-sm font-bold text-slate-900">
            Requisitos del Programa ({passedLevels.length}/{CURRICULUM_MODULES.length} exámenes aprobados · Proyecto: {projectScore}%)
          </h3>
          <span className="text-xs text-slate-500">
            {allLevelsPassed
              ? 'Todos los exámenes de nivel aprobados'
              : 'Puedes avanzar en tu proyecto y completar los exámenes pendientes en cualquier momento'}
          </span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          {CURRICULUM_MODULES.map((m) => {
            const s = progress.modules[m.id]?.bestExamScore;
            const ok = s !== null && s !== undefined && s >= m.examPassingScore;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => onOpenModule(m.id)}
                className={`p-2.5 rounded-lg border text-left transition-colors ${
                  ok
                    ? 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between text-xs font-semibold">
                  <span>Nivel {m.number}</span>
                  {ok ? (
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#107C41]" />
                  ) : (
                    <Circle className="w-3.5 h-3.5 text-slate-300" />
                  )}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5 tabular-nums">
                  {s !== null && s !== undefined ? `Nota: ${s}%` : 'Sin presentar'}
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Official Certificate Showcase (Unlocked when Final Project is completed) */}
      {progress.finalProject.completed && (
        <div className="bg-[#FCFCF9] border-2 border-[#107C41] rounded-2xl p-6 sm:p-10 shadow-xs">
          <div className="border border-amber-600/40 rounded-xl p-6 sm:p-8 text-center space-y-5 relative">
            <div className="flex justify-center">
              <img
                src="/src/assets/images/certificate_seal_emblem_1796700843253.jpg"
                alt="Sello académico oficial ExcelPaso"
                referrerPolicy="no-referrer"
                className="w-20 h-20 rounded-full object-cover border border-emerald-200"
              />
            </div>

            <div className="space-y-1">
              <p className="text-xs font-semibold tracking-widest text-[#107C41]">
                ACADEMIA INTERACTIVA EXCELPASO
              </p>
              <h3 className="font-display text-2xl sm:text-4xl font-extrabold text-slate-900">
                Certificado de Finalización
              </h3>
              <p className="text-sm text-slate-600">Se otorga el presente reconocimiento académico a:</p>
            </div>

            <div className="py-2">
              <p className="font-display text-2xl sm:text-3xl font-bold text-[#0B5E31]">
                {progress.studentName || 'Estudiante ExcelPaso'}
              </p>
              <div className="w-64 h-px bg-slate-300 mx-auto mt-2" />
            </div>

            <p className="text-sm text-slate-700 max-w-2xl mx-auto leading-relaxed">
              Por haber completado satisfactoriamente el curso práctico de{' '}
              <strong>Excel Básico Aplicado</strong> (Anatomía, Formato y Autorrelleno, Fórmulas, Facturación, Inventarios,
              Nómina, Filtros, Gráficos, Presupuesto e Impresión y Proyecto Final Integrador).
            </p>

            <div className="flex flex-wrap items-center justify-center gap-4 text-xs text-slate-600 tabular-nums pt-1">
              <span>
                Promedio Final: <strong className="text-slate-900">{overallAverage}% ({((overallAverage / 100) * 5).toFixed(1)}/5.0)</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span>
                Fecha: <strong className="text-slate-900">{progress.finalProject.completedDate}</strong>
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-mono">
                Código: <strong className="text-slate-900">{progress.finalProject.certificateCode}</strong>
              </span>
            </div>

            <div className="pt-4 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() =>
                  exportCertificatePDF(
                    progress.studentName || 'Estudiante ExcelPaso',
                    overallAverage,
                    progress.finalProject.completedDate || new Date().toLocaleDateString('es-ES'),
                    progress.finalProject.certificateCode || 'EXP-2026-CERT'
                  )
                }
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5E31] text-white text-sm font-semibold rounded-lg transition-colors"
              >
                <Download className="w-4 h-4" />
                <span>Descargar Certificado en PDF</span>
              </button>

              <button
                type="button"
                onClick={() => exportWorkbookToXLSX(workbook)}
                className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-sm font-semibold rounded-lg transition-colors"
              >
                <FileSpreadsheet className="w-4 h-4 text-[#107C41]" />
                <span>Descargar Proyecto (.xlsx)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Workspace: Rubric Checklist + 3-Sheet Simulator */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Rubric & Submission Panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div>
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="font-semibold text-[#0B5E31]">Rúbrica Automática</span>
              <span className="font-mono font-bold text-slate-900 tabular-nums">
                {passedChecksCount}/{checkResults.length} ({projectScore}%)
              </span>
            </div>
            <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
              <div
                className="h-full bg-[#107C41] transition-all duration-300"
                style={{ width: `${projectScore}%` }}
              />
            </div>
          </div>

          <div>
            <label htmlFor="cert-student-name" className="block text-xs font-semibold text-slate-700 mb-1">
              Tu nombre completo para el certificado:
            </label>
            <input
              id="cert-student-name"
              type="text"
              value={progress.studentName}
              onChange={(e) => onUpdateStudentName(e.target.value)}
              placeholder="Ej. María Fernanda Rojas"
              className="w-full px-3 py-2 text-sm bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-[#107C41] focus:bg-white"
            />
          </div>

          <div className="space-y-1.5 max-h-[360px] overflow-y-auto excel-scroll pr-1">
            {checkResults.map((chk) => (
              <div
                key={chk.id}
                className={`p-2.5 rounded-lg border text-xs ${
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
                    <span>{chk.label}</span>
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
                  <p className="mt-1.5 pt-1.5 border-t border-slate-200 text-[11px] text-[#0B5E31]">
                    <strong>Pista:</strong> {chk.hint}
                  </p>
                )}
              </div>
            ))}
          </div>

          {submitMessage && (
            <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg p-2.5">
              {submitMessage}
            </p>
          )}

          <button
            type="button"
            onClick={handleSubmitFinalProject}
            className={`w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-colors ${
              projectPassed
                ? 'bg-[#107C41] hover:bg-[#0B5E31] text-white'
                : 'bg-slate-900 hover:bg-slate-800 text-white'
            }`}
          >
            {projectPassed ? (
              <>
                <Award className="w-4 h-4" />
                <span>
                  {progress.finalProject.completed
                    ? 'Actualizar Certificado'
                    : 'Entregar Proyecto y Obtener Certificado'}
                </span>
              </>
            ) : (
              <>
                <Lock className="w-4 h-4" />
                <span>Validar Entrega ({projectScore}% / 80% mín.)</span>
              </>
            )}
          </button>

          {!allLevelsPassed && (
            <p className="text-[11px] text-slate-500 flex items-start gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#107C41] shrink-0 mt-0.5" />
              <span>
                Tip: Aprueba también los {CURRICULUM_MODULES.length} exámenes de nivel para que tu promedio en el certificado refleje el curso completo.
              </span>
            </p>
          )}
        </div>

        {/* 3-Sheet Final Project Simulator */}
        <div className="lg:col-span-8 space-y-2">
          <ExcelSimulator
            workbook={workbook}
            onChange={handleWorkbookUpdate}
            onReset={() => {
              const fresh = cloneWorkbook(FINAL_PROJECT_STARTER);
              setWorkbook(fresh);
              onSaveProjectWorkbook(fresh);
            }}
            showChartByDefault
          />
          <p className="text-xs text-slate-500">
            Navega entre las 3 pestañas inferiores (<strong>Factura</strong>, <strong>Inventario</strong> y <strong>Nomina</strong>), completa las celdas resaltadas en crema con sus fórmulas y cambia el nombre del libro arriba a la izquierda.
          </p>
        </div>
      </div>
    </div>
  );
};
