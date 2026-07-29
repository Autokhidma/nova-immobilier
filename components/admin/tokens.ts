import type { BienStatus } from '@/lib/types';

export const INK = '#131007';
export const INK_DEEP = '#0D0A05';
export const CHAMPAGNE = '#D9BC85';
export const IVORY = '#FAF7F4';
export const COPPER = '#C98B72';
export const GREEN = '#4E7A4A';

export const PANEL = 'border:1px solid rgba(250,247,244,.12);padding:22px';
export const MICRO = 'font-size:10px;letter-spacing:.26em;color:rgba(250,247,244,.55)';
export const H1 = "margin:0;font-family:'Cormorant Garamond',serif;font-weight:400;font-size:clamp(28px,3.4vw,42px)";
export const FIELD = 'background:rgba(250,247,244,.04);border:1px solid rgba(250,247,244,.16);color:#FAF7F4;font-size:13px;font-weight:300;padding:11px 12px;border-radius:2px';
export const LABEL = 'display:flex;flex-direction:column;gap:6px;font-size:10px;letter-spacing:.2em;color:rgba(250,247,244,.55)';
export const BTN_GOLD = 'background:#D9BC85;color:#131007;border:none;font-size:10px;letter-spacing:.24em;font-weight:500;padding:13px 26px;border-radius:999px;cursor:pointer;transition:background .12s';
export const BTN_GHOST = 'background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.8);font-size:10px;letter-spacing:.22em;padding:12px 22px;border-radius:999px;cursor:pointer;transition:border-color .12s,color .12s';
export const BTN_SMALL = 'background:#D9BC85;color:#131007;border:none;font-size:9px;letter-spacing:.22em;font-weight:500;padding:10px 18px;border-radius:999px;cursor:pointer';
export const BTN_SMALL_GHOST = 'background:none;border:1px solid rgba(250,247,244,.25);color:rgba(250,247,244,.7);font-size:9px;letter-spacing:.22em;padding:10px 18px;border-radius:999px;cursor:pointer';
export const BTN_SMALL_MUTED = 'background:none;border:1px solid rgba(250,247,244,.15);color:rgba(250,247,244,.45);font-size:9px;letter-spacing:.22em;padding:10px 18px;border-radius:999px;cursor:pointer';
export const MENU_ITEM = 'background:none;border:none;color:#FAF7F4;text-align:left;font-size:12px;font-weight:300;padding:9px 16px;cursor:pointer';
export const EMPTY = 'border:1px dashed rgba(250,247,244,.2);padding:48px 36px;text-align:center';
export const SKEL = 'height:12px;background:rgba(250,247,244,.08);animation:nvSk 1.4s ease infinite';

export function sectionLabel(num: string, text: string) {
  return { num, text };
}

const PILL_BASE = 'font-size:9px;letter-spacing:.18em;padding:5px 11px;border-radius:999px;display:inline-block';

export const STATUS_PILL: Record<BienStatus, string> = {
  brouillon: `${PILL_BASE};color:rgba(250,247,244,.6);border:1px solid rgba(250,247,244,.25)`,
  publie: `${PILL_BASE};color:${GREEN};border:1px solid rgba(78,122,74,.6)`,
  reserve: `${PILL_BASE};color:${CHAMPAGNE};border:1px solid rgba(217,188,133,.6)`,
  vendu: `${PILL_BASE};color:${COPPER};border:1px solid rgba(201,139,114,.6)`,
  archive: `${PILL_BASE};color:rgba(250,247,244,.4);border:1px solid rgba(250,247,244,.15)`,
};

export const tabStyle = (active: boolean) =>
  `background:${active ? CHAMPAGNE : 'none'};color:${active ? INK : 'rgba(250,247,244,.7)'};border:1px solid ${active ? CHAMPAGNE : 'rgba(250,247,244,.2)'};font-size:10px;letter-spacing:.18em;padding:9px 16px;border-radius:999px;cursor:pointer;transition:background .12s,color .12s,border-color .12s`;

export const segStyle = (active: boolean) =>
  `background:${active ? CHAMPAGNE : 'none'};color:${active ? INK : 'rgba(250,247,244,.7)'};border:none;font-size:10px;letter-spacing:.2em;padding:9px 16px;cursor:pointer;transition:background .12s,color .12s`;
