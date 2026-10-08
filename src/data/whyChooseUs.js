import { BedIcon, CoffeeIcon, ConciergeBellIcon, ParkingIcon, UtensilsCrossedIcon, WifiIcon, } from "@/components/Icons";
// The six facilities a guest looks for before booking, in the order they
// usually ask about them. Each is a single line of text on purpose — the
// badge does the recognising, the title does the naming, and the card stays
// short enough that the three-column grid lines up.
export const facilities = [
    {
        id: "best-rooms",
        icon: BedIcon,
        title: "Best Rooms",
    },
    {
        id: "free-wifi",
        icon: WifiIcon,
        title: "Free Wi-Fi",
    },
    {
        id: "parking",
        icon: ParkingIcon,
        title: "Parking",
    },
    {
        id: "breakfast",
        icon: UtensilsCrossedIcon,
        title: "Breakfast",
    },
    {
        id: "room-service",
        icon: ConciergeBellIcon,
        title: "Room Service",
    },
    {
        id: "cafe-area",
        icon: CoffeeIcon,
        title: "Café Area",
    },
];
