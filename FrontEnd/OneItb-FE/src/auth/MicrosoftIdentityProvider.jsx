import React from 'react';
import { MsalProvider } from '@azure/msal-react';
import { getMicrosoftIdentityInstance } from './microsoftEntra';

// children -> envuelve en MsalProvider si hay instance -> contexto MSAL o children directos
export const MicrosoftIdentityProvider = ({ children }) => {
  const instance = getMicrosoftIdentityInstance();
  if (!instance) return children;

  return (
    <MsalProvider instance={instance}>
      {children}
    </MsalProvider>
  );
};
