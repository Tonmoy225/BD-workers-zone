import type { IconType } from "react-icons";
import {
  HiOutlineWrenchScrewdriver,
  HiOutlineFire,
  HiOutlineBeaker,
  HiOutlineBoltSlash,
  HiOutlineBuildingStorefront,
  HiOutlineExclamationTriangle,
  HiOutlineWrench,
  HiOutlinePaintBrush,
  HiOutlineSparkles,
  HiOutlineCog,
  HiOutlineSun,
  HiOutlineBuildingOffice,
  HiOutlineUserGroup,
  HiOutlineBugAnt,
} from "react-icons/hi2";
import type { Category } from "@/models/Worker";

export type CategoryGroup =
  | "General"
  | "Home & Repair"
  | "Electrical & Appliance"
  | "Construction & Labour";

export const CATEGORY_META: Record<
  Category,
  { label: string; group: CategoryGroup; icon: IconType; tagline: string }
> = {
  hardware: { label: "Hardware", group: "General", icon: HiOutlineWrenchScrewdriver, tagline: "Tools, fittings & repairs" },
  "gas-line": { label: "Gas line", group: "General", icon: HiOutlineFire, tagline: "Gas connection & leakage fix" },
  "water-line": { label: "Water line", group: "General", icon: HiOutlineBeaker, tagline: "Pipe, tap & tank work" },
  electrician: { label: "Electrician", group: "Electrical & Appliance", icon: HiOutlineBoltSlash, tagline: "Wiring, fault & safety check" },
  "appliance-repair": { label: "Appliance Repair", group: "Electrical & Appliance", icon: HiOutlineCog, tagline: "Fridge, TV, fan & more" },
  "ac-repair": { label: "AC Repair", group: "Electrical & Appliance", icon: HiOutlineSun, tagline: "Servicing, gas & installation" },
  plumber: { label: "Plumber", group: "Home & Repair", icon: HiOutlineWrench, tagline: "Leaks, drains & bathroom work" },
  carpenter: { label: "Carpenter", group: "Home & Repair", icon: HiOutlineWrenchScrewdriver, tagline: "Doors, furniture & frames" },
  painter: { label: "Painter", group: "Home & Repair", icon: HiOutlinePaintBrush, tagline: "Wall, ceiling & touch-up" },
  cleaner: { label: "Cleaner", group: "Home & Repair", icon: HiOutlineSparkles, tagline: "Home & office cleaning" },
  "pest-control": { label: "Pest Control", group: "Home & Repair", icon: HiOutlineBugAnt, tagline: "Safe pest treatment" },
  mason: { label: "Mason", group: "Construction & Labour", icon: HiOutlineBuildingOffice, tagline: "Brick, plaster & concrete" },
  labourer: { label: "Labourer", group: "Construction & Labour", icon: HiOutlineUserGroup, tagline: "Heavy lifting & site help" },
  workshop: { label: "Work shop", group: "Construction & Labour", icon: HiOutlineBuildingStorefront, tagline: "Vehicle & machine workshop" },
  "emergency-need": {
    label: "Emergency Need",
    group: "Construction & Labour",
    icon: HiOutlineExclamationTriangle,
    tagline: "Urgent on-call help",
  },
};

export const CATEGORY_GROUPS: CategoryGroup[] = [
  "General",
  "Home & Repair",
  "Electrical & Appliance",
  "Construction & Labour",
];

/** Categories shown in the marketing hero / dashboard quick grid. */
export const POPULAR_CATEGORIES: Category[] = [
  "electrician",
  "plumber",
  "ac-repair",
  "carpenter",
  "cleaner",
  "labourer",
  "painter",
  "appliance-repair",
];
