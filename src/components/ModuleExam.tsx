import React, { useState } from 'react';
import { CheckCircle2, XCircle, RotateCcw, ClipboardCheck, Award } from 'lucide-react';
import { QuizQuestion } from '../types/excel';

interface ModuleExamProps {
  title: string;
  passingScore: number;
  questions: QuizQuestion[];
  bestScore: number | null;
  onSubmitResult: (scorePercent: number) => void;
}

export const ModuleExam: React.FC<ModuleExamProps> = ({
  title,
  passingScore,
  questions,
  bestScore,
  onSubmitResult,
}) => {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState<number>(0);

  const answeredCount = questions.filter((q) => Boolean(answers[q.id])).length;
  const allAnswered = answeredCount === questions.length;

  const handleSelectAnswer = (qId: string, val: string) => {
    if (submitted) return;
    setAnswers((prev) => ({ ...prev, [qId]: val }));
  };

  const handleGrade = (e: React.FormEvent) => {
    e.preventDefault();
    if (!allAnswered) return;
    let correct = 0;
    for (const q of questions) {
      if (answers[q.id] === q.correctAnswer) {
        correct++;
      }
    }
    const pct = Math.round((correct / questions.length) * 100);
    setScore(pct);
    setSubmitted(true);
    onSubmitResult(pct);
  };

  const handleRetake = () => {
    setAnswers({});
    setSubmitted(false);
    setScore(0);
  };

  const passed = score >= passingScore;
  const grade5 = ((score / 100) * 5).toFixed(1);

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
      {/* Exam Header */}
      <div className="px-5 py-4 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 bg-[#F8FAFC]">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-0.5">
            <span>Evaluación oficial del nivel</span>
            <span aria-hidden="true">·</span>
            <span>Verdadero / Falso y Listas desplegables</span>
            <span aria-hidden="true">·</span>
            <span>Aprobación mínima: {passingScore}%</span>
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900">{title}</h3>
        </div>

        {bestScore !== null && (
          <div className="text-right tabular-nums">
            <div className="text-xs text-slate-500">Mejor calificación registrada</div>
            <div className="font-display text-base font-bold text-[#0B5E31]">
              {bestScore}% ({((bestScore / 100) * 5).toFixed(1)} / 5.0)
            </div>
          </div>
        )}
      </div>

      {/* Results Banner if Submitted */}
      {submitted && (
        <div
          className={`px-5 py-4 border-b flex flex-wrap items-center justify-between gap-4 ${
            passed
              ? 'bg-emerald-50 border-emerald-200 text-emerald-950'
              : 'bg-amber-50 border-amber-200 text-amber-950'
          }`}
        >
          <div className="flex items-start gap-3">
            {passed ? (
              <Award className="w-6 h-6 text-[#107C41] shrink-0 mt-0.5" />
            ) : (
              <ClipboardCheck className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
            )}
            <div>
              <h4 className="font-display text-base font-bold">
                {passed
                  ? `¡Nivel aprobado con ${score}% (Nota: ${grade5} / 5.0)!`
                  : `Obtuviste ${score}% (Nota: ${grade5} / 5.0) — Necesitas ${passingScore}% para aprobar`}
              </h4>
              <p className="text-xs sm:text-sm mt-0.5 opacity-90">
                {passed
                  ? 'Tu calificación quedó guardada en el Registro de Notas. Revisa las explicaciones abajo o avanza al siguiente nivel.'
                  : 'Revisa las explicaciones debajo de cada pregunta y vuelve a intentarlo cuando estés listo.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRetake}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-slate-300 hover:border-slate-400 text-slate-800 text-xs font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reintentar examen</span>
          </button>
        </div>
      )}

      {/* Questions Form */}
      <form onSubmit={handleGrade} className="divide-y divide-slate-200">
        {questions.map((q, idx) => {
          const userVal = answers[q.id] ?? '';
          const isCorrect = submitted && userVal === q.correctAnswer;
          const isWrong = submitted && userVal !== q.correctAnswer;

          return (
            <div key={q.id} className="p-5 space-y-3">
              <div className="flex items-center justify-between gap-2 text-xs text-slate-500">
                <span>
                  Pregunta {idx + 1} de {questions.length} ·{' '}
                  {q.type === 'true_false'
                    ? 'Verdadero o Falso'
                    : 'Lista desplegable (única respuesta)'}
                </span>
                {submitted && (
                  <span
                    className={`inline-flex items-center gap-1 font-semibold ${
                      isCorrect ? 'text-[#0B5E31]' : 'text-red-700'
                    }`}
                  >
                    {isCorrect ? (
                      <>
                        <CheckCircle2 className="w-4 h-4" />
                        <span>Correcta</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-4 h-4" />
                        <span>Incorrecta</span>
                      </>
                    )}
                  </span>
                )}
              </div>

              <p className="text-sm sm:text-base font-medium text-slate-900 leading-snug">
                {q.prompt}
              </p>

              {q.contextFormula && (
                <div className="inline-block font-mono text-xs bg-slate-100 border border-slate-200 text-slate-800 px-3 py-1.5 rounded">
                  {q.contextFormula}
                </div>
              )}

              {q.type === 'true_false' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 max-w-md pt-1">
                  {q.options.map((opt) => {
                    const selected = userVal === opt;
                    return (
                      <button
                        key={opt}
                        type="button"
                        disabled={submitted}
                        onClick={() => handleSelectAnswer(q.id, opt)}
                        className={`px-4 py-2.5 rounded-lg border text-sm font-medium text-left transition-all flex items-center justify-between ${
                          selected
                            ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] ring-1 ring-[#107C41]'
                            : 'bg-white border-slate-200 text-slate-700 hover:border-slate-300 hover:bg-slate-50'
                        } ${submitted ? 'cursor-default' : 'cursor-pointer'}`}
                      >
                        <span>{opt}</span>
                        <span
                          className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                            selected ? 'border-[#107C41] bg-[#107C41]' : 'border-slate-300'
                          }`}
                        >
                          {selected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ) : (
                <div className="max-w-xl pt-1">
                  <label htmlFor={`select-${q.id}`} className="sr-only">
                    Selecciona la respuesta correcta
                  </label>
                  <select
                    id={`select-${q.id}`}
                    disabled={submitted}
                    value={userVal}
                    onChange={(e) => handleSelectAnswer(q.id, e.target.value)}
                    className={`w-full px-3.5 py-2.5 text-sm rounded-lg border bg-white text-slate-900 outline-none transition-colors ${
                      isWrong
                        ? 'border-red-400 bg-red-50/40'
                        : isCorrect
                        ? 'border-[#107C41] bg-emerald-50/40'
                        : 'border-slate-300 focus:border-[#107C41] focus:ring-2 focus:ring-[#107C41]/15'
                    }`}
                  >
                    <option value="">— Selecciona una única respuesta —</option>
                    {q.options.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {submitted && (
                <div
                  className={`mt-2 p-3 rounded-lg text-xs sm:text-sm ${
                    isCorrect
                      ? 'bg-emerald-50/70 text-emerald-950 border border-emerald-200/80'
                      : 'bg-red-50/70 text-red-950 border border-red-200/80'
                  }`}
                >
                  {isWrong && (
                    <p className="font-semibold mb-1">
                      Respuesta correcta: {q.correctAnswer}
                    </p>
                  )}
                  <p>{q.explanation}</p>
                </div>
              )}
            </div>
          );
        })}

        {/* Submit Footer */}
        {!submitted && (
          <div className="px-5 py-4 bg-slate-50 flex flex-wrap items-center justify-between gap-3">
            <span className="text-xs text-slate-600 tabular-nums">
              Respondidas: <strong>{answeredCount}</strong> de {questions.length} preguntas
            </span>
            <button
              type="submit"
              disabled={!allAnswered}
              className="px-5 py-2.5 bg-[#107C41] hover:bg-[#0B5E31] disabled:bg-slate-300 disabled:cursor-not-allowed text-white text-sm font-semibold rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Calificar Examen
            </button>
          </div>
        )}
      </form>
    </div>
  );
};
