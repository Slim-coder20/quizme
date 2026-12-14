import app from "./app.ts";
import { config } from "./config/index.ts";

const startServer = async () => {
  try {
    app.listen(config.port, () => {
      console.log(`running server http://localhost:${config.port}`);
      console.log(`Environment: ${config.nodeEnv}`);
    });
  } catch (error) {
    console.error("Failed to start server", error);
  }
};

startServer();
