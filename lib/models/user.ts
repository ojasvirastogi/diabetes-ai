import { model, models, Schema, Types } from "mongoose";
import type { ProjectRole } from "@/types/domain";

export type UserDocument = {
  _id: Types.ObjectId;
  name: string;
  email: string;
  memberships: {
    projectId: Types.ObjectId;
    role: ProjectRole;
  }[];
  createdAt: Date;
  updatedAt: Date;
};

const membershipSchema = new Schema(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true },
    role: { type: String, enum: ["admin", "member"], required: true }
  },
  { _id: false }
);

const userSchema = new Schema<UserDocument>(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, index: true },
    memberships: { type: [membershipSchema], default: [] }
  },
  { timestamps: true }
);

export const UserModel = models.User || model<UserDocument>("User", userSchema);
