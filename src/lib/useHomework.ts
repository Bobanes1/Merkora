import { useCallback, useEffect } from 'react';
import { kvDel } from './db';
import { loadHomeworkDocs, type HomeworkDoc } from './homework';
import { getState, setHomeworkDocs, useStore } from './store';

let legacyChecked = false;
const EMPTY_DOCS: HomeworkDoc[] = [];

/** Reactive hook keeping all homework views (Course, Overview, Calendar, Dashboard) live-synced, backed up & cloud-synced. */
export function useHomeworkDocs() {
  const docs = useStore((s) => s.data.homework ?? EMPTY_DOCS);

  useEffect(() => {
    if (legacyChecked) return;
    legacyChecked = true;
    void loadHomeworkDocs().then((legacy) => {
      if (!legacy.length) return;
      const st = getState().data;
      const existing = st.homework ?? [];
      const existingIds = new Set(existing.map((d) => d.id));
      const deleted = st.deleted ?? {};
      const missing = legacy.filter((d) => !existingIds.has(d.id) && !(d.id in deleted));
      if (missing.length) {
        setHomeworkDocs((prev) => [...prev, ...missing]);
      }
      void kvDel('merkora.homework.docs.v1').catch(() => undefined);
      try {
        localStorage.removeItem('merkora.homework.docs.v1');
      } catch {
        /* ignore */
      }
    });
  }, []);

  const persist = useCallback((updater: (prev: HomeworkDoc[]) => HomeworkDoc[]) => {
    setHomeworkDocs(updater);
  }, []);

  return { docs, loaded: true, persist };
}
