import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Users, RefreshCw } from 'lucide-react'
import { getRecommendedUsers,getUserFriends,getOutgoingFriendReqs, sendFriendRequest } from '../lib/api'
import FriendCard from '../components/FriendCard'
import NoFriendsFound from '../components/NoFriendsFound'
import RecommendedUserCard from '../components/RecommendedUserCard'
import { capitalize } from '../lib/utils'
const HomePage = () => {
   const queryClient=useQueryClient();
   const [outgoingRequestIds,setOutgoingRequestIds]=useState(new Set())
   
   const {data:friends=[],isLoading:loadingFriends}=useQuery({
    queryKey:["friends"],
    queryFn:getUserFriends
   })
   
   const {data:recommendedUsers=[],isLoading:loadingRecommended}=useQuery({
    queryKey:["users"],
    queryFn:getRecommendedUsers
   })
   const {data:outgoingFriendReqs}=useQuery({
    queryKey:["outgoingFriendReqs"],
    queryFn:getOutgoingFriendReqs, 
   })
   
   const{mutate:sendRequestMutation,isPending}=useMutation({
    mutationFn:sendFriendRequest,
    onSuccess:()=>{
      queryClient.invalidateQueries({queryKey:["outgoingFriendReqs"]})
      // Show success message
      console.log("Friend request sent successfully!")
    },
    onError:(error)=>{
      console.error("Failed to send friend request:", error)
    }
   })

   const handleRefresh = () => {
    queryClient.invalidateQueries({queryKey:["friends"]})
    queryClient.invalidateQueries({queryKey:["users"]})
    queryClient.invalidateQueries({queryKey:["outgoingFriendReqs"]})
   }

   useEffect(()=>{
   const outgoingIds=new Set()
   if(outgoingFriendReqs && outgoingFriendReqs.length>0){
    outgoingFriendReqs.forEach((req)=>{
      outgoingIds.add(req.recipient._id)
    })
    setOutgoingRequestIds(outgoingIds)
   }   
   },[outgoingFriendReqs])
   

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">Language Exchange Hub</h1>
            <p className="text-gray-600 mt-2">Connect with language learners worldwide</p>
          </div>
          <div className="flex gap-2">
            <button 
              onClick={handleRefresh}
              className="btn btn-outline btn-sm"
            >
              <RefreshCw className="w-4 h-4 mr-2" />
              Refresh
            </button>
            <Link to="/notifications" className="btn btn-outline btn-sm">
              <Users className="mr-2 size-4"/>
              Friend Requests
            </Link>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Your Friends</h2>
        </div>
        {loadingFriends?(
          <div className="flex justify-center py-12">
            <span className="loading loading-spinner loading-lg"/>
            
          </div> 

        ):friends.length===0?(
          <NoFriendsFound/>
        ):(
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {friends.map((friend)=>(
              <FriendCard key={friend._id} friend={friend}/>
            ))}
          </div>
        )}
        <section>
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">Meet New Learners</h2>
                <p className="opacity-70">
                  Discover perfect language exchange partners based on your profile
                </p>
              </div>
            </div>
          </div>
          
          {loadingRecommended ? (
            <div className="flex justify-center py-12">
              <span className="loading loading-spinner loading-lg"/>
            </div>
          ) : recommendedUsers.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🌍</div>
              <h3 className="text-xl font-semibold mb-2">No recommendations available</h3>
              <p className="text-gray-500">Complete your profile to get personalized recommendations</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {recommendedUsers.map((user) => (
                <RecommendedUserCard 
                  key={user._id} 
                  user={user} 
                  onSendRequest={sendRequestMutation}
                  isPending={isPending}
                  hasRequested={outgoingRequestIds.has(user._id)}
                />
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
 
 export default HomePage
 