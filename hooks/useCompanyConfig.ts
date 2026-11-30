'use client';

import { useState, useEffect } from 'react';
import {
  CompanyConfig,
  getCompanyConfig,
  setClientCachedCompanyConfig,
  COMPANY_CONFIG_UPDATE_EVENT,
} from '@/lib/companyConfig';

/**
 * React hook to observe dynamic company config in client components.
 * Automatically checks /api/settings on mount to keep all documents updated in real-time.
 */
export function useCompanyConfig(): CompanyConfig {
  const [config, setConfig] = useState<CompanyConfig>(getCompanyConfig());

  useEffect(() => {
    setConfig(getCompanyConfig());

    const handleUpdate = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setConfig(detail);
      } else {
        setConfig(getCompanyConfig());
      }
    };

    if (typeof window !== 'undefined') {
      window.addEventListener(COMPANY_CONFIG_UPDATE_EVENT, handleUpdate);
    }

    let isMounted = true;
    fetch('/api/settings', { cache: 'no-store' })
      .then((res) => res.json())
      .then((data) => {
        if (!isMounted) return;
        if (data.success && data.data?.companyProfile) {
          const updated = setClientCachedCompanyConfig(data.data.companyProfile);
          setConfig(updated);
        }
      })
      .catch(() => {
        // Fallback gracefully on network error
      });

    return () => {
      isMounted = false;
      if (typeof window !== 'undefined') {
        window.removeEventListener(COMPANY_CONFIG_UPDATE_EVENT, handleUpdate);
      }
    };
  }, []);

  return config;
}

export default useCompanyConfig;
