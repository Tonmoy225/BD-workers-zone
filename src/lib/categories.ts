import type { IconType } from "react-icons";
import {
  HiOutlineWrenchScrewdriver,
  HiOutlineFire,
  HiOutlineBeaker,
  HiOutlineBoltSlash,
  HiOutlineBuildingStorefront,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";
import type { Category } from "@/models/Worker";

export const CATEGORY_META: Record<Category, { label: string; group: "General" | "Electrician" | "Mechanical Technician"; icon: IconType }> = {
  hardware: { label: "Hardware", group: "General", icon: HiOutlineWrenchScrewdriver },
  "gas-line": { label: "Gas line", group: "General", icon: HiOutlineFire },
  "water-line": { label: "Water line", group: "General", icon: HiOutlineBeaker },
  electrician: { label: "Electrician", group: "Electrician", icon: HiOutlineBoltSlash },
  workshop: { label: "Work shop", group: "Mechanical Technician", icon: HiOutlineBuildingStorefront },
  "emergency-need": { label: "Emergency Need", group: "Mechanical Technician", icon: HiOutlineExclamationTriangle },
};

export const CATEGORY_GROUPS: Array<"General" | "Electrician" | "Mechanical Technician"> = [
  "General",
  "Electrician",
  "Mechanical Technician",
];
