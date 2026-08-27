import { Schema, model, models, type Document } from "mongoose";

export interface IUser extends Document {
  name: string;
  email: string;
  password?: string; // absent for OAuth-only accounts
  avatarUrl?: string;
  address?: string;
  phone?: string;
  provider: "credentials" | "google" | "github" | "facebook";
  createdAt: Date;
}

const UserSchema = new Schema<IUser>(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, select: false },
    avatarUrl: { type: String, default: "" },
    address: { type: String, default: "" },
    phone: { type: String, default: "" },
    provider: { type: String, enum: ["credentials", "google", "github", "facebook"], default: "credentials" },
  },
  { timestamps: true }
);

export default models.User || model<IUser>("User", UserSchema);
