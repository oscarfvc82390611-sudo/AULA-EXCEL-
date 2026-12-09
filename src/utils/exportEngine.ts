import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { LearningModule, StudentProgress, WorkbookData } from '../types/excel';
import { evaluateSheet, getCellRef } from './formulaEngine';

function sanitizeFileName(name: string): string {
  return name
    .trim()
    .replace(/\.xlsx$/i, '')
    .replace(/[^a-zA-Z0-9ÁÉÍÓÚáéíóúÑñ_\-\s]/g, '')
    .replace(/\s+/g, '_') || 'Libro_ExcelPaso';
}

export function exportWorkbookToXLSX(workbook: WorkbookData): void {
  const wb = XLSX.utils.book_new();

  workbook.sheets.forEach((sheet, idx) => {
    const evaluated = evaluateSheet(workbook, idx);
    const aoa: Array<Array<string | number>> = [];

    // Find max populated row and col
    let maxRow = 0;
    let maxCol = 0;
    for (let r = 0; r < sheet.rows; r++) {
      for (let c = 0; c < sheet.cols; c++) {
        const ref = getCellRef(r, c);
        if (sheet.cells[ref]?.raw) {
          maxRow = Math.max(maxRow, r);
          maxCol = Math.max(maxCol, c);
        }
      }
    }

    for (let r = 0; r <= maxRow; r++) {
      const rowArr: Array<string | number> = [];
      for (let c = 0; c <= maxCol; c++) {
        const ref = getCellRef(r, c);
        const ev = evaluated[ref];
        if (!ev) {
          rowArr.push('');
        } else if (typeof ev.value === 'number') {
          rowArr.push(ev.value);
        } else {
          rowArr.push(ev.display);
        }
      }
      aoa.push(rowArr);
    }

    const ws = XLSX.utils.aoa_to_sheet(aoa);
    // Attach formula metadata for Excel cells where appropriate
    for (let r = 0; r <= maxRow; r++) {
      for (let c = 0; c <= maxCol; c++) {
        const ref = getCellRef(r, c);
        const raw = sheet.cells[ref]?.raw?.trim();
        if (raw && raw.startsWith('=') && ws[ref]) {
          // Translate common Spanish function names to English for universal Excel compatibility
          const excelFormula = raw
            .slice(1)
            .replace(/;/g, ',')
            .replace(/\bSUMA\(/gi, 'SUM(')
            .replace(/\bPROMEDIO\(/gi, 'AVERAGE(')
            .replace(/\bCONTAR\.SI\(/gi, 'COUNTIF(')
            .replace(/\bSUMAR\.SI\(/gi, 'SUMIF(')
            .replace(/\bCONTARA\(/gi, 'COUNTA(')
            .replace(/\bCONTAR\(/gi, 'COUNT(')
            .replace(/\bREDONDEAR\(/gi, 'ROUND(')
            .replace(/\bPRODUCTO\(/gi, 'PRODUCT(')
            .replace(/\bRAIZ\(/gi, 'SQRT(')
            .replace(/\bSI\(/gi, 'IF(');
          ws[ref].f = excelFormula;
        }
      }
    }

    const safeSheetName = sheet.name.slice(0, 31).replace(/[\\/?*[\]]/g, '') || `Hoja${idx + 1}`;
    XLSX.utils.book_append_sheet(wb, ws, safeSheetName);
  });

  XLSX.writeFile(wb, `${sanitizeFileName(workbook.name)}.xlsx`);
}

export function exportSheetToCSV(workbook: WorkbookData, sheetIndex: number): void {
  const sheet = workbook.sheets[sheetIndex];
  if (!sheet) return;
  const evaluated = evaluateSheet(workbook, sheetIndex);

  let maxRow = 0;
  let maxCol = 0;
  for (let r = 0; r < sheet.rows; r++) {
    for (let c = 0; c < sheet.cols; c++) {
      const ref = getCellRef(r, c);
      if (sheet.cells[ref]?.raw) {
        maxRow = Math.max(maxRow, r);
        maxCol = Math.max(maxCol, c);
      }
    }
  }

  const lines: string[] = [];
  for (let r = 0; r <= maxRow; r++) {
    const cols: string[] = [];
    for (let c = 0; c <= maxCol; c++) {
      const ref = getCellRef(r, c);
      const val = evaluated[ref]?.display ?? '';
      const escaped = `"${String(val).replace(/"/g, '""')}"`;
      cols.push(escaped);
    }
    lines.push(cols.join(','));
  }

  const csvContent = '\uFEFF' + lines.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${sanitizeFileName(workbook.name)}_${sanitizeFileName(sheet.name)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function exportSheetToPDF(workbook: WorkbookData, sheetIndex: number): void {
  const sheet = workbook.sheets[sheetIndex];
  if (!sheet) return;
  const evaluated = evaluateSheet(workbook, sheetIndex);

  let maxRow = 0;
  let maxCol = 0;
  for (let r = 0; r < sheet.rows; r++) {
    for (let c = 0; c < sheet.cols; c++) {
      const ref = getCellRef(r, c);
      if (sheet.cells[ref]?.raw) {
        maxRow = Math.max(maxRow, r);
        maxCol = Math.max(maxCol, c);
      }
    }
  }

  const rows: string[][] = [];
  for (let r = 0; r <= maxRow; r++) {
    const rowArr: string[] = [];
    for (let c = 0; c <= maxCol; c++) {
      const ref = getCellRef(r, c);
      rowArr.push(evaluated[ref]?.display ?? '');
    }
    if (rowArr.some((v) => v !== '')) {
      rows.push(rowArr);
    }
  }

  const orientation = sheet.pageSetup?.orientation ?? (maxCol >= 5 ? 'landscape' : 'portrait');
  const fitOnePage = sheet.pageSetup?.fitToOnePage ?? true;
  const doc = new jsPDF({ orientation });
  doc.setFillColor(16, 124, 65);
  doc.rect(0, 0, doc.internal.pageSize.getWidth(), 24, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(14);
  doc.text(`AULA EXCEL — ${workbook.name}`, 14, 12);
  doc.setFontSize(9);
  doc.text(
    `Hoja: ${sheet.name}  |  Orientación: ${orientation === 'landscape' ? 'Horizontal' : 'Vertical'}  |  Generado: ${new Date().toLocaleDateString('es-ES')}`,
    14,
    19
  );

  if (rows.length > 0) {
    const [headRow, ...bodyRows] = rows;
    autoTable(doc, {
      startY: 30,
      head: [headRow],
      body: bodyRows.length > 0 ? bodyRows : [headRow],
      tableWidth: fitOnePage ? 'auto' : 'wrap',
      styles: { fontSize: fitOnePage ? 8.5 : 9.5, cellPadding: 3 },
      headStyles: { fillColor: [16, 124, 65], textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [248, 250, 252] },
    });
  } else {
    doc.setTextColor(51, 65, 85);
    doc.setFontSize(11);
    doc.text('La hoja no contiene datos todavía.', 14, 38);
  }

  doc.save(`${sanitizeFileName(workbook.name)}_${sanitizeFileName(sheet.name)}.pdf`);
}

export function exportGradesReportPDF(
  progress: StudentProgress,
  modules: LearningModule[]
): void {
  const doc = new jsPDF();
  doc.setFillColor(16, 124, 65);
  doc.rect(0, 0, 210, 28, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.text('Registro Oficial de Calificaciones — ExcelPaso', 14, 13);
  doc.setFontSize(10);
  doc.text(
    `Estudiante: ${progress.studentName || 'Estudiante ExcelPaso'}  |  Fecha: ${new Date().toLocaleDateString('es-ES')}`,
    14,
    22
  );

  const tableRows = modules.map((mod) => {
    const rec = progress.modules[mod.id];
    const doneEx = rec?.completedExercises.length ?? 0;
    const score = rec?.bestExamScore;
    const grade5 = score !== null && score !== undefined ? ((score / 100) * 5).toFixed(1) : '—';
    const status =
      score !== null && score !== undefined && score >= mod.examPassingScore
        ? 'Aprobado'
        : score !== null && score !== undefined
        ? 'En refuerzo'
        : 'Pendiente';
    return [
      `Nivel ${mod.number}: ${mod.shortTitle}`,
      `${doneEx} / ${mod.exercises.length}`,
      score !== null && score !== undefined ? `${score}%` : 'Sin presentar',
      grade5,
      status,
    ];
  });

  autoTable(doc, {
    startY: 36,
    head: [['Nivel / Módulo', 'Ejercicios', 'Examen (%)', 'Nota (0-5)', 'Estado']],
    body: tableRows,
    headStyles: { fillColor: [16, 124, 65], textColor: [255, 255, 255] },
    styles: { fontSize: 9.5, cellPadding: 3.5 },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const finalY = (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 120;
  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text(
    `Proyecto Final Integrador: ${progress.finalProject.completed ? `Aprobado (${progress.finalProject.score}%)` : 'Pendiente de entrega'}`,
    14,
    finalY + 12
  );
  if (progress.finalProject.certificateCode) {
    doc.text(`Código de Certificado: ${progress.finalProject.certificateCode}`, 14, finalY + 19);
  }

  doc.save(`Registro_Calificaciones_${sanitizeFileName(progress.studentName || 'Estudiante')}.pdf`);
}

export function exportCertificatePDF(
  studentName: string,
  averageScore: number,
  issueDate: string,
  certCode: string
): void {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const w = doc.internal.pageSize.getWidth();
  const h = doc.internal.pageSize.getHeight();

  // Ivory editorial background
  doc.setFillColor(252, 252, 249);
  doc.rect(0, 0, w, h, 'F');

  // Outer emerald frame
  doc.setDrawColor(16, 124, 65);
  doc.setLineWidth(2.2);
  doc.rect(10, 10, w - 20, h - 20);

  // Inner refined matte gold frame
  doc.setDrawColor(180, 145, 76);
  doc.setLineWidth(0.6);
  doc.rect(14, 14, w - 28, h - 28);

  // Header
  doc.setTextColor(16, 124, 65);
  doc.setFontSize(13);
  doc.text('ACADEMIA INTERACTIVA EXCELPASO', w / 2, 34, { align: 'center' });

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(30);
  doc.text('CERTIFICADO DE FINALIZACIÓN', w / 2, 52, { align: 'center' });

  doc.setTextColor(71, 85, 105);
  doc.setFontSize(12);
  doc.text('Se otorga el presente reconocimiento académico a:', w / 2, 68, { align: 'center' });

  // Student Name
  doc.setTextColor(16, 124, 65);
  doc.setFontSize(28);
  doc.text(studentName || 'Estudiante ExcelPaso', w / 2, 88, { align: 'center' });

  doc.setDrawColor(203, 213, 225);
  doc.setLineWidth(0.5);
  doc.line(70, 93, w - 70, 93);

  // Course Description
  doc.setTextColor(30, 41, 59);
  doc.setFontSize(12);
  doc.text(
    'Por haber completado y aprobado satisfactoriamente el programa práctico de',
    w / 2,
    108,
    { align: 'center' }
  );
  doc.setFontSize(15);
  doc.setTextColor(15, 23, 42);
  doc.text('EXCEL BÁSICO APLICADO A LA GESTIÓN COMERCIAL Y ADMINISTRATIVA', w / 2, 118, {
    align: 'center',
  });

  doc.setFontSize(10.5);
  doc.setTextColor(71, 85, 105);
  doc.text(
    'Incluyendo: Anatomía de Excel, Fórmulas Esenciales, Facturación, Control de Inventarios, Nómina Básica,',
    w / 2,
    129,
    { align: 'center' }
  );
  doc.text(
    'Filtros de Datos, Gráficos Dinámicos, Atajos de Teclado y Proyecto Final Integrador.',
    w / 2,
    136,
    { align: 'center' }
  );

  // Grade & Metrics Box
  doc.setFillColor(236, 253, 245);
  doc.setDrawColor(167, 243, 208);
  doc.roundedRect(w / 2 - 65, 146, 130, 16, 2, 2, 'FD');
  doc.setTextColor(11, 94, 49);
  doc.setFontSize(11);
  const grade5 = ((averageScore / 100) * 5).toFixed(1);
  doc.text(
    `Promedio Final: ${Math.round(averageScore)}% (${grade5} / 5.0)  •  Fecha: ${issueDate}`,
    w / 2,
    156,
    { align: 'center' }
  );

  // Signature lines
  doc.setDrawColor(100, 116, 139);
  doc.setLineWidth(0.4);
  doc.line(42, 180, 106, 180);
  doc.line(w - 106, 180, w - 42, 180);

  doc.setTextColor(15, 23, 42);
  doc.setFontSize(10);
  doc.text('Dirección Académica ExcelPaso', 74, 186, { align: 'center' });
  doc.text('Evaluación de Proyecto Final', w - 74, 186, { align: 'center' });

  doc.setTextColor(100, 116, 139);
  doc.setFontSize(8.5);
  doc.text(`Código de verificación: ${certCode}`, w / 2, 192, { align: 'center' });

  doc.save(`Certificado_Excel_Basico_${sanitizeFileName(studentName || 'Estudiante')}.pdf`);
}
