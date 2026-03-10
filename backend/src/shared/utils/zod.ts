import type { ZodType } from "zod";

export function validateWithSchema<T>(schema: ZodType<T>, data: unknown): T {
  return schema.parse(data);
}
