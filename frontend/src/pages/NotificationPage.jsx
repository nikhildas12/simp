import React from 'react'
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { BellIcon, UserPlus, Check, X, Clock, Users } from 'lucide-react'
import { getFriendRequests, acceptFriendRequest, rejectFriendRequest } from '../lib/api'
import toast from 'react-hot-toast'
import useAuthUser from '../hooks/useAuthUser'

const NotificationPage = () => {
  const { authUser } = useAuthUser()
  const queryClient = useQueryClient()

  // Fetch friend requests
  const { data: friendRequests, isLoading, error } = useQuery({
    queryKey: ['friendRequests'],
    queryFn: getFriendRequests,
    enabled: !!authUser
  })

  // Accept friend request mutation
  const { mutate: acceptRequest, isPending: isAccepting } = useMutation({
    mutationFn: acceptFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] })
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      queryClient.invalidateQueries({ queryKey: ['friends'] })
      toast.success('Friend request accepted!')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to accept request')
    }
  })

  // Reject friend request mutation
  const { mutate: rejectRequest, isPending: isRejecting } = useMutation({
    mutationFn: rejectFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['friendRequests'] })
      queryClient.invalidateQueries({ queryKey: ['authUser'] })
      toast.success('Friend request rejected')
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to reject request')
    }
  })

  const handleAcceptRequest = (requestId) => {
    acceptRequest(requestId)
  }

  const handleRejectRequest = (requestId) => {
    rejectRequest(requestId)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="loading loading-spinner loading-lg"></div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BellIcon className="w-16 h-16 text-base-content opacity-50 mx-auto mb-4" />
          <h2 className="text-xl font-semibold mb-2">Error loading notifications</h2>
          <p className="text-base-content opacity-70">Please try again later</p>
        </div>
      </div>
    )
  }

  const incomingRequests = friendRequests?.incomingReqs || []
  const acceptedRequests = friendRequests?.acceptedReqs || []

  return (
    <div className="min-h-screen bg-base-100">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <BellIcon className="w-8 h-8 text-primary" />
            <h1 className="text-3xl font-bold">Notifications</h1>
          </div>
          <p className="text-base-content opacity-70">
            Manage your friend requests and connections
          </p>
        </div>

        {/* Incoming Friend Requests */}
        <div className="mb-8">
          <div className="flex items-center gap-2 mb-4">
            <UserPlus className="w-5 h-5 text-primary" />
            <h2 className="text-xl font-semibold">Friend Requests</h2>
            {incomingRequests.length > 0 && (
              <span className="badge badge-primary badge-sm">
                {incomingRequests.length}
              </span>
            )}
          </div>

          {incomingRequests.length === 0 ? (
            <div className="card bg-base-200">
              <div className="card-body text-center py-8">
                <UserPlus className="w-12 h-12 text-base-content opacity-50 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">No pending requests</h3>
                <p className="text-base-content opacity-70">
                  You don't have any pending friend requests
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {incomingRequests.map((request) => (
                <div key={request._id} className="card bg-base-200 hover:shadow-md transition-shadow">
                  <div className="card-body p-6">
                    <div className="flex items-center gap-4">
                      {/* Avatar */}
                      <div className="avatar">
                        <div className="w-16 rounded-full">
                          <img 
                            src={request.sender?.profilePic || 'https://avatar.iran.liara.run/public/1.png'} 
                            alt={request.sender?.fullName}
                            onError={(e) => {
                              e.target.src = 'https://avatar.iran.liara.run/public/1.png'
                            }}
                          />
                        </div>
                      </div>

                      {/* User Info */}
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg">{request.sender?.fullName}</h3>
                        <div className="flex flex-wrap gap-2 mt-2">
                          {request.sender?.nativeLanguage && (
                            <span className="badge badge-outline text-xs">
                              Native: {request.sender.nativeLanguage}
                            </span>
                          )}
                          {request.sender?.learningLanguage && (
                            <span className="badge badge-outline text-xs">
                              Learning: {request.sender.learningLanguage}
                            </span>
                          )}
                        </div>
                        <p className="text-sm text-base-content opacity-70 mt-1">
                          Sent {new Date(request.createdAt).toLocaleDateString()}
                        </p>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleAcceptRequest(request.sender._id)}
                          disabled={isAccepting || isRejecting}
                          className="btn btn-primary btn-sm"
                        >
                          {isAccepting ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <>
                              <Check className="w-4 h-4 mr-1" />
                              Accept
                            </>
                          )}
                        </button>
                        <button
                          onClick={() => handleRejectRequest(request.sender._id)}
                          disabled={isAccepting || isRejecting}
                          className="btn btn-error btn-sm"
                        >
                          {isRejecting ? (
                            <span className="loading loading-spinner loading-xs" />
                          ) : (
                            <>
                              <X className="w-4 h-4 mr-1" />
                              Reject
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Accepted Requests */}
        {acceptedRequests.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <Check className="w-5 h-5 text-success" />
              <h2 className="text-xl font-semibold">Recently Accepted</h2>
            </div>

            <div className="space-y-4">
              {acceptedRequests.slice(0, 5).map((request) => (
                <div key={request._id} className="card bg-success/10 border border-success/20">
                  <div className="card-body p-4">
                    <div className="flex items-center gap-3">
                      <div className="avatar">
                        <div className="w-12 rounded-full">
                          <img 
                            src={request.sender?.profilePic || 'https://avatar.iran.liara.run/public/1.png'} 
                            alt={request.sender?.fullName}
                            onError={(e) => {
                              e.target.src = 'https://avatar.iran.liara.run/public/1.png'
                            }}
                          />
                        </div>
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">{request.sender?.fullName}</h4>
                        <p className="text-sm text-success">
                          <Check className="w-4 h-4 inline mr-1" />
                          Accepted your friend request
                        </p>
                      </div>
                      <div className="text-sm text-base-content opacity-70">
                        {new Date(request.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="card bg-base-200">
            <div className="card-body p-4 text-center">
              <Users className="w-8 h-8 text-primary mx-auto mb-2" />
              <h3 className="font-semibold">Total Friends</h3>
              <p className="text-2xl font-bold text-primary">
                {authUser?.friends?.length || 0}
              </p>
            </div>
          </div>

          <div className="card bg-base-200">
            <div className="card-body p-4 text-center">
              <UserPlus className="w-8 h-8 text-secondary mx-auto mb-2" />
              <h3 className="font-semibold">Pending Requests</h3>
              <p className="text-2xl font-bold text-secondary">
                {incomingRequests.length}
              </p>
            </div>
          </div>

          <div className="card bg-base-200">
            <div className="card-body p-4 text-center">
              <Check className="w-8 h-8 text-success mx-auto mb-2" />
              <h3 className="font-semibold">Accepted Today</h3>
              <p className="text-2xl font-bold text-success">
                {acceptedRequests.filter(req => 
                  new Date(req.updatedAt).toDateString() === new Date().toDateString()
                ).length}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default NotificationPage