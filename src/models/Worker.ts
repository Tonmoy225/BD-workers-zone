import { Schema, model, models, type Document, type Types } from "mongoose";

export const CATEGORIES = [
  "hardware",
  "gas-line",
  "water-line",
  "electrician",
  "workshop",
  "emergency-need",
  "plumber",
  "carpenter",
  "painter",
  "cleaner",
  "appliance-repair",
  "ac-repair",
  "mason",
  "labourer",
  "pest-control",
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
  skills?: Category[];
  photoUrl?: string;
  bio?: string;
  ratePerVisit?: number;
  location?: string;
  division?: string;
  available: boolean;
  verified: boolean;
  completedJobs: number;
  userId?: Types.ObjectId;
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
    skills: { type: [String], enum: CATEGORIES, default: [] },
    photoUrl: { type: String, default: "" },
    bio: { type: String, default: "" },
    ratePerVisit: { type: Number, default: 100 },
    location: { type: String, default: "Dhaka" },
    division: { type: String, default: "Dhaka" },
    available: { type: Boolean, default: true },
    verified: { type: Boolean, default: false },
    completedJobs: { type: Number, default: 0 },
    userId: { type: Schema.Types.ObjectId, ref: "User" },
    reviews: { type: [ReviewSchema], default: [] },
    followerCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

WorkerSchema.index({ userId: 1 }, { unique: true, sparse: true });

export default models.Worker || model<IWorker>("Worker", WorkerSchema);
