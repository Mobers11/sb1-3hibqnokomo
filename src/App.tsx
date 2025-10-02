import React, { Suspense, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useAuthStore } from './stores/authStore';
import { ThemeProvider } from './contexts/ThemeContext';
import { CurrencyProvider } from './contexts/CurrencyContext';

// Layout
import MainLayout from './components/layout/MainLayout';

// Lazy load pages for better performance with preloading
const LoginPage = React.lazy(() => 
  import('./pages/LoginPage').then(module => ({ default: module.default }))
);
const RegisterPage = React.lazy(() => 
  import('./pages/RegisterPage').then(module => ({ default: module.default }))
);
const ForgotPasswordPage = React.lazy(() => 
  import('./pages/ForgotPasswordPage').then(module => ({ default: module.default }))
);
const ResetPasswordPage = React.lazy(() => 
  import('./pages/ResetPasswordPage').then(module => ({ default: module.default }))
);
const DashboardPage = React.lazy(() => 
  import('./pages/DashboardPage').then(module => ({ default: module.default }))
);
const TasksPage = React.lazy(() => 
  import('./pages/TasksPage').then(module => ({ default: module.default }))
);
const WalletPage = React.lazy(() => 
  import('./pages/WalletPage').then(module => ({ default: module.default }))
);
const NotificationsPage = React.lazy(() => 
  import('./pages/NotificationsPage').then(module => ({ default: module.default }))
);
const OnboardingPage = React.lazy(() => 
  import('./pages/OnboardingPage').then(module => ({ default: module.default }))
);
const AdminDashboard = React.lazy(() => 
  import('./pages/admin/AdminDashboard').then(module => ({ default: module.default }))
);
const TaskManagement = React.lazy(() => 
  import('./pages/admin/TaskManagement').then(module => ({ default: module.default }))
);
const CurrencyManagement = React.lazy(() => 
  import('./pages/admin/CurrencyManagement').then(module => ({ default: module.default }))
);
const SystemSettings = React.lazy(() => 
  import('./pages/admin/SystemSettings').then(module => ({ default: module.default }))
);
const WithdrawalManagement = React.lazy(() => 
  import('./pages/admin/WithdrawalManagement').then(module => ({ default: module.default }))
);
const AdminUsersPage = React.lazy(() => 
  import('./pages/AdminUsersPage').then(module => ({ default: module.default }))
);
const AdminAnalyticsPage = React.lazy(() => 
  import('./pages/AdminAnalyticsPage').then(module => ({ default: module.default }))
);
const SettingsPage = React.lazy(() => 
  import('./pages/SettingsPage').then(module => ({ default: module.default }))
);
const BoostPage = React.lazy(() => 
  import('./pages/BoostPage').then(module => ({ default: module.default }))
);
const AdminSetupPage = React.lazy(() => 
  import('./pages/AdminSetupPage').then(module => ({ default: module.default }))
);
const TACPaymentSuccessPage = React.lazy(() => 
  import('./pages/TACPaymentSuccessPage').then(module => ({ default: module.default }))
);
const TACActivationCompletePage = React.lazy(() => 
  import('./pages/TACActivationCompletePage').then(module => ({ default: module.default }))
);
const DownloadAppPage = React.lazy(() => 
  import('./pages/DownloadAppPage').then(module => ({ default: module.default }))
);
const CustomerCarePage = React.lazy(() => 
  import('./pages/CustomerCarePage').then(module => ({ default: module.default }))
);

// Enhanced loading spinner with skeleton UI
const LoadingSpinner = () => (
  <div className="min-h-screen bg-gray-50 flex items-center justify-center">
    <div className="text-center">
      <div className="animate-spin rounded-full h-12 w-12 border-b-4 border-primary-500 mx-auto mb-4"></div>
      <p className="text-gray-600 text-lg font-medium">Loading TaskAfrik...</p>
      <div className="mt-4 w-64 h-2 bg-gray-200 rounded-full overflow-hidden">
        <div className="h-full bg-primary-500 rounded-full animate-pulse"></div>
      </div>
    </div>
  </div>
);

// Optimized Error Boundary Component
class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    console.error('App Error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center">
          <div className="text-center p-8 max-w-md mx-auto">
            <h1 className="text-xl font-bold text-gray-900 mb-4">Something went wrong</h1>
            <button 
              onClick={() => window.location.reload()} 
              className="bg-primary-500 text-white px-4 py-2 rounded hover:bg-primary-600"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

// Optimized Protected Route component
const ProtectedRoute: React.FC<{ children: React.ReactNode; adminOnly?: boolean }> = ({ 
  children, 
  adminOnly = false 
}) => {
  const { isAuthenticated, user, isLoading } = useAuthStore();
  
  if (isLoading) {
    return <LoadingSpinner />;
  }
  
  if (!isAuthenticated || !user) {
    return <Navigate to="/login" replace />;
  }
  
  if (adminOnly && user?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }
  
  return <>{children}</>;
};

function App() {
  const { initialize, isLoading, isAuthenticated, user } = useAuthStore();

  // Initialize auth with performance optimization
  useEffect(() => {
    console.log('🚀 APP: Starting TaskAfrik application...');
    
    const initializeAuth = async () => {
      try {
        await initialize();
        console.log('✅ APP: Authentication initialization completed');
      } catch (error) {
        console.error('❌ APP: Authentication initialization failed:', error);
      }
    };
    
    // Use requestIdleCallback for better performance
    if ('requestIdleCallback' in window) {
      requestIdleCallback(() => initializeAuth());
    } else {
      setTimeout(initializeAuth, 0);
    }
  }, [initialize]);

  // Preload critical pages
  useEffect(() => {
    if (isAuthenticated && user) {
      // Preload dashboard and tasks pages for authenticated users
      import('./pages/DashboardPage');
      import('./pages/TasksPage');
      import('./pages/WalletPage');
    }
  }, [isAuthenticated, user]);

  if (isLoading) {
    return <LoadingSpinner />;
  }

  return (
    <ErrorBoundary>
      <ThemeProvider>
        <CurrencyProvider>
          <Router>
            <Suspense fallback={<LoadingSpinner />}>
              <Routes>
                {/* Public Routes */}
                <Route path="/login" element={<LoginPage />} />
                <Route path="/register" element={<RegisterPage />} />
                <Route path="/forgot-password" element={<ForgotPasswordPage />} />
                <Route path="/reset-password" element={<ResetPasswordPage />} />
                <Route path="/onboarding" element={<OnboardingPage />} />
                <Route path="/admin-setup" element={<AdminSetupPage />} />
                <Route path="/tac-payment-success" element={<TACPaymentSuccessPage />} />
                <Route path="/tac-activation-complete" element={<TACActivationCompletePage />} />
                <Route path="/download-app" element={<DownloadAppPage />} />
                <Route path="/customer-care" element={<CustomerCarePage />} />
                
                {/* Protected Routes with Layout */}
                <Route element={<MainLayout />}>
                  <Route 
                    path="/" 
                    element={
                      <ProtectedRoute>
                        <DashboardPage />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/tasks" 
                    element={
                      <ProtectedRoute>
                        <TasksPage />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/wallet" 
                    element={
                      <ProtectedRoute>
                        <WalletPage />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/notifications" 
                    element={
                      <ProtectedRoute>
                        <NotificationsPage />
                      </ProtectedRoute>
                    } 
                  />

                  <Route 
                    path="/boost" 
                    element={
                      <ProtectedRoute>
                        <BoostPage />
                      </ProtectedRoute>
                    } 
                  />

                  <Route 
                    path="/settings" 
                    element={
                      <ProtectedRoute>
                        <SettingsPage />
                      </ProtectedRoute>
                    } 
                  />
                  
                  {/* Admin Routes */}
                  <Route 
                    path="/admin" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminDashboard />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/admin/tasks" 
                    element={
                      <ProtectedRoute adminOnly>
                        <TaskManagement />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/admin/currencies" 
                    element={
                      <ProtectedRoute adminOnly>
                        <CurrencyManagement />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/admin/settings" 
                    element={
                      <ProtectedRoute adminOnly>
                        <SystemSettings />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/admin/withdrawals" 
                    element={
                      <ProtectedRoute adminOnly>
                        <WithdrawalManagement />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/admin/users" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminUsersPage />
                      </ProtectedRoute>
                    } 
                  />
                  
                  <Route 
                    path="/admin/analytics" 
                    element={
                      <ProtectedRoute adminOnly>
                        <AdminAnalyticsPage />
                      </ProtectedRoute>
                    } 
                  />
                </Route>
                
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </Suspense>
          </Router>
        </CurrencyProvider>
      </ThemeProvider>
    </ErrorBoundary>
  );
}

export default App;