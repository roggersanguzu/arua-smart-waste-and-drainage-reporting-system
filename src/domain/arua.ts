export const ARUA_CENTER = { latitude: 3.0303, longitude: 30.91 } as const;

export const ARUA_DIVISIONS = [
  {
    id: "arua-central",
    name: "Arua Central Division",
    shortName: "Central",
    wards: ["Awindiri", "Bazaar", "Kenya", "Mvara", "Pangisa", "Tanganyika"],
  },
  {
    id: "ayivu",
    name: "Ayivu Division",
    shortName: "Ayivu",
    wards: ["Aliba", "Alivu-Aroi", "Ambeko", "Anipi", "Arivu", "Ariwara", "Bunyu", "Bura", "Eleku", "Ewadri", "Kamule", "Lufe", "Luvu"],
  },
] as const;

export const REPORT_TYPES = [
  { value: "blocked_drain", label: "Blocked drain", defaultPriority: 72 },
  { value: "illegal_dumping", label: "Illegal dumping", defaultPriority: 55 },
  { value: "overflowing_bin", label: "Overflowing bin", defaultPriority: 48 },
  { value: "missed_collection", label: "Missed collection", defaultPriority: 35 },
  { value: "flooding", label: "Active flooding", defaultPriority: 88 },
  { value: "hazardous_waste", label: "Hazardous waste", defaultPriority: 92 },
  { value: "damaged_drain", label: "Damaged drainage", defaultPriority: 65 },
  { value: "other", label: "Other sanitation issue", defaultPriority: 30 },
] as const;

export const REPORT_STATUSES = ["reported", "verified", "assigned", "in_progress", "resolved", "closed", "rejected"] as const;
export const USER_ROLES = ["citizen", "field_officer", "division_admin", "collector", "recycler", "city_admin", "super_admin"] as const;
