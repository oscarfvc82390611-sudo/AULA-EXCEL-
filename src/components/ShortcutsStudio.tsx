import React, { useMemo, useState } from 'react';
import { Keyboard, Search, CheckCircle2, Sparkles } from 'lucide-react';
import { EXCEL_SHORTCUTS, ShortcutItem } from '../data/shortcuts';

interface ShortcutsStudioProps {
  masteredShortcuts: string[];
  onMasterShortcut: (id: string) => void;
}

const CATEGORIES = [
  'Todos',
  'Edición y Fórmulas',
  'Archivos y Libros',
  'Navegación',
  'Selección',
  'Formato',
  'Datos y Filtros',
] as const;

export const ShortcutsStudio: React.FC<ShortcutsStudioProps> = ({
  masteredShortcuts,
  onMasterShortcut,
}) => {
  const [os, setOs] = useState<'win' | 'mac'>('win');
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todos');
  const [search, setSearch] = useState('');
  const [practiceIdx, setPracticeIdx] = useState<number>(0);
  const [practiceFeedback, setPracticeFeedback] = useState<string | null>(null);

  const practicePool = useMemo(
    () => EXCEL_SHORTCUTS.slice(0, 12),
    []
  );
  const currentDrill: ShortcutItem = practicePool[practiceIdx % practicePool.length];

  const drillChoices = useMemo(() => {
    const others = EXCEL_SHORTCUTS.filter((s) => s.id !== currentDrill.id)
      .sort((a, b) => a.id.localeCompare(b.id))
      .slice((practiceIdx * 2) % 10, ((practiceIdx * 2) % 10) + 3);
    const combined = [currentDrill, ...others].slice(0, 4);
    // Deterministic shuffle per drill index
    return combined.sort((a, b) => ((a.id.charCodeAt(3) + practiceIdx) % 7) - ((b.id.charCodeAt(3) + practiceIdx) % 7));
  }, [currentDrill, practiceIdx]);

  const filtered = useMemo(() => {
    return EXCEL_SHORTCUTS.filter((sc) => {
      const matchCat = category === 'Todos' || sc.category === category;
      const q = search.trim().toLowerCase();
      const matchSearch =
        q === '' ||
        sc.title.toLowerCase().includes(q) ||
        sc.description.toLowerCase().includes(q) ||
        sc.keys.join('+').toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [category, search]);

  const handlePracticeChoice = (choice: ShortcutItem) => {
    if (choice.id === currentDrill.id) {
      onMasterShortcut(currentDrill.id);
      setPracticeFeedback('¡Correcto! Atajo dominado y registrado en tu progreso.');
      setTimeout(() => {
        setPracticeFeedback(null);
        setPracticeIdx((i) => (i + 1) % practicePool.length);
      }, 1100);
    } else {
      setPracticeFeedback(
        `Casi. Ese atajo sirve para "${choice.title}". Intenta otra combinación.`
      );
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="text-xs font-medium text-[#0B5E31] mb-1">
            Comandos Rápidos de Excel · Productividad desde el día 1
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
            Todos los Atajos de Teclado Esenciales
          </h2>
          <p className="text-sm text-slate-600 mt-1.5">
            Aprende a trabajar el doble de rápido en Excel usando el teclado. Filtra por categoría, cambia entre Windows y Mac y practica con el reto interactivo.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg shrink-0">
          <button
            type="button"
            onClick={() => setOs('win')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              os === 'win' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Windows (Español)
          </button>
          <button
            type="button"
            onClick={() => setOs('mac')}
            className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
              os === 'mac' ? 'bg-white text-slate-900 shadow-2xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            Mac
          </button>
        </div>
      </div>

      {/* Interactive Practice Drill */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Keyboard className="w-5 h-5 text-[#107C41]" />
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Reto Interactivo de Comandos Rápidos
            </h3>
          </div>
          <span className="text-xs text-slate-500 tabular-nums">
            Dominados: <strong className="text-[#0B5E31]">{masteredShortcuts.length}</strong> / {EXCEL_SHORTCUTS.length}
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-5 space-y-2">
            <p className="text-xs text-slate-500">¿Cuál comando rápido realiza esta acción?</p>
            <h4 className="font-display text-lg font-bold text-slate-900">{currentDrill.title}</h4>
            <p className="text-sm text-slate-600">{currentDrill.description}</p>
          </div>

          <div className="lg:col-span-7 space-y-3">
            <div className="grid grid-cols-2 gap-3">
              {drillChoices.map((choice) => {
                const keysToShow = os === 'win' ? choice.keys : choice.macKeys;
                return (
                  <button
                    key={choice.id}
                    type="button"
                    onClick={() => handlePracticeChoice(choice)}
                    className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 hover:bg-emerald-50 hover:border-[#107C41] transition-all flex items-center justify-center gap-1.5"
                  >
                    {keysToShow.map((k, idx) => (
                      <React.Fragment key={`${choice.id}-${idx}`}>
                        {idx > 0 && <span className="text-slate-400 text-xs font-bold">+</span>}
                        <kbd className="px-2.5 py-1 bg-white border border-slate-300 rounded font-mono text-xs font-semibold text-slate-900 shadow-2xs">
                          {k}
                        </kbd>
                      </React.Fragment>
                    ))}
                  </button>
                );
              })}
            </div>
            {practiceFeedback && (
              <p
                className={`text-xs font-medium ${
                  practiceFeedback.startsWith('¡Correcto') ? 'text-[#0B5E31]' : 'text-amber-700'
                }`}
              >
                {practiceFeedback}
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg flex-wrap">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                category === cat
                  ? 'bg-white text-slate-900 shadow-2xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar atajo (ej. filtro, F12, guardar)..."
            className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg outline-none focus:border-[#107C41] w-64"
          />
        </div>
      </div>

      {/* Complete Shortcuts Directory Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <th className="py-3 px-4 font-semibold">Comando ({os === 'win' ? 'Windows' : 'Mac'})</th>
                <th className="py-3 px-4 font-semibold">Acción</th>
                <th className="py-3 px-4 font-semibold">Categoría</th>
                <th className="py-3 px-4 font-semibold">Uso práctico</th>
                <th className="py-3 px-4 font-semibold text-right">Estado</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((sc) => {
                const keysToShow = os === 'win' ? sc.keys : sc.macKeys;
                const isMastered = masteredShortcuts.includes(sc.id);
                return (
                  <tr key={sc.id} className="hover:bg-slate-50/70">
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center gap-1">
                        {keysToShow.map((k, idx) => (
                          <React.Fragment key={`${sc.id}-${idx}`}>
                            {idx > 0 && <span className="text-slate-400 text-xs">+</span>}
                            <kbd className="px-2 py-0.5 bg-slate-100 border border-slate-300 rounded font-mono text-xs font-semibold text-slate-800">
                              {k}
                            </kbd>
                          </React.Fragment>
                        ))}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-semibold text-slate-900">{sc.title}</div>
                      <div className="text-xs text-slate-500 mt-0.5">{sc.description}</div>
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 whitespace-nowrap">
                      {sc.category}
                    </td>
                    <td className="py-3 px-4 text-xs text-slate-600 max-w-xs">
                      {sc.example}
                    </td>
                    <td className="py-3 px-4 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onMasterShortcut(sc.id)}
                        className={`inline-flex items-center gap-1 text-xs font-medium transition-colors ${
                          isMastered
                            ? 'text-[#0B5E31]'
                            : 'text-slate-400 hover:text-[#107C41]'
                        }`}
                      >
                        {isMastered ? (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#107C41]" />
                            <span>Aprendido</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5" />
                            <span>Marcar visto</span>
                          </>
                        )}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
