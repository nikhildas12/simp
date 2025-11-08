import { useQuery } from '@tanstack/react-query';
import React, { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom';
import useAuthUser from '../hooks/useAuthUser';
import { getStreamToken } from '../lib/api';
import PageLoader from '../components/PageLoader';
import { toast } from 'react-hot-toast';
import { useThemeStore } from '../store/useThemeStore';

import {
  StreamVideo,
  StreamVideoClient,
  StreamCall,
  CallControls,
  SpeakerLayout,
  StreamTheme,
  CallingState,
  useCallStateHooks,
  ParticipantView,
  RingingCall,
  useCall,
} from "@stream-io/video-react-sdk"
import "@stream-io/video-react-sdk/dist/css/styles.css";

const STREAM_API_KEY = import.meta.env.VITE_STREAM_API_KEY;
const CallPage = () => {
  const { id: callId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);
  const [initError, setInitError] = useState(null);
  const navigate = useNavigate();
  const { theme } = useThemeStore();

  const { authUser, isLoading } = useAuthUser();
  const { data: tokenData } = useQuery({
    queryKey: ["streamToken"],
    queryFn: getStreamToken,
    enabled: !!authUser,
  });
  useEffect(() => {
    const initCall = async () => {
      if (!tokenData?.token || !authUser || !callId) return;
      
      try {
        console.log("Initializing Stream Video client...");
        
        if (!STREAM_API_KEY) {
          throw new Error("Stream API key is missing");
        }

        const user = {
          id: authUser._id,
          name: authUser.fullName,
          image: authUser.profilePic,
        };
        
        const videoClient = new StreamVideoClient({
          apiKey: STREAM_API_KEY,
          user,
          token: tokenData.token,
        });
        
        setClient(videoClient);
        
        // Get or create the call
        const callInstance = videoClient.call("default", callId);
        
        // Get user IDs from callId
        const userIds = callId.split('_');
        const otherUserId = userIds.find(id => id !== authUser._id);
        
        console.log("Joining call...");
        
        // Enable camera and microphone
        try {
          await callInstance.camera.enable();
          await callInstance.microphone.enable();
        } catch (permError) {
          console.warn("Permission denied or device not available:", permError);
          toast.error("Camera/microphone access denied. Please allow permissions.");
        }
        
        // Join or create the call
        await callInstance.join({ create: true });
        
        console.log("Joined call successfully");
        setCall(callInstance);
        
      } catch (error) {
        console.error("Error initializing call:", error);
        setInitError(error);
        toast.error("Could not join the call. Please try again.");
      } finally {
        setIsConnecting(false);
      }
    };
    
    initCall();
    
    // Cleanup function
    return () => {
      if (call) {
        call.leave().catch(console.error);
      }
      if (client) {
        client.disconnectUser().catch(console.error);
      }
    };
  }, [tokenData, authUser, callId]);
  if (isLoading || isConnecting) return <PageLoader />; 

  if (initError) {
    return (
      <div className="h-screen flex items-center justify-center" data-theme={theme}>
        <div className="text-center p-8 bg-base-100 rounded-lg shadow-xl">
          <p className="mb-4 text-lg">Failed to initialize the call.</p>
          <p className="mb-6 text-sm text-base-content/70">{initError.message}</p>
          <div className="flex gap-4 justify-center">
            <button
              className="px-6 py-2 rounded bg-primary text-primary-content hover:bg-primary-focus"
              onClick={() => window.location.reload()}
            >
              Retry
            </button>
            <button
              className="px-6 py-2 rounded bg-base-300 hover:bg-base-200"
              onClick={() => navigate('/')}
            >
              Go Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen w-screen bg-base-100 overflow-hidden" data-theme={theme}>
      {client && call ? (
        <StreamVideo client={client}>
          <StreamCall call={call}>
            <CallContent />
          </StreamCall>
        </StreamVideo>
      ) : (
        <div className="flex items-center justify-center h-full">
          <p className="text-base-content">Initializing call...</p>
        </div>
      )}
    </div>
  );
};
const CallContent = () => {
  const { useCallCallingState } = useCallStateHooks();
  const callingState = useCallCallingState();
  const navigate = useNavigate();

  useEffect(() => {
    if (callingState === CallingState.LEFT) {
      navigate("/");
    }
  }, [callingState, navigate]);

  if (callingState === CallingState.LEFT) {
    return null;
  }

  // Show active call UI
  return (
    <StreamTheme style={{ height: '100vh', width: '100vw' }}>
      <div className="str-video__call-layout">
        <SpeakerLayout participantsBarPosition="bottom" />
        <CallControls onLeave={() => navigate('/')} />
      </div>
    </StreamTheme>
  );
};

export default CallPage
