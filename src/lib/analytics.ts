export type AnalyticsEvent = 'tool_started' | 'plan_generated' | 'validation_error' | 'print_plan' | 'affiliate_outbound_click';
/** Disabled by design. A future adapter must require consent, accept only event
 * names, and never receive measurements, names, results or persistent IDs. */
export function track(_event: AnalyticsEvent): void { /* no network or storage */ }
