import { existsSync, readFileSync } from 'node:fs';

export const brand = 'PolarSyntax Studio';
declare const __LOCAL_REVIEW__: boolean;
export const review = typeof __LOCAL_REVIEW__ !== 'undefined' && __LOCAL_REVIEW__;

export interface Section {
  heading: string;
  paragraphs: string[];
}

interface Legal {
  name: string;
  country: string;
  register: string;
  nip: string;
  email: string;
  approvedCorrespondenceAddress?: string;
  website: Section[];
  contactPrivacy: Section[];
}

const file = review ? '.review/legal.json' : 'approved/legal.json';
export const hasLegal = review || existsSync(file);

export function readLegal(): Legal {
  const legal: Legal = JSON.parse(readFileSync(file, 'utf8'));
  if (
    !legal.name ||
    !legal.country ||
    !legal.register ||
    !/^\d{10}$/.test(legal.nip) ||
    !/^[^\s@]+@[^\s@]+$/.test(legal.email) ||
    !legal.website?.length ||
    !legal.contactPrivacy?.length
  ) {
    throw new Error('Incomplete provider or website disclosure in ' + file);
  }
  return legal;
}
