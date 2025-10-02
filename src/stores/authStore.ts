import { create } from 'zustand';
import { supabase, supabaseConfigured } from '../lib/supabase';
import { AuthState, User } from '../types';
import toast from 'react-hot-toast';

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  // CRITICAL: Initialize auth state on app startup
  initialize: async () => {
    console.log('🔄 AUTH INIT: Starting authentication initialization...');
    
    try {
      if (!supabaseConfigured || !supabase) {
        console.error('❌ AUTH INIT: Supabase not configured');
        set({ 
          isLoading: false, 
          error: 'Authentication service not configured',
          isAuthenticated: false,
          user: null 
        });
        return;
      }

      // Get current session
      console.log('🔍 AUTH INIT: Checking for existing session...');
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError) {
        console.error('❌ AUTH INIT: Session error:', sessionError);
        set({ 
          isLoading: false, 
          error: sessionError.message,
          isAuthenticated: false,
          user: null 
        });
        return;
      }

      if (session?.user) {
        console.log('✅ AUTH INIT: Found existing session for user:', session.user.id);
        await get().loadUserProfile(session.user);
      } else {
        console.log('ℹ️ AUTH INIT: No existing session found');
        set({ 
          user: null, 
          isAuthenticated: false, 
          isLoading: false, 
          error: null 
        });
      }

      // Set up auth state change listener
      console.log('👂 AUTH INIT: Setting up auth state listener...');
      supabase.auth.onAuthStateChange(async (event, session) => {
        console.log('🔄 AUTH EVENT:', event, 'User ID:', session?.user?.id);
        
        switch (event) {
          case 'SIGNED_IN':
            if (session?.user) {
              console.log('✅ AUTH EVENT: User signed in:', session.user.id);
              set({ isLoading: true });
              await get().loadUserProfile(session.user);
              // CRITICAL: Trigger navigation after state is set
              setTimeout(() => {
                const currentState = get();
                if (currentState.isAuthenticated && currentState.user) {
                  console.log('🚀 AUTH EVENT: Triggering navigation to dashboard');
                  window.location.href = '/';
                }
              }, 500);
            }
            break;
            
          case 'SIGNED_OUT':
            console.log('🚪 AUTH EVENT: User signed out');
            set({ 
              user: null, 
              isAuthenticated: false, 
              isLoading: false, 
              error: null 
            });
            localStorage.removeItem('preferredCurrency');
            localStorage.removeItem('userCountry');
            break;
            
          case 'TOKEN_REFRESHED':
            console.log('🔄 AUTH EVENT: Token refreshed');
            if (session?.user) {
              await get().loadUserProfile(session.user);
            }
            break;
        }
      });

    } catch (error) {
      console.error('❌ AUTH INIT: Initialization error:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Authentication initialization failed',
        isAuthenticated: false,
        user: null
      });
    }
  },

  // CRITICAL: Load user profile data after authentication
  loadUserProfile: async (authUser: any) => {
    console.log('👤 PROFILE LOAD: Loading profile for user:', authUser.id);
    
    try {
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', authUser.id)
        .single();

      if (profileError) {
        console.error('❌ PROFILE LOAD: Profile fetch error:', profileError);
        
        const basicUser: User = {
          id: authUser.id,
          name: authUser.user_metadata?.name || authUser.email?.split('@')[0] || '',
          email: authUser.email || '',
          phone: '',
          balance: 0,
          isVerified: false,
          joinedAt: new Date().toISOString(),
          role: 'user',
          tier: 'free',
          completedTasks: 0,
          pendingWithdrawal: 0,
          country: '',
          preferredCurrency: 'NGN'
        };
        
        console.log('⚠️ PROFILE LOAD: Using basic user object due to profile error');
        set({ 
          user: basicUser,
          isAuthenticated: true,
          isLoading: false,
          error: null
        });
        return;
      }

      if (profile) {
        console.log('✅ PROFILE LOAD: Profile loaded successfully');
        
        if (profile.preferred_currency) {
          localStorage.setItem('preferredCurrency', profile.preferred_currency);
          localStorage.setItem('userCountry', profile.country || '');
        }
        
        const user: User = {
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
        
        console.log('🎉 PROFILE LOAD: Setting authenticated user state');
        set({ 
          user,
          isAuthenticated: true,
          isLoading: false,
          error: null
        });
      }
    } catch (error) {
      console.error('❌ PROFILE LOAD: Profile loading error:', error);
      set({ 
        isLoading: false, 
        error: error instanceof Error ? error.message : 'Failed to load user profile',
        isAuthenticated: false,
        user: null
      });
    }
  },

  login: async (email: string, password: string) => {
    console.log('🔐 LOGIN: Starting login process for:', email);
    set({ isLoading: true, error: null });
    
    try {
      if (!supabaseConfigured || !supabase) {
        throw new Error('Authentication service is not configured');
      }

      // Clear any existing session first
      console.log('🧹 LOGIN: Clearing existing session...');
      await supabase.auth.signOut();
      await new Promise(resolve => setTimeout(resolve, 1000));

      console.log('🔑 LOGIN: Attempting authentication...');
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        let errorMessage = error.message;
        
        if (error.message.includes('Invalid login credentials')) {
          errorMessage = 'Invalid email or password. Please check your credentials and try again.';
        } else if (error.message.includes('Email not confirmed')) {
          errorMessage = 'Please check your email and confirm your account before logging in.';
        } else if (error.message.includes('Too many requests')) {
          errorMessage = 'Too many login attempts. Please wait a moment before trying again.';
        }
        
        console.error('❌ LOGIN: Login error:', errorMessage);
        set({ isLoading: false, error: errorMessage });
        return false;
      }

      if (data.user && data.session) {
        console.log('✅ LOGIN: Login successful, session established');
        
        // CRITICAL: Immediately load profile and set state
        await get().loadUserProfile(data.user);
        
        // CRITICAL: Force navigation after state is set
        const currentState = get();
        if (currentState.isAuthenticated && currentState.user) {
          console.log('🚀 LOGIN: Forcing immediate navigation');
          
          // Use multiple navigation methods for maximum reliability
          setTimeout(() => {
            if (currentState.user?.role === 'admin') {
              window.location.href = '/admin';
            } else {
              window.location.href = '/';
            }
          }, 100);
          
          return true;
        } else {
          console.error('❌ LOGIN: Auth state not properly set');
          throw new Error('Login successful but session not established');
        }
      }
      
      console.error('❌ LOGIN: No user or session returned');
      set({ isLoading: false, error: 'Login failed - no session created' });
      return false;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred during login';
      console.error('❌ LOGIN: Login failed:', message);
      set({ isLoading: false, error: message });
      return false;
    }
  },

  register: async (userData: Partial<User>, password: string) => {
    console.log('🚀 REGISTER: Starting registration for:', userData.email);
    set({ isLoading: true, error: null });
    
    try {
      if (!supabaseConfigured || !supabase) {
        throw new Error('Registration service is not configured');
      }
      
      // Clear any existing session first
      console.log('🧹 REGISTER: Clearing existing session...');
      await supabase.auth.signOut();
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      console.log('📝 REGISTER: Attempting registration...');
      const { data: { user }, error } = await supabase.auth.signUp({
        email: userData.email!,
        password: password,
        options: {
          emailRedirectTo: 'https://taskafrik.com/dashboard', // Redirect to dashboard after email confirmation
          data: {
            name: userData.name || '',
            phone: userData.phone || '',
            country: userData.country || '',
            preferredCurrency: userData.preferredCurrency || 'NGN'
          }
        }
      });

      if (error) {
        console.error('❌ REGISTER: Registration error:', error);
        
        let errorMessage = error.message;
        
        if (error.message.includes('over_email_send_rate_limit')) {
          const waitTimeMatch = error.message.match(/after (\d+) seconds/);
          const waitTime = waitTimeMatch ? waitTimeMatch[1] : '60';
          errorMessage = `Too many registration attempts. Please wait ${waitTime} seconds before trying again.`;
        } else if (error.message.includes('User already registered')) {
          errorMessage = 'An account with this email already exists. Please try logging in instead.';
        }
        
        set({ isLoading: false, error: errorMessage });
        return false;
      }

      if (!user) {
        throw new Error('Registration failed: No user returned');
      }

      console.log('✅ REGISTER: Registration successful, user created:', user.id);
      console.log('📧 REGISTER: Email confirmation required, user will be redirected after confirmation');
      
      // Set loading to false but don't set authenticated state yet
      // User needs to confirm email first
      set({ isLoading: false, error: null });
      
      return true;
    } catch (error) {
      console.error('❌ REGISTER: Registration error:', error);
      const message = error instanceof Error ? error.message : 'An error occurred during registration';
      set({ isLoading: false, error: message });
      return false;
    }
  },

  logout: async () => {
    try {
      console.log('🚪 LOGOUT: Starting logout process...');
      
      set({ isLoading: true });
      
      if (supabaseConfigured && supabase) {
        const { error } = await supabase.auth.signOut();
        if (error) {
          console.error('❌ LOGOUT: Logout failed:', error);
        }
      }
      
      localStorage.removeItem('preferredCurrency');
      localStorage.removeItem('userCountry');
      
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
      
      console.log('✅ LOGOUT: Logout successful');
      toast.success('Logged out successfully');
      
      // Force navigation to login
      setTimeout(() => {
        window.location.href = '/login';
      }, 100);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred';
      console.error('❌ LOGOUT: Logout error:', message);
      
      set({
        user: null,
        isAuthenticated: false,
        isLoading: false,
        error: null
      });
      
      localStorage.removeItem('preferredCurrency');
      localStorage.removeItem('userCountry');
      
      toast.error('Logout completed with errors');
      
      setTimeout(() => {
        window.location.href = '/login';
      }, 100);
    }
  },

  updateUserCurrency: async (userId: string, currency: string) => {
    set({ isLoading: true });
    try {
      if (!supabaseConfigured || !supabase) {
        throw new Error('Service not configured');
      }

      console.log('💱 UPDATE CURRENCY: Updating user currency to:', currency);

      const { error } = await supabase
        .from('profiles')
        .update({ preferred_currency: currency })
        .eq('id', userId);

      if (error) throw error;

      localStorage.setItem('preferredCurrency', currency);

      set(state => ({
        user: state.user ? {
          ...state.user,
          preferredCurrency: currency
        } : null,
        isLoading: false
      }));

      console.log('✅ UPDATE CURRENCY: Currency updated successfully');
      return true;
    } catch (error) {
      console.error('❌ UPDATE CURRENCY: Currency update failed:', error);
      set({ isLoading: false });
      return false;
    }
  },

  updatePassword: async (currentPassword: string, newPassword: string) => {
    set({ isLoading: true, error: null });
    try {
      if (!supabaseConfigured || !supabase) {
        throw new Error('Service not configured');
      }

      console.log('🔒 UPDATE PASSWORD: Updating password...');

      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      
      if (sessionError || !session) {
        throw new Error('Please log in again to change your password');
      }

      const { error: verifyError } = await supabase.auth.signInWithPassword({
        email: session.user.email!,
        password: currentPassword,
      });

      if (verifyError) {
        if (verifyError.message.includes('Invalid login credentials')) {
          throw new Error('Current password is incorrect');
        }
        throw new Error('Failed to verify current password');
      }

      const { error: updateError } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (updateError) {
        if (updateError.message.includes('same_password')) {
          throw new Error('New password must be different from your current password');
        }
        throw new Error(`Failed to update password: ${updateError.message}`);
      }

      console.log('✅ UPDATE PASSWORD: Password updated successfully');
      set({ isLoading: false, error: null });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred while updating password';
      console.error('❌ UPDATE PASSWORD: Password update failed:', message);
      set({ isLoading: false, error: message });
      throw error;
    }
  },

  resetPassword: async (email: string) => {
    set({ isLoading: true, error: null });
    try {
      if (!supabaseConfigured || !supabase) {
        throw new Error('Service not configured');
      }

      console.log('📧 RESET PASSWORD: Sending password reset email...');

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: 'https://taskafrik.com/reset-password',
      });

      if (error) {
        if (error.message.includes('Email not confirmed')) {
          throw new Error('Please confirm your email address first before resetting password');
        } else if (error.message.includes('Invalid email')) {
          throw new Error('Please enter a valid email address');
        } else if (error.message.includes('Too many requests')) {
          throw new Error('Too many reset attempts. Please wait before trying again');
        } else if (error.message.includes('SMTP')) {
          throw new Error('Email service is temporarily unavailable. Please try again later');
        }
        throw new Error(`Failed to send reset email: ${error.message}`);
      }

      console.log('✅ RESET PASSWORD: Password reset email sent');
      set({ isLoading: false, error: null });
      return true;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An error occurred while sending reset email';
      console.error('❌ RESET PASSWORD: Password reset failed:', message);
      set({ isLoading: false, error: message });
      throw error;
    }
  }
}));