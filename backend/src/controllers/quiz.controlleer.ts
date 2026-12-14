import type { Request, Response } from "express";
import { errorResponse, successResponse } from "../utils/reponse.ts";
import { generateQuizText } from "../services/ai.service.ts";
import { createQuizSchema } from "../schema/quiz.schema.ts";

//
export const createQuiz = async (req: Request, res: Response) => {
  try {
    const { lesson, count } = req.body as createQuizSchema;
    const result = await generateQuizText(lesson, count ?? 5);
    if (result.quiz === "NOT_A_LESSON") {
      return errorResponse(res, "this text is not a lesson");
    }
    successResponse(res, result, "Quiz generated");
  } catch (error) {
    console.error("quiz generation failed", error);
    errorResponse(res, "could not generate the quiz");
  }
};
