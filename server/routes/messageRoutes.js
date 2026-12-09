
import express from "express";

import { protectRoute } from "../middleware/auth.js";

import {
    getMessages,
    getUsersForSideBar,
    markMessageAsSeen,
    sendMessage
} from "../controller/messageController.js";

const messageRouter = express.Router();

// Get all users for sidebar
messageRouter.get(
    "/users",
    protectRoute,
    getUsersForSideBar
);

// Get messages with selected user
messageRouter.get(
    "/:id",
    protectRoute,
    getMessages
);

// Mark a message as seen
messageRouter.put(
    "/mark/:id",
    protectRoute,
    markMessageAsSeen
);

// Send a message
messageRouter.post(
    "/send/:id",
    protectRoute,
    sendMessage
);

export default messageRouter;
