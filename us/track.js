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
/* Meta's and Google's own names, as already used on /sales. */
const CHECKOUT = { fbq: "InitiateCheckout", gtag: "begin_checkout" };

export function track(name, params = {}) {
  const data = { page: "us", ...params };
  try { window.fbq?.("trackCustom", NAMES[name], data); } catch { /* ignore */ }
  try { window.gtag?.("event", name, data); } catch { /* ignore */ }
}

export function trackCheckout(pack) {
  const money = { value: pack.price, currency: "USD" };
  try { window.fbq?.("track", CHECKOUT.fbq, { ...money, content_name: `US ${pack.name}` }); } catch { /* ignore */ }
  try { window.gtag?.("event", CHECKOUT.gtag, { ...money, items: [{ item_name: `US ${pack.name}` }] }); } catch { /* ignore */ }
}


// The server returns this receipt only for a verified, paid US session. Its ID is
// the same as the webhook's. Suppress refreshes even after Meta's deduplication window.
export function trackReceipt(receipt) {
  const { order } = receipt || {};
  if (!receipt?.paid || receipt.live !== true || !order?.id ||
      typeof window.fbq !== "function" || !["www.speakers-gym.com","speakers-gym.com"].includes(window.location.hostname)) return;
  if (receipt.created && Date.now() / 1000 - receipt.created >= 48 * 3600) return;
  const { id, ...fields } = order;
  const key = "sg_paid_" + id;
  try { if (window.localStorage.getItem(key)) return; } catch { /* private browsing */ }
  try {
    window.fbq("track", "Purchase", fields, {eventID: id});
    window.localStorage.setItem(key, "1");
  } catch { /* the signed webhook also reports this payment */ }
}
