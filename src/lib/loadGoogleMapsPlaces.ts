/**
 * The single loader for the Google Maps JS API (always with the Places library).
 *
 * Every component that needs Google Maps must go through this function. Loading the
 * script from more than one place (some with `libraries=places`, some without) makes
 * Google reject the second copy ("included the Google Maps JavaScript API multiple
 * times") and leaves `google.maps.places` undefined, which breaks the area search.
 */

type GoogleWindow = Window & {
  google?: {
    maps?: {
      places?: unknown;
      importLibrary?: (name: string) => Promise<unknown>;
    };
  };
};

const SCRIPT_ID = "google-maps-js";
const LOAD_TIMEOUT_MS = 20000;

let inflight: Promise<void> | null = null;

function placesReady(): boolean {
  return !!(window as GoogleWindow).google?.maps?.places;
}

function waitForPlaces(): Promise<void> {
  return new Promise((resolve, reject) => {
    if (placesReady()) {
      resolve();
      return;
    }
    const started = Date.now();
    const poll = setInterval(() => {
      if (placesReady()) {
        clearInterval(poll);
        resolve();
      } else if (Date.now() - started > LOAD_TIMEOUT_MS) {
        clearInterval(poll);
        reject(new Error("Google Maps Places load timeout"));
      }
    }, 50);
  });
}

async function load(): Promise<void> {
  const w = window as GoogleWindow;

  if (placesReady()) return;

  // Maps is already on the page but without Places: pull Places in on demand
  // instead of adding a second script tag.
  if (w.google?.maps?.importLibrary) {
    await w.google.maps.importLibrary("places");
    return waitForPlaces();
  }

  const key = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  if (!key) {
    throw new Error("Missing NEXT_PUBLIC_GOOGLE_MAPS_API_KEY");
  }

  const existing =
    document.getElementById(SCRIPT_ID) ??
    document.querySelector<HTMLScriptElement>('script[src*="maps.googleapis.com/maps/api/js"]');

  if (!existing) {
    await new Promise<void>((resolve, reject) => {
      const script = document.createElement("script");
      script.id = SCRIPT_ID;
      script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(key)}&libraries=places`;
      script.async = true;
      script.defer = true;
      script.onload = () => resolve();
      script.onerror = () => {
        script.remove();
        reject(new Error("Failed to load Google Maps"));
      };
      document.head.appendChild(script);
    });
  }

  // A script loaded elsewhere might lack Places; importLibrary fixes that once Maps is up.
  if (!placesReady() && w.google?.maps?.importLibrary) {
    await w.google.maps.importLibrary("places");
  }
  return waitForPlaces();
}

export function loadGoogleMapsPlaces(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("No window"));
  }
  if (placesReady()) return Promise.resolve();

  if (!inflight) {
    inflight = load().catch((err) => {
      // Allow a later retry (e.g. flaky network) instead of caching the failure.
      inflight = null;
      throw err;
    });
  }
  return inflight;
}

/** Alias for components that only need the base map; Places comes along for free. */
export const loadGoogleMaps = loadGoogleMapsPlaces;
