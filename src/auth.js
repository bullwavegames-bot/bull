// Supabase authentication integration
// This file replaces the previous localStorage mock implementation.
// It uses the Supabase client exported from supabaseClient.js.

import { supabase } from './supabaseClient';

// Register a new user (sign‑up)
export async function registerUser({ username, email, password }) {
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: { data: { username } },
  });
  if (error) {
    console.error('Supabase sign‑up error:', error.message);
    throw error;
  }
  // After successful sign‑up, Supabase automatically logs the user in.
  return data.user;
}

// Login an existing user (sign‑in)
export async function loginUser({ email, password }) {
  const { data, error } = await supabase.auth.signInWithPassword({ email, password });
  if (error) {
    console.error('Supabase sign‑in error:', error.message);
    return null;
  }
  return data.user;
}

// Get the currently logged‑in user (if any)
export async function getCurrentUser() {
  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();
  if (error) {
    console.error('Supabase getUser error:', error.message);
    return null;
  }
  return user
    ? { username: user.user_metadata?.username || user.email, email: user.email }
    : null;
}

// Log out the current user
export async function logoutUser() {
  const { error } = await supabase.auth.signOut();
  if (error) console.error('Supabase signOut error:', error.message);
}