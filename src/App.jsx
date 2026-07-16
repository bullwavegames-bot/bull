import React, { useState, useEffect } from 'react';
import SplashScreen from './SplashScreen';
import AuthPage from './AuthPage';
import CasinoApp from './CasinoApp';
import DailySpinOverlay from './features/daily-spin/DailySpinOverlay';
import { getCurrentUser as fetchCurrentUser } from './auth';
import './splash.css';

// Debug: log environment variables (should be defined)
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const [user, setUser] = useState(null);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const path = window.location.pathname.toLowerCase();

  // Run once on mount to fetch the current user from Supabase
  useEffect(() => {
    const checkUser = async () => {
      console.log('Checking current user...');
      try {
        const u = await fetchCurrentUser();
        setUser(u);
        console.log('Fetched user:', u);
      } catch (e) {
        console.error('Error fetching user', e);
        setUser(null);
      } finally {
        setCheckingAuth(false);
        console.log('Auth check complete, checkingAuth set to false');
      }
    };
    checkUser();
  }, []);

  if (showSplash) {
    return <SplashScreen onFinish={() => setShowSplash(false)} />;
  }

  // While awaiting auth status, show nothing (or a loader)
  if (checkingAuth) {
    console.log('Waiting for auth check...');
    return null;
  }

  if (!user) {
    if (path === '/register') {
      console.log('No user logged in, rendering AuthPage. Path:', path);
      return <AuthPage mode="register" />;
    }
    console.log('No user logged in, rendering AuthPage. Path:', path);
    return <AuthPage mode="login" />;
  }

  return (
    <>
      <CasinoApp />
      <DailySpinOverlay user={user} />
    </>
  );
}