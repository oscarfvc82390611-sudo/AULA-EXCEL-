export type CellFormat =
  | 'general'
  | 'currency'
  | 'percent'
  | 'number'
  | 'integer'
  | 'date_short'
  | 'date_long';

export interface CellData {
  raw: string; // User input (value or formula starting with '=')
  format?: CellFormat;
  bold?: boolean;
  align?: 'left' | 'center' | 'right';
  bg?: string; // Subtle background tint key: 'header' | 'total' | 'accent' | 'highlight' | 'blue' | 'amber'
  wrapText?: boolean;
  border?: boolean;
  readOnly?: boolean;
}

export interface SheetPageSetup {
  orientation: 'portrait' | 'landscape';
  fitToOnePage: boolean;
}

export interface SheetData {
  id: string;
  name: string;
  rows: number;
  cols: number;
  cells: Record<string, CellData>; // Keyed by 'A1', 'B2', etc.
  colWidths?: Record<number, number>;
  filterHeaderRow?: number; // 1-indexed row where interactive column filters apply
  conditionalColors?: boolean; // Basic green/red automatic status highlighting
  pageSetup?: SheetPageSetup;
  chartConfig?: {
    enabled: boolean;
    type: 'bar' | 'line' | 'pie';
    labelCol: number; // 0-indexed column
    valueCol: number; // 0-indexed column
    startRow: number; // 1-indexed
    endRow: number; // 1-indexed
    title: string;
    groupByCategory?: boolean;
  };
}

export interface WorkbookData {
  id: string;
  name: string;
  description?: string;
  sheets: SheetData[];
  activeSheetIndex: number;
}

export interface EvaluatedCell {
  value: string | number | boolean;
  display: string;
  isError: boolean;
  isFormula: boolean;
  isDate?: boolean;
  errorHint?: string;
}

export interface ExerciseCheck {
  id: string;
  label: string;
  sheetIndex?: number; // Default 0
  cellRef?: string; // e.g., 'E2'
  checkType:
    | 'formula_contains'
    | 'numeric_value'
    | 'text_value'
    | 'workbook_renamed'
    | 'sheet_renamed'
    | 'has_sheets_count'
    | 'any_formula_matching'
    | 'cell_format'
    | 'cell_style'
    | 'page_setup'
    | 'conditional_colors_enabled';
  expectedValue?: string | number;
  expectedStyle?: 'bold' | 'wrapText' | 'border' | 'bg';
  formulaKeywords?: string[]; // Any of these must appear in formula (e.g. ['SUMA', 'SUM'])
  tolerance?: number;
  hint: string;
}

export interface InteractiveExercise {
  id: string;
  title: string;
  difficulty: 'Principiante' | 'Guiado' | 'Práctica';
  objective: string;
  instructions: string[];
  starterWorkbook: WorkbookData;
  checks: ExerciseCheck[];
  solutionNotes: string;
}

export interface QuizQuestion {
  id: string;
  type: 'true_false' | 'dropdown';
  prompt: string;
  contextFormula?: string;
  options: string[]; // For true_false: ['Verdadero', 'Falso']; for dropdown: 4 choices
  correctAnswer: string;
  explanation: string;
}

export interface VideoScene {
  id: string;
  title: string;
  durationSec: number;
  narration: string;
  visualMode:
    | 'open_excel'
    | 'anatomy_overview'
    | 'grid_dimensions'
    | 'rename_workbook'
    | 'format_autofill'
    | 'formula_basics'
    | 'references_dollar'
    | 'invoice_demo'
    | 'inventory_if'
    | 'payroll_demo'
    | 'filters_charts'
    | 'print_setup';
  highlightLabel: string;
  demoFormula?: string;
  demoResult?: string;
  keyTakeaway: string;
}

export interface LessonBlock {
  title: string;
  summary: string;
  steps?: string[];
  formulaExample?: {
    formula: string;
    meaning: string;
    result: string;
  };
  tip?: string;
}

export interface LearningModule {
  id: string;
  number: number;
  shortTitle: string;
  title: string;
  subtitle: string;
  durationMinutes: number;
  levelLabel: string;
  goals: string[];
  videoTitle: string;
  videoScenes: VideoScene[];
  lessons: LessonBlock[];
  exercises: InteractiveExercise[];
  examTitle: string;
  examPassingScore: number; // Percentage, e.g. 70
  examQuestions: QuizQuestion[];
}

export interface ModuleGradeRecord {
  moduleId: string;
  completedExercises: string[];
  bestExamScore: number | null; // 0 - 100
  examAttempts: number;
  lastExamDate: string | null;
  videoWatched: boolean;
}

export interface FinalProjectState {
  workbook: WorkbookData | null;
  completed: boolean;
  score: number;
  completedDate: string | null;
  certificateCode: string | null;
}

export interface StudentProgress {
  studentName: string;
  modules: Record<string, ModuleGradeRecord>;
  masteredShortcuts: string[];
  finalProject: FinalProjectState;
  savedWorkbooks: WorkbookData[];
}

export type AppSection =
  | 'ruta'
  | 'modulo'
  | 'simulador'
  | 'formulas'
  | 'atajos'
  | 'notas'
  | 'proyecto';
