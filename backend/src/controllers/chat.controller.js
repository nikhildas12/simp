import { generateStreamToken, ensureUserExists } from "../lib/stream.js";
import User from "../models/User.js";

 export async function getStreamToken(req,res){
    try{
    // Ensure the current user exists in Stream Chat
    const userData = {
      id: req.user._id.toString(),
      name: req.user.fullName || "User",
      image: req.user.profilePic || ""
    };
    
    console.log(`Ensuring user exists in Stream: ${userData.id}`);
    
    // Ensure user exists in Stream (this will create or update the user)
    const userCreated = await ensureUserExists(userData);
    
    if (!userCreated) {
        console.error(`Failed to create user in Stream: ${userData.id}`);
        return res.status(500).json({message:"Failed to initialize user in Stream. Please try again."});
    }
    
    // Generate the Stream token
    const token=generateStreamToken(req.user._id.toString());
    if(!token) {
        return res.status(503).json({message:"Stream Chat is not configured. Please contact your administrator."}); 
    }
    
    console.log(`Successfully generated token for user: ${userData.id}`);
    res.status(200).json({token});
    }catch(error){
  console.log("Error in getStreamToken controller",error.message);
  console.error(error);
  res.status(500).json({message:"Internal Server Error"}); 
    }
}

// Ensure a specific user (by id) exists in Stream
export async function ensureTargetUser(req, res) {
    try {
        const { userId } = req.params;
        console.log(`Ensuring target user in Stream: ${userId}`);
        
        const user = await User.findById(userId).select("_id fullName profilePic");
        if (!user) {
            console.log(`User not found in database: ${userId}`);
            return res.status(404).json({ message: "User not found" });
        }

        const userData = {
            id: user._id.toString(),
            name: user.fullName || "User",
            image: user.profilePic || ""
        };

        console.log(`Upserting user to Stream: ${userData.id}, name: ${userData.name}`);
        const success = await ensureUserExists(userData);
        
        if (success) {
            console.log(`Successfully ensured target user in Stream: ${userData.id}`);
            return res.status(200).json({ success: true, userId: userData.id });
        } else {
            console.log(`Failed to ensure target user in Stream: ${userData.id}`);
            return res.status(500).json({ message: "Failed to create user in Stream" });
        }
    } catch (error) {
        console.error("Error ensuring target user in Stream:", error.message);
        console.error(error);
        return res.status(500).json({ message: "Internal Server Error" });
    }
}

 export async function syncAllUsersToStream(req,res){
    try{
      const users = await User.find({}).select('_id fullName profilePic');
      
      const streamUsers = users.map(user => ({
        id: user._id.toString(),
        name: user.fullName,
        image: user.profilePic || ""
      }));
      
      // Import the stream client to upsert all users
      const { StreamChat } = await import("stream-chat");
      const apiKey = process.env.STREAM_API_KEY;
      const apiSecret = process.env.STREAM_API_SECRET;
      
      if(!apiKey || !apiSecret) {
        return res.status(503).json({message:"Stream Chat is not configured."});
      }
      
      const streamClient = StreamChat.getInstance(apiKey, apiSecret);
      await streamClient.upsertUsers(streamUsers);
      
      res.status(200).json({
        success: true,
        message: `Synced ${streamUsers.length} users to Stream Chat`,
        users: streamUsers
      });
    }catch(error){
      console.log("Error syncing users to Stream:", error.message);
      res.status(500).json({message:"Internal Server Error"}); 
    }
 }