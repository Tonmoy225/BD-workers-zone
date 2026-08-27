import { Schema, model, models, type Document, type Types } from "mongoose";

export const CATEGORIES = [
  "hardware",
  "gas-line",
  "water-line",
  "electrician",
  "workshop",
  "emergency-need",
] as const;

export type Category = (typeof CATEGORIES)[number];

export interface IReview {
  author: string;
  behavior: "Excellent" | "Good" | "Average" | "Poor";
  workingSkill: "Excellent" | "Good" | "Average" | "Poor";
  comment?: string;
  createdAt: Date;
}

export interface IWorker extends Document {
  name: string;
  phone: string;
  category: Category;
  photoUrl?: string;
  bio?: string;
  ratePerVisit?: number;
  location?: string;
  available: boolean;
  reviews: Types.DocumentArray<IReview & Document>;
  followerCount: number;
  createdAt: Date;
}

const ReviewSchema = new Schema<IReview>(
  {
    author: { type: String, required: true },
    behavior: { type: String, enum: ["Excellent", "Good", "Average", "Poor"], default: "Good" },
    workingSkill: { type: String, enum: ["Excellent", "Good", "Average", "Poor"], default: "Good" },
    comment: { type: String, default: "" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: false }
);

const WorkerSchema = new Schema<IWorker>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true },
    category: { type: String, enum: CATEGORIES, required: true },
    photoUrl: { type: String, default: "" },
    bio: { type: String, default: "" },
    ratePerVisit: { type: Number, default: 100 },
    location: { type: String, default: "Dhaka" },
    available: { type: Boolean, default: true },
    reviews: { type: [ReviewSchema], default: [] },
    followerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default models.Worker || model<IWorker>("Worker", WorkerSchema);
