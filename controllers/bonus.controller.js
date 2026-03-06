import { Router } from "express";
import User from "../models/user.model.js";
import { getUserBonusStatus } from "../services/bonus.service.js";

const bonusRouter = Router();

// Get user bonus history
bonusRouter.get("/user/:telegramId", async (req, res, next) => {
    try {
        const { telegramId } = req.params;

        const user = await User.findOne({ telegramId: parseInt(telegramId) })
            .select('telegramId name bonus bonusHistory');

        if (!user) {
            return res.status(404).json({ message: "User not found" });
        }

        res.status(200).json({
            success: true,
            user: {
                telegramId: user.telegramId,
                name: user.name,
                totalBonusDays: user.bonus,
                bonusHistory: user.bonusHistory
            }
        });
    } catch (error) {
        next(error);
    }
});

export default bonusRouter;