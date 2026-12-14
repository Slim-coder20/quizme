import type { Request, Response, NextFunction } from "express";
import { errorResponse } from "../utils/reponse.ts";

export const validateBody = <T>(schema: any) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    try {
      const result = schema.safeParse(req.body);
      if (!result.success) {
        res.status(400).json({
          status: "error",
          message: "Validation failed",
          error: formatZodErrors(result.error),
        });
        return;
      }
      req.body = result.data as T;
      next();
    } catch (error) {
      errorResponse(res, "validation error");
    }
  };
};
function formatZodErrors(error: any) {
  return error.issues.map((err: any) => {
    return {
      field: err.path.join("."),
      message: err.message,
    };
  });
}
