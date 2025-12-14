import React, { useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import './App.css';

function App() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [verificationCode, setVerificationCode] = useState('');
  const [show2FA, setShow2FA] = useState(false);
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [error, setError] = useState('');

  const loginMutation = useMutation({
    mutationFn: async (credentials) => {
      const response = await fetch('/api/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(credentials),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Login failed');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      if (data.requires2FA) {
        setShow2FA(true);
      } else {
        setIsLoggedIn(true);
      }
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const verify2FAMutation = useMutation({
    mutationFn: async (codeData) => {
      const response = await fetch('/api/verify-2fa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(codeData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Verification failed');
      }
      
      return response.json();
    },
    onSuccess: () => {
      setIsLoggedIn(true);
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const resendCodeMutation = useMutation({
    mutationFn: async (userData) => {
      const response = await fetch('/api/resend-code', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(userData),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to resend code');
      }
      
      return response.json();
    },
    onSuccess: (data) => {
      alert(`A new verification code has been sent to your mobile device. (Mock code: ${data.code})`);
    },
    onError: (error) => {
      setError(error.message);
    },
  });

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    loginMutation.mutate({ username, password });
  };

  const handleVerifyCode = async (e) => {
    e.preventDefault();
    setError('');
    verify2FAMutation.mutate({ username, code: verificationCode });
  };

  const handleResendCode = async () => {
    setError('');
    resendCodeMutation.mutate({ username });
  };

  const handleLogout = () => {
    setUsername('');
    setPassword('');
    setVerificationCode('');
    setShow2FA(false);
    setIsLoggedIn(false);
    setError('');
  };

  if (isLoggedIn) {
    return (
      <div className="container">
        <div className="form-container success-container">
          <h1>Login Successful!</h1>
          <p>Welcome, {username}!</p>
          <button className="btn btn-primary" onClick={handleLogout}>Logout</button>
        </div>
      </div>
    );
  }

  return (
    <div className="container">
      <div className="form-container">
        <h1>{show2FA ? 'Two-Factor Authentication' : 'Login'}</h1>
        
        {error && <div className="error-message">{error}</div>}
        
        {!show2FA ? (
          <form onSubmit={handleLogin}>
            <div className="form-group">
              <label htmlFor="username">Email</label>
              <input
                type="email"
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="password">Password</label>
              <input
                type="password"
                id="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>
            <button type="submit" className="btn btn-primary" disabled={loginMutation.isLoading}>
              {loginMutation.isLoading ? 'Logging in...' : 'Login'}
            </button>
          </form>
        ) : (
          <div>
            <p>A verification code has been sent to your mobile device.</p>
            <form onSubmit={handleVerifyCode}>
              <div className="form-group">
                <label htmlFor="verification-code">Verification Code</label>
                <input
                  type="text"
                  id="verification-code"
                  value={verificationCode}
                  onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="Enter 6-digit code"
                  maxLength={6}
                  required
                />
              </div>
              <button type="submit" className="btn btn-primary" disabled={verify2FAMutation.isLoading}>
                {verify2FAMutation.isLoading ? 'Verifying...' : 'Verify'}
              </button>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={handleResendCode}
                disabled={resendCodeMutation.isLoading}
              >
                {resendCodeMutation.isLoading ? 'Sending...' : 'Resend Code'}
              </button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default App;
