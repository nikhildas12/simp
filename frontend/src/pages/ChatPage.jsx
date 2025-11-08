import React, { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router'
import { getStreamToken, ensureStreamUser } from '../lib/api';
import { useQuery } from '@tanstack/react-query';
import useAuthUser from '../hooks/useAuthUser';
import {
  Chat,
  Channel,
  ChannelHeader,
  MessageInput,
  MessageList,
  Thread,
  Window,
} from "stream-chat-react"; 
import { StreamChat } from 'stream-chat';
import toast from 'react-hot-toast';
import ChatLoader from './ChatLoader';
import { LoaderIcon, Video } from "lucide-react";
const STREAM_API_KEY=import.meta.env.VITE_STREAM_API_KEY

const ChatPage = () => {
  const {id:targetUserId}=useParams();
  const navigate = useNavigate();
  const clientRef = useRef(null); // Stable client across renders
  const isConnectingRef = useRef(false);
  const[chatClient,setChatClient]=useState(null);
  const[channel,setChannel]=useState(null);
  const[loading,setLoading]=useState(true);

  const{authUser}=useAuthUser();

  const{data: tokenData, error: tokenError}=useQuery({
    queryKey:["streamToken"],
    queryFn:getStreamToken,
    // Don't call backend token endpoint if Stream is not configured
    enabled: !!authUser && !!STREAM_API_KEY && STREAM_API_KEY !== 'your-stream-api-key'
  })

  useEffect(()=>{
    const initChat=async()=>{
      if(!tokenData?.token || !authUser) return;
      if(isConnectingRef.current) return; // avoid parallel inits

      // Check if API key is configured
      if(!STREAM_API_KEY || STREAM_API_KEY === 'your-stream-api-key'){
        console.error("Stream API key not configured");
        toast.error("Stream Chat is not configured. Please set up Stream API keys.");
        setLoading(false);
        return;
      }

      isConnectingRef.current = true;
      try{
        // Get or init singleton client
        let client = clientRef.current ?? StreamChat.getInstance(STREAM_API_KEY);
        clientRef.current = client;

        // If already connected as another user, disconnect first
        if(client?.userID && client.userID !== authUser._id){
          try{ await client.disconnectUser(); }catch{ /* ignore */ }
        }

        // Prepare user data with all required fields
        const userData = {
          id: authUser._id,
          name: authUser.fullName,
          image: authUser.profilePic || "",
        };

        // If already connected as same user, reuse
        if(client?.userID === authUser._id){
          setChatClient(client);
        } else {
          // Connect user with proper user data
          await client.connectUser(userData, tokenData.token);
          setChatClient(client);
        }

        // Ensure target user exists in Stream
        try{
          if(targetUserId){
            await ensureStreamUser(targetUserId);
            await new Promise(resolve => setTimeout(resolve, 300));
          }
        }catch(e){
          console.error("Failed to ensure target user in Stream", e);
          toast.error("Failed to initialize chat. Please try again.");
          return;
        }

        // Create or get the channel for this conversation
        const channelId=[authUser._id,targetUserId].sort().join("_");
        const filters = { type: 'messaging', members: { $in: [authUser._id] } };
        const channels = await client.queryChannels(filters);
        let currChannel = channels.find(ch => ch.id === channelId);
        
        if (!currChannel) {
          currChannel = client.channel("messaging", channelId, {
            members: [authUser._id, targetUserId],
            name: `Chat between ${authUser.fullName} and user`
          });
          await currChannel.create();
        }
        await currChannel.watch();
        setChannel(currChannel);

      }catch(error){
        console.error("Error initializing chat", error);
        if(error.message && (error.message.includes("api_key not found") || error.message.includes("api_key not valid"))){
          toast.error("Stream Chat API key is invalid. Please check your configuration.");
        } else if(error.message && error.message.includes("don't exist")){
          toast.error("One of the users is not available for chat. Please try again later.");
        } else if(error.message && error.message.includes("GetOrCreateChannel failed")){
          toast.error("Unable to create chat channel. Please try again.");
        } else if(error.message && error.message.includes("token")){
          toast.error("Authentication failed. Please try logging in again.");
        } else if(error.message && error.message.includes("connectUser was called twice")){
          toast.error("Chat was already connected. Retrying...");
        } else {
          toast.error(`Could not connect to chat: ${error.message || "Unknown error"}`);
        }
      }finally{
        setLoading(false);
        isConnectingRef.current = false;
      }
    };
    
    initChat();

    // Cleanup function to disconnect when component unmounts
    return () => {
      const client = clientRef.current;
      if(client){
        client.disconnectUser();
        clientRef.current = null;
      }
    };

  },[tokenData,authUser,targetUserId]);

  // If token request fails with 503 or keys missing, stop loading immediately
  useEffect(() => {
    if(!STREAM_API_KEY || STREAM_API_KEY === 'your-stream-api-key'){
      setLoading(false);
      isConnectingRef.current = false;
      return;
    }
    if(tokenError && tokenError.response?.status === 503){
      setLoading(false);
      isConnectingRef.current = false;
    }
  }, [tokenError]);

  if(loading) return <ChatLoader/>;

  // If Stream is not configured, show a message
  if(!STREAM_API_KEY || STREAM_API_KEY === 'your-stream-api-key' || (tokenError && tokenError.response?.status === 503)){
    return (
      <div className="h-[93vh] flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Stream Chat Not Configured</h2>
          <p className="text-gray-600 mb-4">Please configure Stream API keys to enable chat functionality.</p>
          <p className="text-sm text-gray-500">Contact your administrator to set up Stream Chat integration.</p>
        </div>
      </div>
    );
  }

  if(!chatClient || !channel) return <ChatLoader/>;  

  const handleStartCall = async () => {
    try {
      // Create a unique call ID based on both users
      const callId = [authUser._id, targetUserId].sort().join('_');
      const callUrl = `${window.location.origin}/call/${callId}`;
      
      // Send message with call link
      await channel.sendMessage({
        text: `📹 Video Call: Click to join ${callUrl}`,
        attachments: [
          {
            type: 'video_call',
            title: 'Video Call Invitation',
            text: 'Click the link above to join the video call',
            call_url: callUrl,
          }
        ],
      });
      
      toast.success('Call link sent!');
      
      // Navigate to call page
      navigate(`/call/${callId}`);
    } catch (error) {
      console.error('Error starting call:', error);
      toast.error('Failed to send call link');
    }
  };  

  return <div className="h-[93vh] relative">
    <Chat client={chatClient}>
      <Channel channel={channel}>
        <div className="w-full relative">
          <Window>
            <div className="relative">
              <ChannelHeader/>
              <button
                onClick={handleStartCall}
                className="absolute right-4 top-1/2 -translate-y-1/2 btn btn-circle btn-sm btn-primary"
                title="Send Video Call Link"
              >
                <Video size={20} />
              </button>
            </div>
            <MessageList/>
            <MessageInput/>
          </Window>
        </div>
      </Channel>
    </Chat>
  </div>
}

export default ChatPage
