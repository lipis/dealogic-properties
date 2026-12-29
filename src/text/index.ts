import type { ImageMetadata } from 'astro';
import gb from 'flag-icons/flags/4x3/gb.svg';
import gr from 'flag-icons/flags/4x3/gr.svg';
import { el } from './el';
import { en } from './en';

export type Text = typeof el;
export type Lang = 'el' | 'en';

export const texts: Record<Lang, Text> = { el, en };
export const flags: Record<Lang, ImageMetadata> = { el: gr, en: gb };
export const langs = Object.keys(texts) as Lang[];

/** The address of a file or a page, with the folder the site lives in. */
export const link = (path = '') =>
  import.meta.env.BASE_URL.replace(/\/?$/, '/') + path;
export const home = (lang: Lang) => link(lang === 'el' ? '' : `${lang}/`);
export const money = (lang: Lang) => {
  const format = new Intl.NumberFormat(lang === 'el' ? 'el-GR' : 'en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  });
  return (amount: number) => format.format(amount);
};
