import { Router } from "express";
import { timberController } from "../controllers/timber.controller.js";
import { auth } from "../middleware/auth.js";
import { h } from "../middleware/errorHandler.js";

const router = Router();

router.get("/dashboard", auth("owner", "manager", "worker"), h(timberController.getDashboard));

router.get("/timber", auth("worker", "manager", "owner"), h(timberController.getTimber));
router.post("/timber/algorithms", auth("worker", "manager", "owner"), h(timberController.runAlgorithms));

router.patch("/timber/:id/min", auth("manager", "owner"), h(timberController.updateMinStock));

export default router;
