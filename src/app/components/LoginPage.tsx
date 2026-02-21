import { useState } from 'react';
import { motion } from 'motion/react';
import { Input } from './ui/input';
import { Button } from './ui/button';
import { toast } from 'sonner';

// FIXED: Now correctly pointing to logo.png in your assets folder!
import loginBg from '../../assets/logo.png'; 

import { Dialog, DialogContent, DialogHeader, DialogTitle } from './ui/dialog';
import { projectId, publicAnonKey } from '/utils/supabase/info';

interface LoginPageProps {
  onLoginSuccess: () => void;
}

export function LoginPage({ onLoginSuccess }: LoginPageProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isForgotPasswordOpen, setIsForgotPasswordOpen] = useState(false);
  const [forgotEmail, setForgotEmail] = useState('');
  const [isSendingCode, setIsSendingCode] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    // Simulate a brief loading state for better UX
    await new Promise(resolve => setTimeout(resolve, 800));

    // Validate credentials
    if (username === 'mnemosyne@gmail.com' && password === 'mnemosyne000') {
      toast.success('Welcome to Mnemosyne Inventory System!');
      onLoginSuccess();
    } else {
      toast.error('Invalid username or password');
      setIsLoading(false);
    }
  };

  const handleForgotPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSendingCode(true);

    try {
      const response = await fetch(
        `https://${projectId}.supabase.co/functions/v1/make-server-a9dec19d/send-reset-code`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${publicAnonKey}`,
          },
          body: JSON.stringify({ email: forgotEmail }),
        }
      );

      const data = await response.json();

      if (response.ok) {
        toast.success('Reset code sent to your email!');
        setIsForgotPasswordOpen(false);
        setForgotEmail('');
      } else {
        toast.error(data.error || 'Failed to send reset code');
      }
    } catch (error) {
      console.error('Error sending reset code:', error);
      toast.error('Failed to send reset code');
    } finally {
      setIsSendingCode(false);
    }
  };

  return (
    <div 
      className="min-h-screen w-full flex items-center justify-center relative overflow-hidden"
      style={{
        backgroundImage: `url(${loginBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }}
    >
      {/* Login Card */}
      <motion.div
        initial={{ opacity: 0, scale: 0.9, y: 20 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.6, ease: 'easeOut' }}
        className="relative z-10 mt-72"
      >
        {/* Login Form Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-white/40 backdrop-blur-md rounded-2xl shadow-2xl p-10 w-[450px] border border-white/30"
        >
          <form onSubmit={handleLogin} className="space-y-6">
            <div className="space-y-2">
              <Input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="w-full px-6 py-6 text-base border-2 border-white/40 rounded-lg focus:border-secondary focus:ring-2 focus:ring-secondary/30 bg-white/60 placeholder:text-gray-600 backdrop-blur-sm"
                disabled={isLoading}
                autoComplete="username"
              />
            </div>

            <div className="space-y-2">
              <Input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-6 py-6 text-base border-2 border-white/40 rounded-lg focus:border-secondary focus:ring-2 focus:ring-secondary/30 bg-white/60 placeholder:text-gray-600 backdrop-blur-sm"
                disabled={isLoading}
                autoComplete="current-password"
              />
            </div>

            <Button
              type="submit"
              disabled={isLoading}
              className="w-full bg-gradient-to-r from-secondary to-secondary/90 hover:from-secondary/90 hover:to-secondary text-white py-6 text-lg font-bold shadow-lg hover:shadow-xl transition-all rounded-lg disabled:opacity-50"
            >
              {isLoading ? 'LOGGING IN...' : 'LOG IN'}
            </Button>

            <div className="text-center">
              <button
                type="button"
                className="text-gray-700 hover:text-primary transition-colors text-sm font-medium"
                onClick={() => setIsForgotPasswordOpen(true)}
              >
                Forgot Password?
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>

      {/* Forgot Password Dialog */}
      <Dialog open={isForgotPasswordOpen} onOpenChange={setIsForgotPasswordOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Forgot Password</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleForgotPassword} className="space-y-6">
            <div className="space-y-2">
              <Input
                type="email"
                placeholder="Email"
                value={forgotEmail}
                onChange={(e) => setForgotEmail(e.target.value)}
                className="w-full px-6 py-6 text-base border-2 border-white/40 rounded-lg focus:border-secondary focus:ring-2 focus:ring-secondary/30 bg-white/60 placeholder:text-gray-600 backdrop-blur-sm"
                disabled={isSendingCode}
                autoComplete="email"
              />
            </div>

            <Button
              type="submit"
              disabled={isSendingCode}
              className="w-full bg-gradient-to-r from-secondary to-secondary/90 hover:from-secondary/90 hover:to-secondary text-white py-6 text-lg font-bold shadow-lg hover:shadow-xl transition-all rounded-lg disabled:opacity-50"
            >
              {isSendingCode ? 'SENDING CODE...' : 'SEND RESET CODE'}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}


