import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import rateLimit from "express-rate-limit";
import { pathToFileURL } from "url";
import { errorMiddleware } from "./middleware/error.middleware.js";
import { landingRouter } from "./routes/landing.routes.js";
import { logger } from "./utils/logger.js";

dotenv.config();

export function createApp() {
  const app = express();

  app.use(cors());
  app.use(
    rateLimit({
      windowMs: 60 * 1000,
      max: 20,
      standardHeaders: true,
      legacyHeaders: false
    })
  );
  app.use(express.json({ limit: "1mb" }));

  app.get("/api/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  app.use("/api", landingRouter);
  app.use(errorMiddleware);

  return app;
}

const app = createApp();
const port = Number(process.env.PORT ?? 3001);

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  app.listen(port, () => {
    logger.info("AI Landing Builder backend is running", {
      port
    });
  });
}
