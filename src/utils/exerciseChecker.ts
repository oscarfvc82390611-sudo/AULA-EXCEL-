import { ExerciseCheck, WorkbookData } from '../types/excel';
import { evaluateSheet } from './formulaEngine';

export interface CheckResult {
  id: string;
  label: string;
  passed: boolean;
  hint: string;
}

export function evaluateExerciseChecks(
  workbook: WorkbookData,
  checks: ExerciseCheck[]
): CheckResult[] {
  const evaluatedCache = new Map<number, ReturnType<typeof evaluateSheet>>();

  const getEval = (sheetIdx: number) => {
    if (!evaluatedCache.has(sheetIdx)) {
      evaluatedCache.set(sheetIdx, evaluateSheet(workbook, sheetIdx));
    }
    return evaluatedCache.get(sheetIdx)!;
  };

  return checks.map((check) => {
    const sIdx = check.sheetIndex ?? 0;
    const sheet = workbook.sheets[sIdx];
    let passed = false;

    if (check.checkType === 'workbook_renamed') {
      const target = String(check.expectedValue ?? '').trim().toLowerCase();
      const current = workbook.name.trim().toLowerCase();
      if (target) {
        passed = current.includes(target);
      } else {
        passed = current !== '' && current !== 'libro1' && current !== 'libro1.xlsx';
      }
    } else if (check.checkType === 'has_sheets_count') {
      const minCount = Number(check.expectedValue ?? 2);
      passed = workbook.sheets.length >= minCount;
    } else if (check.checkType === 'sheet_renamed' && sheet) {
      const target = String(check.expectedValue ?? '').trim().toLowerCase();
      const current = sheet.name.trim().toLowerCase();
      if (target) {
        passed = current === target || current.includes(target);
      } else {
        passed = current !== '' && current !== 'hoja1';
      }
    } else if (check.checkType === 'page_setup' && sheet) {
      const target = String(check.expectedValue ?? '');
      if (target === 'landscape') {
        passed = sheet.pageSetup?.orientation === 'landscape';
      } else if (target === 'portrait') {
        passed = sheet.pageSetup?.orientation === 'portrait';
      } else if (target === 'fitToOnePage') {
        passed = Boolean(sheet.pageSetup?.fitToOnePage);
      } else {
        passed =
          sheet.pageSetup?.orientation === 'landscape' &&
          Boolean(sheet.pageSetup?.fitToOnePage);
      }
    } else if (check.checkType === 'conditional_colors_enabled' && sheet) {
      passed = Boolean(sheet.conditionalColors);
    } else if (sheet && check.cellRef) {
      const ref = check.cellRef.toUpperCase();
      const cell = sheet.cells[ref];
      const raw = (cell?.raw ?? '').trim();
      const upperRaw = raw.toUpperCase();
      const evaluated = getEval(sIdx)[ref];

      if (check.checkType === 'cell_format') {
        passed = cell?.format === String(check.expectedValue);
      } else if (check.checkType === 'cell_style') {
        if (check.expectedStyle === 'bold') passed = Boolean(cell?.bold);
        else if (check.expectedStyle === 'wrapText') passed = Boolean(cell?.wrapText);
        else if (check.expectedStyle === 'border') passed = Boolean(cell?.border);
        else if (check.expectedStyle === 'bg') passed = Boolean(cell?.bg && cell.bg !== 'highlight');
      } else if (check.checkType === 'formula_contains') {
        const startsWithEq = raw.startsWith('=');
        const keywords = check.formulaKeywords ?? [];
        const hasKeyword =
          keywords.length === 0 ||
          keywords.some((kw) => upperRaw.includes(kw.toUpperCase()));
        let valueMatches = true;
        if (check.expectedValue !== undefined && evaluated && !evaluated.isError) {
          if (typeof check.expectedValue === 'number') {
            const tol = check.tolerance ?? 0.5;
            valueMatches =
              typeof evaluated.value === 'number' &&
              Math.abs(evaluated.value - check.expectedValue) <= tol;
          } else {
            valueMatches =
              String(evaluated.value).trim().toLowerCase() ===
              String(check.expectedValue).trim().toLowerCase();
          }
        } else if (evaluated?.isError) {
          valueMatches = false;
        }
        passed = startsWithEq && hasKeyword && valueMatches;
      } else if (check.checkType === 'numeric_value') {
        const tol = check.tolerance ?? 0.5;
        const expected = Number(check.expectedValue ?? 0);
        passed =
          Boolean(evaluated) &&
          !evaluated.isError &&
          typeof evaluated.value === 'number' &&
          Math.abs(evaluated.value - expected) <= tol;
      } else if (check.checkType === 'text_value') {
        const expected = String(check.expectedValue ?? '').trim().toLowerCase();
        passed =
          Boolean(evaluated) &&
          !evaluated.isError &&
          String(evaluated.value).trim().toLowerCase() === expected;
      }
    } else if (sheet && check.checkType === 'any_formula_matching') {
      const keywords = check.formulaKeywords ?? [];
      passed = Object.values(sheet.cells).some((c) => {
        const r = c.raw.trim().toUpperCase();
        return r.startsWith('=') && keywords.some((kw) => r.includes(kw.toUpperCase()));
      });
    }

    return {
      id: check.id,
      label: check.label,
      passed,
      hint: check.hint,
    };
  });
}
