"use client";

import { useSyncExternalStore } from "react";

/**
 * Shared "which treatment to book" state.
 * It lives in the URL (?service=whitening), so it also works when someone opens
 * a shared link, and any component (e.g. the booking form) can read it.
 *
 *   selectServiceForBooking("whitening")    // from the Services popup
 *   const serviceId = useBookingService()   // in the booking form
 */
export const SERVICE_PARAM = "service";
const EVENT = "booking-service-change";

export function selectServiceForBooking(serviceId: string) {
  const url = new URL(window.location.href);
  url.searchParams.set(SERVICE_PARAM, serviceId);
  url.hash = ""; // the page scrolls to the form itself; keep the address bar free of "#booking"
  history.replaceState(history.state, "", url);
  window.dispatchEvent(new Event(EVENT));
}

function subscribe(onChange: () => void) {
  window.addEventListener(EVENT, onChange);
  window.addEventListener("popstate", onChange);
  return () => {
    window.removeEventListener(EVENT, onChange);
    window.removeEventListener("popstate", onChange);
  };
}

const getSnapshot = () => new URLSearchParams(window.location.search).get(SERVICE_PARAM);
const getServerSnapshot = () => null;

/** The selected treatment id, or null. Updates when a service is chosen. */
export function useBookingService() {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
