import { Router } from "express";
import { createUser } from "../controllers/user.controller.js";

const userRouter = Router();

userRouter.get("/", (req, res) => {
    res.send({title: "get all users"})
});
userRouter.get("/:id", (red, res) => {
    res.send({ title: "GET a user by id" });
});

userRouter.post("/",createUser);

userRouter.put("/:id", (req, res) => {
    res.send({ title: "UPDATE a user" });
});

userRouter.delete("/:id", (req, res) => {
    res.send({ title: "DELETE a user" });
});

export default userRouter;