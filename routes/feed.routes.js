import { Router } from "express";

import { createFeed, getFeeds, activateFeed } from "../controllers/feed.controller.js";


const feedRouter = Router();

feedRouter.get("/", getFeeds);

// feedRouter.get("/:id", (req, res) => {
//     res.send({ title: "GET a subscription" });
// });

feedRouter.post("/", createFeed);     

// Activate a feed
feedRouter.put("/:id/activate", activateFeed);

// Add update route
feedRouter.put("/:id", async (req, res, next) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const telegramId = updateData.telegramId;

        if (!telegramId) {
            return res.status(400).json({
                message: 'Telegram ID is missing. Please try again or contact support'
            });
        }

        const feed = await updateFeed(id, updateData, telegramId);
        
        res.status(200).json({
            message: "Feed updated successfully",
            feed
        });
    } catch (error) {
        next(error);
    }
});

// feedRouter.delete("/:id", (req, res) => {
//     res.send({ title: "DELETE a subscription" });
// });     

// feedRouter.get("/user/:id", authrize, getUserSubscriptions);     

// feedRouter.put("/:id/cancel", (req, res) => {
//     res.send({ title: "cancel a subscription for a user" });
// });     



export default feedRouter;

