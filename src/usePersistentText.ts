import { useEffect, useState } from 'react';
import { readStored, writeStored } from './storage';

export function usePersistentText(key: string, initial = '') {
  const [value, setValue] = useState(() => readStored(key, initial));
  useEffect(() => { writeStored(key, value); }, [key, value]);
  return [value, setValue] as const;
}
