// Ce fichier va contenir les reponses standardisées pour les requêtes HTTP. Cela permet de centraliser la gestion des réponses et d'assurer une cohérence dans la manière dont les réponses sont envoyées aux clients.
import type { Response } from "express";

export const successResponse = (res: Response, data: any, message: string = "Success") => {
  return res.status(200).json({
    status: "success",
    message,
    data,
  });
};

export const errorResponse = (res: Response, error: any, message: string = "Bad Request") => {
  return res.status(500).json({
    status: "error",
    message,
    error,
  });
};
