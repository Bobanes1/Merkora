import { useEffect, useState } from 'react';
import { loadInstalledPackIds, subscribePacks, type AddonPackId } from './addons';

/** Reactive hook returning the list of currently installed offline add-on packs. */
export function useInstalledPacks(): AddonPackId[] {
  const [ids, setIds] = useState<AddonPackId[]>(loadInstalledPackIds);
  useEffect(() => {
    setIds(loadInstalledPackIds());
    return subscribePacks(() => setIds(loadInstalledPackIds()));
  }, []);
  return ids;
}
