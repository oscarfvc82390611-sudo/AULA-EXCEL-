import React, { useMemo, useState } from 'react';
import { Calculator, Search, AlertTriangle, Play } from 'lucide-react';
import { COMMON_ERRORS, FORMULAS_CATALOG, FORMULA_OPERATORS } from '../data/formulasCatalog';
import { evaluateSheet } from '../utils/formulaEngine';
import { WorkbookData } from '../types/excel';

const CATEGORIES = ['Todas', 'Matemáticas', 'Estadísticas', 'Lógicas y Condicionales', 'Conteo'] as const;

export const FormulasStudio: React.FC = () => {
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>('Todas');
  const [search, setSearch] = useState('');
  const [sandboxFormula, setSandboxFormula] = useState('=SUMA(B2:B5)');

  const filteredFormulas = useMemo(() => {
    return FORMULAS_CATALOG.filter((f) => {
      const matchCat = category === 'Todas' || f.category === category;
      const q = search.trim().toLowerCase();
      const matchSearch =
        q === '' ||
        f.name.toLowerCase().includes(q) ||
        f.plainExplanation.toLowerCase().includes(q) ||
        f.syntax.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });
  }, [category, search]);

  // Mini live sandbox workbook for testing any formula immediately
  const sandboxResult = useMemo(() => {
    const wb: WorkbookData = {
      id: 'sandbox',
      name: 'Prueba.xlsx',
      activeSheetIndex: 0,
      sheets: [
        {
          id: 's1',
          name: 'Prueba',
          rows: 6,
          cols: 4,
          cells: {
            A1: { raw: 'Producto' },
            B1: { raw: 'Precio' },
            C1: { raw: 'Stock' },
            A2: { raw: 'Cuaderno' },
            B2: { raw: '120' },
            C2: { raw: '8' },
            A3: { raw: 'Teclado' },
            B3: { raw: '250' },
            C3: { raw: '22' },
            A4: { raw: 'Mouse' },
            B4: { raw: '80' },
            C4: { raw: '5' },
            A5: { raw: 'Monitor' },
            B5: { raw: '450' },
            C5: { raw: '14' },
            D2: { raw: sandboxFormula },
          },
        },
      ],
    };
    const ev = evaluateSheet(wb, 0);
    return ev['D2'];
  }, [sandboxFormula]);

  const quickExamples = [
    '=SUMA(B2:B5)',
    '=PROMEDIO(B2:B5)',
    '=MAX(B2:B5)',
    '=MIN(C2:C5)',
    '=SI(C2<10;"Reponer";"OK")',
    '=CONTAR.SI(C2:C5;"<10")',
    '=(B2+B3)*0.19',
  ];

  return (
    <div className="space-y-8">
      {/* Intro Header */}
      <div className="max-w-3xl">
        <p className="text-xs font-medium text-[#0B5E31] mb-1">
          Guía Maestra para Principiantes · El corazón de Excel
        </p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
          Todo sobre Fórmulas y Funciones en Excel
        </h2>
        <p className="text-sm sm:text-base text-slate-600 mt-2 leading-relaxed">
          Las fórmulas convierten una simple tabla en una calculadora automática. Aquí aprenderás la regla de oro del signo{' '}
          <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-900">=</code>, los operadores matemáticos,
          las 10 funciones esenciales y cómo probar cualquier fórmula en vivo.
        </p>
      </div>

      {/* Interactive Live Formula Tester */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
          <div className="flex items-center gap-2">
            <Calculator className="w-5 h-5 text-[#107C41]" />
            <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
              Laboratorio de Fórmulas en Vivo
            </h3>
          </div>
          <span className="text-xs text-slate-500">
            Prueba cualquier fórmula con la tabla de ejemplo
          </span>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Sample Mini Table */}
          <div className="lg:col-span-5 overflow-x-auto">
            <table className="w-full text-xs border-collapse border border-slate-200 tabular-nums">
              <thead>
                <tr className="bg-slate-100 text-slate-600 font-mono">
                  <th className="border border-slate-200 py-1.5 px-2 w-8">#</th>
                  <th className="border border-slate-200 py-1.5 px-2">A (Producto)</th>
                  <th className="border border-slate-200 py-1.5 px-2 text-right">B (Precio)</th>
                  <th className="border border-slate-200 py-1.5 px-2 text-right">C (Stock)</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ['2', 'Cuaderno', '120', '8'],
                  ['3', 'Teclado', '250', '22'],
                  ['4', 'Mouse', '80', '5'],
                  ['5', 'Monitor', '450', '14'],
                ].map((row) => (
                  <tr key={row[0]} className="bg-white">
                    <td className="border border-slate-200 py-1.5 px-2 text-center font-mono bg-slate-50 text-slate-500">
                      {row[0]}
                    </td>
                    <td className="border border-slate-200 py-1.5 px-2 text-slate-800">{row[1]}</td>
                    <td className="border border-slate-200 py-1.5 px-2 text-right font-mono text-slate-800">{row[2]}</td>
                    <td className="border border-slate-200 py-1.5 px-2 text-right font-mono text-slate-800">{row[3]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Interactive Formula Input & Result */}
          <div className="lg:col-span-7 space-y-3">
            <label htmlFor="sandbox-formula" className="block text-xs font-semibold text-slate-700">
              Escribe tu fórmula aquí (empieza siempre con =):
            </label>
            <div className="flex items-center border border-slate-300 focus-within:border-[#107C41] focus-within:ring-2 focus-within:ring-[#107C41]/15 rounded-lg overflow-hidden bg-white">
              <span className="px-3 py-2.5 bg-slate-50 border-r border-slate-200 font-mono text-sm italic font-bold text-[#107C41]">
                fx
              </span>
              <input
                id="sandbox-formula"
                type="text"
                value={sandboxFormula}
                onChange={(e) => setSandboxFormula(e.target.value)}
                className="flex-1 px-3 py-2.5 font-mono text-sm text-slate-900 outline-none"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs text-slate-500 mr-1">Probar rápido:</span>
              {quickExamples.map((ex) => (
                <button
                  key={ex}
                  type="button"
                  onClick={() => setSandboxFormula(ex)}
                  className="inline-flex items-center gap-1 px-2 py-1 text-xs font-mono bg-slate-100 hover:bg-emerald-50 hover:text-[#0B5E31] text-slate-700 rounded border border-slate-200 transition-colors"
                >
                  <Play className="w-2.5 h-2.5" />
                  <span>{ex}</span>
                </button>
              ))}
            </div>

            <div
              className={`p-4 rounded-lg border flex items-center justify-between gap-4 ${
                sandboxResult?.isError
                  ? 'bg-red-50 border-red-200 text-red-900'
                  : 'bg-emerald-50/70 border-emerald-200 text-emerald-950'
              }`}
            >
              <div>
                <div className="text-xs font-medium opacity-80">Resultado calculado por Excel</div>
                <div className="font-mono text-xl font-bold mt-0.5 tabular-nums">
                  {sandboxResult?.display || '—'}
                </div>
                {sandboxResult?.errorHint && (
                  <p className="text-xs text-red-700 mt-1">{sandboxResult.errorHint}</p>
                )}
              </div>
              <div className="text-right text-xs opacity-75 hidden sm:block">
                <div>Referencias usadas: B2:B5 / C2:C5</div>
                <div>Separador admitido: ; o ,</div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Operators Reference Table */}
      <div className="bg-white border border-slate-200 rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-200">
          <h3 className="font-display text-base font-bold text-slate-900">
            Operadores y Símbolos Fundamentales de Excel
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Memoriza estos 9 símbolos y podrás leer o construir cualquier fórmula básica.
          </p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs text-slate-500">
                <th className="py-2.5 px-4 font-semibold">Símbolo</th>
                <th className="py-2.5 px-4 font-semibold">Nombre</th>
                <th className="py-2.5 px-4 font-semibold">Ejemplo</th>
                <th className="py-2.5 px-4 font-semibold">¿Qué hace?</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {FORMULA_OPERATORS.map((op) => (
                <tr key={op.symbol} className="hover:bg-slate-50/70">
                  <td className="py-2.5 px-4 font-mono font-bold text-[#0B5E31] text-base">
                    {op.symbol}
                  </td>
                  <td className="py-2.5 px-4 font-medium text-slate-900 whitespace-nowrap">
                    {op.name}
                  </td>
                  <td className="py-2.5 px-4 font-mono text-xs text-slate-700 whitespace-nowrap">
                    {op.example}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 text-xs sm:text-sm">{op.meaning}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Searchable Catalog of 10 Essential Functions */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="font-display text-xl font-bold text-slate-900">
            Diccionario de Funciones Esenciales
          </h3>
          <div className="flex flex-wrap items-center gap-2">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar función (ej. SI, SUMA)..."
                className="pl-9 pr-3 py-1.5 text-sm bg-white border border-slate-300 rounded-lg outline-none focus:border-[#107C41] w-56"
              />
            </div>
            <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg flex-wrap">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={`px-2.5 py-1 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 ${
                    category === cat
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredFormulas.map((fn) => (
            <div
              key={fn.id}
              className="bg-white border border-slate-200 rounded-xl p-5 flex flex-col justify-between gap-4"
            >
              <div className="space-y-2.5">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-mono text-lg font-bold text-[#0B5E31]">={fn.name}()</h4>
                  <span className="text-xs text-slate-500">
                    {fn.category} · Inglés: {fn.englishAlias}
                  </span>
                </div>

                <div className="font-mono text-xs bg-slate-50 border border-slate-200 rounded px-3 py-2 text-slate-800">
                  {fn.syntax}
                </div>

                <p className="text-sm text-slate-700 leading-relaxed">{fn.plainExplanation}</p>
                <p className="text-xs text-slate-500 leading-relaxed">{fn.beginnerAnalogy}</p>
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-semibold text-slate-800">{fn.realExample.context}:</span>
                  <span className="font-mono font-bold text-[#0B5E31]">{fn.realExample.result}</span>
                </div>
                <div className="font-mono text-slate-700 bg-emerald-50/60 px-2.5 py-1.5 rounded">
                  {fn.realExample.formula}
                </div>
                <p className="text-slate-500">
                  <strong className="text-amber-700">Error común a evitar:</strong> {fn.commonMistake}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Common Excel Errors Guide */}
      <div className="bg-white border border-slate-200 rounded-xl p-5 sm:p-6">
        <div className="flex items-center gap-2 mb-4">
          <AlertTriangle className="w-5 h-5 text-amber-600" />
          <h3 className="font-display text-base sm:text-lg font-bold text-slate-900">
            Cómo entender y corregir los 4 errores más comunes en Excel
          </h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {COMMON_ERRORS.map((err) => (
            <div key={err.code} className="p-4 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
              <div className="font-mono text-sm font-bold text-red-700">{err.code}</div>
              <p className="text-xs text-slate-700">
                <strong>Por qué ocurre:</strong> {err.cause}
              </p>
              <p className="text-xs text-[#0B5E31]">
                <strong>Cómo solucionarlo:</strong> {err.fix}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
