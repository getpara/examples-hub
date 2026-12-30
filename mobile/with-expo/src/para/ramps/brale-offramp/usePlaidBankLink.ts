import { useEffect, useRef } from 'react';
import { create, open, usePlaidEmitter } from 'react-native-plaid-link-sdk';
import {
  openBralePlaidLink,
  type BraleBankPlaidLink,
  type PlaidLinkEvent,
} from '@getpara/react-native-wallet';

type PlaidBankLinkParams = {
  plaidLink: BraleBankPlaidLink | null;
  onSuccess: (sessionId: string, publicToken: string) => void;
  onExit: (sessionId: string, errorMessage: string | null) => void;
};

export function usePlaidBankLink({ plaidLink, onSuccess, onExit }: PlaidBankLinkParams) {
  const callbacksRef = useRef({ onSuccess, onExit });
  callbacksRef.current = { onSuccess, onExit };

  const plaidEventRef = useRef<((event: PlaidLinkEvent) => void) | null>(null);
  const activeSessionIdRef = useRef<string | null>(null);
  const openedSessionIdRef = useRef<string | null>(null);

  usePlaidEmitter((event) => plaidEventRef.current?.(event));

  useEffect(() => {
    if (!plaidLink) {
      plaidEventRef.current = null;
      activeSessionIdRef.current = null;
      openedSessionIdRef.current = null;
      return;
    }
    if (openedSessionIdRef.current === plaidLink.sessionId) {
      return;
    }
    const sessionId = plaidLink.sessionId;
    activeSessionIdRef.current = sessionId;
    openedSessionIdRef.current = sessionId;
    plaidEventRef.current = openBralePlaidLink({
      plaidLinkToken: plaidLink.token,
      plaidLinkMode: plaidLink.mode,
      plaidSdk: { create, open },
      completeBankLink: (publicToken) => {
        if (activeSessionIdRef.current !== sessionId) {
          return;
        }
        activeSessionIdRef.current = null;
        callbacksRef.current.onSuccess(sessionId, publicToken);
      },
      exitBankLink: (errorMessage) => {
        if (activeSessionIdRef.current !== sessionId) {
          return;
        }
        activeSessionIdRef.current = null;
        callbacksRef.current.onExit(sessionId, errorMessage);
      },
    });
  }, [plaidLink]);

  useEffect(
    () => () => {
      plaidEventRef.current = null;
      activeSessionIdRef.current = null;
    },
    []
  );
}
