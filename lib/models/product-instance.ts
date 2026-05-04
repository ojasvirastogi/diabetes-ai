import { model, models, Schema, Types } from "mongoose";
import type { IntegrationKey, ProductType } from "@/types/domain";

export type ProductInstanceDocument = {
  _id: Types.ObjectId;
  projectId: Types.ObjectId;
  name: string;
  namespace: string;
  productType: ProductType;
  integrations: Record<IntegrationKey, boolean>;
  createdAt: Date;
  updatedAt: Date;
};

const productInstanceSchema = new Schema<ProductInstanceDocument>(
  {
    projectId: { type: Schema.Types.ObjectId, ref: "Project", required: true, index: true },
    name: { type: String, required: true },
    namespace: { type: String, required: true },
    productType: { type: String, enum: ["ai-sales-assistant"], required: true },
    integrations: {
      shopify: { type: Boolean, default: true },
      crm: { type: Boolean, default: true }
    }
  },
  { timestamps: true }
);

productInstanceSchema.index({ projectId: 1, namespace: 1 }, { unique: true });

export const ProductInstanceModel =
  models.ProductInstance ||
  model<ProductInstanceDocument>("ProductInstance", productInstanceSchema);
