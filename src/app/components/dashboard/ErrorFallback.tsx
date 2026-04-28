import { Button } from '../ui/button';
import { Card } from '../ui/card';
import { AlertCircle, RefreshCw, WifiOff } from 'lucide-react';

interface ErrorFallbackProps {
  error: any;
  retry?: () => void;
  resetErrorBoundary?: () => void;
}

export function ErrorFallback({ error, retry, resetErrorBoundary }: ErrorFallbackProps) {
  const getErrorDetails = () => {
    // Network error
    if (error?.code === 'ERR_NETWORK' || error?.message?.includes('Network')) {
      return {
        icon: <WifiOff className="w-12 h-12 text-[var(--color-danger)]" />,
        title: 'Network Error',
        message: 'Unable to connect to the server. Please check your internet connection.',
        canRetry: true
      };
    }

    // 401 Unauthorized
    if (error?.response?.status === 401) {
      return {
        icon: <AlertCircle className="w-12 h-12 text-[var(--color-warning)]" />,
        title: 'Authentication Required',
        message: 'Your session has expired. Please log in again.',
        canRetry: false,
        action: () => window.location.href = '/login'
      };
    }

    // 403 Forbidden
    if (error?.response?.status === 403) {
      return {
        icon: <AlertCircle className="w-12 h-12 text-[var(--color-danger)]" />,
        title: 'Access Denied',
        message: "You don't have permission to access this data.",
        canRetry: false
      };
    }

    // 404 Not Found
    if (error?.response?.status === 404) {
      return {
        icon: <AlertCircle className="w-12 h-12 text-[var(--color-warning)]" />,
        title: 'Data Not Found',
        message: 'The requested data could not be found.',
        canRetry: true
      };
    }

    // 500 Server Error
    if (error?.response?.status >= 500) {
      return {
        icon: <AlertCircle className="w-12 h-12 text-[var(--color-danger)]" />,
        title: 'Server Error',
        message: 'The server encountered an error. Please try again later.',
        canRetry: true
      };
    }

    // Timeout
    if (error?.code === 'ECONNABORTED') {
      return {
        icon: <AlertCircle className="w-12 h-12 text-[var(--color-warning)]" />,
        title: 'Request Timed Out',
        message: 'The request took too long to complete. Please try again.',
        canRetry: true
      };
    }

    // Generic error
    return {
      icon: <AlertCircle className="w-12 h-12 text-[var(--color-danger)]" />,
      title: 'Error Loading Data',
      message: error?.message || 'An unexpected error occurred.',
      canRetry: true
    };
  };

  const { icon, title, message, canRetry, action } = getErrorDetails();

  return (
    <Card className="p-8 text-center">
      <div className="flex flex-col items-center">
        {icon}
        <h3 className="text-lg font-semibold mt-4 mb-2">{title}</h3>
        <p className="text-muted-foreground mb-6 max-w-md">{message}</p>

        {canRetry && retry && (
          <Button onClick={retry} className="gap-2">
            <RefreshCw className="w-4 h-4" />
            Try Again
          </Button>
        )}

        {action && (
          <Button onClick={action} variant="default">
            Go to Login
          </Button>
        )}

        {import.meta.env.MODE === 'development' && error && (
          <details className="mt-6 text-left w-full">
            <summary className="cursor-pointer text-sm text-muted-foreground hover:text-foreground">
              Error Details (Development Only)
            </summary>
            <pre className="mt-2 p-4 bg-gray-100 rounded text-xs overflow-auto max-h-64">
              {JSON.stringify(error, null, 2)}
            </pre>
          </details>
        )}
      </div>
    </Card>
  );
}
