import React from "react";
import ReactDOM from "react-dom/client";
import UsLanding from "./UsLanding.jsx";
import { installCalendlyBookingTracking } from "../metaTracking.js";

// Same confirmed-booking tracking (Meta Schedule + Conversions API) and /success redirect as the rest of the site.
installCalendlyBookingTracking({ redirectTo: "/success" });

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <UsLanding />
  </React.StrictMode>,
);
