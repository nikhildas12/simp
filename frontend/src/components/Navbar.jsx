import { useMutation, useQueryClient } from '@tanstack/react-query';
import { BellIcon, LogOutIcon, ShipWheelIcon } from 'lucide-react';
import React from 'react'
import { Link, useLocation } from 'react-router-dom';
import ThemeSelector from './ThemeSelector';
import useAuthUser from '../hooks/useAuthUser';
import { logout } from '../lib/api';

const Navbar = () => {
  const { authUser } = useAuthUser();
  const location = useLocation();
  const isChatPage = location.pathname?.startsWith('/chat');
  const queryClient = useQueryClient();

  const { mutate: logoutMutation, isPending: isLoggingOut } = useMutation({
    mutationFn: logout,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['authUser'] }),
  });

  return (
    <nav className="bg-base-200 border-b border-base-300 sticky top-0 z-30 h-16 flex items-center">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 w-full">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center gap-2 px-2">
            <Link to="/" className="flex items-center gap-2.5">
              <ShipWheelIcon className="size-7 sm:size-9 text-primary" />
              <span className="text-2xl sm:text-3xl font-bold font-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
                Simp
              </span>
            </Link>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            {!isChatPage && (
              <Link to="/notifications">
                <button className="btn btn-ghost btn-circle">
                  <BellIcon className="h-6 w-6 text-base-content opacity-70" />
                </button>
              </Link>
            )}
            <ThemeSelector />
            <div className="avatar">
              <div className="w-9 rounded-full">
                <img 
                    src={authUser?.profilePic || 'https://avatar.iran.liara.run/public/1.png'} 
                    alt="User Avatar"
                    onError={(e) => {
                        e.target.src = 'https://avatar.iran.liara.run/public/1.png'
                    }}
                />
              </div>
            </div>
            <button className="btn btn-ghost btn-circle" onClick={() => logoutMutation()} disabled={isLoggingOut}>
              <LogOutIcon className="h-6 w-6 text-base-content opacity-70" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar
