import { Router } from "express";
import { createQuiz } from "../controllers/quiz.controlleer.ts";
import { validateBody } from "../middleware/validate.middleware.ts";
import { createQuizSchema } from "../schema/quiz.schema.ts";

const router = Router();

router.post("/", validateBody(createQuizSchema), createQuiz);

export default router;
