import { z } from "zod";

export const downloadLimit = Number.parseInt(process.env.DEFAULT_LIMIT ?? "5000") ?? 5000;

export const RequestPayloadSchema = z.object({
  text: z.string(),
  prompt: z.string().optional(),
});

// Make sure TypeScript treats the fields as optional with defaults
export type RequestPayload = {
  text: string;
  prompt?: string;
};
