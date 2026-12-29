/* Page events for /us, sent to the Meta Pixel and Google tag the site already loads.
   Existing name: BookCallClick / book_call_click. A confirmed booking is NOT sent from here:
   metaTracking.js sends "Schedule", and only when Calendly confirms the appointment.
   Never pass personal details or free text into these events. */
const NAMES = {
  book_call_click: "BookCallClick",
  packages_view: "PackagesView",
  package_select: "PackageSelect",
  calendar_ready: "CalendarReady",
  calendly_direct_click: "CalendlyDirectClick",
};

export function track(name, params = {}) {
  const data = { page: "us", ...params };
  try { window.fbq?.("trackCustom", NAMES[name], data); } catch { /* ignore */ }
  try { window.gtag?.("event", name, data); } catch { /* ignore */ }
}
