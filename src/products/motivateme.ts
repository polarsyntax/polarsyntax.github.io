import { existsSync, readFileSync } from 'node:fs';

import { review, type Section } from '../site';
import type { Product } from './product';

export const product: Product = {
  name: 'MotivateMe',
  path: '/apps/motivateme/',
  googlePlay: null,
  appStore: null,
};

if (
  product.googlePlay &&
  product.googlePlay !== 'https://play.google.com/store/apps/details?id=com.polarsyntax.motivateme'
) {
  throw new Error('Expected the official MotivateMe Google Play listing');
}

export const pages = {
  overview: '',
  privacy: 'privacy/',
  terms: 'terms/',
  licenses: 'licenses/',
  android: 'licenses/android/',
};
export type Page = keyof typeof pages;

interface Copy {
  title: string;
  description: string;
  sections: Section[];
}
export interface Inventory {
  applicationVersion: string;
  buildIdentifier: string;
  entries: {
    name: string;
    project: string | null;
    coordinates: string[];
    embedded: string;
    licenseIds: string[];
    copyrightNotices: string[];
    files: { kind: string; archive: string; number: number }[];
  }[];
  licenses: { id: string; name: string | null; spdxIdentifier: string | null; text: string }[];
  archiveTexts: string[];
}

const folder = review ? '.review' : 'approved/motivateme';
export const enabled = review || existsSync(folder + '/pages.json');

export function readContent() {
  const copy: Record<Page, Copy> = JSON.parse(readFileSync(folder + '/pages.json', 'utf8'));
  const inventory: Inventory = JSON.parse(readFileSync(folder + '/android.json', 'utf8'));
  for (const key of Object.keys(pages) as Page[]) {
    if (!copy[key]?.title || !copy[key].description || !copy[key].sections.length)
      throw new Error('Missing page content for ' + key);
  }
  return { copy, inventory };
}
