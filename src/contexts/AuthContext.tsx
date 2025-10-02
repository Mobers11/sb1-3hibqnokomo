 "import React, { createContext, useContext, useEffect, useState } from 'react';
import { User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '../lib/supabase';
import { User } from '../types';
import toast from 'react-hot-toast';

interface AuthContextType {
  user: User | null;
  supabaseUser: SupabaseUser | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  register: (userData: Partial<User>, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
  updateProfile: (updates: Partial<User>) => Promise<boolean>;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [supabaseUser, setSupabaseUser] = useState<SupabaseUser | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Get initial session
    const getInitialSession = async () => {
      try {
        if (!supabase) {
          setIsLoading(false);
          return;
        }

        const { data: { session } } = await supabase.auth.getSession();
        
        if (session?.user) {
          setSupabaseUser(session.user);
          await loadUserProfile(session.user);
        }
      } catch (error) {
        console.error('Error getting initial session:', error);
      } finally {
        setIsLoading(false);
      }
    };

    getInitialSession();

    // Listen for auth changes
    if (supabase) {
      const { data: { subscription } } = supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('Auth state changed:', event, session?.user?.email);
        
        if (session?.user) {
          setSupabaseUser(session.user);
          await loadUserProfile(session.user);
        } else {
          setSupabaseUser(null);
          setUser(null);
        }
        
        setIsLoading(false);
      });

      return () => subscription.unsubscribe();
    }
  }, []);

  const loadUserProfile = async (authUser: SupabaseUser) => {
    try {
      if (!supabase) return;

      const { data: profile, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (error) {
        console.error('Error loading profile:', error);
        // Create basic user from auth data
        const basicUser: User = {
          id: authUser.id,
          name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || '',
          email: authUser.email || '',
          phone: authUser.user_metadata?.phone || '',
          balance: 200000, // Default balance
          isVerified: false,
          joinedAt: new Date().toISOString(),
          role: 'user',
          tier: 'free',
          completedTasks: 0,
          pendingWithdrawal: 0,
          country: authUser.user_metadata?.country || '',
          preferredCurrency: authUser.user_metadata?.preferredCurrency || 'NGN'
        };
        setUser(basicUser);
        return;
      }

      if (profile) {
        const userProfile: User = {
          id: profile.id,
          name: profile.name || '',
          email: profile.email || '',
          phone: profile.phone || '',
          balance: profile.balance || 0,
          isVerified: profile.is_verified || false,
          joinedAt: profile.joined_at || new Date().toISOString(),
          role: profile.role || 'user',
          tier: profile.tier || 'free',
          completedTasks: profile.completed_tasks || 0,
          pendingWithdrawal: profile.pending_withdrawal || 0,
          country: profile.country || '',
          preferredCurrency: profile.preferred_currency || 'NGN'
        };
        
        setUser(userProfile);
        
        // Store currency preference
        if (userProfile.preferredCurrency) {
          localStorage.setItem('preferredCurrency', userProfile.preferredCurrency);
        }
      }
    } catch (error) {
      console.error('Error loading user profile:', error);
    }
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      if (!supabase) {
        toast.error('Authentication service not available');
        return false;
      }

      setIsLoading(true);
      
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        console.error('Login error:', error);
        
        let errorMessage = error.message;
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Invalid email or password. Please check your credentials.';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Please check your email and confirm your account.';
        }
        
        toast.error(errorMessage);
        return false;
      }

      if (data.user && data.session) {
        toast.success('Login successful!');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Login error:', error);
      toast.error('An error occurred during login');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: Partial<User>, password: string): Promise<boolean> => {
    try {
      if (!supabase) {
        toast.error('Registration service not available');
        return false;
      }

      setIsLoading(true);

      const { data, error } = await supabase.auth.signUp({
        email: userData.email!,
        password: password,
        options: {
          data: {
            name: userData.name || '',
            phone: userData.phone || '',
            country: userData.country || '',
            preferredCurrency: userData.preferredCurrency || 'NGN'
          }
        }
      });

      if (error) {
        console.error('Registration error:', error);
        toast.error(error.message);
        return false;
      }

      if (data.user) {
        toast.success('Registration successful! Please check your email to confirm your account.');
        return true;
      }

      return false;
    } catch (error) {
      console.error('Registration error:', error);
      toast.error('An error occurred during registration');
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async (): Promise<void> => {
    try {
      if (supabase) {
        await supabase.auth.signOut();
      }
      
      setUser(null);
      setSupabaseUser(null);
      localStorage.removeItem('preferredCurrency');
      localStorage.removeItem('userCountry');
      
      toast.success('Logged out successfully');
    } catch (error) {
      console.error('Logout error:', error);
      toast.error('Error during logout');
    }
  };

  const updateProfile = async (updates: Partial<User>): Promise<boolean> => {
    try {
      if (!supabase || !user) return false;

      const { error } = await supabase
        .from('profiles')
        .update(updates)
        .eq('id', user.id);

      if (error) {
        console.error('Profile update error:', error);
        return false;
      }

      setUser(prev => prev ? { ...prev, ...updates } : null);
      return true;
    } catch (error) {
      console.error('Profile update error:', error);
      return false;
    }
  };

  const value: AuthContextType = {
    user,
    supabaseUser,
    isAuthenticated: !!user,
    isLoading,
    login,
    register,
    logout,
    updateProfile
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};"