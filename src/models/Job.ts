import { Schema, model, models, type Document, type Types } from "mongoose";
import { CATEGORIES, type Category } from "@/models/Worker";

export const JOB_STATUS = ["open", "in-progress", "completed", "cancelled"] as const;
export type JobStatus = (typeof JOB_STATUS)[number];

export interface IApplicant {
  userId: Types.ObjectId;
  workerId?: Types.ObjectId;
  name: string;
  message: string;
  bid: number;
  status: "pending" | "accepted" | "rejected";
  createdAt: Date;
}

export interface IJob extends Document {
  title: string;
  description: string;
  category: Category;
  budget: number;
  division: string;
  area: string;
  address: string;
  phone: string;
  deadline?: Date;
  clientId: Types.ObjectId;
  clientName: string;
  status: JobStatus;
  applicants: Types.DocumentArray<IApplicant & Document>;
  acceptedUserId?: Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const ApplicantSchema = new Schema<IApplicant>(
  {
    userId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    workerId: { type: Schema.Types.ObjectId, ref: "Worker", default: null },
    name: { type: String, required: true },
    message: { type: String, default: "" },
    bid: { type: Number, default: 0 },
    status: { type: String, enum: ["pending", "accepted", "rejected"], default: "pending" },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const JobSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true, trim: true },
    category: { type: String, enum: CATEGORIES, required: true },
    budget: { type: Number, required: true, min: 1 },
    division: { type: String, required: true, default: "Dhaka" },
    area: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    deadline: { type: Date, default: null },
    clientId: { type: Schema.Types.ObjectId, ref: "User", required: true },
    clientName: { type: String, required: true },
    status: { type: String, enum: JOB_STATUS, default: "open" },
    applicants: { type: [ApplicantSchema], default: [] },
    acceptedUserId: { type: Schema.Types.ObjectId, ref: "User", default: null },
  },
  { timestamps: true }
);

JobSchema.index({ status: 1, category: 1, createdAt: -1 });
JobSchema.index({ clientId: 1, createdAt: -1 });

export default models.Job || model<IJob>("Job", JobSchema);
