import { waRedirect } from "./_wa-redirect.js";
export function onRequestGet({ request }) { return waRedirect(request); }
export function onRequestHead({ request }) { return waRedirect(request); }
