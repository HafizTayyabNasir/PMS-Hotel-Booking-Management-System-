import type {
  ChannelEvent,
  Folio,
  Guest,
  Property,
  RateOverride,
  Reservation,
  Room,
  RoomType,
  TaxSettings,
  User,
} from "../types";
import { createFolioForReservation } from "../domain/folio";

export const DEMO_START_DATE = "2026-12-10";
export const DEMO_RANGE_DAYS = 7;

export interface PmsDataState {
  properties: Property[];
  roomTypes: RoomType[];
  rooms: Room[];
  guests: Guest[];
  reservations: Reservation[];
  folios: Folio[];
  rateOverrides: RateOverride[];
  taxSettings: TaxSettings;
  channelEvents: ChannelEvent[];
  users: User[];
}

export function createSeedState(): PmsDataState {
  const properties: Property[] = [
    {
      id: "prop-khi",
      name: "Paramount Hotel Karachi",
      city: "Karachi",
      code: "KHI",
      address: "Plot 14, Clifton Block 4, Karachi",
      phone: "+92-21-3555-0100",
    },
    {
      id: "prop-isb",
      name: "Paramount Suites Islamabad",
      city: "Islamabad",
      code: "ISB",
      address: "Sector F-6/3, Margalla Road, Islamabad",
      phone: "+92-51-2555-0200",
    },
  ];

  const roomTypes: RoomType[] = [
    {
      id: "rt-khi-deluxe",
      propertyId: "prop-khi",
      name: "Deluxe",
      baseRate: 8000,
    },
    {
      id: "rt-isb-standard",
      propertyId: "prop-isb",
      name: "Standard",
      baseRate: 7000,
    },
    {
      id: "rt-khi-apt",
      propertyId: "prop-khi",
      name: "Studio Apartment",
      baseRate: 10500,
    },
    {
      id: "rt-khi-2bed",
      propertyId: "prop-khi",
      name: "Two Bed Flat",
      baseRate: 14500,
    },
    {
      id: "rt-isb-3bed",
      propertyId: "prop-isb",
      name: "Three Bed Flat",
      baseRate: 18500,
    },
    {
      id: "rt-isb-family",
      propertyId: "prop-isb",
      name: "Family Suite",
      baseRate: 16000,
    },
  ];

  const rooms: Room[] = [
    {
      id: "rm-khi-101",
      propertyId: "prop-khi",
      number: "101",
      roomTypeId: "rt-khi-deluxe",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-khi-102",
      propertyId: "prop-khi",
      number: "102",
      roomTypeId: "rt-khi-deluxe",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-201",
      propertyId: "prop-isb",
      number: "201",
      roomTypeId: "rt-isb-standard",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-202",
      propertyId: "prop-isb",
      number: "202",
      roomTypeId: "rt-isb-standard",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-203",
      propertyId: "prop-isb",
      number: "203",
      roomTypeId: "rt-isb-standard",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-khi-a101",
      propertyId: "prop-khi",
      number: "A-101",
      roomTypeId: "rt-khi-apt",
      condition: "Occupied",
      maintenanceNote: "",
    },
    {
      id: "rm-khi-f201",
      propertyId: "prop-khi",
      number: "F-201",
      roomTypeId: "rt-khi-2bed",
      condition: "Available",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-f301",
      propertyId: "prop-isb",
      number: "F-301",
      roomTypeId: "rt-isb-3bed",
      condition: "Occupied",
      maintenanceNote: "",
    },
    {
      id: "rm-isb-s401",
      propertyId: "prop-isb",
      number: "S-401",
      roomTypeId: "rt-isb-family",
      condition: "Available",
      maintenanceNote: "",
    },
    // Additional Karachi Deluxe rooms (103..113)
    ...Array.from({ length: 11 }, (_, idx) => {
      const num = 103 + idx;
      const condition: Room["condition"] =
        num === 103
          ? "Occupied"
          : num === 109
            ? "Dirty"
            : num === 110
              ? "Clean"
              : num === 113
                ? "OutOfOrder"
                : "Available";
      return {
        id: `rm-khi-${num}`,
        propertyId: "prop-khi",
        number: String(num),
        roomTypeId: "rt-khi-deluxe",
        condition,
        maintenanceNote:
          num === 113 ? "AC compressor servicing scheduled" : "",
      };
    }),
    // Additional Karachi Studio Apartments (A-102..A-106)
    ...Array.from({ length: 5 }, (_, idx) => {
      const num = 102 + idx;
      return {
        id: `rm-khi-a${num}`,
        propertyId: "prop-khi",
        number: `A-${num}`,
        roomTypeId: "rt-khi-apt",
        condition: (num === 102 ? "Occupied" : num === 105 ? "Dirty" : "Available") as Room["condition"],
        maintenanceNote: "",
      };
    }),
    // Additional Karachi Two Bed Flats (F-202..F-206)
    ...Array.from({ length: 5 }, (_, idx) => {
      const num = 202 + idx;
      return {
        id: `rm-khi-f${num}`,
        propertyId: "prop-khi",
        number: `F-${num}`,
        roomTypeId: "rt-khi-2bed",
        condition: (num === 204 ? "Clean" : "Available") as Room["condition"],
        maintenanceNote: "",
      };
    }),
    // Additional Islamabad Three Bed Flats (F-302..F-311)
    ...Array.from({ length: 10 }, (_, idx) => {
      const num = 302 + idx;
      return {
        id: `rm-isb-f${num}`,
        propertyId: "prop-isb",
        number: `F-${num}`,
        roomTypeId: "rt-isb-3bed",
        condition: (num === 302 ? "Occupied" : num === 308 ? "Dirty" : "Available") as Room["condition"],
        maintenanceNote: "",
      };
    }),
    // Additional Islamabad Family Suites (S-402..S-411)
    ...Array.from({ length: 10 }, (_, idx) => {
      const num = 402 + idx;
      return {
        id: `rm-isb-s${num}`,
        propertyId: "prop-isb",
        number: `S-${num}`,
        roomTypeId: "rt-isb-family",
        condition: (num === 411 ? "OutOfOrder" : num === 405 ? "Clean" : "Available") as Room["condition"],
        maintenanceNote: num === 411 ? "Balcony glass inspection" : "",
      };
    }),
  ];

  const guests: Guest[] = [
    {
      id: "gst-demo-a",
      name: "Demo Guest A",
      phone: "+92-300-0000101",
      email: "demo.guest.a@example.com",
      idDoc: "DEMO-ID-1001",
      vip: true,
      notes: "Prefers quiet room on lower floor.",
    },
    {
      id: "gst-demo-b",
      name: "Bilal Qureshi",
      phone: "+92-300-0000102",
      email: "bilal.qureshi@example.com",
      idDoc: "DEMO-ID-1002",
      vip: true,
      notes: "Corporate VIP — Studio Apartment regular.",
    },
    {
      id: "gst-demo-c",
      name: "Ayesha Siddiqui",
      phone: "+92-321-0000103",
      email: "ayesha.siddiqui@example.com",
      idDoc: "DEMO-ID-1003",
      vip: false,
      notes: "Family stay in Two Bed Flat.",
    },
    {
      id: "gst-demo-d",
      name: "Tariq Jamil",
      phone: "+92-333-0000104",
      email: "tariq.jamil@example.com",
      idDoc: "DEMO-ID-1004",
      vip: false,
      notes: "Frequent Karachi business traveler.",
    },
    {
      id: "gst-demo-e",
      name: "Zainab Mansoor",
      phone: "+92-345-0000105",
      email: "zainab.mansoor@example.com",
      idDoc: "DEMO-ID-1005",
      vip: true,
      notes: "Diplomatic guest — Islamabad Three Bed Residence.",
    },
    {
      id: "gst-demo-f",
      name: "Faisal Hayat",
      phone: "+92-301-0000106",
      email: "faisal.hayat@example.com",
      idDoc: "DEMO-ID-1006",
      vip: false,
      notes: "Family weekend booking in Islamabad.",
    },
    {
      id: "gst-demo-g",
      name: "Sadia Noor",
      phone: "+92-302-0000107",
      email: "sadia.noor@example.com",
      idDoc: "DEMO-ID-1007",
      vip: false,
      notes: "Cancelled earlier winter trip.",
    },
    {
      id: "gst-demo-h",
      name: "Hamza Tariq",
      phone: "+92-303-0000108",
      email: "hamza.tariq@example.com",
      idDoc: "DEMO-ID-1008",
      vip: false,
      notes: "Tech consultant visiting Karachi.",
    },
    {
      id: "gst-demo-i",
      name: "Mariam Zahid",
      phone: "+92-304-0000109",
      email: "mariam.zahid@example.com",
      idDoc: "DEMO-ID-1009",
      vip: true,
      notes: "VIP Studio Apartment guest.",
    },
    {
      id: "gst-demo-j",
      name: "Usman Ghani",
      phone: "+92-305-0000110",
      email: "usman.ghani@example.com",
      idDoc: "DEMO-ID-1010",
      vip: false,
      notes: "Prefers high floor.",
    },
    {
      id: "gst-demo-k",
      name: "Hina Pervez",
      phone: "+92-306-0000111",
      email: "hina.pervez@example.com",
      idDoc: "DEMO-ID-1011",
      vip: false,
      notes: "Family stay in Islamabad.",
    },
    {
      id: "gst-demo-l",
      name: "Kamran Akmal",
      phone: "+92-307-0000112",
      email: "kamran.akmal@example.com",
      idDoc: "DEMO-ID-1012",
      vip: false,
      notes: "Corporate group traveler.",
    },
    {
      id: "gst-demo-m",
      name: "Nida Yasir",
      phone: "+92-308-0000113",
      email: "nida.yasir@example.com",
      idDoc: "DEMO-ID-1013",
      vip: false,
      notes: "Weekend leisure guest.",
    },
    {
      id: "gst-demo-n",
      name: "Saad Haroon",
      phone: "+92-309-0000114",
      email: "saad.haroon@example.com",
      idDoc: "DEMO-ID-1014",
      vip: true,
      notes: "VIP executive — airport transfer requested.",
    },
    {
      id: "gst-demo-o",
      name: "Amina Sheikh",
      phone: "+92-310-0000115",
      email: "amina.sheikh@example.com",
      idDoc: "DEMO-ID-1015",
      vip: false,
      notes: "Extended stay inquiry.",
    },
  ];

  const taxSettings: TaxSettings = {
    name: "Sample tax",
    rate: 10,
    inclusive: false,
    serviceChargeRate: 0,
    effectiveFrom: "2026-12-01",
  };

  const reservations: Reservation[] = [
    {
      id: "res-khi-0001",
      ref: "KHI-0001",
      propertyId: "prop-khi",
      roomId: "rm-khi-102",
      guestId: "gst-demo-a",
      checkIn: "2026-12-12",
      checkOut: "2026-12-13",
      nightlyRate: 8000,
      source: "Direct",
      status: "Confirmed",
      notes: "Seed demo booking in Karachi Room 102.",
      createdAt: "2026-12-08T10:00:00.000Z",
    },
    {
      id: "res-khi-0002",
      ref: "KHI-0002",
      propertyId: "prop-khi",
      roomId: "rm-khi-a101",
      guestId: "gst-demo-b",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      nightlyRate: 10500,
      source: "Direct",
      status: "CheckedIn",
      notes: "In-house corporate VIP in Studio Apartment A-101.",
      createdAt: "2026-12-09T09:30:00.000Z",
    },
    {
      id: "res-khi-0003",
      ref: "KHI-0003",
      propertyId: "prop-khi",
      roomId: "rm-khi-f201",
      guestId: "gst-demo-c",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nightlyRate: 14500,
      source: "BookingCom",
      externalRef: "BDC-KHI-8821",
      status: "Confirmed",
      notes: "Arriving today — Two Bed Flat family stay.",
      createdAt: "2026-12-09T14:15:00.000Z",
    },
    {
      id: "res-khi-0004",
      ref: "KHI-0004",
      propertyId: "prop-khi",
      roomId: "rm-khi-101",
      guestId: "gst-demo-d",
      checkIn: "2026-12-14",
      checkOut: "2026-12-16",
      nightlyRate: 8000,
      source: "WalkIn",
      status: "Confirmed",
      notes: "Confirmed mid-week stay in Room 101.",
      createdAt: "2026-12-10T08:15:00.000Z",
    },
    {
      id: "res-khi-0005",
      ref: "KHI-0005",
      propertyId: "prop-khi",
      roomId: "rm-khi-f201",
      guestId: "gst-demo-g",
      checkIn: "2026-12-14",
      checkOut: "2026-12-15",
      nightlyRate: 14500,
      source: "Direct",
      status: "Cancelled",
      notes: "Guest rescheduled travel.",
      createdAt: "2026-12-07T11:00:00.000Z",
    },
    {
      id: "res-isb-0001",
      ref: "ISB-0001",
      propertyId: "prop-isb",
      roomId: "rm-isb-f301",
      guestId: "gst-demo-e",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nightlyRate: 18500,
      source: "Direct",
      status: "CheckedIn",
      notes: "In-house diplomatic family in Three Bed Flat F-301.",
      createdAt: "2026-12-09T12:00:00.000Z",
    },
    {
      id: "res-isb-0002",
      ref: "ISB-0002",
      propertyId: "prop-isb",
      roomId: "rm-isb-s401",
      guestId: "gst-demo-f",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      nightlyRate: 16000,
      source: "BookingCom",
      externalRef: "BDC-ISB-4410",
      status: "Confirmed",
      notes: "Family Suite arrival via Booking.com (Simulated).",
      createdAt: "2026-12-09T16:45:00.000Z",
    },
    {
      id: "res-khi-0006",
      ref: "KHI-0006",
      propertyId: "prop-khi",
      roomId: "rm-khi-103",
      guestId: "gst-demo-h",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nightlyRate: 8000,
      source: "Direct",
      status: "CheckedIn",
      notes: "In-house guest in Room 103.",
      createdAt: "2026-12-09T11:00:00.000Z",
    },
    {
      id: "res-khi-0007",
      ref: "KHI-0007",
      propertyId: "prop-khi",
      roomId: "rm-khi-a102",
      guestId: "gst-demo-i",
      checkIn: "2026-12-10",
      checkOut: "2026-12-14",
      nightlyRate: 10500,
      source: "Direct",
      status: "CheckedIn",
      notes: "VIP Studio Apartment stay.",
      createdAt: "2026-12-09T13:00:00.000Z",
    },
    {
      id: "res-khi-0008",
      ref: "KHI-0008",
      propertyId: "prop-khi",
      roomId: "rm-khi-104",
      guestId: "gst-demo-j",
      checkIn: "2026-12-11",
      checkOut: "2026-12-14",
      nightlyRate: 8000,
      source: "Agoda",
      externalRef: "AGD-KHI-3102",
      status: "Confirmed",
      notes: "Upcoming Agoda arrival.",
      createdAt: "2026-12-09T15:00:00.000Z",
    },
    {
      id: "res-isb-0003",
      ref: "ISB-0003",
      propertyId: "prop-isb",
      roomId: "rm-isb-f302",
      guestId: "gst-demo-k",
      checkIn: "2026-12-10",
      checkOut: "2026-12-14",
      nightlyRate: 18500,
      source: "Direct",
      status: "CheckedIn",
      notes: "Family stay in Three Bed Flat F-302.",
      createdAt: "2026-12-09T17:00:00.000Z",
    },
    {
      id: "res-isb-0004",
      ref: "ISB-0004",
      propertyId: "prop-isb",
      roomId: "rm-isb-s402",
      guestId: "gst-demo-n",
      checkIn: "2026-12-11",
      checkOut: "2026-12-13",
      nightlyRate: 16000,
      source: "Direct",
      status: "Confirmed",
      notes: "VIP executive arrival.",
      createdAt: "2026-12-09T18:00:00.000Z",
    },
    {
      id: "res-khi-0009",
      ref: "KHI-0009",
      propertyId: "prop-khi",
      roomId: "rm-khi-105",
      guestId: "gst-demo-l",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      nightlyRate: 8000,
      source: "BookingCom",
      externalRef: "BDC-KHI-9011",
      status: "CheckedIn",
      notes: "Corporate group check-in.",
      createdAt: "2026-12-08T14:00:00.000Z",
    },
    {
      id: "res-khi-0010",
      ref: "KHI-0010",
      propertyId: "prop-khi",
      roomId: "rm-khi-106",
      guestId: "gst-demo-m",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nightlyRate: 8000,
      source: "Direct",
      status: "CheckedIn",
      notes: "Weekend stay in Karachi.",
      createdAt: "2026-12-09T10:00:00.000Z",
    },
    {
      id: "res-khi-0011",
      ref: "KHI-0011",
      propertyId: "prop-khi",
      roomId: "rm-khi-107",
      guestId: "gst-demo-n",
      checkIn: "2026-12-10",
      checkOut: "2026-12-14",
      nightlyRate: 8000,
      source: "Direct",
      status: "Confirmed",
      notes: "Arriving evening flight.",
      createdAt: "2026-12-09T19:00:00.000Z",
    },
    {
      id: "res-khi-0012",
      ref: "KHI-0012",
      propertyId: "prop-khi",
      roomId: "rm-khi-a103",
      guestId: "gst-demo-o",
      checkIn: "2026-12-10",
      checkOut: "2026-12-15",
      nightlyRate: 10500,
      source: "Agoda",
      externalRef: "AGD-KHI-5520",
      status: "Confirmed",
      notes: "Extended Studio Apartment stay.",
      createdAt: "2026-12-09T20:00:00.000Z",
    },
    {
      id: "res-khi-0013",
      ref: "KHI-0013",
      propertyId: "prop-khi",
      roomId: "rm-khi-f202",
      guestId: "gst-demo-b",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nightlyRate: 14500,
      source: "WalkIn",
      status: "CheckedIn",
      notes: "Two Bed Flat corporate family.",
      createdAt: "2026-12-10T07:30:00.000Z",
    },
    {
      id: "res-khi-0014",
      ref: "KHI-0014",
      propertyId: "prop-khi",
      roomId: "rm-khi-f203",
      guestId: "gst-demo-d",
      checkIn: "2026-12-12",
      checkOut: "2026-12-15",
      nightlyRate: 14500,
      source: "Direct",
      status: "Confirmed",
      notes: "Confirmed Two Bed Flat.",
      createdAt: "2026-12-09T21:00:00.000Z",
    },
    {
      id: "res-isb-0005",
      ref: "ISB-0005",
      propertyId: "prop-isb",
      roomId: "rm-isb-f303",
      guestId: "gst-demo-h",
      checkIn: "2026-12-10",
      checkOut: "2026-12-12",
      nightlyRate: 18500,
      source: "BookingCom",
      externalRef: "BDC-ISB-7712",
      status: "Confirmed",
      notes: "Three Bed Flat arrival.",
      createdAt: "2026-12-09T11:30:00.000Z",
    },
    {
      id: "res-isb-0006",
      ref: "ISB-0006",
      propertyId: "prop-isb",
      roomId: "rm-isb-s403",
      guestId: "gst-demo-i",
      checkIn: "2026-12-10",
      checkOut: "2026-12-13",
      nightlyRate: 16000,
      source: "Direct",
      status: "CheckedIn",
      notes: "VIP Family Suite in-house.",
      createdAt: "2026-12-09T08:00:00.000Z",
    },
    {
      id: "res-isb-0007",
      ref: "ISB-0007",
      propertyId: "prop-isb",
      roomId: "rm-isb-s404",
      guestId: "gst-demo-l",
      checkIn: "2026-12-08",
      checkOut: "2026-12-10",
      nightlyRate: 16000,
      source: "WalkIn",
      status: "CheckedOut",
      notes: "Settled and checked out.",
      createdAt: "2026-12-08T12:00:00.000Z",
    },
    {
      id: "res-isb-0008",
      ref: "ISB-0008",
      propertyId: "prop-isb",
      roomId: "rm-isb-f305",
      guestId: "gst-demo-m",
      checkIn: "2026-12-09",
      checkOut: "2026-12-10",
      nightlyRate: 18500,
      source: "Agoda",
      externalRef: "AGD-ISB-1109",
      status: "CheckedOut",
      notes: "Settled via Bank Transfer.",
      createdAt: "2026-12-09T09:00:00.000Z",
    },
    {
      id: "res-isb-0009",
      ref: "ISB-0009",
      propertyId: "prop-isb",
      roomId: "rm-isb-s406",
      guestId: "gst-demo-g",
      checkIn: "2026-12-10",
      checkOut: "2026-12-11",
      nightlyRate: 16000,
      source: "Direct",
      status: "NoShow",
      notes: "Guest did not arrive.",
      createdAt: "2026-12-08T17:00:00.000Z",
    },
  ];

  const folios: Folio[] = reservations.map((res) => {
    const base = createFolioForReservation(res, taxSettings, `fol-${res.id}`);
    if (res.id === "res-khi-0002") {
      return {
        ...base,
        charges: [
          ...base.charges,
          {
            id: "chg-seed-khi2-svc",
            description: "Airport Pick-up Transfer",
            amount: 3500,
            category: "Service",
            at: "2026-12-10T09:00:00.000Z",
          },
        ],
        payments: [
          {
            id: "pay-seed-khi-1",
            folioId: base.id,
            amount: 15000,
            method: "Card",
            at: "2026-12-10T10:00:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-khi-0006") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-khi-6",
            folioId: base.id,
            amount: 12000,
            method: "Cash",
            at: "2026-12-10T11:30:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-khi-0007") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-khi-7",
            folioId: base.id,
            amount: 25000,
            method: "BankTransfer",
            at: "2026-12-10T12:15:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-khi-0009") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-khi-9",
            folioId: base.id,
            amount: 17600,
            method: "Card",
            at: "2026-12-10T13:00:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-khi-0010") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-khi-10",
            folioId: base.id,
            amount: 10000,
            method: "Cash",
            at: "2026-12-10T13:30:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-khi-0013") {
      return {
        ...base,
        charges: [
          ...base.charges,
          {
            id: "chg-seed-khi13-svc",
            description: "Extra Bed & Breakfast Package",
            amount: 4500,
            category: "Service",
            at: "2026-12-10T08:00:00.000Z",
          },
        ],
        payments: [
          {
            id: "pay-seed-khi-13",
            folioId: base.id,
            amount: 30000,
            method: "Card",
            at: "2026-12-10T09:45:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-isb-0001") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-isb-1",
            folioId: base.id,
            amount: 35000,
            method: "BankTransfer",
            at: "2026-12-10T11:00:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-isb-0003") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-isb-3",
            folioId: base.id,
            amount: 40000,
            method: "Card",
            at: "2026-12-10T14:00:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-isb-0006") {
      return {
        ...base,
        payments: [
          {
            id: "pay-seed-isb-6",
            folioId: base.id,
            amount: 20000,
            method: "Cash",
            at: "2026-12-10T15:00:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-isb-0007") {
      return {
        ...base,
        invoiceNo: "INV-ISB-0001",
        issuedAt: "2026-12-10T11:00:00.000Z",
        payments: [
          {
            id: "pay-seed-isb-7",
            folioId: base.id,
            amount: 35200,
            method: "Card",
            at: "2026-12-10T10:55:00.000Z",
          },
        ],
      };
    }
    if (res.id === "res-isb-0008") {
      return {
        ...base,
        invoiceNo: "INV-ISB-0002",
        issuedAt: "2026-12-10T10:30:00.000Z",
        payments: [
          {
            id: "pay-seed-isb-8",
            folioId: base.id,
            amount: 20350,
            method: "BankTransfer",
            at: "2026-12-10T10:25:00.000Z",
          },
        ],
      };
    }
    return base;
  });

  const rateOverrides: RateOverride[] = [
    {
      id: "ro-seed-khi-wknd",
      propertyId: "prop-khi",
      roomTypeId: "rt-khi-deluxe",
      startDate: "2026-12-15",
      endDate: "2026-12-16",
      rate: 9500,
    },
    {
      id: "ro-seed-isb-winter",
      propertyId: "prop-isb",
      roomTypeId: "rt-isb-3bed",
      startDate: "2026-12-14",
      endDate: "2026-12-16",
      rate: 20000,
      minStay: 2,
    },
  ];

  const channelEvents: ChannelEvent[] = [
    {
      id: "cev-seed-1",
      direction: "outbound",
      channel: "Booking.com",
      type: "Initial Inventory Sync (Simulated)",
      status: "Simulated",
      message:
        "Synchronized Karachi (Deluxe, Studio, Two Bed Flat) and Islamabad (Standard, Three Bed Flat, Family Suite) starting 10 Dec 2026 (Simulated).",
      at: "2026-12-10T08:00:00.000Z",
    },
    {
      id: "cev-seed-2",
      direction: "inbound",
      channel: "Booking.com",
      type: "New Booking (Simulated)",
      externalRef: "BDC-KHI-8821",
      status: "Simulated",
      message:
        "Received BDC-KHI-8821 -> KHI-0003 (Karachi Two Bed Flat F-201, 10-13 Dec 2026).",
      at: "2026-12-09T14:15:00.000Z",
    },
    {
      id: "cev-seed-3",
      direction: "inbound",
      channel: "Booking.com",
      type: "New Booking (Simulated)",
      externalRef: "BDC-ISB-4410",
      status: "Simulated",
      message:
        "Received BDC-ISB-4410 -> ISB-0002 (Islamabad Family Suite S-401, 10-12 Dec 2026).",
      at: "2026-12-09T16:45:00.000Z",
    },
  ];

  const users: User[] = [
    {
      id: "usr-owner",
      name: "Tariq Mahmood (Owner)",
      email: "owner@paramount-demo.local",
      role: "Owner",
    },
    {
      id: "usr-manager",
      name: "Sana Raza (Manager)",
      email: "manager@paramount-demo.local",
      role: "Manager",
    },
    {
      id: "usr-frontdesk",
      name: "Bilal Ahmed (Front Desk)",
      email: "frontdesk@paramount-demo.local",
      role: "FrontDesk",
    },
    {
      id: "usr-housekeeping",
      name: "Nadia Khan (Housekeeping)",
      email: "housekeeping@paramount-demo.local",
      role: "Housekeeping",
    },
  ];

  return {
    properties,
    roomTypes,
    rooms,
    guests,
    reservations,
    folios,
    rateOverrides,
    taxSettings,
    channelEvents,
    users,
  };
}
