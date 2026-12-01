import { useCallback, useEffect, useState } from 'react';
import {
  getCachedHomeworkDocs,
  loadHomeworkDocs,
  saveHomeworkDocs,
  subscribeHomework,
  type HomeworkDoc,
} from './homework';

/** Reactive hook keeping all homework views (Course, Overview, Calendar, Dashboard) live-synced. */
export function useHomeworkDocs() {
  const [docs, setDocs] = useState<HomeworkDoc[]>(() => getCachedHomeworkDocs() ?? []);
  const [loaded, setLoaded] = useState(() => getCachedHomeworkDocs() !== null);

  useEffect(() => {
    let alive = true;
    const unsub = subscribeHomework((next) => {
      if (alive) {
        setDocs(next);
        setLoaded(true);
      }
    });
    void loadHomeworkDocs().then((list) => {
      if (alive) {
        setDocs(list);
        setLoaded(true);
      }
    });
    return () => {
      alive = false;
      unsub();
    };
  }, []);

  const persist = useCallback((updater: (prev: HomeworkDoc[]) => HomeworkDoc[]) => {
    setDocs((prev) => {
      const next = updater(prev);
      void saveHomeworkDocs(next);
      return next;
    });
  }, []);

  return { docs, loaded, persist };
}
