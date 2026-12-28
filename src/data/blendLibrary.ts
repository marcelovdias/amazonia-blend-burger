import type { SuggestedBlend } from '../../types';
import { LOCAL_BLENDS } from './blends';

export interface BlendGroup {
  key: string;
  name: string;
  variants: SuggestedBlend[];
}

const normalize = (text: string) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .toLowerCase().replace(/[^a-z0-9%]+/g, ' ').trim();

export function findBlendGroups(search: string, category: string): BlendGroup[] {
  const query = normalize(search.replace(/(\d+)\s+%/g, '$1%'));
  const words = query.split(' ').filter(Boolean);
  const entries = query ? Object.entries(LOCAL_BLENDS) : [[category, LOCAL_BLENDS[category] ?? []]] as const;
  const groups = new Map<string, BlendGroup>();

  for (const [categoryName, blends] of entries) {
    for (const blend of blends) {
      const name = blend.family ?? blend.name;
      const key = normalize(name);
      const searchable = normalize([
        categoryName, name, blend.name, blend.description, blend.fatSource,
        ...blend.meats.map(meat => meat.name),
      ].join(' '));
      const compactName = normalize(blend.name).replaceAll(' ', '');
      const fat = `${Math.round(blend.fatRatio * 100)}%`;
      if (!words.every(word => word.endsWith('%') ? word === fat :
        searchable.includes(word) || compactName.includes(word))) continue;

      const group = groups.get(key);
      if (group) group.variants.push(blend);
      else groups.set(key, { key, name, variants: [blend] });
    }
  }
  return [...groups.values()];
}
