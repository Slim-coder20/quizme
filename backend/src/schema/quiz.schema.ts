import { z } from "zod";

export const createQuizSchema = z.object({
  lesson: z
    .string("lesson must be a string")
    .min(50, "lesson must be at last 50 characters")
    .max(8000, "lesson cannot exceed 8000 characters"),
  count: z
    .number("count must be a number")
    .int()
    .min(1, "at least 1 question")
    .max(10, "at most 10 questions")
    .optional(),
});

export type createQuizSchema = z.infer<typeof createQuizSchema>;
