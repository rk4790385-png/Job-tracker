import { useState } from "react";

export type TestItemId =
  | "preferencesPersist"
  | "matchScoreCorrect"
  | "showOnlyMatchesToggle"
  | "saveJobPersists"
  | "applyOpensNewTab"
  | "statusUpdatePersists"
  | "statusFilterWorks"
  | "digestTop10"
  | "digestPersistsDay"
  | "noConsoleErrors";

export const TEST_ITEMS: { id: TestItemId; label: string }[] = [
  { id: "preferencesPersist", label: "Preferences persist after refresh" },
  { id: "matchScoreCorrect", label: "Match score calculates correctly" },
  { id: "showOnlyMatchesToggle", label: '"Show only matches" toggle works' },
  { id: "saveJobPersists", label: "Save job persists after refresh" },
  { id: "applyOpensNewTab", label: "Apply opens in new tab" },
  { id: "statusUpdatePersists", label: "Status update persists after refresh" },
  { id: "statusFilterWorks", label: "Status filter works correctly" },
  { id: "digestTop10", label: "Digest generates top 10 by score" },
  { id: "digestPersistsDay", label: "Digest persists for the day" },
  { id: "noConsoleErrors", label: "No console errors on main pages" },
];

export type JobTrackerTestStatus = Record<TestItemId, boolean>;

const STORAGE_KEY = "jobTrackerTestStatus";

const createEmptyStatus = (): JobTrackerTestStatus =>
  TEST_ITEMS.reduce((acc, item) => {
    acc[item.id] = false;
    return acc;
  }, {} as JobTrackerTestStatus);

const isBrowser = typeof window !== "undefined";

const readStatusFromStorage = (): JobTrackerTestStatus => {
  if (!isBrowser) return createEmptyStatus();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyStatus();
    const parsed = JSON.parse(raw) as Partial<JobTrackerTestStatus>;

    const base = createEmptyStatus();
    (Object.keys(base) as TestItemId[]).forEach((key) => {
      if (typeof parsed[key] === "boolean") {
        base[key] = parsed[key] as boolean;
      }
    });
    return base;
  } catch {
    return createEmptyStatus();
  }
};

const writeStatusToStorage = (status: JobTrackerTestStatus) => {
  if (!isBrowser) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(status));
  } catch {
    // ignore write errors
  }
};

const clearStatusInStorage = () => {
  if (!isBrowser) return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore clear errors
  }
};

export const useJobTrackerTestStatus = () => {
  const [status, setStatus] = useState<JobTrackerTestStatus>(() =>
    readStatusFromStorage(),
  );

  const total = TEST_ITEMS.length;

  const passedCount = TEST_ITEMS.reduce(
    (count, item) => (status[item.id] ? count + 1 : count),
    0,
  );

  const allPassed = passedCount === total;

  const toggleItem = (id: TestItemId) => {
    setStatus((prev) => {
      const next = { ...prev, [id]: !prev[id] };
      writeStatusToStorage(next);
      return next;
    });
  };

  const resetAll = () => {
    const empty = createEmptyStatus();
    setStatus(empty);
    clearStatusInStorage();
  };

  return {
    status,
    passedCount,
    total,
    allPassed,
    toggleItem,
    resetAll,
  };
};

