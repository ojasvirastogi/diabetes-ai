import { model, models, Schema, Types } from "mongoose";

export type ProjectDocument = {
  _id: Types.ObjectId;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
};

const projectSchema = new Schema<ProjectDocument>(
  {
    name: { type: String, required: true },
    slug: { type: String, required: true, unique: true, index: true }
  },
  { timestamps: true }
);

export const ProjectModel =
  models.Project || model<ProjectDocument>("Project", projectSchema);
