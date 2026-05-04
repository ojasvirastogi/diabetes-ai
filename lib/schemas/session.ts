import { z } from "zod";
import { objectIdSchema } from "./common";

export const setSessionSchema = z.object({
  userId: objectIdSchema
});
