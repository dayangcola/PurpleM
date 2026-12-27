import {
  calculateChartWithIztro,
  calculateBondBaseline,
  encodeInviteLink,
  decodeInviteLink,
  type UserProfile,
  type ZiWeiChart,
  type BondBaseline,
} from '@shared/ziwei/engine.js';

declare global {
  interface Window {
    iztro?: unknown;
  }
}

export function computeChart(profile: UserProfile, targetDate = new Date()): ZiWeiChart {
  if (!window.iztro) {
    throw new Error('Zi Wei engine is still loading. Please refresh.');
  }
  return calculateChartWithIztro(window.iztro, profile, targetDate);
}

export function computeBondBaseline(chartA: ZiWeiChart, chartB: ZiWeiChart): BondBaseline {
  return calculateBondBaseline(chartA, chartB);
}

export function buildInviteUrl(profile: UserProfile): string {
  const token = encodeInviteLink(profile);
  const url = new URL(window.location.origin);
  url.searchParams.set('invite', token);
  return url.toString();
}

export function parseInviteFromUrl(): UserProfile | null {
  const params = new URLSearchParams(window.location.search);
  const token = params.get('invite');
  if (!token) return null;
  return decodeInviteLink(token);
}

export function clearInviteFromUrl(): void {
  const url = new URL(window.location.href);
  if (url.searchParams.has('invite')) {
    url.searchParams.delete('invite');
    window.history.replaceState({}, '', url.pathname + url.search);
  }
}
