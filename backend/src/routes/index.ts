import { Router } from "express";
import { successResponse, errorResponse } from "../utils/reponse.ts";
import quizRoute from "./quiz.route.ts";

const router = Router();

router.get("/health", (req, res) => {
  try {
    return successResponse(
      res,
      { status: "ok" },
      "Quizme API is running smoothly",
    );
  } catch (error) {
    return errorResponse(res, error, "Quizme API health check failed");
  }
});

router.use("/quiz", quizRoute);

export default router;
