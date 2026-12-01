declare global {
  interface Window {
    goatcounter?: { count: (vars: { path: string; title?: string; event?: boolean }) => void };
  }
}

export type AnalyticsEvent =
  | 'play-started' | 'briefing-skipped' | 'file-opened' | 'compromised'
  | 'mission-completed' | 'quickview-used' | 'form-sent-freelance' | 'form-sent-job';

export function track(event: AnalyticsEvent): void {
  try {
    window.goatcounter?.count({ path: event, title: event, event: true });
  } catch {
    // analytics must never break the page
  }
}
