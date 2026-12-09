import { CellData, CellFormat, EvaluatedCell, SheetData, WorkbookData } from '../types/excel';

export function colIndexToLetter(colIndex: number): string {
  let letter = '';
  let n = colIndex + 1;
  while (n > 0) {
    const rem = (n - 1) % 26;
    letter = String.fromCharCode(65 + rem) + letter;
    n = Math.floor((n - 1) / 26);
  }
  return letter;
}

export function letterToColIndex(letters: string): number {
  let result = 0;
  const upper = letters.toUpperCase();
  for (let i = 0; i < upper.length; i++) {
    result = result * 26 + (upper.charCodeAt(i) - 64);
  }
  return result - 1;
}

export function getCellRef(rowIndex: number, colIndex: number): string {
  return `${colIndexToLetter(colIndex)}${rowIndex + 1}`;
}

export function parseCellRef(ref: string): { row: number; col: number } | null {
  const clean = ref.replace(/\$/g, '').trim().toUpperCase();
  const match = /^([A-Z]+)(\d+)$/.exec(clean);
  if (!match) return null;
  return {
    col: letterToColIndex(match[1]),
    row: parseInt(match[2], 10) - 1,
  };
}

export function expandRange(startRef: string, endRef: string): string[] {
  const start = parseCellRef(startRef);
  const end = parseCellRef(endRef);
  if (!start || !end) return [];
  const rMin = Math.min(start.row, end.row);
  const rMax = Math.max(start.row, end.row);
  const cMin = Math.min(start.col, end.col);
  const cMax = Math.max(start.col, end.col);
  const refs: string[] = [];
  for (let r = rMin; r <= rMax; r++) {
    for (let c = cMin; c <= cMax; c++) {
      refs.push(getCellRef(r, c));
    }
  }
  return refs;
}

export function parseDateLike(raw: string): Date | null {
  const trimmed = raw.trim();
  // Match DD/MM/YYYY or DD-MM-YYYY
  const dmy = /^(\d{1,2})[/-](\d{1,2})[/-](\d{2,4})$/.exec(trimmed);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    let year = Number(dmy[3]);
    if (year < 100) year += 2000;
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const dt = new Date(year, month - 1, day);
      if (!Number.isNaN(dt.getTime())) return dt;
    }
  }
  // Match YYYY-MM-DD
  const ymd = /^(\d{4})-(\d{1,2})-(\d{1,2})$/.exec(trimmed);
  if (ymd) {
    const dt = new Date(Number(ymd[1]), Number(ymd[2]) - 1, Number(ymd[3]));
    if (!Number.isNaN(dt.getTime())) return dt;
  }
  return null;
}

export function formatValue(value: string | number | boolean, format: CellFormat = 'general'): string {
  if (typeof value === 'boolean') {
    return value ? 'VERDADERO' : 'FALSO';
  }
  if (typeof value === 'string') {
    if (format === 'date_short' || format === 'date_long') {
      const parsed = parseDateLike(value);
      if (parsed) {
        if (format === 'date_short') {
          return parsed.toLocaleDateString('es-ES', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
          });
        }
        return parsed.toLocaleDateString('es-ES', {
          day: 'numeric',
          month: 'long',
          year: 'numeric',
        });
      }
    }
    return value;
  }
  if (!Number.isFinite(value)) {
    return '#¡NUM!';
  }
  switch (format) {
    case 'currency':
      return new Intl.NumberFormat('es-CO', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      })
        .format(value)
        .replace('US$', '$')
        .replace('USD', '$')
        .trim();
    case 'percent':
      return `${(value * 100).toFixed(1)}%`;
    case 'integer':
      return new Intl.NumberFormat('es-ES', {
        maximumFractionDigits: 0,
      }).format(Math.round(value));
    case 'number':
      return new Intl.NumberFormat('es-ES', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(value);
    default:
      if (Math.abs(value - Math.round(value)) < 1e-9) {
        return String(Math.round(value));
      }
      return String(Number(value.toFixed(2)));
  }
}

function splitTopLevelArgs(argsStr: string): string[] {
  const args: string[] = [];
  let current = '';
  let depth = 0;
  let inQuotes = false;

  for (let i = 0; i < argsStr.length; i++) {
    const ch = argsStr[i];
    if (ch === '"') {
      inQuotes = !inQuotes;
      current += ch;
    } else if (!inQuotes && ch === '(') {
      depth++;
      current += ch;
    } else if (!inQuotes && ch === ')') {
      depth--;
      current += ch;
    } else if (!inQuotes && depth === 0 && (ch === ';' || ch === ',')) {
      args.push(current.trim());
      current = '';
    } else {
      current += ch;
    }
  }
  if (current.trim() !== '' || argsStr.trim().endsWith(';') || argsStr.trim().endsWith(',')) {
    args.push(current.trim());
  }
  return args;
}

function toNumber(val: string | number | boolean): number {
  if (typeof val === 'number') return val;
  if (typeof val === 'boolean') return val ? 1 : 0;
  const trimmed = val.trim();
  if (trimmed === '') return 0;
  const cleaned = trimmed.replace(/\$/g, '').replace(/%/g, '').replace(/\s/g, '');
  // Handle plain decimal dot
  const num = Number(cleaned);
  return Number.isNaN(num) ? NaN : num;
}

function matchesCriterion(cellVal: string | number | boolean, criterion: string | number | boolean): boolean {
  if (typeof criterion === 'string') {
    const c = criterion.trim();
    const opMatch = /^(>=|<=|<>|!=|>|<|=)(.*)$/.exec(c);
    if (opMatch) {
      const op = opMatch[1];
      const rhsRaw = opMatch[2].trim();
      const lhsNum = toNumber(cellVal);
      const rhsNum = Number(rhsRaw);
      if (!Number.isNaN(lhsNum) && !Number.isNaN(rhsNum) && rhsRaw !== '') {
        switch (op) {
          case '>':
            return lhsNum > rhsNum;
          case '<':
            return lhsNum < rhsNum;
          case '>=':
            return lhsNum >= rhsNum;
          case '<=':
            return lhsNum <= rhsNum;
          case '=':
            return Math.abs(lhsNum - rhsNum) < 1e-9;
          case '<>':
          case '!=':
            return Math.abs(lhsNum - rhsNum) >= 1e-9;
        }
      }
      const lhsStr = String(cellVal).toLowerCase();
      const rhsStr = rhsRaw.toLowerCase();
      if (op === '=') return lhsStr === rhsStr;
      if (op === '<>' || op === '!=') return lhsStr !== rhsStr;
      return false;
    }
    return String(cellVal).trim().toLowerCase() === c.toLowerCase();
  }
  if (typeof criterion === 'number') {
    const lhsNum = toNumber(cellVal);
    return !Number.isNaN(lhsNum) && Math.abs(lhsNum - criterion) < 1e-9;
  }
  return cellVal === criterion;
}

export function evaluateSheet(
  workbook: WorkbookData,
  sheetIndex: number
): Record<string, EvaluatedCell> {
  const sheet = workbook.sheets[sheetIndex];
  if (!sheet) return {};

  const cache = new Map<string, EvaluatedCell>();
  const visiting = new Set<string>();

  function getSheetByName(name: string): { sheet: SheetData; idx: number } | null {
    const clean = name.replace(/^'|'$/g, '').trim().toLowerCase();
    const idx = workbook.sheets.findIndex((s) => s.name.trim().toLowerCase() === clean);
    if (idx === -1) return null;
    return { sheet: workbook.sheets[idx], idx };
  }

  function evalCellInSheet(sIdx: number, ref: string): EvaluatedCell {
    const cleanRef = ref.replace(/\$/g, '').toUpperCase();
    const key = `${sIdx}!${cleanRef}`;
    if (cache.has(key)) {
      return cache.get(key)!;
    }
    if (visiting.has(key)) {
      return {
        value: '#¡CIRC!',
        display: '#¡CIRC!',
        isError: true,
        isFormula: true,
        errorHint: 'Referencia circular: la fórmula se apunta a sí misma.',
      };
    }

    const targetSheet = workbook.sheets[sIdx];
    const cell: CellData | undefined = targetSheet?.cells[cleanRef];
    if (!cell || cell.raw === '') {
      const empty: EvaluatedCell = { value: '', display: '', isError: false, isFormula: false };
      cache.set(key, empty);
      return empty;
    }

    const raw = cell.raw.trim();
    if (!raw.startsWith('=')) {
      // Plain value
      const numericCandidate = raw.replace(/\$/g, '').replace(/,/g, '');
      if (raw !== '' && !Number.isNaN(Number(numericCandidate)) && !raw.endsWith('%')) {
        const num = Number(numericCandidate);
        const res: EvaluatedCell = {
          value: num,
          display: formatValue(num, cell.format),
          isError: false,
          isFormula: false,
        };
        cache.set(key, res);
        return res;
      }
      if (raw.endsWith('%')) {
        const pctNum = Number(raw.slice(0, -1));
        if (!Number.isNaN(pctNum)) {
          const val = pctNum / 100;
          const res: EvaluatedCell = {
            value: val,
            display: formatValue(val, 'percent'),
            isError: false,
            isFormula: false,
          };
          cache.set(key, res);
          return res;
        }
      }
      const parsedDate = parseDateLike(raw);
      const res: EvaluatedCell = {
        value: raw,
        display: formatValue(raw, cell.format),
        isError: false,
        isFormula: false,
        isDate: Boolean(parsedDate),
      };
      cache.set(key, res);
      return res;
    }

    visiting.add(key);
    try {
      const expr = raw.slice(1).trim();
      const val = evalExpression(expr, sIdx);
      const isErr = typeof val === 'string' && val.startsWith('#');
      const res: EvaluatedCell = {
        value: val,
        display: isErr ? String(val) : formatValue(val, cell.format),
        isError: isErr,
        isFormula: true,
        errorHint: isErr ? getErrorHint(String(val)) : undefined,
      };
      cache.set(key, res);
      return res;
    } catch (err) {
      const code = err instanceof Error && err.message.startsWith('#') ? err.message : '#¡ERROR!';
      const res: EvaluatedCell = {
        value: code,
        display: code,
        isError: true,
        isFormula: true,
        errorHint: getErrorHint(code),
      };
      cache.set(key, res);
      return res;
    } finally {
      visiting.delete(key);
    }
  }

  function resolveRangeValues(arg: string, currentSheetIdx: number): Array<string | number | boolean> {
    const trimmed = arg.trim();
    // Cross-sheet range: 'Hoja 1'!A1:A5 or Hoja1!A1:A5
    const crossRange = /^(?:'([^']+)'|([A-Za-zÁÉÍÓÚáéíóúÑñ0-9_]+))!\$?([A-Za-z]+\$?\d+):\$?([A-Za-z]+\$?\d+)$/.exec(trimmed);
    if (crossRange) {
      const sName = crossRange[1] || crossRange[2];
      const found = getSheetByName(sName);
      if (!found) throw new Error('#¡REF!');
      return expandRange(crossRange[3], crossRange[4]).map((r) => evalCellInSheet(found.idx, r).value);
    }
    const localRange = /^\$?([A-Za-z]+\$?\d+):\$?([A-Za-z]+\$?\d+)$/.exec(trimmed);
    if (localRange) {
      return expandRange(localRange[1], localRange[2]).map((r) => evalCellInSheet(currentSheetIdx, r).value);
    }
    return [evalExpression(trimmed, currentSheetIdx)];
  }

  function evalFunction(name: string, rawArgs: string, currentSheetIdx: number): string | number | boolean {
    const fn = name.toUpperCase();
    const args = splitTopLevelArgs(rawArgs);

    const collectNumbers = (argList: string[]): number[] => {
      const nums: number[] = [];
      for (const a of argList) {
        if (!a) continue;
        const vals = resolveRangeValues(a, currentSheetIdx);
        for (const v of vals) {
          if (typeof v === 'number' && Number.isFinite(v)) {
            nums.push(v);
          } else if (typeof v === 'string' && v.trim() !== '' && !v.startsWith('#')) {
            const parsed = toNumber(v);
            if (!Number.isNaN(parsed)) nums.push(parsed);
          } else if (typeof v === 'string' && v.startsWith('#')) {
            throw new Error(v);
          }
        }
      }
      return nums;
    };

    switch (fn) {
      case 'SUMA':
      case 'SUM': {
        const nums = collectNumbers(args);
        return nums.reduce((acc, n) => acc + n, 0);
      }
      case 'PROMEDIO':
      case 'AVERAGE': {
        const nums = collectNumbers(args);
        if (nums.length === 0) throw new Error('#¡DIV/0!');
        return nums.reduce((acc, n) => acc + n, 0) / nums.length;
      }
      case 'MAX': {
        const nums = collectNumbers(args);
        return nums.length ? Math.max(...nums) : 0;
      }
      case 'MIN': {
        const nums = collectNumbers(args);
        return nums.length ? Math.min(...nums) : 0;
      }
      case 'CONTAR':
      case 'COUNT': {
        let count = 0;
        for (const a of args) {
          if (!a) continue;
          const vals = resolveRangeValues(a, currentSheetIdx);
          for (const v of vals) {
            if (typeof v === 'number' && Number.isFinite(v)) count++;
          }
        }
        return count;
      }
      case 'CONTARA':
      case 'COUNTA': {
        let count = 0;
        for (const a of args) {
          if (!a) continue;
          const vals = resolveRangeValues(a, currentSheetIdx);
          for (const v of vals) {
            if (v !== '' && v !== null && v !== undefined) count++;
          }
        }
        return count;
      }
      case 'PRODUCTO':
      case 'PRODUCT': {
        const nums = collectNumbers(args);
        return nums.length ? nums.reduce((acc, n) => acc * n, 1) : 0;
      }
      case 'ABS': {
        if (args.length < 1) throw new Error('#¡VALOR!');
        const val = toNumber(evalExpression(args[0], currentSheetIdx));
        if (Number.isNaN(val)) throw new Error('#¡VALOR!');
        return Math.abs(val);
      }
      case 'RAIZ':
      case 'SQRT': {
        if (args.length < 1) throw new Error('#¡VALOR!');
        const val = toNumber(evalExpression(args[0], currentSheetIdx));
        if (Number.isNaN(val) || val < 0) throw new Error('#¡NUM!');
        return Math.sqrt(val);
      }
      case 'REDONDEAR':
      case 'ROUND': {
        if (args.length < 2) throw new Error('#¡VALOR!');
        const val = toNumber(evalExpression(args[0], currentSheetIdx));
        const digits = toNumber(evalExpression(args[1], currentSheetIdx));
        if (Number.isNaN(val) || Number.isNaN(digits)) throw new Error('#¡VALOR!');
        const factor = Math.pow(10, Math.round(digits));
        return Math.round(val * factor) / factor;
      }
      case 'SI':
      case 'IF': {
        if (args.length < 2) throw new Error('#¡VALOR!');
        const cond = evalExpression(args[0], currentSheetIdx);
        const truthy =
          typeof cond === 'boolean'
            ? cond
            : typeof cond === 'number'
            ? cond !== 0
            : String(cond).toUpperCase() === 'VERDADERO' || String(cond).toUpperCase() === 'TRUE';
        if (truthy) {
          return evalExpression(args[1], currentSheetIdx);
        }
        return args.length >= 3 ? evalExpression(args[2], currentSheetIdx) : false;
      }
      case 'CONTAR.SI':
      case 'COUNTIF': {
        if (args.length < 2) throw new Error('#¡VALOR!');
        const vals = resolveRangeValues(args[0], currentSheetIdx);
        const crit = evalExpression(args[1], currentSheetIdx);
        return vals.filter((v) => v !== '' && matchesCriterion(v, crit)).length;
      }
      case 'SUMAR.SI':
      case 'SUMIF': {
        if (args.length < 2) throw new Error('#¡VALOR!');
        const condVals = resolveRangeValues(args[0], currentSheetIdx);
        const crit = evalExpression(args[1], currentSheetIdx);
        const sumVals = args.length >= 3 ? resolveRangeValues(args[2], currentSheetIdx) : condVals;
        let total = 0;
        for (let i = 0; i < condVals.length; i++) {
          if (condVals[i] !== '' && matchesCriterion(condVals[i], crit)) {
            const n = toNumber(sumVals[i] ?? 0);
            if (!Number.isNaN(n)) total += n;
          }
        }
        return total;
      }
      case 'HOY':
      case 'TODAY': {
        return new Date().toLocaleDateString('es-ES');
      }
      default:
        throw new Error('#¿NOMBRE?');
    }
  }

  function evalExpression(input: string, currentSheetIdx: number): string | number | boolean {
    const expr = input.trim();
    if (expr === '') return '';

    // Check top-level comparison operators: >=, <=, <>, !=, =, >, <
    const compOps = ['>=', '<=', '<>', '!=', '=', '>', '<'];
    let depth = 0;
    let inQuotes = false;
    for (let i = 0; i < expr.length; i++) {
      const ch = expr[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && ch === '(') depth++;
      else if (!inQuotes && ch === ')') depth--;
      else if (!inQuotes && depth === 0) {
        for (const op of compOps) {
          if (expr.slice(i, i + op.length) === op) {
            const left = evalExpression(expr.slice(0, i), currentSheetIdx);
            const right = evalExpression(expr.slice(i + op.length), currentSheetIdx);
            return compareValues(left, right, op);
          }
        }
      }
    }

    // Check top-level + and - (right to left for left-associativity)
    depth = 0;
    inQuotes = false;
    for (let i = expr.length - 1; i >= 0; i--) {
      const ch = expr[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && ch === ')') depth++;
      else if (!inQuotes && ch === '(') depth--;
      else if (!inQuotes && depth === 0 && (ch === '+' || ch === '-')) {
        // Ignore unary sign at index 0 or right after an operator
        const prevSlice = expr.slice(0, i).trim();
        if (
          prevSlice === '' ||
          /[+\-*/^(,=<>]$/.test(prevSlice)
        ) {
          continue;
        }
        const left = toNumber(evalExpression(prevSlice, currentSheetIdx));
        const right = toNumber(evalExpression(expr.slice(i + 1), currentSheetIdx));
        if (Number.isNaN(left) || Number.isNaN(right)) throw new Error('#¡VALOR!');
        return ch === '+' ? left + right : left - right;
      }
    }

    // Check top-level * and / (right to left)
    depth = 0;
    inQuotes = false;
    for (let i = expr.length - 1; i >= 0; i--) {
      const ch = expr[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && ch === ')') depth++;
      else if (!inQuotes && ch === '(') depth--;
      else if (!inQuotes && depth === 0 && (ch === '*' || ch === '/')) {
        const left = toNumber(evalExpression(expr.slice(0, i), currentSheetIdx));
        const right = toNumber(evalExpression(expr.slice(i + 1), currentSheetIdx));
        if (Number.isNaN(left) || Number.isNaN(right)) throw new Error('#¡VALOR!');
        if (ch === '/') {
          if (right === 0) throw new Error('#¡DIV/0!');
          return left / right;
        }
        return left * right;
      }
    }

    // Check top-level ^
    depth = 0;
    inQuotes = false;
    for (let i = expr.length - 1; i >= 0; i--) {
      const ch = expr[i];
      if (ch === '"') inQuotes = !inQuotes;
      else if (!inQuotes && ch === ')') depth++;
      else if (!inQuotes && ch === '(') depth--;
      else if (!inQuotes && depth === 0 && ch === '^') {
        const left = toNumber(evalExpression(expr.slice(0, i), currentSheetIdx));
        const right = toNumber(evalExpression(expr.slice(i + 1), currentSheetIdx));
        if (Number.isNaN(left) || Number.isNaN(right)) throw new Error('#¡VALOR!');
        return Math.pow(left, right);
      }
    }

    // Unary minus / plus
    if (expr.startsWith('-')) {
      const v = toNumber(evalExpression(expr.slice(1), currentSheetIdx));
      if (Number.isNaN(v)) throw new Error('#¡VALOR!');
      return -v;
    }
    if (expr.startsWith('+')) {
      const v = toNumber(evalExpression(expr.slice(1), currentSheetIdx));
      if (Number.isNaN(v)) throw new Error('#¡VALOR!');
      return v;
    }

    // Parenthesized expression
    if (expr.startsWith('(') && expr.endsWith(')')) {
      let innerDepth = 0;
      let wrapsWhole = true;
      for (let i = 0; i < expr.length - 1; i++) {
        if (expr[i] === '(') innerDepth++;
        if (expr[i] === ')') innerDepth--;
        if (innerDepth === 0) {
          wrapsWhole = false;
          break;
        }
      }
      if (wrapsWhole) {
        return evalExpression(expr.slice(1, -1), currentSheetIdx);
      }
    }

    // String literal
    if (expr.startsWith('"') && expr.endsWith('"')) {
      return expr.slice(1, -1);
    }

    // Boolean literals
    if (expr.toUpperCase() === 'VERDADERO' || expr.toUpperCase() === 'TRUE') return true;
    if (expr.toUpperCase() === 'FALSO' || expr.toUpperCase() === 'FALSE') return false;

    // Function call e.g. SUMA(...) or CONTAR.SI(...)
    const fnMatch = /^([A-Za-zÁÉÍÓÚáéíóúÑñ_.]+)\((.*)\)$/.exec(expr);
    if (fnMatch) {
      return evalFunction(fnMatch[1], fnMatch[2], currentSheetIdx);
    }

    // Percentage literal e.g. 19%
    if (/^\d+(\.\d+)?%$/.test(expr)) {
      return Number(expr.slice(0, -1)) / 100;
    }

    // Number literal
    if (/^\d+(\.\d+)?$/.test(expr)) {
      return Number(expr);
    }

    // Cross-sheet cell reference e.g. 'Factura'!E8 or Factura!E8
    const crossCell = /^(?:'([^']+)'|([A-Za-zÁÉÍÓÚáéíóúÑñ0-9_]+))!\$?([A-Za-z]+)\$?(\d+)$/.exec(expr);
    if (crossCell) {
      const sName = crossCell[1] || crossCell[2];
      const found = getSheetByName(sName);
      if (!found) throw new Error('#¡REF!');
      const targetRef = `${crossCell[3].toUpperCase()}${crossCell[4]}`;
      const evaluated = evalCellInSheet(found.idx, targetRef);
      if (evaluated.isError) throw new Error(String(evaluated.value));
      return evaluated.value === '' ? 0 : evaluated.value;
    }

    // Local cell reference e.g. A1, $B$2
    const cellMatch = /^\$?([A-Za-z]+)\$?(\d+)$/.exec(expr);
    if (cellMatch) {
      const targetRef = `${cellMatch[1].toUpperCase()}${cellMatch[2]}`;
      const evaluated = evalCellInSheet(currentSheetIdx, targetRef);
      if (evaluated.isError) throw new Error(String(evaluated.value));
      return evaluated.value === '' ? 0 : evaluated.value;
    }

    throw new Error('#¿NOMBRE?');
  }

  function compareValues(
    left: string | number | boolean,
    right: string | number | boolean,
    op: string
  ): boolean {
    const lNum = toNumber(left);
    const rNum = toNumber(right);
    const bothNumeric =
      typeof left !== 'boolean' &&
      typeof right !== 'boolean' &&
      left !== '' &&
      right !== '' &&
      !Number.isNaN(lNum) &&
      !Number.isNaN(rNum);

    if (bothNumeric) {
      switch (op) {
        case '>':
          return lNum > rNum;
        case '<':
          return lNum < rNum;
        case '>=':
          return lNum >= rNum;
        case '<=':
          return lNum <= rNum;
        case '=':
          return Math.abs(lNum - rNum) < 1e-9;
        case '<>':
        case '!=':
          return Math.abs(lNum - rNum) >= 1e-9;
      }
    }
    const lStr = String(left).trim().toLowerCase();
    const rStr = String(right).trim().toLowerCase();
    switch (op) {
      case '=':
        return lStr === rStr;
      case '<>':
      case '!=':
        return lStr !== rStr;
      case '>':
        return lStr > rStr;
      case '<':
        return lStr < rStr;
      case '>=':
        return lStr >= rStr;
      case '<=':
        return lStr <= rStr;
      default:
        return false;
    }
  }

  const result: Record<string, EvaluatedCell> = {};
  for (let r = 0; r < sheet.rows; r++) {
    for (let c = 0; c < sheet.cols; c++) {
      const ref = getCellRef(r, c);
      if (sheet.cells[ref]) {
        result[ref] = evalCellInSheet(sheetIndex, ref);
      }
    }
  }
  return result;
}

export function getErrorHint(code: string): string {
  switch (code) {
    case '#¡DIV/0!':
      return 'División por cero: revisa que el divisor no sea 0 ni una celda vacía.';
    case '#¿NOMBRE?':
      return 'Nombre de función no reconocido: verifica cómo escribiste la función (ej. =SUMA(A1:A5)) y usa comillas para texto.';
    case '#¡VALOR!':
      return 'Tipo de dato incorrecto: estás intentando operar matemáticamente un texto con un número.';
    case '#¡REF!':
      return 'Referencia inválida: la hoja o celda indicada no existe.';
    case '#¡CIRC!':
      return 'Referencia circular: la celda está intentando calcularse usando su propio resultado.';
    default:
      return 'Revisa los paréntesis, operadores y referencias de tu fórmula.';
  }
}
