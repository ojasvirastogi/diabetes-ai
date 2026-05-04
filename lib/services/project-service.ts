import { Types } from "mongoose";
import { canAccessProject } from "@/lib/access/rules";
import { connectToDatabase } from "@/lib/db";
import { ProductInstanceModel } from "@/lib/models/product-instance";
import { ProjectModel, type ProjectDocument } from "@/lib/models/project";
import { forbidden, notFound } from "@/lib/services/errors";
import { serializeProductInstance, serializeProject } from "@/lib/services/serializers";
import type { AppUser } from "@/types/domain";

export async function listProjectsForUser(user: AppUser) {
  await connectToDatabase();
  const ids = user.memberships.map((membership) => new Types.ObjectId(membership.projectId));
  const projects = await ProjectModel.find({ _id: { $in: ids } }).sort({ name: 1 }).exec();
  return projects.map(serializeProject);
}

export async function getProjectBySlugForUser(user: AppUser, slug: string) {
  await connectToDatabase();
  const project = await ProjectModel.findOne({ slug }).exec();

  if (!project) {
    throw notFound("Project not found");
  }

  if (!canAccessProject(user, project._id.toString())) {
    throw forbidden("You do not have access to this project");
  }

  return project;
}

export async function getProjectContext(user: AppUser, slug: string) {
  const project = await getProjectBySlugForUser(user, slug);
  const productInstances = await ProductInstanceModel.find({ projectId: project._id })
    .sort({ name: 1 })
    .exec();

  return {
    project: serializeProject(project),
    productInstances: productInstances.map(serializeProductInstance),
    role:
      user.memberships.find((membership) => membership.projectId === project._id.toString())?.role ??
      "member"
  };
}

export function assertProductBelongsToProject(
  project: ProjectDocument,
  productProjectId: Types.ObjectId
) {
  if (project._id.toString() !== productProjectId.toString()) {
    throw forbidden("Product instance is outside this project");
  }
}
