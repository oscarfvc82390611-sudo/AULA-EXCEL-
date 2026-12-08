import React, { useState } from 'react';
import { Layers, Columns3, Rows3, Grid3X3, PencilLine, MonitorPlay } from 'lucide-react';

interface AnatomyPart {
  id: string;
  number: number;
  name: string;
  shortRole: string;
  explanation: string;
  beginnerTip: string;
}

const ANATOMY_PARTS: AnatomyPart[] = [
  {
    id: 'title-bar',
    number: 1,
    name: 'Barra de Título (Nombre del Libro)',
    shortRole: 'Muestra el nombre del archivo (.xlsx)',
    explanation:
      'Cuando abres un documento nuevo aparece como "Libro1". Al guardarlo con Archivo → Guardar como (o tecla F12), aquí verás tu nuevo nombre (ej. Factura_Enero.xlsx).',
    beginnerTip: 'Un Libro es el archivo completo que guardas en tu computador.',
  },
  {
    id: 'ribbon',
    number: 2,
    name: 'Cinta de Opciones (Ribbon)',
    shortRole: 'Pestañas Inicio, Insertar, Fórmulas y Datos',
    explanation:
      'Agrupa todas las herramientas de Excel organizadas por pestañas: en Inicio das formato de moneda y negrita; en Insertar creas gráficos; en Datos activas los filtros.',
    beginnerTip: 'El 90% de tus primeras tareas estarán en las pestañas Inicio, Insertar y Datos.',
  },
  {
    id: 'name-box',
    number: 3,
    name: 'Cuadro de Nombres',
    shortRole: 'Indica la dirección exacta de la celda activa (ej. B3)',
    explanation:
      'Siempre te dice en qué columna (letra) y fila (número) estás parado. También puedes escribir una coordenada como XFD1048576 y pulsar Enter para saltar al final de la hoja.',
    beginnerTip: 'Primero se lee la letra de la columna y después el número de la fila.',
  },
  {
    id: 'formula-bar',
    number: 4,
    name: 'Barra de Fórmulas (fx)',
    shortRole: 'Muestra y edita la fórmula real dentro de la celda',
    explanation:
      'Aunque en la celda veas el resultado ($595), en la Barra de Fórmulas verás la fórmula que lo produjo (=D7+D8). Es el lugar más cómodo para escribir y corregir fórmulas largas.',
    beginnerTip: 'Recuerda: toda fórmula comienza siempre con el signo igual (=).',
  },
  {
    id: 'columns',
    number: 5,
    name: 'Encabezados de Columnas (A hasta XFD)',
    shortRole: '16,384 columnas verticales por hoja',
    explanation:
      'Las columnas van de arriba hacia abajo y se nombran con letras: A, B, C... Z, luego AA, AB... hasta llegar a XFD (16,384 columnas en total en Excel moderno).',
    beginnerTip: 'Cada columna suele representar un campo distinto: Producto, Cantidad, Precio.',
  },
  {
    id: 'rows',
    number: 6,
    name: 'Encabezados de Filas (1 hasta 1,048,576)',
    shortRole: '1,048,576 filas horizontales por hoja',
    explanation:
      'Las filas se extienden de izquierda a derecha y están numeradas desde 1 hasta 1,048,576. Junto con las 16,384 columnas forman más de 17,179 millones de celdas por hoja.',
    beginnerTip: 'Cada fila suele representar un registro individual: un empleado, una venta o un producto.',
  },
  {
    id: 'active-cell',
    number: 7,
    name: 'Celda Activa y Cuadrícula',
    shortRole: 'Intersección de una columna y una fila',
    explanation:
      'Es el rectángulo con borde verde donde escribes textos, números o fórmulas. En su esquina inferior derecha tiene un pequeño cuadrito verde llamado controlador de relleno para copiar fórmulas hacia abajo.',
    beginnerTip: 'Presiona F2 para editar el contenido de la celda activa sin borrar lo que ya tenía.',
  },
  {
    id: 'sheet-tabs',
    number: 8,
    name: 'Pestañas de Hojas y botón (+)',
    shortRole: 'Hojas dentro del mismo Libro',
    explanation:
      'Un libro nuevo en Excel moderno trae 1 hoja ("Hoja1"). Puedes crear tantas hojas como permita la memoria RAM haciendo clic en "+" y renombrarlas haciendo doble clic sobre su nombre.',
    beginnerTip: 'Ejemplo: un libro llamado "Empresa.xlsx" con 3 pestañas: Factura, Inventario y Nomina.',
  },
];

export const ExcelAnatomyExplorer: React.FC = () => {
  const [selectedId, setSelectedId] = useState<string>('title-bar');
  const selectedPart = ANATOMY_PARTS.find((p) => p.id === selectedId) ?? ANATOMY_PARTS[0];

  return (
    <div className="space-y-6">
      {/* Key Specifications Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Rows3 className="w-4 h-4 text-[#107C41]" />
            <span>Filas por hoja</span>
          </div>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums">1,048,576</p>
          <p className="text-xs text-slate-500 mt-0.5">De la fila 1 a la 1,048,576</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Columns3 className="w-4 h-4 text-[#107C41]" />
            <span>Columnas por hoja</span>
          </div>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums">16,384</p>
          <p className="text-xs text-slate-500 mt-0.5">Desde la columna A hasta XFD</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Grid3X3 className="w-4 h-4 text-[#107C41]" />
            <span>Celdas por hoja</span>
          </div>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums">17.18 mil M</p>
          <p className="text-xs text-slate-500 mt-0.5">17,179,869,184 celdas exactas</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-4">
          <div className="flex items-center gap-2 text-xs text-slate-500 mb-1">
            <Layers className="w-4 h-4 text-[#107C41]" />
            <span>Hojas y libros nuevos</span>
          </div>
          <p className="font-display text-xl font-bold text-slate-900 tabular-nums">1 hoja inicial</p>
          <p className="text-xs text-slate-500 mt-0.5">Más hojas y libros según tu RAM</p>
        </div>
      </div>

      {/* Interactive Clickable Excel Window Diagram */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h4 className="font-display text-sm font-semibold text-slate-900">
              Mapa interactivo de Excel — Haz clic en cada zona numerada (1 al 8)
            </h4>
            <span className="text-xs text-slate-500">Zona seleccionada: #{selectedPart.number}</span>
          </div>

          <div className="p-4 bg-[#F8FAFC]">
            <div className="border border-slate-300 rounded-lg overflow-hidden bg-white shadow-2xs">
              {/* Zone 1: Title Bar */}
              <button
                type="button"
                onClick={() => setSelectedId('title-bar')}
                className={`w-full px-3 py-2 flex items-center justify-between text-xs font-medium transition-all text-left ${
                  selectedId === 'title-bar'
                    ? 'bg-[#107C41] text-white ring-2 ring-inset ring-amber-300'
                    : 'bg-[#107C41]/90 text-white hover:bg-[#107C41]'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-white text-[#0B5E31] font-bold text-[11px] inline-flex items-center justify-center">
                    1
                  </span>
                  <span>Libro1.xlsx — Microsoft Excel</span>
                </span>
                <span className="text-emerald-100 text-[11px]">Barra de Título</span>
              </button>

              {/* Zone 2: Ribbon */}
              <button
                type="button"
                onClick={() => setSelectedId('ribbon')}
                className={`w-full px-3 py-2.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs text-left transition-all ${
                  selectedId === 'ribbon'
                    ? 'bg-emerald-50 ring-2 ring-inset ring-[#107C41]'
                    : 'bg-slate-50 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-3 text-slate-700 font-medium">
                  <span className="w-5 h-5 rounded-full bg-[#107C41] text-white font-bold text-[11px] inline-flex items-center justify-center">
                    2
                  </span>
                  <span>Archivo</span>
                  <span className="text-[#0B5E31] underline underline-offset-4 font-semibold">Inicio</span>
                  <span>Insertar</span>
                  <span>Fórmulas</span>
                  <span>Datos</span>
                </span>
                <span className="text-[11px] text-slate-500">Cinta de Opciones</span>
              </button>

              {/* Zones 3 & 4: Name Box + Formula Bar */}
              <div className="grid grid-cols-12 border-b border-slate-200 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedId('name-box')}
                  className={`col-span-4 sm:col-span-3 px-2.5 py-2 border-r border-slate-200 flex items-center gap-2 font-mono font-semibold text-left transition-all ${
                    selectedId === 'name-box'
                      ? 'bg-emerald-50 text-[#0B5E31] ring-2 ring-inset ring-[#107C41]'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-[#107C41] text-white font-sans font-bold text-[11px] inline-flex items-center justify-center shrink-0">
                    3
                  </span>
                  <span>B3</span>
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedId('formula-bar')}
                  className={`col-span-8 sm:col-span-9 px-3 py-2 flex items-center gap-2 font-mono text-left transition-all ${
                    selectedId === 'formula-bar'
                      ? 'bg-emerald-50 text-[#0B5E31] ring-2 ring-inset ring-[#107C41]'
                      : 'bg-white text-slate-700 hover:bg-slate-50'
                  }`}
                >
                  <span className="w-5 h-5 rounded-full bg-[#107C41] text-white font-sans font-bold text-[11px] inline-flex items-center justify-center shrink-0">
                    4
                  </span>
                  <span className="italic text-[#107C41] font-semibold">fx</span>
                  <span>=SUMA(B2:B5)</span>
                </button>
              </div>

              {/* Zone 5: Columns Header */}
              <button
                type="button"
                onClick={() => setSelectedId('columns')}
                className={`w-full grid grid-cols-5 border-b border-slate-200 text-xs font-mono font-semibold transition-all ${
                  selectedId === 'columns'
                    ? 'bg-emerald-100 text-[#0B5E31] ring-2 ring-inset ring-[#107C41]'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200/70'
                }`}
              >
                <span className="py-1.5 px-2 border-r border-slate-200 flex items-center justify-center">
                  <span className="w-5 h-5 rounded-full bg-[#107C41] text-white font-sans font-bold text-[11px] inline-flex items-center justify-center">
                    5
                  </span>
                </span>
                <span className="py-1.5 text-center border-r border-slate-200">A</span>
                <span className="py-1.5 text-center border-r border-slate-200">B</span>
                <span className="py-1.5 text-center border-r border-slate-200">C</span>
                <span className="py-1.5 text-center">... XFD</span>
              </button>

              {/* Zones 6 & 7: Rows + Active Cell Grid */}
              <div className="grid grid-cols-5 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedId('rows')}
                  className={`col-span-1 border-r border-slate-200 flex flex-col divide-y divide-slate-200 font-mono transition-all ${
                    selectedId === 'rows'
                      ? 'bg-emerald-100 text-[#0B5E31] ring-2 ring-inset ring-[#107C41]'
                      : 'bg-slate-100 text-slate-500 hover:bg-slate-200/70'
                  }`}
                >
                  <span className="py-2 flex items-center justify-center gap-1">
                    <span className="w-4 h-4 rounded-full bg-[#107C41] text-white font-sans font-bold text-[10px] inline-flex items-center justify-center">
                      6
                    </span>
                    <span>1</span>
                  </span>
                  <span className="py-2 text-center">2</span>
                  <span className="py-2 text-center font-semibold">3</span>
                  <span className="py-2 text-center text-[10px]">...1,048,576</span>
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedId('active-cell')}
                  className={`col-span-4 grid grid-cols-4 divide-x divide-y divide-slate-200 text-left transition-all ${
                    selectedId === 'active-cell' ? 'bg-emerald-50/40' : 'bg-white hover:bg-slate-50/50'
                  }`}
                >
                  <span className="p-2 font-semibold text-slate-700 bg-slate-50">Producto</span>
                  <span className="p-2 font-semibold text-slate-700 bg-slate-50">Precio</span>
                  <span className="p-2 font-semibold text-slate-700 bg-slate-50">Cant.</span>
                  <span className="p-2 font-semibold text-slate-700 bg-slate-50">Total</span>

                  <span className="p-2 text-slate-600">Cuaderno</span>
                  <span className="p-2 text-slate-600 tabular-nums">$12</span>
                  <span className="p-2 text-slate-600 tabular-nums">5</span>
                  <span className="p-2 text-slate-600 tabular-nums">$60</span>

                  <span className="p-2 text-slate-600">Lápiz</span>
                  <span
                    className={`p-2 font-mono font-semibold text-[#0B5E31] relative flex items-center justify-between ${
                      selectedId === 'active-cell'
                        ? 'ring-2 ring-inset ring-[#107C41] bg-emerald-50'
                        : 'ring-2 ring-inset ring-[#107C41]/70 bg-emerald-50/50'
                    }`}
                  >
                    <span>$4</span>
                    <span className="w-4 h-4 rounded-full bg-[#107C41] text-white font-sans font-bold text-[10px] inline-flex items-center justify-center">
                      7
                    </span>
                  </span>
                  <span className="p-2 text-slate-600 tabular-nums">10</span>
                  <span className="p-2 text-slate-600 tabular-nums">$40</span>

                  <span className="p-2 text-slate-400">...</span>
                  <span className="p-2 text-slate-400">...</span>
                  <span className="p-2 text-slate-400">...</span>
                  <span className="p-2 text-slate-400">...</span>
                </button>
              </div>

              {/* Zone 8: Sheet Tabs */}
              <button
                type="button"
                onClick={() => setSelectedId('sheet-tabs')}
                className={`w-full px-3 py-2 border-t border-slate-200 flex items-center justify-between text-xs transition-all ${
                  selectedId === 'sheet-tabs'
                    ? 'bg-emerald-50 ring-2 ring-inset ring-[#107C41]'
                    : 'bg-slate-100 hover:bg-slate-200/70'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-[#107C41] text-white font-bold text-[11px] inline-flex items-center justify-center">
                    8
                  </span>
                  <span className="px-2.5 py-0.5 bg-white border border-slate-300 rounded-t font-semibold text-[#0B5E31]">
                    Hoja1
                  </span>
                  <span className="px-2 py-0.5 text-slate-600 font-semibold">+</span>
                </span>
                <span className="text-[11px] text-slate-500">Pestañas de Hojas</span>
              </button>
            </div>
          </div>
        </div>

        {/* Selected Part Inspector Panel */}
        <div className="lg:col-span-4 bg-white border border-slate-200 rounded-xl p-5 space-y-4">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#0B5E31]">Elemento {selectedPart.number} de 8</span>
            <span aria-hidden="true">·</span>
            <span>Anatomía de Excel</span>
          </div>

          <h4 className="font-display text-lg font-bold text-slate-900">{selectedPart.name}</h4>
          <p className="text-xs font-medium text-[#0B5E31]">{selectedPart.shortRole}</p>
          <p className="text-sm text-slate-600 leading-relaxed">{selectedPart.explanation}</p>

          <div className="pt-3 border-t border-slate-200">
            <div className="flex items-start gap-2 text-xs text-slate-700">
              <PencilLine className="w-4 h-4 text-[#107C41] shrink-0 mt-0.5" />
              <p>
                <strong className="text-slate-900">Consejo práctico:</strong> {selectedPart.beginnerTip}
              </p>
            </div>
          </div>

          <div className="pt-2 flex flex-wrap gap-1.5">
            {ANATOMY_PARTS.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => setSelectedId(p.id)}
                className={`px-2.5 py-1 text-xs rounded border transition-colors ${
                  p.id === selectedId
                    ? 'bg-[#107C41] border-[#107C41] text-white font-semibold'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                {p.number}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Step-by-Step Cards: How to Open Excel & How to Rename Workbook */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <MonitorPlay className="w-4 h-4 text-[#107C41]" />
            <h4 className="font-display text-base font-bold text-slate-900">
              Cómo entrar a Excel paso a paso
            </h4>
          </div>
          <ol className="space-y-2 text-sm text-slate-600 list-decimal pl-5">
            <li>
              <strong className="text-slate-800">Windows:</strong> Pulsa la tecla Inicio, escribe{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Excel</code> y haz clic en el ícono verde.
            </li>
            <li>
              <strong className="text-slate-800">Mac:</strong> Abre Spotlight (<kbd className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">Cmd + Espacio</kbd>) y escribe <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Microsoft Excel</code>.
            </li>
            <li>
              <strong className="text-slate-800">Gratis en navegador:</strong> Entra a{' '}
              <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">excel.office.com</code> con tu cuenta Microsoft.
            </li>
            <li>
              Haz clic en <strong className="text-slate-800">Libro en blanco</strong> para comenzar a trabajar.
            </li>
          </ol>
        </div>

        <div className="bg-white border border-slate-200 rounded-xl p-5">
          <div className="flex items-center gap-2 mb-3">
            <PencilLine className="w-4 h-4 text-[#107C41]" />
            <h4 className="font-display text-base font-bold text-slate-900">
              Cómo cambiar el nombre al Libro y a cada Hoja
            </h4>
          </div>
          <ol className="space-y-2 text-sm text-slate-600 list-decimal pl-5">
            <li>
              <strong className="text-slate-800">Cambiar nombre del LIBRO:</strong> Presiona{' '}
              <kbd className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200">F12</kbd> o haz clic en <em>Archivo → Guardar como</em>, elige carpeta y escribe el nuevo nombre (ej. <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Factura_2026.xlsx</code>).
            </li>
            <li>
              <strong className="text-slate-800">En la barra de título:</strong> Si usas OneDrive/Excel Web, haz clic directo en <em>Libro1</em> arriba y escribe el nuevo título.
            </li>
            <li>
              <strong className="text-slate-800">Cambiar nombre de una HOJA:</strong> Haz <em>doble clic</em> sobre la pestaña inferior <code className="font-mono text-xs bg-slate-100 px-1.5 py-0.5 rounded">Hoja1</code> (o clic derecho → Cambiar nombre) y pulsa Enter.
            </li>
          </ol>
        </div>
      </div>
    </div>
  );
};
