import type { PersistStorage, StorageValue } from "zustand/middleware";

import { keyValueStorage } from "./mmkv-storage";

// Writes are skipped while the state is deferred; the first write after that saves the latest state (запись пропускается, пока состояние отложено; первая запись после этого сохраняет последнее состояние).
export const deferredJSONStorage = <S>(isDeferred: () => boolean): PersistStorage<S> => ({
  getItem: (name) => {
    const value = keyValueStorage.getItem(name);
    // The value was written by setItem below from the same store shape; persist validates it in migrate (значение записано setItem ниже из той же формы стора; persist проверяет его в migrate).
    return value === null ? null : (JSON.parse(value) as StorageValue<S>);
  },
  setItem: (name, value) => {
    if (!isDeferred()) keyValueStorage.setItem(name, JSON.stringify(value));
  },
  removeItem: keyValueStorage.removeItem,
});
