import React from 'react'
import { useQuery } from '@tanstack/react-query';
import { getAuthUser } from '../lib/api';

const useAuthUser = () => {
    const authUser = useQuery({
        queryKey: ["authUser"],
        queryFn: getAuthUser, 
        retry: false,
        refetchOnWindowFocus: false,
        staleTime: 5 * 60 * 1000, // 5 minutes
    }); 
    
    // If there's a network error (backend not running), treat as not authenticated
    const isNetworkError = authUser.error?.code === 'ERR_NETWORK' || 
                          authUser.error?.message?.includes('ERR_CONNECTION_REFUSED');
    
    return {
        isLoading: authUser.isLoading && !isNetworkError,
        authUser: isNetworkError ? null : authUser.data?.user,
        error: authUser.error
    }    
}

export default useAuthUser
