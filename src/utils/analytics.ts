export type TrackableEventName =
  | 'whatsapp_click'
  | 'telephone_click'
  | 'guide_open'
  | 'enquiry_start'
  | 'enquiry_submit'
  | 'travel_edit_click'
  | 'discovery_filter';

export function trackEvent(eventName: TrackableEventName, label = ''): void {
  try {
    const payload = JSON.stringify({ eventName, label: label.slice(0, 80) });
    if (typeof navigator !== 'undefined' && typeof navigator.sendBeacon === 'function') {
      const blob = new Blob([payload], { type: 'application/json' });
      navigator.sendBeacon('/api/analytics', blob);
      return;
    }
    void fetch('/api/analytics', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: payload,
      keepalive: true,
    });
  } catch {
    // Analytics must never interrupt user navigation
  }
}
