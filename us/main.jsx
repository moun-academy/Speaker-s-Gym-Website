import React from "react";
import ReactDOM from "react-dom/client";
import UsLanding from "./UsLanding.jsx";
import UsPaid from "./UsPaid.jsx";
import { installCalendlyBookingTracking } from "../metaTracking.js";

// Same confirmed-booking tracking (Meta Schedule + Conversions API) and /success redirect as the rest of the site.
installCalendlyBookingTracking({ redirectTo: "/success" });

// Stripe sends buyers back to /us?paid=<checkout session>.
const paidSession = window.history.state?.sgPaid || new URLSearchParams(window.location.search).get("paid");

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    {paidSession ? <UsPaid session={paidSession} /> : <UsLanding />}
  </React.StrictMode>,
);
