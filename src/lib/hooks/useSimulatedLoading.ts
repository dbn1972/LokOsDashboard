import { useState, useEffect } from 'react';

/**
 * Simulates API loading state for demo purposes
 * This will be replaced by actual React Query loading states after API integration
 */
export function useSimulatedLoading(delay: number = 1200) {
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsLoading(false);
    }, delay);

    return () => clearTimeout(timer);
  }, [delay]);

  return isLoading;
}
