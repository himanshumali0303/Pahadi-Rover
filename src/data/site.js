// Central, owner-editable business configuration.
//
// Replace the `[PLACEHOLDER]` values below with the real details whenever
// they are available. Values that still contain square brackets are treated
// as "not configured yet" by the site and related links/buttons are hidden
// automatically, so you never ship broken links.
const envUrl = import.meta.env.VITE_SITE_URL;
export const SITE = {
    name: "Pahadi Rovers",
    tagline: "Café • Stay • Mountains",
    description: "Pahadi Rovers is a cozy mountain café and stay offering comfortable rooms, good food and a peaceful Himalayan experience.",
    // [SITE URL] – the live website domain, e.g. "https://pahadirover.com".
    // Prefer setting VITE_SITE_URL as an environment variable instead.
    url: envUrl || "[SITE URL]",
  
    email: "-------",
    phone: "+91 -------",
    address: "-------------",
    instagramUrl: "---------",
    facebookUrl: "------------",
};

//
// ┌──────────────────────────────────────────────────────────────┐
// │  >>> SWAP IN YOUR REAL PIN — 2 minutes, no API key needed <<< │
// │                                                              │
// │  1. Google Maps kholo → apna property dhundho               │
// │  2. Us jagah RIGHT-CLICK karo                               │
// │  3. Copy hua pehla number = latitude, doosra = longitude   │
// │  4. Neeche `latitude` / `longitude` me paste kar do          │
// │                                                              │
// │  Abhi jo values hain wo KASAULI TOWN CENTRE ke hain —       │
// │  default bas isliye daale hain taaki map chalu dikhe.        │
// │  Jab tak aap apna exact pin nahi daalte, pin town par        │
// │  lagega, property par nahi.                                  │
// └──────────────────────────────────────────────────────────────┘
//
// `zoom` ko badal sakte ho: 14 = poora area dikhe, 16 = gali-level zoom.
// `nearbyLandmarks` map ke neeche "Getting here" list banata hai.
export const LOCATION = {
    address: "------",
   
    latitude: "30.8999", 
    longitude: "76.9620", 
    
    zoom: 15,
   
    googleMapsUrl: "", // e.g. "https://maps.app.goo.gl/xxxx"
    // Optional — a pre-built directions link. Usually you don't need this; the
    // "Get Directions" button is generated from the coordinates above.
    mapsDirectionsUrl: "",
    // Text-search fallback. Only used if BOTH coordinates are blank, so you
    // don't normally need to touch this.
    placeQuery: "", // e.g. "Pahadi Rovers, Kasauli"
    mapHint: "A map with the exact location will appear here once the property address is available.",
    // "Getting here" list under the map. Replace each bracketed distance with the
    // real number once you've checked it from the property.
    nearbyLandmarks: [
        { name: "Kasauli town centre", distance: "On your doorstep" },
        { name: "Nearest bus stand", distance: "[CONFIRM DISTANCE]" },
        { name: "Nearest railway station", distance: "[CONFIRM DISTANCE]" },
        { name: "Nearest airport", distance: "[CONFIRM DISTANCE]" },
        { name: "Parking on property", distance: "Available" },
    ],
};
// A value counts as "configured" once it no longer looks like a placeholder.
export function isConfigured(value) {
    return Boolean(value) && !value.includes("[");
}
export function isValidUrl(value) {
    if (!isConfigured(value))
        return false;
    try {
        new URL(value);
        return true;
    }
    catch {
        return false;
    }
}
export function getSiteUrl() {
    return isValidUrl(SITE.url) ? SITE.url : null;
}
