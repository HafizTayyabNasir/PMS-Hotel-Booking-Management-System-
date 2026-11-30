export interface NavSubLink {
  label: string;
  href: string;
  badge?: string;
}

export interface NavCategory {
  label: string;
  href: string;
  sublinks: NavSubLink[];
}

export const WEBSITE_CATEGORIES: NavCategory[] = [
  {
    label: "Rooms",
    href: "/stays/rooms",
    sublinks: [
      { label: "All Hotel Rooms", href: "/stays/rooms" },
      { label: "Deluxe Rooms (Karachi)", href: "/stays/deluxe", badge: "Popular" },
      { label: "Standard Rooms (Islamabad)", href: "/stays/standard" },
      { label: "Family Suites", href: "/stays/family" },
    ],
  },
  {
    label: "Flats & Apartments",
    href: "/stays/flats",
    sublinks: [
      { label: "All Flats & Apartments", href: "/stays/flats" },
      { label: "Studio Apartment", href: "/stays/apartment" },
      { label: "Two Bed Flat", href: "/stays/two-bed", badge: "Best Value" },
      { label: "Three Bed Flat", href: "/stays/three-bed" },
      { label: "Family Suite", href: "/stays/family" },
    ],
  },
  {
    label: "Destinations",
    href: "/stays/karachi",
    sublinks: [
      { label: "Karachi — Clifton Block 4", href: "/stays/karachi" },
      { label: "Islamabad — Sector F-6/3", href: "/stays/islamabad" },
    ],
  },
];

export interface StayListingMeta {
  roomTypeId: string;
  propertyId: string;
  slug: string;
  category: "rooms" | "flats";
  tags: string[];
  title: string;
  subtitle: string;
  image: string;
  area: string;
  beds: string;
  maxGuests: number;
  highlights: string[];
  description: string;
}

export const STAY_LISTINGS: StayListingMeta[] = [
  {
    roomTypeId: "rt-khi-deluxe",
    propertyId: "prop-khi",
    slug: "deluxe",
    category: "rooms",
    tags: ["rooms", "deluxe", "karachi"],
    title: "Deluxe Room — Paramount Karachi",
    subtitle: "Clifton Block 4 • City & Coastal Skyline",
    image: "/images/deluxe-room.jpg",
    area: "380 sq ft",
    beds: "1 King or 2 Twin Beds",
    maxGuests: 2,
    highlights: ["Complimentary Breakfast", "High-Speed Fiber", "Work Desk"],
    description:
      "Refined Deluxe room designed for business and leisure guests in Clifton Karachi with ambient lighting and 24/7 concierge.",
  },
  {
    roomTypeId: "rt-isb-standard",
    propertyId: "prop-isb",
    slug: "standard",
    category: "rooms",
    tags: ["rooms", "standard", "islamabad"],
    title: "Standard Room — Paramount Islamabad",
    subtitle: "Sector F-6/3 • Margalla Foothills",
    image: "/images/standard-room.jpg",
    area: "310 sq ft",
    beds: "1 Queen Bed",
    maxGuests: 2,
    highlights: ["Quiet Diplomatic Zone", "Free Wi-Fi", "Breakfast Option"],
    description:
      "Calm, contemporary Standard room near Margalla Road, ideal for solo executives, diplomats, and short Islamabad stays.",
  },
  {
    roomTypeId: "rt-khi-apt",
    propertyId: "prop-khi",
    slug: "apartment",
    category: "flats",
    tags: ["flats", "apartment", "karachi"],
    title: "Studio Apartment — Karachi",
    subtitle: "Clifton Block 4 • Serviced Studio Flat",
    image: "/images/two-bed-flat.jpg",
    area: "520 sq ft",
    beds: "1 King Bed + Lounge",
    maxGuests: 2,
    highlights: ["Kitchenette", "Washer/Dryer", "Weekly Housekeeping"],
    description:
      "Self-contained serviced studio apartment with a compact kitchenette, lounge seating, and full hotel housekeeping.",
  },
  {
    roomTypeId: "rt-khi-2bed",
    propertyId: "prop-khi",
    slug: "two-bed",
    category: "flats",
    tags: ["flats", "two-bed", "family", "karachi"],
    title: "Two Bed Serviced Flat — Karachi",
    subtitle: "Clifton Block 4 • 2 Bedrooms + Living & Kitchen",
    image: "/images/two-bed-flat.jpg",
    area: "1,150 sq ft",
    beds: "1 King + 2 Twin Beds",
    maxGuests: 4,
    highlights: ["Full Kitchen", "Dining Area", "2 En-suite Baths"],
    description:
      "Spacious two-bedroom serviced flat with open-plan living and dining, ideal for families and extended corporate relocations.",
  },
  {
    roomTypeId: "rt-isb-3bed",
    propertyId: "prop-isb",
    slug: "three-bed",
    category: "flats",
    tags: ["flats", "three-bed", "family", "islamabad"],
    title: "Three Bed Residence Flat — Islamabad",
    subtitle: "Sector F-6/3 • 3 Bedrooms + Margalla Balcony",
    image: "/images/three-bed-family.jpg",
    area: "1,650 sq ft",
    beds: "2 King + 2 Twin Beds",
    maxGuests: 6,
    highlights: ["Private Balcony", "Full Kitchen", "Dedicated Parking"],
    description:
      "Flagship three-bedroom residence flat overlooking the Margalla Hills with generous family living space and full kitchen.",
  },
  {
    roomTypeId: "rt-isb-family",
    propertyId: "prop-isb",
    slug: "family",
    category: "rooms",
    tags: ["rooms", "flats", "family", "islamabad"],
    title: "Family Suite — Islamabad",
    subtitle: "Sector F-6/3 • Interconnected Family Living",
    image: "/images/three-bed-family.jpg",
    area: "900 sq ft",
    beds: "1 King + 2 Single Beds",
    maxGuests: 4,
    highlights: ["Kids Friendly", "Lounge Sofa", "Complimentary Breakfast"],
    description:
      "Designed for families visiting Islamabad, combining a master bedroom, kids sleeping area, and private lounge.",
  },
];

export const SLUG_META: Record<
  string,
  { title: string; subtitle: string; banner: string }
> = {
  rooms: {
    title: "Hotel Rooms",
    subtitle: "Deluxe, Standard & Family Rooms across Karachi and Islamabad.",
    banner: "/images/deluxe-room.jpg",
  },
  flats: {
    title: "Serviced Flats & Apartments",
    subtitle:
      "Studio Apartments, Two Bed Flats, and Three Bed Residences with full kitchens.",
    banner: "/images/two-bed-flat.jpg",
  },
  apartment: {
    title: "Studio Apartments",
    subtitle: "Smart, self-contained serviced studio apartments in Karachi.",
    banner: "/images/two-bed-flat.jpg",
  },
  "two-bed": {
    title: "Two Bed Flats",
    subtitle: "Two-bedroom serviced apartments with living room & kitchen.",
    banner: "/images/two-bed-flat.jpg",
  },
  "three-bed": {
    title: "Three Bed Flats",
    subtitle: "Expansive three-bedroom family residences in Islamabad.",
    banner: "/images/three-bed-family.jpg",
  },
  family: {
    title: "Family Suites & Flats",
    subtitle: "Spacious multi-bed stays tailored for families and groups.",
    banner: "/images/three-bed-family.jpg",
  },
  deluxe: {
    title: "Deluxe Rooms",
    subtitle: "Signature Deluxe rooms at Paramount Hotel Karachi.",
    banner: "/images/deluxe-room.jpg",
  },
  standard: {
    title: "Standard Rooms",
    subtitle: "Contemporary Standard rooms at Paramount Suites Islamabad.",
    banner: "/images/standard-room.jpg",
  },
  karachi: {
    title: "Karachi — Paramount Hotel",
    subtitle: "Rooms, Studio Apartments & Two Bed Flats in Clifton Block 4.",
    banner: "/images/hero-banner.jpg",
  },
  islamabad: {
    title: "Islamabad — Paramount Suites",
    subtitle: "Standard Rooms, Family Suites & Three Bed Flats in Sector F-6/3.",
    banner: "/images/three-bed-family.jpg",
  },
};
