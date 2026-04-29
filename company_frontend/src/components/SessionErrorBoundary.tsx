import React, { Component, ErrorInfo, ReactNode } from 'react';
import { forceImmediateLogout } from '../services/sessionMonitor';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  error?: Error;
}

class SessionErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error: Error): State {
    // Check if this is a session-related error
    if (error.message === 'Session expired' ||
      error.message.includes('401') ||
      error.message.includes('Unauthorized')) {
      console.log('Session error detected in error boundary - triggering immediate logout');
      // Trigger immediate logout
      setTimeout(() => {
        forceImmediateLogout('session_timeout');
      }, 0);
    }

    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error('SessionErrorBoundary caught an error:', error, errorInfo);

    // If it's a session error, handle it immediately
    if (error.message === 'Session expired' ||
      error.message.includes('401') ||
      error.message.includes('Unauthorized')) {
      console.log('Session error in componentDidCatch - triggering immediate logout');
      setTimeout(() => {
        forceImmediateLogout('session_timeout');
      }, 0);
    }
  }

  render() {
    if (this.state.hasError) {
      // If it's a session error, show a simple message and let the logout process handle the redirect
      if (this.state.error?.message === 'Session expired' ||
        this.state.error?.message.includes('401') ||
        this.state.error?.message.includes('Unauthorized')) {
        return (
          <div className="flex items-center justify-center min-h-screen bg-gray-100">
            <div className="text-center p-8">
              <h2 className="text-xl font-semibold text-gray-800 mb-4">
                Session Expired
              </h2>
              <p className="text-gray-600">
                Redirecting to login page...
              </p>
            </div>
          </div>
        );
      }

      // For other errors, show a generic error message
      return (
        <div className="flex items-center justify-center min-h-screen bg-gray-100">
          <div className="text-center p-8">
            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Something went wrong
            </h2>
            <p className="text-gray-600 mb-4">
              An unexpected error occurred. Please try refreshing the page.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            >
              Refresh Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default SessionErrorBoundary;
