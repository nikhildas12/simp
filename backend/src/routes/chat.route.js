import express from "express";
import { protectRoute } from "../middleware/auth.middleware.js";
import { getStreamToken, syncAllUsersToStream, ensureTargetUser } from "../controllers/chat.controller.js";
const router=express.Router();
router.get("/token",protectRoute,getStreamToken);
router.post("/sync-users",protectRoute,syncAllUsersToStream);
router.post("/ensure/:userId",protectRoute,ensureTargetUser);
export default router; 