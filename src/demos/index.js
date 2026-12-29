import { lazy } from "react";

/*
 * The apps visitors can try. Each one is loaded only when it is shown.
 * Texts: src/data/content.js (`demos`), in the same order. `service` is the page it illustrates.
 * `phone`: shown inside a phone, between two others opened on `sides`. Otherwise in a browser window, `width` pixels wide in previews.
 */
export const demos = [
  { id: "gestion", service: "branding", width: 1200, height: 750, App: lazy(() => import("./erp/Erp")) },
  { id: "rendez-vous", service: "branding", width: 1200, height: 750, App: lazy(() => import("./saas/Saas")) },
  { id: "livraison", service: "ui-ux", phone: true, sides: [{ screen: "dish", dish: "mafe", plus: ["alloco"] }, { screen: "track", share: 0.62 }], App: lazy(() => import("./mobile/Mobile")) },
  { id: "lodge", service: "dev-web", width: 1200, height: 750, App: lazy(() => import("./web/Web")) },
];
