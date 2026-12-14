import { Router } from "express";
import { successResponse, errorResponse } from "../utils/reponse.ts";

const router = Router();

router.get("/health", (req, res) => {
  try {
    return successResponse(res, { status: "ok" }, "Quizme API is running smoothly");
  } catch (error) {
    return errorResponse(res, error, "Quizme API health check failed");
  }
});

export default router;
