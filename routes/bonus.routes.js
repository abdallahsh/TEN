import { Router } from "express";
import bonusController from "../controllers/bonus.controller.js";

const bonusRouter = Router();

// Mount bonus routes
bonusRouter.use("/bonus", bonusController);

export default bonusRouter;