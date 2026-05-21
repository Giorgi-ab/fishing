import { Router } from "express";
import { getLakeForecast, getLakes, smartSearch } from "../controllers/lakeController.js";
import { requireAuth } from "../middleware/auth.js";

const router = Router();

router.get("/", getLakes);
router.get("/smart-search", requireAuth, smartSearch);
router.get("/:id/forecast", getLakeForecast);

export default router;
