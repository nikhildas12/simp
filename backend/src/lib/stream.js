import {StreamChat} from "stream-chat";
import "dotenv/config";

const apiKey=process.env.STREAM_API_KEY;
const apiSecret=process.env.STREAM_API_SECRET;

let streamClient = null;

if(!apiKey || !apiSecret || apiKey === 'your-stream-api-key' || apiSecret === 'your-actual-secret-here'){
    console.warn("Stream API key or secret is missing or invalid. Stream features will be disabled.");
} else {
    try {
        streamClient=StreamChat.getInstance(apiKey,apiSecret);
        console.log("Stream client initialized successfully");
    } catch (error) {
        console.error("Failed to initialize Stream client:", error);
        streamClient = null;
    }
}
export const createStreamUser=async(userData)=>{
 if(!streamClient) {
    console.warn("Stream client not initialized. Skipping user creation.");
    return;
 }
 try{
    // Ensure all required fields are present
    const userToCreate = {
      id: userData.id,
      name: userData.name || "User",
      image: userData.image || "",
      role: "user"
    };
    await streamClient.upsertUsers([userToCreate]);
    console.log(`Created Stream user: ${userToCreate.id}`);
 }catch(error){
    console.error("Error upserting Stream user:",error);
    console.error("Error details:", error.message);
 }   
};
export const upsertStreamUser = async (userData) => {
  if(!streamClient) {
    console.warn("Stream client not initialized. Skipping user update.");
    return;
  }
  try {
    // Ensure all required fields are present
    const userToUpsert = {
      id: userData.id,
      name: userData.name || "User",
      image: userData.image || "",
      role: "user"
    };
    await streamClient.upsertUsers([userToUpsert]);
    console.log(`Upserted Stream user: ${userToUpsert.id}`);
  } catch (error) {
    console.error("Error upserting Stream user:", error);
    console.error("Error details:", error.message);
  }
};
export const generateStreamToken=(userId)=>{
 if(!streamClient) {
    console.warn("Stream client not initialized. Cannot generate token.");
    return null;
 }
  try{
    const userIdStr=userId.toString();
    // Generate token for both chat and video (Stream uses same token)
    return streamClient.createToken(userIdStr);
  }catch(error){
  console.error("Error generating Stream token",error);
  return null;
  }
};

// Generate Stream Video token (same as chat token)
export const generateStreamVideoToken = (userId) => {
  if (!streamClient) {
    console.warn("Stream client not initialized. Cannot generate video token.");
    return null;
  }
  try {
    const userIdStr = userId.toString();
    // Stream uses the same authentication mechanism for chat and video
    return streamClient.createToken(userIdStr);
  } catch (error) {
    console.error("Error generating Stream Video token:", error);
    return null;
  }
};

export const ensureUserExists = async (userData) => {
  if(!streamClient) {
    console.warn("Stream client not initialized. Cannot ensure user exists.");
    console.warn(`API Key: ${apiKey ? 'present' : 'missing'}, API Secret: ${apiSecret ? 'present' : 'missing'}`);
    return false;
  }
  try {
    // Ensure all required fields are present
    const userToUpsert = {
      id: userData.id,
      name: userData.name || "User",
      image: userData.image || "",
      role: "user"
    };
    
    console.log(`Attempting to upsert user to Stream:`, userToUpsert);
    const response = await streamClient.upsertUsers([userToUpsert]);
    console.log(`Successfully upserted user to Stream: ${userToUpsert.id}`);
    return true;
  } catch (error) {
    console.error("Error ensuring user exists in Stream:", error);
    console.error("Error details:", error.message);
    if (error.response) {
      console.error("Error response:", error.response.data);
    }
    return false;
  }
};