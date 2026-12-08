import { useEffect, useState } from 'react';
import { CURRICULUM_MODULES } from '../data/curriculum';
import { ModuleGradeRecord, StudentProgress, WorkbookData } from '../types/excel';

const STORAGE_KEY = 'excelpaso_student_progress_v1';

function createInitialProgress(): StudentProgress {
  const modules: Record<string, ModuleGradeRecord> = {};
  for (const mod of CURRICULUM_MODULES) {
    modules[mod.id] = {
      moduleId: mod.id,
      completedExercises: [],
      bestExamScore: null,
      examAttempts: 0,
      lastExamDate: null,
      videoWatched: false,
    };
  }
  return {
    studentName: '',
    modules,
    masteredShortcuts: [],
    finalProject: {
      workbook: null,
      completed: false,
      score: 0,
      completedDate: null,
      certificateCode: null,
    },
    savedWorkbooks: [],
  };
}

export function useStudentProgress() {
  const [progress, setProgress] = useState<StudentProgress>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createInitialProgress();
      const parsed = JSON.parse(raw) as StudentProgress;
      const base = createInitialProgress();
      return {
        ...base,
        ...parsed,
        modules: {
          ...base.modules,
          ...(parsed.modules || {}),
        },
        finalProject: {
          ...base.finalProject,
          ...(parsed.finalProject || {}),
        },
      };
    } catch {
      return createInitialProgress();
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage quota errors gracefully
    }
  }, [progress]);

  const setStudentName = (name: string) => {
    setProgress((prev) => ({ ...prev, studentName: name }));
  };

  const markVideoWatched = (moduleId: string) => {
    setProgress((prev) => ({
      ...prev,
      modules: {
        ...prev.modules,
        [moduleId]: {
          ...prev.modules[moduleId],
          videoWatched: true,
        },
      },
    }));
  };

  const markExerciseCompleted = (moduleId: string, exerciseId: string) => {
    setProgress((prev) => {
      const current = prev.modules[moduleId];
      if (!current || current.completedExercises.includes(exerciseId)) return prev;
      return {
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: {
            ...current,
            completedExercises: [...current.completedExercises, exerciseId],
          },
        },
      };
    });
  };

  const recordExamResult = (moduleId: string, scorePercent: number) => {
    setProgress((prev) => {
      const current = prev.modules[moduleId];
      if (!current) return prev;
      const best =
        current.bestExamScore === null
          ? scorePercent
          : Math.max(current.bestExamScore, scorePercent);
      return {
        ...prev,
        modules: {
          ...prev.modules,
          [moduleId]: {
            ...current,
            bestExamScore: best,
            examAttempts: current.examAttempts + 1,
            lastExamDate: new Date().toLocaleDateString('es-ES'),
          },
        },
      };
    });
  };

  const markShortcutMastered = (shortcutId: string) => {
    setProgress((prev) => {
      if (prev.masteredShortcuts.includes(shortcutId)) return prev;
      return {
        ...prev,
        masteredShortcuts: [...prev.masteredShortcuts, shortcutId],
      };
    });
  };

  const saveFinalProjectWorkbook = (workbook: WorkbookData) => {
    setProgress((prev) => ({
      ...prev,
      finalProject: {
        ...prev.finalProject,
        workbook,
      },
    }));
  };

  const completeFinalProject = (workbook: WorkbookData, score: number) => {
    setProgress((prev) => {
      const existingCode = prev.finalProject.certificateCode;
      const randomSuffix = Math.random().toString(36).substring(2, 7).toUpperCase();
      const certCode = existingCode || `EXP-${new Date().getFullYear()}-${randomSuffix}`;
      return {
        ...prev,
        finalProject: {
          workbook,
          completed: true,
          score,
          completedDate: new Date().toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          }),
          certificateCode: certCode,
        },
      };
    });
  };

  const saveCustomWorkbook = (wb: WorkbookData) => {
    setProgress((prev) => {
      const filtered = prev.savedWorkbooks.filter((w) => w.id !== wb.id);
      return {
        ...prev,
        savedWorkbooks: [wb, ...filtered].slice(0, 12),
      };
    });
  };

  const deleteCustomWorkbook = (wbId: string) => {
    setProgress((prev) => ({
      ...prev,
      savedWorkbooks: prev.savedWorkbooks.filter((w) => w.id !== wbId),
    }));
  };

  const resetAllProgress = () => {
    const fresh = createInitialProgress();
    setProgress(fresh);
  };

  return {
    progress,
    setStudentName,
    markVideoWatched,
    markExerciseCompleted,
    recordExamResult,
    markShortcutMastered,
    saveFinalProjectWorkbook,
    completeFinalProject,
    saveCustomWorkbook,
    deleteCustomWorkbook,
    resetAllProgress,
  };
}
