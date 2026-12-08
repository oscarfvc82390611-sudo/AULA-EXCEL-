import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
} from 'recharts';
import { Download, CheckCircle2, Clock, Award, User, ArrowRight } from 'lucide-react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { StudentProgress } from '../types/excel';
import { exportGradesReportPDF } from '../utils/exportEngine';

interface GradesTranscriptProps {
  progress: StudentProgress;
  onUpdateStudentName: (name: string) => void;
  onOpenModule: (moduleId: string) => void;
  onOpenFinalProject: () => void;
}

export const GradesTranscript: React.FC<GradesTranscriptProps> = ({
  progress,
  onUpdateStudentName,
  onOpenModule,
  onOpenFinalProject,
}) => {
  const totalExercises = CURRICULUM_MODULES.reduce((acc, m) => acc + m.exercises.length, 0);
  const completedExercises = CURRICULUM_MODULES.reduce(
    (acc, m) => acc + (progress.modules[m.id]?.completedExercises.length ?? 0),
    0
  );

  const passedLevels = CURRICULUM_MODULES.filter((m) => {
    const score = progress.modules[m.id]?.bestExamScore;
    return score !== null && score !== undefined && score >= m.examPassingScore;
  }).length;

  const takenScores = CURRICULUM_MODULES.map((m) => progress.modules[m.id]?.bestExamScore).filter(
    (s): s is number => s !== null && s !== undefined
  );
  const averagePercent =
    takenScores.length > 0
      ? Math.round(takenScores.reduce((a, b) => a + b, 0) / takenScores.length)
      : 0;
  const averageGrade5 = ((averagePercent / 100) * 5).toFixed(1);

  const chartData = CURRICULUM_MODULES.map((m) => ({
    name: `Nivel ${m.number}`,
    calificacion: progress.modules[m.id]?.bestExamScore ?? 0,
  }));

  return (
    <div className="space-y-8">
      {/* Header & Name Input */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0B5E31] mb-1">
            Registro Académico · Seguimiento por Nivel
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Registro de Calificaciones y Progreso
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Consulta tus notas por cada nivel, ejercicios prácticos completados, promedio acumulado y descarga tu boletín oficial en PDF.
          </p>
        </div>

        <button
          type="button"
          onClick={() => exportGradesReportPDF(progress, CURRICULUM_MODULES)}
          className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#107C41] hover:bg-[#0B5E31] text-white text-xs sm:text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <Download className="w-4 h-4" />
          <span>Descargar Boletín PDF</span>
        </button>
      </div>

      {/* Student Identity Row */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 flex-1 min-w-[260px]">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-[#107C41]" />
          </div>
          <div className="flex-1">
            <label htmlFor="student-name-input" className="block text-xs font-medium text-slate-500">
              Nombre completo del estudiante (aparecerá en tu boletín y certificado oficial)
            </label>
            <input
              id="student-name-input"
              type="text"
              value={progress.studentName}
              onChange={(e) => onUpdateStudentName(e.target.value)}
              placeholder="Escribe tu nombre y apellido aquí..."
              className="mt-1 w-full max-w-md px-3 py-1.5 text-sm font-medium text-slate-900 bg-slate-50 border border-slate-300 rounded-lg outline-none focus:border-[#107C41] focus:bg-white"
            />
          </div>
        </div>

        <div className="text-xs text-slate-500">
          El progreso se guarda automáticamente en este navegador.
        </div>
      </div>

      {/* 4-Column KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Promedio General</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {takenScores.length > 0 ? `${averagePercent}%` : '—'}
          </div>
          <div className="text-xs text-[#0B5E31] mt-0.5 tabular-nums">
            Escala 0–5: {takenScores.length > 0 ? `${averageGrade5} / 5.0` : 'Sin notas aún'}
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Niveles Aprobados</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {passedLevels} / {CURRICULUM_MODULES.length}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Nota mínima aprobatoria: 70%</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Ejercicios Prácticos</div>
          <div className="font-display text-2xl font-bold text-slate-900 mt-1 tabular-nums">
            {completedExercises} / {totalExercises}
          </div>
          <div className="text-xs text-slate-500 mt-0.5">Verificados en simulador real</div>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="text-xs text-slate-500">Proyecto Final y Certificado</div>
          <div className="font-display text-xl font-bold text-slate-900 mt-1">
            {progress.finalProject.completed ? 'Aprobado' : 'Pendiente'}
          </div>
          <button
            type="button"
            onClick={onOpenFinalProject}
            className="text-xs font-semibold text-[#0B5E31] hover:underline mt-0.5 inline-flex items-center gap-1"
          >
            <span>{progress.finalProject.completed ? 'Ver Certificado' : 'Ir al Proyecto Final'}</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Main Gradebook Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-slate-900">
            Detalle de Calificaciones por Nivel
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse tabular-nums">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 px-4 font-semibold">Nivel / Módulo</th>
                <th className="py-3 px-4 font-semibold">Video</th>
                <th className="py-3 px-4 font-semibold">Ejercicios</th>
                <th className="py-3 px-4 font-semibold text-right">Mejor Examen</th>
                <th className="py-3 px-4 font-semibold text-right">Nota (0–5.0)</th>
                <th className="py-3 px-4 font-semibold">Estado</th>
                <th className="py-3 px-4 font-semibold text-right">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {CURRICULUM_MODULES.map((mod) => {
                const rec = progress.modules[mod.id];
                const doneEx = rec?.completedExercises.length ?? 0;
                const score = rec?.bestExamScore;
                const passed = score !== null && score !== undefined && score >= mod.examPassingScore;
                const grade5 =
                  score !== null && score !== undefined ? ((score / 100) * 5).toFixed(1) : '—';

                return (
                  <tr key={mod.id} className="hover:bg-slate-50/70">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-slate-900">
                        Nivel {mod.number}: {mod.shortTitle}
                      </div>
                      <div className="text-xs text-slate-500">
                        {rec?.lastExamDate ? `Último examen: ${rec.lastExamDate}` : 'Sin intento registrado'}
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-slate-600">
                      {rec?.videoWatched ? 'Visto' : 'Pendiente'}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium text-slate-700">
                      {doneEx} de {mod.exercises.length}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-slate-900">
                      {score !== null && score !== undefined ? `${score}%` : '—'}
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono font-semibold text-[#0B5E31]">
                      {grade5}
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">
                      {passed ? (
                        <span className="inline-flex items-center gap-1.5 text-[#0B5E31]">
                          <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                          <span>Aprobado</span>
                        </span>
                      ) : score !== null && score !== undefined ? (
                        <span className="inline-flex items-center gap-1.5 text-amber-700">
                          <Clock className="w-4 h-4" />
                          <span>En refuerzo</span>
                        </span>
                      ) : (
                        <span className="text-slate-400">Pendiente</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => onOpenModule(mod.id)}
                        className="text-xs font-semibold text-[#0B5E31] hover:underline whitespace-nowrap"
                      >
                        {passed ? 'Repasar' : 'Estudiar / Evaluar'}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Performance Bar Chart */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Award className="w-5 h-5 text-[#107C41]" />
            <h3 className="font-display text-base font-bold text-slate-900">
              Rendimiento en Exámenes por Nivel (%)
            </h3>
          </div>
          <span className="text-xs text-slate-500">Línea punteada = 70% mínimo de aprobación</span>
        </div>

        <div className="h-60 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 8 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis dataKey="name" tick={{ fontSize: 12, fill: '#475569' }} />
              <YAxis domain={[0, 100]} tick={{ fontSize: 12, fill: '#475569' }} width={40} />
              <Tooltip formatter={(v) => [`${v}%`, 'Calificación']} />
              <ReferenceLine y={70} stroke="#D97706" strokeDasharray="4 4" />
              <Bar dataKey="calificacion" fill="#107C41" radius={[5, 5, 0, 0]} maxBarSize={52} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};
