import React, { useState } from 'react';
import { registerUser, loginUser } from './auth';

const Eye = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
    <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6Z"/>
    <circle cx="12" cy="12" r="2.6"/>
  </svg>
);

export default function AuthPage({ mode }) {
  const isRegister = mode === 'register';
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const submit = async (e) => {
    e.preventDefault();

    const formData = new FormData(e.target);
    const payload = isRegister
      ? {
          username: formData.get('username'),
          email: formData.get('email'),
          password: formData.get('password'),
        }
      : {
          email: formData.get('email'),
          password: formData.get('password'),
        };

    setIsSubmitting(true);

    setTimeout(async () => {
      if (isRegister) {
        try {
          await registerUser(payload);
        } catch (err) {
          alert('Sign‑up failed: ' + err.message);
          setIsSubmitting(false);
          return;
        }
        window.location.href = '/';
        return;
      }

      const user = await loginUser(payload);
      if (user) {
        window.location.href = '/';
      } else {
        alert('Invalid email or password.');
        setIsSubmitting(false);
      }
    }, 400);
  };

  return (
    <div className="auth-shell">
      <div className="auth-orb auth-orb-one" />
      <div className="auth-orb auth-orb-two" />

      <button className="auth-brand" onClick={() => window.location.href = '/'}>
        <span className="auth-brand-dot" /> BULLWAVE
      </button>

      <main className="auth-card">
        <div className="auth-kicker">BULLWAVE CASINO</div>
        <h1>{isRegister ? 'Create your account' : 'Welcome back'}</h1>
        <p className="auth-subtitle">
          {isRegister
            ? 'Join Bullwave and access the complete Originals lobby.'
            : 'Sign in to continue playing Bullwave Originals.'}
        </p>

        <form onSubmit={submit}>
          {isRegister && (
            <label className="auth-field">
              <span>Username</span>
              <input name="username" required placeholder="Choose a username" autoComplete="username" />
            </label>
          )}

          <label className="auth-field">
            <span>Email</span>
            <input name="email" required type="email" placeholder="you@example.com" autoComplete="email" />
          </label>

          <label className="auth-field">
            <span>Password</span>
            <div className="password-wrap">
              <input
                name="password"
                required
                minLength="6"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                autoComplete={isRegister ? 'new-password' : 'current-password'}
              />
              <button type="button" className="eye-btn" onClick={() => setShowPassword(v => !v)} aria-label="Toggle password visibility">
                <Eye />
              </button>
            </div>
          </label>

          {!isRegister && (
            <div className="auth-options">
              <label className="remember"><input type="checkbox" /> Remember me</label>
              <button type="button" className="text-btn">Forgot password?</button>
            </div>
          )}

          {isRegister && (
            <label className="terms">
              <input required type="checkbox" />
              <span>I confirm I am eligible to use this demo and agree to the Terms & Privacy Policy.</span>
            </label>
          )}

          <button className="auth-submit" type="submit" disabled={isSubmitting}>
            {isSubmitting ? 'Please wait…' : isRegister ? 'Create account' : 'Login'}
          </button>

          {!isRegister && (
            <p className="auth-demo-hint">
              Demo account: <b>tester12@gmail.com</b> / <b>tester@2026</b>
            </p>
          )}
        </form>

        <div className="auth-divider"><span>OR</span></div>
        <button className="social-auth" type="button">
          <span className="google-g">G</span> Continue with Google
        </button>

        <p className="auth-switch">
          {isRegister ? 'Already have an account?' : "Don't have an account?"}
          <button onClick={() => window.location.href = isRegister ? '/login' : '/register'}>
            {isRegister ? 'Login' : 'Register'}
          </button>
        </p>
      </main>

      <p className="auth-footer">© 2026 Bullwave · Demo credits only</p>
    </div>
  );
}