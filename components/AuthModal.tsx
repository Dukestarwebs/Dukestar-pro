
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { CloseIcon, ChevronRightIcon } from './icons';
import { SubscriptionTier } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialType: 'login' | 'signup';
  initialPlan?: SubscriptionTier;
}

type ModalView = 'login' | 'signup';

const AuthModal: React.FC<AuthModalProps> = ({ isOpen, onClose, initialType, initialPlan }) => {
  const [currentView, setCurrentView] = useState<ModalView>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  
  const { login, signup, loading, error } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
        setCurrentView(initialType);
        setEmail('');
        setPassword('');
        setConfirmPassword('');
    }
  }, [initialType, isOpen]);

  if (!isOpen) return null;

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const success = await login(email, password);
    if (success) {
        onClose();
        navigate('/home');
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
      e.preventDefault();
      if (password !== confirmPassword) {
          alert("Passwords don't match!");
          return;
      }
      
      const success = await signup(email, password);
      
      if (success) {
          onClose();
          navigate('/home');
      }
  };

  return (
    <div className="fixed inset-0 bg-black/90 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-dukestar-dark-brown rounded-2xl shadow-2xl w-full max-w-md relative text-white p-8 animate-fade-in-up max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-dukestar-light-gray hover:text-white z-10 p-2 bg-black/20 rounded-full">
          <CloseIcon className="w-5 h-5" />
        </button>
        
        {/* LOGIN VIEW */}
        {currentView === 'login' && (
            <div>
                <h2 className="text-3xl font-bold mb-6 text-center">Welcome Back</h2>
                {error && <p className="bg-red-500/20 text-red-400 text-center p-3 rounded mb-6 text-sm">{error}</p>}
                
                <form onSubmit={handleLoginSubmit}>
                    <div className="mb-4">
                        <label className="block text-dukestar-light-gray mb-2 text-sm" htmlFor="email">Email Address</label>
                        <input
                            type="email"
                            id="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red transition-all"
                            required
                        />
                    </div>
                    <div className="mb-6">
                        <label className="block text-dukestar-light-gray mb-2 text-sm" htmlFor="password">Password</label>
                        <input
                            type="password"
                            id="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red transition-all"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-dukestar-red text-white font-bold py-3.5 rounded-lg hover:bg-dukestar-deep-red transition-all transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed shadow-lg shadow-dukestar-red/20"
                    >
                        {loading ? 'Signing In...' : 'Sign In'}
                    </button>
                </form>
                <div className="text-center mt-6 text-dukestar-light-gray text-sm">
                    New to Dukestar Net Movies?
                    <button onClick={() => { setCurrentView('signup'); }} className="text-white font-bold ml-2 hover:underline">
                        Create Account
                    </button>
                </div>
            </div>
        )}

        {/* SIGNUP VIEW */}
        {currentView === 'signup' && (
             <div>
                <h2 className="text-2xl font-bold mb-2 text-center">
                    Create Your Account
                </h2>
                <p className="text-sm text-center text-gray-400 mb-6">
                    {initialPlan ? `Selected Plan: ${initialPlan.toUpperCase()}` : 'Join now to start watching unlimited movies.'}
                </p>

                {error && <p className="bg-red-500/20 text-red-400 text-center p-3 rounded mb-6 text-sm">{error}</p>}

                <form onSubmit={handleSignupSubmit}>
                    <div className="mb-4">
                        <label className="block text-dukestar-light-gray mb-2 text-sm" htmlFor="signup-email">Email Address</label>
                        <input
                            type="email"
                            id="signup-email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="w-full p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                            required
                        />
                    </div>
                    <div className="mb-4">
                        <label className="block text-dukestar-light-gray mb-2 text-sm" htmlFor="signup-password">Password</label>
                        <input
                            type="password"
                            id="signup-password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                            required
                        />
                    </div>
                    <div className="mb-8">
                        <label className="block text-dukestar-light-gray mb-2 text-sm" htmlFor="confirm-password">Confirm Password</label>
                        <input
                            type="password"
                            id="confirm-password"
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full p-3 bg-gray-700 rounded-lg border border-gray-600 focus:outline-none focus:ring-2 focus:ring-dukestar-red"
                            required
                        />
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-dukestar-red text-white font-bold py-3.5 rounded-lg hover:bg-dukestar-deep-red transition-all flex items-center justify-center gap-2 shadow-lg shadow-dukestar-red/20"
                    >
                        {loading ? 'Processing...' : 'Start Watching Now'}
                        {!loading && <ChevronRightIcon className="w-4 h-4" />}
                    </button>
                </form>
                <div className="text-center mt-6 text-dukestar-light-gray text-sm">
                    Already have an account?
                    <button onClick={() => setCurrentView('login')} className="text-white font-bold ml-2 hover:underline">
                        Log In
                    </button>
                </div>
             </div>
        )}
      </div>
    </div>
  );
};

export default AuthModal;
