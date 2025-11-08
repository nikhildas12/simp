import React, { useEffect } from 'react'
import HomePage from './pages/HomePage'
import { Route, Routes, Navigate } from 'react-router-dom'
import SignUpPage from './pages/SignUpPage'
import LoginPage from './pages/LoginPage'
import NotificationPage from './pages/NotificationPage'
import ChatPage from './pages/ChatPage'
import OnboardingPage from './pages/OnboardingPage'
import CallPage from './pages/CallPage'
import PageLoader from './components/PageLoader'
import { Toaster } from "react-hot-toast";
 import Layout from './components/Layout' 
 import { useThemeStore } from './store/useThemeStore'
import useAuthUser from './hooks/useAuthUser'
const App = () => {
  const {isLoading, authUser, error} = useAuthUser();
  const {theme }=useThemeStore();
  const isAuthenticated = Boolean(authUser);
  const isOnboarded = authUser?.isOnboarded;

  // Apply theme to document root
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Show loading spinner while checking authentication
  if (isLoading) return <PageLoader/>;

  // Debug: Show error if there's an authentication error
  if (error) {
    console.log('Auth error:', error);
  }

  return (
    <div className='h-screen' data-theme={theme}>
      <Routes>
        <Route path="/" element={
          isAuthenticated && isOnboarded ? (
           
           <Layout showSidebar={true}>
             <HomePage/>
           </Layout>
            
          ) : isAuthenticated ? (
            <Navigate to="/onboarding" replace/>
          ) : (
            <Navigate to="/login" replace/>
          )
        }/> 
        <Route path="/signup" element={!isAuthenticated?<SignUpPage/>:<Navigate to={isOnboarded?"/":"/onboarding"}/>
        }/>
        <Route path="/login" element={!isAuthenticated?<LoginPage/>:<Navigate to={isOnboarded?"/":"/onboarding"}/>
        }/>
        <Route path="/onboarding" element={isAuthenticated?(
          !isOnboarded?(
            <OnboardingPage/>
          ):(
            <Navigate to="/"/>
          )
        ): (
          <Navigate to="/login"/>
        )}
        />
        <Route path="/notifications" element={
          isAuthenticated && isOnboarded ? (
            <Layout showSidebar={true}>
              <NotificationPage/>
            </Layout>
          ) : isAuthenticated ? (
            <Navigate to="/onboarding" replace/>
          ) : (
            <Navigate to="/login" replace/>
          )
        }/>
        <Route path="/friends" element={
          isAuthenticated && isOnboarded ? (
            <Layout showSidebar={true}>
              <HomePage/>
            </Layout>
          ) : isAuthenticated ? (
            <Navigate to="/onboarding" replace/>
          ) : (
            <Navigate to="/login" replace/>
          )
        }/>
        <Route path="/call/:id" element={
          isAuthenticated && isOnboarded ?(
            <CallPage/>
          )   :(
            <Navigate to={!isAuthenticated?"/login": "/onboarding"}/>
          ) 
        }/>
        <Route path="/chat/:id" element={
       isAuthenticated && isOnboarded?(
        <Layout showSidebar={false}>
          <ChatPage/>

        </Layout>
       ):(
        <Navigate to={!isAuthenticated?"/login":"/isOnboarding"}/>
       )
      
      }/>
        <Route path="*" element={
          <div className="p-8 text-center">
            <h1 className="text-2xl font-bold">404 - Page Not Found</h1>
          </div>
        }/>
      </Routes>
      <Toaster/>
    </div>
  );
}
  
 export default App
 