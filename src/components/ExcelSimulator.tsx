import React, { useMemo, useRef, useState } from 'react';
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from 'recharts';
import {
  Download,
  FileSpreadsheet,
  FileText,
  Filter,
  BarChart3,
  Plus,
  Pencil,
  Check,
  RotateCcw,
  Bold,
  DollarSign,
  Percent,
  Hash,
  ArrowUpDown,
  Code2,
  Save,
  Trash2,
  AlertCircle,
} from 'lucide-react';
import { CellData, CellFormat, SheetData, WorkbookData } from '../types/excel';
import {
  colIndexToLetter,
  evaluateSheet,
  getCellRef,
  parseCellRef,
} from '../utils/formulaEngine';
import {
  exportSheetToCSV,
  exportSheetToPDF,
  exportWorkbookToXLSX,
} from '../utils/exportEngine';

interface ExcelSimulatorProps {
  workbook: WorkbookData;
  onChange: (updated: WorkbookData) => void;
  onReset?: () => void;
  onSaveWorkbook?: (wb: WorkbookData) => void;
  compact?: boolean;
  showChartByDefault?: boolean;
}

const CHART_COLORS = ['#107C41', '#0F766E', '#0284C7', '#D97706', '#475569', '#059669'];

export const ExcelSimulator: React.FC<ExcelSimulatorProps> = ({
  workbook,
  onChange,
  onReset,
  onSaveWorkbook,
  compact = false,
  showChartByDefault = false,
}) => {
  const activeSheetIndex = Math.min(workbook.activeSheetIndex, workbook.sheets.length - 1);
  const sheet = workbook.sheets[activeSheetIndex];

  const [selectedRef, setSelectedRef] = useState<string>('A1');
  const [editingRef, setEditingRef] = useState<string | null>(null);
  const [editDraft, setEditDraft] = useState<string>('');
  const [renamingBook, setRenamingBook] = useState(false);
  const [bookNameDraft, setBookNameDraft] = useState(workbook.name);
  const [renamingSheetIdx, setRenamingSheetIdx] = useState<number | null>(null);
  const [sheetNameDraft, setSheetNameDraft] = useState('');
  const [showFormulasMode, setShowFormulasMode] = useState(false);

  // Filters & Sorting state
  const [filtersActive, setFiltersActive] = useState<boolean>(Boolean(sheet?.filterHeaderRow));
  const [filterCol, setFilterCol] = useState<number | null>(null);
  const [filterValue, setFilterValue] = useState<string>('ALL');
  const [searchFilter, setSearchFilter] = useState<string>('');
  const [sortConfig, setSortConfig] = useState<{ col: number; dir: 'asc' | 'desc' } | null>(null);

  // Dynamic Chart state
  const [chartOpen, setChartOpen] = useState<boolean>(
    showChartByDefault || Boolean(sheet?.chartConfig?.enabled)
  );
  const [chartType, setChartType] = useState<'bar' | 'line' | 'pie'>(
    sheet?.chartConfig?.type ?? 'bar'
  );
  const [groupByCategory, setGroupByCategory] = useState<boolean>(
    Boolean(sheet?.chartConfig?.groupByCategory)
  );
  const [savedNotice, setSavedNotice] = useState(false);

  const formulaInputRef = useRef<HTMLInputElement>(null);

  const evaluated = useMemo(
    () => evaluateSheet(workbook, activeSheetIndex),
    [workbook, activeSheetIndex]
  );

  const activeCell: CellData | undefined = sheet?.cells[selectedRef];
  const activeEvaluated = evaluated[selectedRef];

  const updateSheet = (updater: (s: SheetData) => SheetData) => {
    const nextSheets = workbook.sheets.map((s, i) => (i === activeSheetIndex ? updater(s) : s));
    onChange({ ...workbook, sheets: nextSheets });
  };

  const commitCellValue = (ref: string, newRaw: string) => {
    updateSheet((s) => {
      const existing = s.cells[ref] ?? { raw: '' };
      return {
        ...s,
        cells: {
          ...s.cells,
          [ref]: {
            ...existing,
            raw: newRaw,
          },
        },
      };
    });
  };

  const startEditing = (ref: string, initialChar?: string) => {
    const current = sheet.cells[ref]?.raw ?? '';
    setSelectedRef(ref);
    setEditingRef(ref);
    setEditDraft(initialChar !== undefined ? initialChar : current);
  };

  const finishEditing = (moveDirection?: 'down' | 'right') => {
    if (editingRef) {
      commitCellValue(editingRef, editDraft);
      const parsed = parseCellRef(editingRef);
      setEditingRef(null);
      if (parsed && moveDirection) {
        const nextRow = moveDirection === 'down' ? Math.min(sheet.rows - 1, parsed.row + 1) : parsed.row;
        const nextCol = moveDirection === 'right' ? Math.min(sheet.cols - 1, parsed.col + 1) : parsed.col;
        setSelectedRef(getCellRef(nextRow, nextCol));
      }
    }
  };

  const handleGridKeyDown = (e: React.KeyboardEvent, ref: string) => {
    if (editingRef === ref) {
      if (e.key === 'Enter') {
        e.preventDefault();
        finishEditing('down');
      } else if (e.key === 'Tab') {
        e.preventDefault();
        finishEditing('right');
      } else if (e.key === 'Escape') {
        e.preventDefault();
        setEditingRef(null);
      }
      return;
    }

    const parsed = parseCellRef(ref);
    if (!parsed) return;

    if (e.key === 'F2' || e.key === 'Enter') {
      e.preventDefault();
      startEditing(ref);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedRef(getCellRef(Math.min(sheet.rows - 1, parsed.row + 1), parsed.col));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedRef(getCellRef(Math.max(0, parsed.row - 1), parsed.col));
    } else if (e.key === 'ArrowRight' || e.key === 'Tab') {
      e.preventDefault();
      setSelectedRef(getCellRef(parsed.row, Math.min(sheet.cols - 1, parsed.col + 1)));
    } else if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setSelectedRef(getCellRef(parsed.row, Math.max(0, parsed.col - 1)));
    } else if (e.key === 'Backspace' || e.key === 'Delete') {
      e.preventDefault();
      commitCellValue(ref, '');
    } else if (e.key.length === 1 && !e.ctrlKey && !e.metaKey && !e.altKey) {
      e.preventDefault();
      startEditing(ref, e.key);
    }
  };

  const applyFormat = (patch: Partial<CellData>) => {
    updateSheet((s) => {
      const existing = s.cells[selectedRef] ?? { raw: '' };
      return {
        ...s,
        cells: {
          ...s.cells,
          [selectedRef]: { ...existing, ...patch },
        },
      };
    });
  };

  const insertFormulaSnippet = (snippet: string) => {
    setEditingRef(selectedRef);
    setEditDraft(snippet);
    setTimeout(() => {
      formulaInputRef.current?.focus();
    }, 10);
  };

  const handleRenameBookConfirm = () => {
    const clean = bookNameDraft.trim();
    if (clean) {
      onChange({ ...workbook, name: clean.endsWith('.xlsx') ? clean : `${clean}.xlsx` });
    }
    setRenamingBook(false);
  };

  const handleRenameSheetConfirm = (idx: number) => {
    const clean = sheetNameDraft.trim().slice(0, 31);
    if (clean) {
      const nextSheets = workbook.sheets.map((s, i) => (i === idx ? { ...s, name: clean } : s));
      onChange({ ...workbook, sheets: nextSheets });
    }
    setRenamingSheetIdx(null);
  };

  const handleAddSheet = () => {
    const num = workbook.sheets.length + 1;
    const newSheet: SheetData = {
      id: `sheet-${Date.now()}`,
      name: `Hoja${num}`,
      rows: 12,
      cols: 7,
      cells: {
        A1: { raw: 'Encabezado 1', bold: true, bg: 'header' },
        B1: { raw: 'Encabezado 2', bold: true, bg: 'header' },
      },
    };
    onChange({
      ...workbook,
      sheets: [...workbook.sheets, newSheet],
      activeSheetIndex: workbook.sheets.length,
    });
    setSelectedRef('A1');
    setEditingRef(null);
  };

  const handleDeleteSheet = (idx: number) => {
    if (workbook.sheets.length <= 1) return;
    const nextSheets = workbook.sheets.filter((_, i) => i !== idx);
    onChange({
      ...workbook,
      sheets: nextSheets,
      activeSheetIndex: Math.max(0, Math.min(activeSheetIndex, nextSheets.length - 1)),
    });
  };

  // Detect header row for filtering (default to sheet.filterHeaderRow or row 1/2)
  const headerRow1Indexed = sheet.filterHeaderRow ?? (sheet.cells['A2']?.bg === 'header' ? 2 : 1);
  const headerRowIdx = headerRow1Indexed - 1;

  // Detect data rows for filter/sort
  const filterColumnOptions = useMemo(() => {
    const opts: Array<{ col: number; label: string }> = [];
    for (let c = 0; c < sheet.cols; c++) {
      const val = evaluated[getCellRef(headerRowIdx, c)]?.display;
      if (val) opts.push({ col: c, label: `${colIndexToLetter(c)}: ${val}` });
    }
    return opts;
  }, [sheet.cols, evaluated, headerRowIdx]);

  const effectiveFilterCol = filterCol ?? filterColumnOptions[0]?.col ?? 0;

  // Determine unique values in filter column for rows after header (excluding total rows)
  const uniqueFilterValues = useMemo(() => {
    const set = new Set<string>();
    for (let r = headerRowIdx + 1; r < sheet.rows; r++) {
      const refA = getCellRef(r, 0);
      const isTotalRow =
        sheet.cells[refA]?.bg === 'total' ||
        sheet.cells[refA]?.bg === 'accent' ||
        String(evaluated[refA]?.display ?? '')
          .toUpperCase()
          .includes('TOTAL');
      if (isTotalRow) continue;
      const val = evaluated[getCellRef(r, effectiveFilterCol)]?.display;
      if (val && val.trim() !== '') set.add(val.trim());
    }
    return Array.from(set);
  }, [sheet.rows, sheet.cells, evaluated, headerRowIdx, effectiveFilterCol]);

  // Compute displayed row indices (applying filter + sort only to data rows)
  const visibleRowIndices = useMemo(() => {
    const allRows = Array.from({ length: sheet.rows }, (_, i) => i);
    if (!filtersActive && !sortConfig) return allRows;

    const topRows: number[] = [];
    const dataRows: number[] = [];
    const bottomRows: number[] = [];
    let hitBottomSection = false;

    for (const r of allRows) {
      if (r <= headerRowIdx) {
        topRows.push(r);
        continue;
      }
      // Check if row is empty or total/summary row
      let hasAnyValue = false;
      let isSummary = false;
      for (let c = 0; c < sheet.cols; c++) {
        const ref = getCellRef(r, c);
        const cell = sheet.cells[ref];
        if (cell?.raw) hasAnyValue = true;
        if (cell?.bg === 'total' || cell?.bg === 'accent') isSummary = true;
        const txt = String(evaluated[ref]?.display ?? '').toUpperCase();
        if (txt.includes('TOTAL') || txt.includes('PROMEDIO') || txt.includes('IVA') || txt.includes('SUBTOTAL')) {
          isSummary = true;
        }
      }
      if (!hasAnyValue || isSummary) {
        hitBottomSection = true;
      }
      if (hitBottomSection) {
        bottomRows.push(r);
      } else {
        dataRows.push(r);
      }
    }

    let filteredData = dataRows;
    if (filtersActive) {
      if (filterValue !== 'ALL') {
        filteredData = filteredData.filter((r) => {
          const val = (evaluated[getCellRef(r, effectiveFilterCol)]?.display ?? '').trim();
          return val === filterValue;
        });
      }
      if (searchFilter.trim() !== '') {
        const q = searchFilter.trim().toLowerCase();
        filteredData = filteredData.filter((r) => {
          for (let c = 0; c < sheet.cols; c++) {
            const val = (evaluated[getCellRef(r, c)]?.display ?? '').toLowerCase();
            if (val.includes(q)) return true;
          }
          return false;
        });
      }
    }

    if (sortConfig) {
      filteredData = [...filteredData].sort((ra, rb) => {
        const va = evaluated[getCellRef(ra, sortConfig.col)]?.value ?? '';
        const vb = evaluated[getCellRef(rb, sortConfig.col)]?.value ?? '';
        if (typeof va === 'number' && typeof vb === 'number') {
          return sortConfig.dir === 'asc' ? va - vb : vb - va;
        }
        return sortConfig.dir === 'asc'
          ? String(va).localeCompare(String(vb), 'es')
          : String(vb).localeCompare(String(va), 'es');
      });
    }

    return [...topRows, ...filteredData, ...bottomRows];
  }, [
    sheet.rows,
    sheet.cols,
    sheet.cells,
    evaluated,
    filtersActive,
    filterValue,
    effectiveFilterCol,
    searchFilter,
    sortConfig,
    headerRowIdx,
  ]);

  // Dynamic Chart data computed live from visible rows!
  const dynamicChartData = useMemo(() => {
    const cfg = sheet.chartConfig;
    const labelCol = cfg?.labelCol ?? 0;
    let valueCol = cfg?.valueCol ?? 1;

    // Auto-detect numeric column if no chartConfig
    if (!cfg) {
      for (let c = sheet.cols - 1; c >= 1; c--) {
        const sample = evaluated[getCellRef(headerRowIdx + 1, c)]?.value;
        if (typeof sample === 'number') {
          valueCol = c;
          break;
        }
      }
    }

    const startR = cfg ? cfg.startRow - 1 : headerRowIdx + 1;
    const endR = cfg ? cfg.endRow - 1 : sheet.rows - 1;

    const rawItems: Array<{ name: string; value: number }> = [];
    for (const r of visibleRowIndices) {
      if (r < startR || r > endR) continue;
      const label = String(evaluated[getCellRef(r, labelCol)]?.display ?? '').trim();
      const rawVal = evaluated[getCellRef(r, valueCol)]?.value;
      const numVal = typeof rawVal === 'number' ? rawVal : Number(rawVal);
      if (label && Number.isFinite(numVal) && numVal !== 0) {
        rawItems.push({ name: label, value: Number(numVal.toFixed(2)) });
      }
    }

    if (groupByCategory) {
      const grouped = new Map<string, number>();
      for (const item of rawItems) {
        grouped.set(item.name, (grouped.get(item.name) ?? 0) + item.value);
      }
      return Array.from(grouped.entries()).map(([name, value]) => ({
        name,
        value: Number(value.toFixed(2)),
      }));
    }
    return rawItems;
  }, [sheet.chartConfig, sheet.cols, sheet.rows, evaluated, visibleRowIndices, headerRowIdx, groupByCategory]);

  const activeParsed = parseCellRef(selectedRef);

  const handleSaveBook = () => {
    if (!onSaveWorkbook) return;
    onSaveWorkbook(workbook);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2000);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-xs">
      {/* Top Workbook Title Bar & Exports */}
      <div className="bg-[#107C41] text-white px-4 py-2.5 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileSpreadsheet className="w-4 h-4 shrink-0 text-emerald-100" />
          {renamingBook ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                value={bookNameDraft}
                onChange={(e) => setBookNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleRenameBookConfirm();
                  if (e.key === 'Escape') setRenamingBook(false);
                }}
                autoFocus
                aria-label="Nombre del libro de Excel"
                className="px-2 py-0.5 text-sm font-medium bg-white text-slate-900 rounded outline-none w-52"
              />
              <button
                type="button"
                onClick={handleRenameBookConfirm}
                className="p-1 rounded bg-emerald-800 hover:bg-emerald-900 transition-colors"
                title="Confirmar nombre del libro"
              >
                <Check className="w-3.5 h-3.5" />
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                setBookNameDraft(workbook.name);
                setRenamingBook(true);
              }}
              className="flex items-center gap-1.5 text-sm font-semibold hover:bg-white/10 px-2 py-0.5 rounded transition-colors truncate max-w-[260px]"
              title="Haz clic para cambiar el nombre del libro"
            >
              <span className="truncate">{workbook.name}</span>
              <Pencil className="w-3.5 h-3.5 text-emerald-200 shrink-0" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          {onSaveWorkbook && (
            <button
              type="button"
              onClick={handleSaveBook}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white/15 hover:bg-white/25 rounded transition-colors whitespace-nowrap shrink-0"
            >
              {savedNotice ? <Check className="w-3.5 h-3.5" /> : <Save className="w-3.5 h-3.5" />}
              <span>{savedNotice ? 'Guardado' : 'Guardar'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => exportWorkbookToXLSX(workbook)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white text-[#0B5E31] hover:bg-emerald-50 rounded transition-colors whitespace-nowrap shrink-0"
            title="Descargar archivo real de Excel (.xlsx)"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Excel (.xlsx)</span>
          </button>
          <button
            type="button"
            onClick={() => exportSheetToCSV(workbook, activeSheetIndex)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white/15 hover:bg-white/25 rounded transition-colors whitespace-nowrap shrink-0"
            title="Descargar hoja actual como CSV"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>CSV</span>
          </button>
          <button
            type="button"
            onClick={() => exportSheetToPDF(workbook, activeSheetIndex)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs font-medium bg-white/15 hover:bg-white/25 rounded transition-colors whitespace-nowrap shrink-0"
            title="Exportar reporte en PDF"
          >
            <FileText className="w-3.5 h-3.5" />
            <span>PDF</span>
          </button>
          {onReset && (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1 px-2 py-1 text-xs font-medium bg-white/10 hover:bg-white/20 rounded transition-colors whitespace-nowrap shrink-0"
              title="Reiniciar ejercicio"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reiniciar</span>
            </button>
          )}
        </div>
      </div>

      {/* Ribbon Toolbar */}
      <div className="bg-[#F8FAFC] border-b border-slate-200 px-3 py-2 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 flex-wrap">
          <button
            type="button"
            onClick={() => applyFormat({ bold: !activeCell?.bold })}
            className={`px-2 py-1.5 rounded border transition-colors ${
              activeCell?.bold
                ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] font-semibold'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
            title="Negrita (Ctrl+N)"
          >
            <Bold className="w-3.5 h-3.5" />
          </button>

          <div className="h-4 w-px bg-slate-200 mx-1" />

          {(['currency', 'percent', 'integer'] as CellFormat[]).map((fmt) => {
            const Icon = fmt === 'currency' ? DollarSign : fmt === 'percent' ? Percent : Hash;
            const label = fmt === 'currency' ? 'Moneda' : fmt === 'percent' ? 'Porcentaje' : 'Entero';
            const isActive = activeCell?.format === fmt;
            return (
              <button
                key={fmt}
                type="button"
                onClick={() => applyFormat({ format: isActive ? 'general' : fmt })}
                className={`inline-flex items-center gap-1 px-2 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
                  isActive
                    ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] font-medium'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
                title={`Formato ${label}`}
              >
                <Icon className="w-3 h-3" />
                <span className="hidden sm:inline">{label}</span>
              </button>
            );
          })}

          <div className="h-4 w-px bg-slate-200 mx-1" />

          <button
            type="button"
            onClick={() => insertFormulaSnippet('=SUMA(')}
            className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:border-[#107C41] hover:text-[#0B5E31] font-mono transition-colors whitespace-nowrap shrink-0"
            title="Insertar función =SUMA()"
          >
            Σ SUMA
          </button>
          <button
            type="button"
            onClick={() => insertFormulaSnippet('=PROMEDIO(')}
            className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:border-[#107C41] hover:text-[#0B5E31] font-mono transition-colors whitespace-nowrap shrink-0"
          >
            PROMEDIO
          </button>
          <button
            type="button"
            onClick={() => insertFormulaSnippet('=SI(')}
            className="px-2 py-1 rounded bg-white border border-slate-200 text-slate-700 hover:border-[#107C41] hover:text-[#0B5E31] font-mono transition-colors whitespace-nowrap shrink-0"
          >
            SI
          </button>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap">
          <button
            type="button"
            onClick={() => setShowFormulasMode((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
              showFormulasMode
                ? 'bg-slate-900 border-slate-900 text-white'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Code2 className="w-3.5 h-3.5" />
            <span>Ver fórmulas</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setFiltersActive((v) => {
                if (v) {
                  setFilterValue('ALL');
                  setSearchFilter('');
                  setSortConfig(null);
                }
                return !v;
              });
            }}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
              filtersActive
                ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] font-medium'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <Filter className="w-3.5 h-3.5" />
            <span>Filtros</span>
          </button>

          <button
            type="button"
            onClick={() => setChartOpen((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded border transition-colors whitespace-nowrap shrink-0 ${
              chartOpen
                ? 'bg-emerald-50 border-[#107C41] text-[#0B5E31] font-medium'
                : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Gráfico Dinámico</span>
          </button>
        </div>
      </div>

      {/* Interactive Filter & Sort Bar */}
      {filtersActive && (
        <div className="bg-emerald-50/60 border-b border-emerald-200/80 px-3 py-2 flex flex-wrap items-center gap-2.5 text-xs">
          <span className="font-semibold text-[#0B5E31] whitespace-nowrap">Filtros activos:</span>
          <select
            aria-label="Columna para filtrar"
            value={effectiveFilterCol}
            onChange={(e) => {
              setFilterCol(Number(e.target.value));
              setFilterValue('ALL');
            }}
            className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-800 outline-none focus:border-[#107C41]"
          >
            {filterColumnOptions.map((opt) => (
              <option key={opt.col} value={opt.col}>
                {opt.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Valor de filtro"
            value={filterValue}
            onChange={(e) => setFilterValue(e.target.value)}
            className="bg-white border border-slate-300 rounded px-2 py-1 text-slate-800 outline-none focus:border-[#107C41]"
          >
            <option value="ALL">Mostrar todos</option>
            {uniqueFilterValues.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>

          <input
            type="text"
            value={searchFilter}
            onChange={(e) => setSearchFilter(e.target.value)}
            placeholder="Buscar texto en tabla..."
            className="bg-white border border-slate-300 rounded px-2.5 py-1 text-slate-800 outline-none focus:border-[#107C41] w-44"
          />

          <button
            type="button"
            onClick={() =>
              setSortConfig((prev) =>
                prev && prev.col === effectiveFilterCol
                  ? { col: effectiveFilterCol, dir: prev.dir === 'asc' ? 'desc' : 'asc' }
                  : { col: effectiveFilterCol, dir: 'asc' }
              )
            }
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-white border border-slate-300 rounded text-slate-700 hover:border-[#107C41] whitespace-nowrap shrink-0"
          >
            <ArrowUpDown className="w-3 h-3" />
            <span>
              Ordenar{' '}
              {sortConfig?.col === effectiveFilterCol
                ? sortConfig.dir === 'asc'
                  ? '(A→Z / ↑)'
                  : '(Z→A / ↓)'
                : ''}
            </span>
          </button>

          {(filterValue !== 'ALL' || searchFilter !== '' || sortConfig !== null) && (
            <button
              type="button"
              onClick={() => {
                setFilterValue('ALL');
                setSearchFilter('');
                setSortConfig(null);
              }}
              className="text-[#0B5E31] underline hover:text-emerald-900 font-medium whitespace-nowrap"
            >
              Limpiar filtros
            </button>
          )}
        </div>
      )}

      {/* Name Box + Formula Bar */}
      <div className="flex items-center border-b border-slate-200 bg-white">
        <div
          className="w-16 sm:w-20 px-2 py-2 border-r border-slate-200 text-center font-mono text-xs font-semibold text-slate-800 bg-slate-50 shrink-0"
          title="Cuadro de nombres: muestra la coordenada de la celda activa"
        >
          {selectedRef}
        </div>
        <div className="px-2.5 py-2 border-r border-slate-200 font-mono text-xs italic font-semibold text-[#107C41] select-none shrink-0">
          fx
        </div>
        <input
          ref={formulaInputRef}
          type="text"
          value={editingRef === selectedRef ? editDraft : activeCell?.raw ?? ''}
          onFocus={() => {
            if (editingRef !== selectedRef) {
              setEditingRef(selectedRef);
              setEditDraft(activeCell?.raw ?? '');
            }
          }}
          onChange={(e) => {
            setEditingRef(selectedRef);
            setEditDraft(e.target.value);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              finishEditing('down');
            } else if (e.key === 'Escape') {
              e.preventDefault();
              setEditingRef(null);
            }
          }}
          onBlur={() => {
            if (editingRef === selectedRef) {
              commitCellValue(selectedRef, editDraft);
              setEditingRef(null);
            }
          }}
          placeholder="Escribe un valor o fórmula empezando con = (ej. =SUMA(B2:B5))"
          className="flex-1 px-3 py-2 font-mono text-xs sm:text-sm text-slate-900 outline-none bg-white"
        />
      </div>

      {/* Live Formula Error Helper Banner */}
      {activeEvaluated?.isError && activeEvaluated.errorHint && (
        <div className="bg-red-50 border-b border-red-200 px-3 py-2 flex items-center gap-2 text-xs text-red-800">
          <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
          <span>
            <strong>{activeEvaluated.display}</strong> en {selectedRef}: {activeEvaluated.errorHint}
          </span>
        </div>
      )}

      {/* Main Split: Grid + Optional Live Dynamic Chart */}
      <div className={`grid grid-cols-1 ${chartOpen ? 'xl:grid-cols-12' : ''}`}>
        {/* Spreadsheet Grid */}
        <div
          className={`${
            chartOpen ? 'xl:col-span-8 xl:border-r border-slate-200' : ''
          } overflow-x-auto excel-scroll`}
          style={{ maxHeight: compact ? '380px' : '470px', overflowY: 'auto' }}
        >
          <table className="w-full border-collapse text-xs sm:text-sm select-none">
            <thead className="sticky top-0 z-10">
              <tr>
                <th className="w-10 bg-slate-100 border-b border-r border-slate-300 text-slate-400 font-normal py-1.5 text-center">
                  #
                </th>
                {Array.from({ length: sheet.cols }, (_, c) => {
                  const isColSelected = activeParsed?.col === c;
                  return (
                    <th
                      key={c}
                      className={`min-w-[104px] py-1.5 px-2 border-b border-r border-slate-300 font-mono text-xs font-semibold text-center transition-colors ${
                        isColSelected
                          ? 'bg-emerald-100 text-[#0B5E31] border-b-[#107C41]'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {colIndexToLetter(c)}
                    </th>
                  );
                })}
              </tr>
            </thead>
            <tbody>
              {visibleRowIndices.map((r) => {
                const isRowSelected = activeParsed?.row === r;
                return (
                  <tr key={r}>
                    <td
                      className={`border-b border-r border-slate-300 text-center font-mono text-xs py-1.5 px-1.5 tabular-nums ${
                        isRowSelected
                          ? 'bg-emerald-100 text-[#0B5E31] font-semibold'
                          : 'bg-slate-100 text-slate-500'
                      }`}
                    >
                      {r + 1}
                    </td>
                    {Array.from({ length: sheet.cols }, (_, c) => {
                      const ref = getCellRef(r, c);
                      const cell = sheet.cells[ref];
                      const ev = evaluated[ref];
                      const isSelected = selectedRef === ref;
                      const isEditing = editingRef === ref;

                      let bgClass = 'bg-white';
                      if (cell?.bg === 'header') bgClass = 'bg-slate-100/90';
                      else if (cell?.bg === 'total') bgClass = 'bg-slate-50';
                      else if (cell?.bg === 'accent') bgClass = 'bg-emerald-50/90';
                      else if (cell?.bg === 'highlight') bgClass = 'bg-amber-50/80';

                      const alignClass =
                        cell?.align === 'right' || (ev && typeof ev.value === 'number' && !cell?.align)
                          ? 'text-right tabular-nums'
                          : cell?.align === 'center'
                          ? 'text-center'
                          : 'text-left';

                      const displayText = showFormulasMode
                        ? cell?.raw ?? ''
                        : ev?.display ?? '';

                      return (
                        <td
                          key={ref}
                          tabIndex={0}
                          onClick={() => {
                            if (editingRef && editingRef !== ref) {
                              commitCellValue(editingRef, editDraft);
                              setEditingRef(null);
                            }
                            setSelectedRef(ref);
                          }}
                          onDoubleClick={() => startEditing(ref)}
                          onKeyDown={(e) => handleGridKeyDown(e, ref)}
                          className={`relative border-b border-r border-slate-200 px-2 py-1.5 outline-none cursor-cell transition-colors ${bgClass} ${alignClass} ${
                            cell?.bold ? 'font-semibold text-slate-900' : 'text-slate-800'
                          } ${ev?.isError ? 'text-red-700 font-mono bg-red-50' : ''} ${
                            isSelected ? 'ring-2 ring-inset ring-[#107C41] z-[2]' : 'hover:bg-slate-50/70'
                          }`}
                        >
                          {isEditing ? (
                            <input
                              type="text"
                              value={editDraft}
                              onChange={(e) => setEditDraft(e.target.value)}
                              onBlur={() => finishEditing()}
                              onKeyDown={(e) => {
                                e.stopPropagation();
                                if (e.key === 'Enter') {
                                  e.preventDefault();
                                  finishEditing('down');
                                } else if (e.key === 'Tab') {
                                  e.preventDefault();
                                  finishEditing('right');
                                } else if (e.key === 'Escape') {
                                  e.preventDefault();
                                  setEditingRef(null);
                                }
                              }}
                              autoFocus
                              className="w-full bg-white text-slate-900 font-mono text-xs sm:text-sm outline-none"
                            />
                          ) : (
                            <span className="block truncate max-w-[200px]">
                              {displayText}
                            </span>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {/* Dynamic Interactive Chart Panel */}
        {chartOpen && (
          <div className="xl:col-span-4 bg-[#F8FAFC] p-4 flex flex-col justify-between border-t xl:border-t-0 border-slate-200">
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <h4 className="font-display text-sm font-semibold text-slate-900 truncate">
                  {sheet.chartConfig?.title || 'Gráfico Dinámico en Vivo'}
                </h4>
                <div className="flex items-center gap-1 p-0.5 bg-slate-200/70 rounded-md shrink-0">
                  {(['bar', 'line', 'pie'] as const).map((t) => (
                    <button
                      key={t}
                      type="button"
                      onClick={() => setChartType(t)}
                      className={`px-2 py-0.5 text-[11px] font-medium rounded transition-colors ${
                        chartType === t
                          ? 'bg-white text-[#0B5E31] shadow-2xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {t === 'bar' ? 'Barras' : t === 'line' ? 'Líneas' : 'Pastel'}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 mb-3 text-xs text-slate-600">
                <span>Se actualiza al editar o filtrar datos</span>
                <label className="inline-flex items-center gap-1.5 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={groupByCategory}
                    onChange={(e) => setGroupByCategory(e.target.checked)}
                    className="accent-[#107C41] rounded"
                  />
                  <span className="font-medium text-slate-700">Agrupar iguales</span>
                </label>
              </div>

              {dynamicChartData.length === 0 ? (
                <div className="h-56 flex items-center justify-center text-center px-4 text-xs text-slate-500 border border-dashed border-slate-300 rounded-lg bg-white">
                  Completa valores numéricos en la tabla para visualizar el gráfico dinámico en tiempo real.
                </div>
              ) : (
                <div className="h-60 w-full bg-white border border-slate-200 rounded-lg p-2">
                  <ResponsiveContainer width="100%" height="100%">
                    {chartType === 'bar' ? (
                      <BarChart data={dynamicChartData} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} interval={0} angle={-12} textAnchor="end" />
                        <YAxis tick={{ fontSize: 10, fill: '#475569' }} width={48} />
                        <Tooltip />
                        <Bar dataKey="value" name="Valor" fill="#107C41" radius={[4, 4, 0, 0]} />
                      </BarChart>
                    ) : chartType === 'line' ? (
                      <LineChart data={dynamicChartData} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" tick={{ fontSize: 10, fill: '#475569' }} />
                        <YAxis tick={{ fontSize: 10, fill: '#475569' }} width={48} />
                        <Tooltip />
                        <Line
                          type="monotone"
                          dataKey="value"
                          name="Valor"
                          stroke="#107C41"
                          strokeWidth={2.5}
                          dot={{ fill: '#107C41', r: 4 }}
                        />
                      </LineChart>
                    ) : (
                      <PieChart>
                        <Pie
                          data={dynamicChartData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={76}
                          label={({ name }) => String(name).slice(0, 12)}
                        >
                          {dynamicChartData.map((_, idx) => (
                            <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    )}
                  </ResponsiveContainer>
                </div>
              )}
            </div>

            <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-between text-xs text-slate-600 tabular-nums">
              <span>Series activas: {dynamicChartData.length}</span>
              <span>
                Suma graficada:{' '}
                <strong className="text-slate-900">
                  {dynamicChartData.reduce((acc, d) => acc + d.value, 0).toLocaleString('es-ES')}
                </strong>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Sheet Tabs Bar */}
      <div className="bg-slate-100 border-t border-slate-200 px-3 py-1.5 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex items-center gap-1 flex-wrap">
          {workbook.sheets.map((s, idx) => {
            const isActive = idx === activeSheetIndex;
            const isRenaming = renamingSheetIdx === idx;
            return (
              <div
                key={s.id}
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-t border transition-colors ${
                  isActive
                    ? 'bg-white border-slate-300 border-b-white text-[#0B5E31] font-semibold'
                    : 'bg-slate-200/70 border-transparent text-slate-600 hover:bg-slate-200'
                }`}
              >
                {isRenaming ? (
                  <input
                    type="text"
                    value={sheetNameDraft}
                    onChange={(e) => setSheetNameDraft(e.target.value)}
                    onBlur={() => handleRenameSheetConfirm(idx)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleRenameSheetConfirm(idx);
                      if (e.key === 'Escape') setRenamingSheetIdx(null);
                    }}
                    autoFocus
                    className="w-24 bg-white border border-[#107C41] rounded px-1 py-0.5 text-xs text-slate-900 outline-none"
                  />
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onChange({ ...workbook, activeSheetIndex: idx });
                      setSelectedRef('A1');
                      setEditingRef(null);
                    }}
                    onDoubleClick={() => {
                      setSheetNameDraft(s.name);
                      setRenamingSheetIdx(idx);
                    }}
                    className="whitespace-nowrap"
                    title="Doble clic para cambiar el nombre de esta hoja"
                  >
                    {s.name}
                  </button>
                )}

                {isActive && !isRenaming && (
                  <button
                    type="button"
                    onClick={() => {
                      setSheetNameDraft(s.name);
                      setRenamingSheetIdx(idx);
                    }}
                    className="text-slate-400 hover:text-[#107C41]"
                    title="Cambiar nombre de hoja"
                  >
                    <Pencil className="w-3 h-3" />
                  </button>
                )}

                {workbook.sheets.length > 1 && isActive && !isRenaming && (
                  <button
                    type="button"
                    onClick={() => handleDeleteSheet(idx)}
                    className="text-slate-400 hover:text-red-600"
                    title="Eliminar hoja"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                )}
              </div>
            );
          })}

          <button
            type="button"
            onClick={handleAddSheet}
            className="inline-flex items-center gap-1 px-2 py-1 text-slate-600 hover:text-[#0B5E31] hover:bg-white rounded transition-colors whitespace-nowrap shrink-0"
            title="Agregar una nueva hoja de cálculo a este libro"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Hoja</span>
          </button>
        </div>

        <div className="text-[11px] text-slate-500 tabular-nums hidden md:flex items-center gap-3">
          <span>Hojas en libro: {workbook.sheets.length}</span>
          <span aria-hidden="true">·</span>
          <span>Capacidad real Excel: 1,048,576 filas × 16,384 columnas (A–XFD)</span>
        </div>
      </div>
    </div>
  );
};
