import express from "express"
import { protectRoute } from "../middleware/auth.middleware.js";
import { getMyFriends, getRecommendUser, sendFriendRequest, acceptFriendRequest, getFriendRequests,getOutgoingFriendReqs, rejectFriendRequest } from "../controllers/user.controller.js";

 

const router=express.Router();

router.use(protectRoute)

router.get("/", getRecommendUser);
router.get("/friends", getMyFriends);

router.post("/friend-request/:id", sendFriendRequest); 
router.put("/friend-request/:id/accept",acceptFriendRequest);
router.delete("/friend-request/:id", rejectFriendRequest); 
router.get("/friend-request",getFriendRequests  );
router.get("/outgoing-friend-requests",getOutgoingFriendReqs);

export default router;