
import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";
export async function getRecommendUser(req,res){
    try{
    const currentUserId=req.user._id;
    const currentUser=req.user;

    const recommendUsers=await User.find({
        $and:[
            {_id:{$ne:currentUserId}},
            {_id:{$nin:currentUser.friends}},
            {isOnboarded:true} 
        ]
    }).select("fullName profilePic nativeLanguage learningLanguage").limit(10);
    
    res.status(200).json(recommendUsers);

    }catch(error){
console.log("Error in getRecommendUsers controller",error.message);
res.status(500).json({message:"Internal Server Error"});
    }
}

export async function getMyFriends(req,res){
    try{
   const user=await User.findById(req.user._id).select("friends").populate("friends","fullName profilePic nativeLanguage learningLanguage");
   res.status(200).json(user.friends);
    }catch(error){
        console.log("Error in getMyFriends controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}

export async function sendFriendRequest(req,res){
    try{
        const {id} = req.params;
        const currentUserId = req.user._id;
        
        if(currentUserId.toString() === id){
            return res.status(400).json({message: "Cannot send friend request to yourself"});
        }
        
        const targetUser = await User.findById(id);
        if(!targetUser){
            return res.status(404).json({message: "User not found"});
        }
        
        // Check if already friends
        const currentUser = await User.findById(currentUserId);
        if(currentUser.friends.includes(id)){
            return res.status(400).json({message: "Already friends"});
        }
        
        // Check if friend request already exists
        const existingRequest = await FriendRequest.findOne({
            $or: [
                { sender: currentUserId, recipient: id, status: "pending" },
                { sender: id, recipient: currentUserId, status: "pending" }
            ]
        });
        
        if(existingRequest){
            return res.status(400).json({message: "Friend request already exists"});
        }
        
        // Create friend request
        const friendRequest = await FriendRequest.create({
            sender: currentUserId,
            recipient: id,
            status: "pending"
        });
        
        res.status(200).json({success: true, message: "Friend request sent successfully"});
        
    }catch(error){
        console.log("Error in sendFriendRequest controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}
export async function acceptFriendRequest(req,res){
    try{
        const {id} = req.params;
        const currentUserId = req.user._id;
        
        if(currentUserId.toString() === id){
            return res.status(400).json({message: "Cannot accept friend request from yourself"});
        }
        
        const targetUser = await User.findById(id);
        if(!targetUser){
            return res.status(404).json({message: "User not found"});
        }
        
        // Check if already friends
        const currentUser = await User.findById(currentUserId);
        if(currentUser.friends.includes(id)){
            return res.status(400).json({message: "Already friends"});
        }
        
        // Find and update the friend request
        const friendRequest = await FriendRequest.findOneAndUpdate(
            {
                sender: id,
                recipient: currentUserId,
                status: "pending"
            },
            { status: "accepted" },
            { new: true }
        );
        
        if(!friendRequest){
            return res.status(404).json({message: "Friend request not found"});
        }
        
        // Add both users to each other's friends array
        await User.findByIdAndUpdate(currentUserId, {
            $addToSet: {friends: id}
        });
        
        await User.findByIdAndUpdate(id, {
            $addToSet: {friends: currentUserId}
        });
        
        res.status(200).json({success: true, message: "Friend request accepted successfully"});
        
    }catch(error){
        console.log("Error in acceptFriendRequest controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
} 


export async function getFriendRequests(req,res){
    try{
    const incomingReqs=await FriendRequest.find({
        recipient:req.user._id,
        status:"pending",

    }).populate("sender","fullName profilePic nativeLanguage learningLanguage");

   const acceptedReqs=await FriendRequest.find({
    recipient:req.user._id,
    status:"accepted",

}).populate("recipient","fullName profilePic nativeLanguage learningLanguage");

res.status(200).json({incomingReqs,acceptedReqs});
    }catch(error){
   console.log("Error in getPendingRequests controller",error.message);
   res.status(500).json({message:"Internal Server Error"});
   
    }
}

export async function getOutgoingFriendReqs(req,res){
    try{
   const outgoingRequests=await FriendRequest.find({
    sender:req.user._id,
    status:"pending",

   }).populate("recipient","fullName profilePic nativeLanguage learningLanguage");
   res.status(200).json(outgoingRequests);
    }catch(error){
        console.log("Error in getoutgoingRequests controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
        
    }
}

export async function rejectFriendRequest(req,res){
    try{
        const {id} = req.params;
        const currentUserId = req.user._id;
        
        // Find and delete the friend request
        const friendRequest = await FriendRequest.findOneAndDelete({
            sender: id,
            recipient: currentUserId,
            status: "pending"
        });
        
        if(!friendRequest){
            return res.status(404).json({message: "Friend request not found"});
        }
        
        res.status(200).json({success: true, message: "Friend request rejected successfully"});
        
    }catch(error){
        console.log("Error in rejectFriendRequest controller",error.message);
        res.status(500).json({message:"Internal Server Error"});
    }
}
 