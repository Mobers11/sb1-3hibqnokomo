import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'react-hot-toast';
import App from './App.tsx';
import './index.css';

// PRODUCTION: Error handling for missing root element
const rootElement = document.getElementById('root');
if (!rootElement) {
  // PRODUCTION: Create a fallback error display
  document.body.innerHTML = `
    <div style="
      min-height: 100vh; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      font-family: system-ui, -apple-system, sans-serif;
      background: #f9fafb;
      margin: 0;
      padding: 20px;
    ">
      <div style="text-align: center; max-width: 400px;">
        <h1 style="color: #1f2937; margin-bottom: 16px;">TaskAfrik - Production Error</h1>
        <p style="color: #6b7280; margin-bottom: 20px;">
          The application root element is missing. This is a production setup issue.
        </p>
        <button onclick="window.location.reload()" style="
          background: #3b82f6; 
          color: white; 
          border: none; 
          padding: 8px 16px; 
          border-radius: 6px; 
          cursor: pointer;
        ">
          Reload Page
        </button>
      </div>
    </div>
  `;
  throw new Error('PRODUCTION ERROR: Root element not found. Make sure index.html has a div with id="root"');
}

try {
  console.log('🚀 PRODUCTION: Starting TaskAfrik application...');
  
  createRoot(rootElement).render(
    <StrictMode>
      <App />
      <Toaster
        position="top-right"
        toastOptions={{
          duration: 4000,
          style: {
            background: '#fff',
            color: '#333',
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)',
            borderRadius: '0.5rem',
            padding: '0.75rem 1rem',
          },
          success: {
            iconTheme: {
              primary: '#00C853',
              secondary: '#fff',
            },
          },
          error: {
            iconTheme: {
              primary: '#FF3B30',
              secondary: '#fff',
            },
          },
        }}
      />
    </StrictMode>
  );
  
  console.log('✅ PRODUCTION: TaskAfrik application started successfully');
} catch (error) {
  console.error('❌ PRODUCTION: Failed to render app:', error);
  
  // PRODUCTION: Fallback error display
  rootElement.innerHTML = `
    <div style="
      min-height: 100vh; 
      display: flex; 
      align-items: center; 
      justify-content: center; 
      font-family: system-ui, -apple-system, sans-serif;
      background: #f9fafb;
      margin: 0;
      padding: 20px;
    ">
      <div style="text-align: center; max-width: 500px;">
        <h1 style="color: #1f2937; margin-bottom: 16px;">TaskAfrik - Production Render Error</h1>
        <p style="color: #6b7280; margin-bottom: 20px;">
          The application failed to start in production. This might be due to:
        </p>
        <ul style="color: #6b7280; text-align: left; margin-bottom: 20px;">
          <li>• Browser compatibility issues</li>
          <li>• JavaScript errors</li>
          <li>• Missing dependencies</li>
          <li>• Environment configuration issues</li>
        </ul>
        <button onclick="window.location.reload()" style="
          background: #3b82f6; 
          color: white; 
          border: none; 
          padding: 8px 16px; 
          border-radius: 6px; 
          cursor: pointer;
          margin-right: 8px;
        ">
          Reload Page
        </button>
        <button onclick="console.clear(); window.location.reload()" style="
          background: #6b7280; 
          color: white; 
          border: none; 
          padding: 8px 16px; 
          border-radius: 6px; 
          cursor: pointer;
        ">
          Clear & Reload
        </button>
        <details style="margin-top: 20px; text-align: left;">
          <summary style="cursor: pointer; color: #6b7280;">Production Error Details</summary>
          <pre style="background: #f3f4f6; padding: 10px; border-radius: 4px; overflow: auto; font-size: 12px; margin-top: 10px;">
${error?.toString() || 'Unknown production error'}
          </pre>
        </details>
      </div>
    </div>
  `;
}