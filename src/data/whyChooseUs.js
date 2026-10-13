import {
    BathIcon,
    BedIcon,
    CigaretteOffIcon,
    CoffeeIcon,
    ConciergeBellIcon,
    MountainIcon,
    PawIcon,
    UsersIcon,
    UtensilsCrossedIcon,
    WifiIcon,
} from "@/components/Icons";
// The ten facilities a guest looks for before booking. Each entry drives one
// card: the icon sits in the green badge, the title does the naming. Keep it
// data-only so the layout is rendered from this array and new facilities can
// be added without touching the component.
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
        id: "non-smoking-rooms",
        icon: CigaretteOffIcon,
        title: "Non-Smoking Rooms",
    },
    {
        id: "room-service",
        icon: ConciergeBellIcon,
        title: "Room Service",
    },
    {
        id: "family-rooms",
        icon: UsersIcon,
        title: "Family Rooms",
    },
    {
        id: "cafe-area",
        icon: CoffeeIcon,
        title: "Café Area",
    },
    {
        id: "breakfast",
        icon: UtensilsCrossedIcon,
        title: "Breakfast",
    },
    {
        id: "valley-views",
        icon: MountainIcon,
        title: "Valley Views",
    },
    {
        id: "private-bathroom",
        icon: BathIcon,
        title: "Private Bathroom",
    },
    {
        id: "pets-allowed",
        icon: PawIcon,
        title: "Pets Allowed",
    },
];
