import React, { useState } from 'react';
import { FileSpreadsheet, FolderOpen, Trash2, PlusCircle } from 'lucide-react';
import { cloneWorkbook, TEMPLATE_WORKBOOKS } from '../data/templates';
import { WorkbookData } from '../types/excel';
import { ExcelSimulator } from './ExcelSimulator';

interface SimulatorStudioProps {
  savedWorkbooks: WorkbookData[];
  onSaveWorkbook: (wb: WorkbookData) => void;
  onDeleteWorkbook: (id: string) => void;
}

const TEMPLATE_LIST = [
  { key: 'factura', label: 'Factura Comercial', tag: 'IVA 19% + Totales' },
  { key: 'inventario', label: 'Control de Inventario', tag: 'Stock + Función =SI' },
  { key: 'nomina', label: 'Nómina Básica', tag: 'Devengado + 4% Salud/Pensión' },
  { key: 'ventas_dinamicas', label: 'Filtros y Gráfico Dinámico', tag: 'Agrupado por categoría' },
  { key: 'presupuesto', label: 'Presupuesto Personal', tag: 'Ingresos, gastos y ahorro' },
  { key: 'blank', label: 'Nuevo Libro en Blanco', tag: 'Practica desde cero' },
];

export const SimulatorStudio: React.FC<SimulatorStudioProps> = ({
  savedWorkbooks,
  onSaveWorkbook,
  onDeleteWorkbook,
}) => {
  const [activeKey, setActiveKey] = useState<string>('factura');
  const [workbook, setWorkbook] = useState<WorkbookData>(() =>
    cloneWorkbook(TEMPLATE_WORKBOOKS.factura)
  );

  const handleLoadTemplate = (key: string) => {
    setActiveKey(key);
    setWorkbook(cloneWorkbook(TEMPLATE_WORKBOOKS[key]));
  };

  const handleLoadSaved = (wb: WorkbookData) => {
    setActiveKey(wb.id);
    setWorkbook(cloneWorkbook(wb));
  };

  const handleSaveCurrent = (wb: WorkbookData) => {
    const id = wb.id.startsWith('tpl-') ? `custom-${Date.now()}` : wb.id;
    const toSave = { ...wb, id };
    setWorkbook(toSave);
    onSaveWorkbook(toSave);
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        <div className="lg:col-span-8 bg-white border border-slate-200 rounded-xl p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <p className="text-xs font-medium text-[#0B5E31] mb-1">
              Simulador Completo · Exportación real a Excel (.xlsx), CSV y PDF
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-slate-900">
              Taller Interactivo de Documentos en Excel
            </h2>
            <p className="text-sm text-slate-600 mt-2 leading-relaxed">
              Elige una plantilla práctica (Factura, Inventario, Nómina, Ventas con Filtros o Presupuesto Personal) o crea un libro en blanco. Aplica bordes, ajustar texto, fechas, autorrelleno, semáforos y prepara la hoja para imprimir en PDF o descargar en Excel.
            </p>
          </div>

          <div className="mt-5 flex flex-wrap gap-2">
            {TEMPLATE_LIST.map((tpl) => (
              <button
                key={tpl.key}
                type="button"
                onClick={() => handleLoadTemplate(tpl.key)}
                className={`px-3.5 py-2 rounded-lg border text-left transition-colors ${
                  activeKey === tpl.key
                    ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31]'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <div className="text-xs font-semibold whitespace-nowrap">{tpl.label}</div>
                <div className="text-[11px] text-slate-500">{tpl.tag}</div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-4 rounded-xl overflow-hidden border border-slate-200 bg-white">
          <img
            src="/src/assets/images/workspace_studio_banner_1796700850875.jpg"
            alt="Ilustración de hojas de cálculo, facturas y gráficos dinámicos"
            referrerPolicy="no-referrer"
            className="w-full h-44 lg:h-full object-cover"
          />
        </div>
      </div>

      {/* Main Excel Simulator */}
      <ExcelSimulator
        workbook={workbook}
        onChange={setWorkbook}
        onSaveWorkbook={handleSaveCurrent}
        onReset={() => {
          if (TEMPLATE_WORKBOOKS[activeKey]) {
            setWorkbook(cloneWorkbook(TEMPLATE_WORKBOOKS[activeKey]));
          }
        }}
        showChartByDefault
      />

      {/* Saved Custom Workbooks Drawer */}
      <div className="bg-white border border-slate-200 rounded-xl p-5">
        <div className="flex items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <FolderOpen className="w-4 h-4 text-[#107C41]" />
            <h3 className="font-display text-sm font-bold text-slate-900">
              Mis Libros Guardados ({savedWorkbooks.length})
            </h3>
          </div>
          <button
            type="button"
            onClick={() => handleLoadTemplate('blank')}
            className="inline-flex items-center gap-1 text-xs font-semibold text-[#0B5E31] hover:underline"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            <span>Crear nuevo libro en blanco</span>
          </button>
        </div>

        {savedWorkbooks.length === 0 ? (
          <p className="text-xs text-slate-500">
            Aún no has guardado libros personalizados. Renombra cualquier libro en la barra verde superior y haz clic en <strong>Guardar</strong> para conservar tus prácticas aquí.
          </p>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {savedWorkbooks.map((wb) => (
              <div
                key={wb.id}
                className="p-3 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-between gap-2"
              >
                <button
                  type="button"
                  onClick={() => handleLoadSaved(wb)}
                  className="flex items-center gap-2 text-left min-w-0 flex-1"
                >
                  <FileSpreadsheet className="w-4 h-4 text-[#107C41] shrink-0" />
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-slate-900 truncate">{wb.name}</div>
                    <div className="text-[11px] text-slate-500">
                      {wb.sheets.length} {wb.sheets.length === 1 ? 'hoja' : 'hojas'}
                    </div>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDeleteWorkbook(wb.id)}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded"
                  title="Eliminar libro guardado"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
