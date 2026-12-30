import React, { createContext, useContext, useEffect, useState } from 'react';

export interface PublicRuntimeConfig {
  whatsappDigits: string;
  whatsappDisplay: string;
  baseCity: string;
  instagramHandle: string;
  instagramUrl: string;
  responsePromise: string;
  howWeEarn: string;
  emailConfigured: boolean;
  loaded: boolean;
}

const DEFAULT_RUNTIME_CONFIG: PublicRuntimeConfig = {
  whatsappDigits: '',
  whatsappDisplay: '',
  baseCity: 'Mumbai',
  instagramHandle: '@finerdetours',
  instagramUrl: 'https://www.instagram.com/finerdetours/',
  responsePromise:
    'We reply personally on WhatsApp, usually within 2 to 4 working hours.',
  howWeEarn:
    'How Finer Detours earns: We are paid a standard commission by our partner hotels and suppliers, at no extra fee to you.',
  emailConfigured: false,
  loaded: false,
};

const RuntimeConfigContext = createContext<PublicRuntimeConfig>(
  DEFAULT_RUNTIME_CONFIG
);

export const RuntimeConfigProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const [config, setConfig] = useState<PublicRuntimeConfig>(
    DEFAULT_RUNTIME_CONFIG
  );

  useEffect(() => {
    let active = true;
    fetch('/api/public-config')
      .then((res) => res.json())
      .then((data) => {
        if (!active || !data?.ok || !data?.config) return;
        setConfig({
          ...DEFAULT_RUNTIME_CONFIG,
          ...data.config,
          loaded: true,
        });
      })
      .catch(() => {
        if (!active) return;
        setConfig((prev) => ({ ...prev, loaded: true }));
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <RuntimeConfigContext.Provider value={config}>
      {children}
    </RuntimeConfigContext.Provider>
  );
};

export function useRuntimeConfig(): PublicRuntimeConfig {
  return useContext(RuntimeConfigContext);
}
