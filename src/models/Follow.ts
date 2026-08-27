import { Schema, model, models, type Document, type Types } from "mongoose";

export interface IFollow extends Document {
  user: Types.ObjectId;
  worker: Types.ObjectId;
  createdAt: Date;
}

const FollowSchema = new Schema<IFollow>(
  {
    user: { type: Schema.Types.ObjectId, ref: "User", required: true },
    worker: { type: Schema.Types.ObjectId, ref: "Worker", required: true },
  },
  { timestamps: true }
);

// A user can only follow a given worker once.
FollowSchema.index({ user: 1, worker: 1 }, { unique: true });

export default models.Follow || model<IFollow>("Follow", FollowSchema);
