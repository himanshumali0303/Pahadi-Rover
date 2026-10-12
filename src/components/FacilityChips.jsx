import { Bath, Flame, ShowerHead, Snowflake, Tv } from "lucide-react";
import {
  BedIcon,
  CoffeeIcon,
  LeafIcon,
  MountainIcon,
  ParkingIcon,
  PawIcon,
  UsersIcon,
  UtensilsCrossedIcon,
  WifiIcon,
} from "@/components/Icons";

// Matched by lowercase substring so "Free Wi-Fi" and "Wi-Fi" both resolve.
// Anything unmatched falls back to the plain text pill, so a new facility never
// breaks rendering. Order matters: the first keyword found wins.
const FACILITY_ICONS = [
  ["wi-fi", WifiIcon],
  ["wifi", WifiIcon],
  ["internet", WifiIcon],
  ["bed", BedIcon],
  ["double", BedIcon],
  ["king", BedIcon],
  ["twin", BedIcon],
  ["queen", BedIcon],
  ["family", UsersIcon],
  ["group", UsersIcon],
  ["spacious", UsersIcon],
  ["mountain", MountainIcon],
  ["view", MountainIcon],
  ["breakfast", CoffeeIcon],
  ["coffee", CoffeeIcon],
  ["tea", CoffeeIcon],
  ["café", CoffeeIcon],
  ["cafe", CoffeeIcon],
  ["food", UtensilsCrossedIcon],
  ["restaurant", UtensilsCrossedIcon],
  ["meal", UtensilsCrossedIcon],
  ["kitchen", UtensilsCrossedIcon],
  ["garden", LeafIcon],
  ["lawn", LeafIcon],
  ["balcony", LeafIcon],
  ["terrace", LeafIcon],
  ["outdoor", LeafIcon],
  ["park", ParkingIcon],
  ["pet", PawIcon],
  ["dog", PawIcon],
  ["bath", Bath],
  ["shower", ShowerHead],
  ["hot water", ShowerHead],
  ["air condition", Snowflake],
  ["aircon", Snowflake],
  ["a/c", Snowflake],
  ["climate", Snowflake],
  ["heater", Flame],
  ["fire", Flame],
  ["tv", Tv],
  ["television", Tv],
];

function iconForFacility(facility) {
  const normalized = facility.toLowerCase();
  for (const [keyword, icon] of FACILITY_ICONS) {
    if (normalized.includes(keyword)) return icon;
  }
  return null;
}

/**
 * Compact amenity chips. Facilities come from the room's own facilities
 * endpoint, so nothing is fabricated. `limit` caps the chips shown (extra ones
 * collapse into a "+N more" chip) and duplicates are removed.
 */
export function FacilityChips({ facilities, limit }) {
  const unique = Array.isArray(facilities)
    ? Array.from(new Set(facilities.filter(Boolean)))
    : [];
  if (unique.length === 0) return null;

  const visible = limit ? unique.slice(0, limit) : unique;
  const overflow = unique.length - visible.length;

  return (
    <ul className="flex flex-wrap gap-2">
      {visible.map((facility) => {
        const Icon = iconForFacility(facility);
        return (
          <li
            key={facility}
            className="inline-flex items-center gap-1.5 rounded-full bg-pahadi/5 px-3 py-1 text-xs font-medium text-pahadi"
          >
            {Icon ? <Icon className="h-3.5 w-3.5 shrink-0" /> : null}
            {facility}
          </li>
        );
      })}
      {overflow > 0 ? (
        <li className="inline-flex items-center rounded-full bg-mist px-3 py-1 text-xs font-medium text-muted">
          +{overflow} more
        </li>
      ) : null}
    </ul>
  );
}
