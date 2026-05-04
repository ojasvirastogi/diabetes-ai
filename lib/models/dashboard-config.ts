import { model, models, Schema, Types } from "mongoose";
import type { DashboardSectionConfig } from "@/types/domain";

export type DashboardConfigDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  title: string;
  sections: DashboardSectionConfig[];
  createdAt: Date;
  updatedAt: Date;
};

const dashboardWidgetSchema = new Schema(
  {
    id: { type: String, required: true },
    type: {
      type: String,
      enum: ["metric", "integration-status", "insight-list", "recent-conversations"],
      required: true
    },
    label: { type: String, required: true },
    metric: {
      type: String,
      enum: ["conversations", "messages", "members", "activeIntegrations"],
      required: false
    },
    span: { type: String, enum: ["single", "wide"], default: "single" },
    items: { type: [String], default: undefined }
  },
  { _id: false }
);

const dashboardSectionSchema = new Schema(
  {
    id: { type: String, required: true },
    title: { type: String, required: true },
    description: { type: String, required: false },
    widgets: { type: [dashboardWidgetSchema], default: [] }
  },
  { _id: false }
);

const dashboardConfigSchema = new Schema<DashboardConfigDocument>(
  {
    projectId: {
      type: Schema.Types.ObjectId,
      ref: "Project",
      required: true,
      unique: true,
      index: true
    },
    title: { type: String, required: true },
    sections: { type: [dashboardSectionSchema], default: [] }
  },
  { timestamps: true }
);

export const DashboardConfigModel =
  models.DashboardConfig ||
  model<DashboardConfigDocument>("DashboardConfig", dashboardConfigSchema);
