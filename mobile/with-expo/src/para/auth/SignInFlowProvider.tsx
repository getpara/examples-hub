import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type Dispatch,
  type MutableRefObject,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { Platform } from 'react-native';
import { dismissAuthSession, openAuthSessionAsync } from 'expo-web-browser';
import {
  ParaPasskeyError,
  useAuthenticateWithEmailOrPhone,
  useAuthenticateWithOAuth,
  useParaState,
  type ParaPasskeyErrorCode,
  type StateSnapshot,
} from '@getpara/react-native-wallet';
import { para } from '@/para/client';
import { APP_SCHEME } from '@/para/config';
import type { SignInOAuthMethod } from '@/para/auth/enabledOAuthMethods';
import { errorMessage } from '@/lib/errors';

export type CredentialMethod = 'passkey' | 'password' | 'pin';

export type PortalStep = 'verify' | 'password' | 'oauth';

export type PasskeyCeremony = 'create' | 'login';

export type SignInPhase =
  | { name: 'idle' }
  | { name: 'portal'; portal: PortalStep }
  | { name: 'cancelled' }
  | { name: 'finishing'; preparingWallets: boolean }
  | { name: 'choose-method'; methods: CredentialMethod[] }
  | { name: 'passkey-pending'; methods: CredentialMethod[] }
  | { name: 'passkey-login' }
  | {
      name: 'passkey-failed';
      ceremony: PasskeyCeremony;
      code: ParaPasskeyErrorCode | null;
      message: string;
      methods: CredentialMethod[];
    }
  | { name: 'signed-in' }
  | { name: 'failed'; message: string };

export type SignInFlow = {
  phase: SignInPhase;
  startEmail: (email: string) => void;
  startPhone: (phone: `+${number}`) => void;
  startOAuth: (method: SignInOAuthMethod) => void;
  reopenPortal: () => void;
  createPasskey: () => void;
  choosePassword: () => void;
  choosePin: () => void;
  retryPasskey: () => void;
  reset: () => void;
};

type SignInStart =
  | { kind: 'email'; email: string }
  | { kind: 'phone'; phone: `+${number}` }
  | { kind: 'oauth'; method: SignInOAuthMethod };

type AttemptStage =
  | 'portal'
  | 'finishing'
  | 'credential'
  | 'passkey'
  | 'passkey-failed'
  | 'settled';

type CredentialOffer = {
  methods: CredentialMethod[];
  passkeyId: string | null;
  passwordUrl: string | null;
  pinUrl: string | null;
};

type Attempt = {
  start: SignInStart;
  stage: AttemptStage;
  isPending: boolean;
  openedUrls: Set<string>;
  portalUrl: string | null;
  portalStep: PortalStep;
  browserOpenCount: number;
  credentials: CredentialOffer | null;
};

type AuthStateInfo = StateSnapshot['authStateInfo'];

const IDLE: SignInPhase = { name: 'idle' };

function createSignInActions(
  attemptRef: MutableRefObject<Attempt | null>,
  setPhase: Dispatch<SetStateAction<SignInPhase>>,
  authenticateWithEmailOrPhoneAsync: ReturnType<
    typeof useAuthenticateWithEmailOrPhone
  >['authenticateWithEmailOrPhoneAsync'],
  authenticateWithOAuthAsync: ReturnType<
    typeof useAuthenticateWithOAuth
  >['authenticateWithOAuthAsync']
) {
  const isCurrent = (attempt: Attempt) => attemptRef.current === attempt;

  async function run(start: SignInStart) {
    const previous = attemptRef.current;
    const attempt: Attempt = {
      start,
      stage: 'portal',
      isPending: true,
      openedUrls: new Set(),
      portalUrl: null,
      portalStep: start.kind === 'oauth' ? 'oauth' : 'verify',
      browserOpenCount: 0,
      credentials: null,
    };
    attemptRef.current = attempt;
    setPhase({ name: 'portal', portal: attempt.portalStep });
    if (previous?.isPending) {
      await para.cancelAuthFlow();
    }
    const stopWatchingPasskey = para.onPasskeyLoginRequired(() => {
      void loginWithPasskey(attempt);
    });
    try {
      if (start.kind === 'email') {
        await authenticateWithEmailOrPhoneAsync({ auth: { email: start.email } });
      } else if (start.kind === 'phone') {
        await authenticateWithEmailOrPhoneAsync({ auth: { phone: start.phone } });
      } else {
        await authenticateWithOAuthAsync({
          method: start.method,
          appScheme: APP_SCHEME,
          redirectCallbacks: {
            onOAuthUrl: (url) => {
              void openPortal(attempt, withNativeCallback(url), 'oauth');
            },
          },
        });
      }
      if (isCurrent(attempt)) {
        attempt.stage = 'settled';
        setPhase({ name: 'signed-in' });
      }
    } catch (error) {
      if (isCurrent(attempt) && attempt.stage !== 'passkey-failed') {
        attempt.stage = 'settled';
        setPhase({ name: 'failed', message: errorMessage(error) });
      }
    } finally {
      attempt.isPending = false;
      stopWatchingPasskey();
    }
  }

  function finishSignIn(attempt: Attempt, preparingWallets: boolean) {
    attempt.stage = 'finishing';
    setPhase({ name: 'finishing', preparingWallets });
  }

  function syncState({ corePhase, authStateInfo: info }: StateSnapshot) {
    const attempt = attemptRef.current;
    if (!attempt?.isPending || (attempt.stage !== 'portal' && attempt.stage !== 'finishing')) {
      return;
    }
    if (corePhase === 'wallet_flow' || corePhase === 'authenticated') {
      finishSignIn(attempt, corePhase === 'wallet_flow');
      return;
    }
    const { verificationUrl } = info;
    if (verificationUrl && !attempt.openedUrls.has(verificationUrl)) {
      attempt.openedUrls.add(verificationUrl);
      void openPortal(attempt, withNativeCallback(verificationUrl), 'verify');
    }
    const offer = attempt.credentials ? null : readCredentialOffer(info);
    if (!offer) {
      return;
    }
    attempt.credentials = offer;
    attempt.stage = 'credential';
    const [onlyMethod] = offer.methods;
    if (offer.methods.length === 1 && onlyMethod) {
      runCredentialMethod(attempt, onlyMethod);
      return;
    }
    setPhase({ name: 'choose-method', methods: offer.methods });
  }

  function runCredentialMethod(attempt: Attempt, method: CredentialMethod) {
    if (method === 'passkey') {
      void registerPasskey(attempt);
      return;
    }
    const url =
      method === 'password' ? attempt.credentials?.passwordUrl : attempt.credentials?.pinUrl;
    if (url) {
      void openPortal(attempt, withNativeCallback(url), 'password');
    }
  }

  async function openPortal(attempt: Attempt, url: string, portalStep: PortalStep) {
    attempt.stage = 'portal';
    attempt.portalUrl = url;
    attempt.portalStep = portalStep;
    attempt.browserOpenCount += 1;
    const browserOpenCount = attempt.browserOpenCount;
    const isActiveBrowser = () =>
      isCurrent(attempt) &&
      attempt.browserOpenCount === browserOpenCount &&
      attempt.stage === 'portal';
    setPhase({ name: 'portal', portal: portalStep });
    try {
      const result = await openAuthSessionAsync(url, APP_SCHEME, { preferEphemeralSession: true });
      if (!isActiveBrowser()) {
        return;
      }
      if (result.type === 'success') {
        finishSignIn(attempt, false);
      } else if (result.type === 'cancel' || result.type === 'dismiss') {
        setPhase({ name: 'cancelled' });
      }
    } catch (error) {
      if (isActiveBrowser()) {
        setPhase({ name: 'failed', message: errorMessage(error) });
      }
    }
  }

  async function registerPasskey(attempt: Attempt) {
    const passkeyId = attempt.credentials?.passkeyId;
    if (!passkeyId || attempt.stage === 'passkey') {
      return;
    }
    attempt.stage = 'passkey';
    setPhase({ name: 'passkey-pending', methods: attempt.credentials?.methods ?? [] });
    try {
      await para.registerPasskey(passkeyId);
    } catch (error) {
      if (!isCurrent(attempt)) {
        return;
      }
      attempt.stage = 'credential';
      setPhase({
        name: 'passkey-failed',
        ceremony: 'create',
        code: error instanceof ParaPasskeyError ? error.code : null,
        message: errorMessage(error),
        methods: fallbackMethods(attempt),
      });
    }
  }

  async function loginWithPasskey(attempt: Attempt) {
    if (!isCurrent(attempt) || attempt.stage === 'passkey') {
      return;
    }
    attempt.stage = 'passkey';
    if (Platform.OS === 'ios') {
      dismissAuthSession();
    }
    setPhase({ name: 'passkey-login' });
    try {
      await para.loginWithPasskey();
    } catch (error) {
      if (!isCurrent(attempt)) {
        return;
      }
      attempt.stage = 'passkey-failed';
      setPhase({
        name: 'passkey-failed',
        ceremony: 'login',
        code: error instanceof ParaPasskeyError ? error.code : null,
        message: errorMessage(error),
        methods: [],
      });
    }
  }

  function start(signInStart: SignInStart) {
    run(signInStart).catch((error) => setPhase({ name: 'failed', message: errorMessage(error) }));
  }

  function endFlow() {
    const attempt = attemptRef.current;
    if (attempt?.stage === 'finishing') {
      return;
    }
    attemptRef.current = null;
    setPhase(IDLE);
    if (attempt?.isPending) {
      para
        .cancelAuthFlow()
        .catch((error) => setPhase({ name: 'failed', message: errorMessage(error) }));
    }
  }

  const actions: Omit<SignInFlow, 'phase'> = {
    startEmail: (email) => start({ kind: 'email', email }),
    startPhone: (phone) => start({ kind: 'phone', phone }),
    startOAuth: (method) => start({ kind: 'oauth', method }),
    reopenPortal: () => {
      const attempt = attemptRef.current;
      if (attempt?.stage === 'portal' && attempt.portalUrl && attempt.isPending) {
        void openPortal(attempt, attempt.portalUrl, attempt.portalStep);
      }
    },
    createPasskey: () => {
      const attempt = attemptRef.current;
      if (!attempt) {
        return;
      }
      runCredentialMethod(attempt, 'passkey');
    },
    choosePassword: () => {
      const attempt = attemptRef.current;
      if (!attempt) {
        return;
      }
      runCredentialMethod(attempt, 'password');
    },
    choosePin: () => {
      const attempt = attemptRef.current;
      if (!attempt) {
        return;
      }
      runCredentialMethod(attempt, 'pin');
    },
    retryPasskey: () => {
      const attempt = attemptRef.current;
      if (!attempt) {
        return;
      }
      if (attempt.stage === 'passkey-failed') {
        start(attempt.start);
        return;
      }
      runCredentialMethod(attempt, 'passkey');
    },
    reset: endFlow,
  };

  return { actions, syncState };
}

function withNativeCallback(url: string): string {
  const portalUrl = new URL(url);
  portalUrl.searchParams.set('nativeCallbackUrl', APP_SCHEME);
  return portalUrl.toString();
}

function readCredentialOffer(info: AuthStateInfo): CredentialOffer | null {
  if (!info.isCredentialSetup) {
    return null;
  }
  const methods: CredentialMethod[] = [];
  if (info.passkeyId) {
    methods.push('passkey');
  }
  if (info.passwordUrl) {
    methods.push('password');
  }
  if (info.pinUrl) {
    methods.push('pin');
  }
  if (methods.length === 0) {
    return null;
  }
  return {
    methods,
    passkeyId: info.passkeyId,
    passwordUrl: info.passwordUrl,
    pinUrl: info.pinUrl,
  };
}

function fallbackMethods(attempt: Attempt): CredentialMethod[] {
  return (attempt.credentials?.methods ?? []).filter((method) => method !== 'passkey');
}

const SignInFlowContext = createContext<SignInFlow | null>(null);

export function SignInFlowProvider({ children }: { children: ReactNode }) {
  const { authenticateWithEmailOrPhoneAsync } = useAuthenticateWithEmailOrPhone();
  const { authenticateWithOAuthAsync } = useAuthenticateWithOAuth();
  const [phase, setPhase] = useState<SignInPhase>(IDLE);
  const attemptRef = useRef<Attempt | null>(null);

  const snapshot = useParaState();
  const { actions, syncState } = useMemo(
    () =>
      createSignInActions(
        attemptRef,
        setPhase,
        authenticateWithEmailOrPhoneAsync,
        authenticateWithOAuthAsync
      ),
    [authenticateWithEmailOrPhoneAsync, authenticateWithOAuthAsync]
  );

  useEffect(() => {
    if (snapshot) {
      syncState(snapshot);
    }
  }, [snapshot, syncState]);

  const flow = useMemo<SignInFlow>(() => ({ phase, ...actions }), [phase, actions]);

  return <SignInFlowContext.Provider value={flow}>{children}</SignInFlowContext.Provider>;
}

export function useSignInFlow(): SignInFlow {
  const flow = useContext(SignInFlowContext);
  if (!flow) {
    throw new Error('useSignInFlow must be used inside SignInFlowProvider');
  }
  return flow;
}
