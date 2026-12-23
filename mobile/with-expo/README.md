# Para Expo Example

An Expo app that shows how to call the Para React Native SDK and in what order. It covers sign-in, embedded wallets on five chains, signing, smart accounts, on-ramps and off-ramps, and account settings.

Every Para call lives in `src/para/`. The rest of the app is a sample UI that you can replace.

## Requirements

Expo Go does not work with this project. The Para SDK uses native modules, so you need a development build.

## Setup

1. Install dependencies.

   ```bash
   yarn install
   ```

2. Copy the env file and add your API key from [developer.getpara.com](https://developer.getpara.com).

   ```bash
   cp .env.example .env
   ```

3. Generate the native projects.

   ```bash
   yarn prebuild
   ```

4. Run the app.

   ```bash
   yarn ios
   yarn android
   ```

## Read this first

Each file shows its SDK calls in the order they run.

| Flow                   | Read in this order                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                              |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Setup                  | `index.js` (shim first), `metro.config.js` (crypto and buffer), `src/para/config.ts`, `src/para/client.ts`, `src/para/ParaAppProvider.tsx`, `app/_layout.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   |
| Sign in                | `src/para/auth/useSessionRestore.ts`, `src/para/auth/enabledOAuthMethods.ts`, `src/para/auth/SignInFlowProvider.tsx`, `src/screens/auth/SignInScreen.tsx`, `src/screens/auth/useSignInRoute.ts`, `src/screens/auth/ContinueInBrowserScreen.tsx`, `src/screens/auth/SecureAccountScreen.tsx`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| Wallets                | `src/para/wallets/useChainWallet.ts`, `src/para/wallets/useWalletList.ts`, `src/para/wallets/useCreateChainWallet.ts`, `src/para/wallets/useKeyExport.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| Signing (EVM)          | `src/para/wallets/evm/viem/useViemClient.ts`, then `useViemSignMessage.ts`, `useViemSignTypedData.ts`, `useViemSignTransaction.ts`, `useViemSendTransaction.ts`, `useViemWriteContract.ts` in the same folder. ethers: `useEthersSigner.ts`, then `useEthersSignMessage.ts`, `useEthersSignTypedData.ts`, `useEthersSendTransaction.ts`, `useEthersWriteContract.ts` in `src/para/wallets/evm/ethers/`. The containers that call them: `src/screens/wallets/sign-message/ViemSignMessage.tsx`, `ViemSignTypedData.tsx`, `EthersSignMessage.tsx`, `EthersSignTypedData.tsx`; `src/screens/wallets/sign-transaction/ViemSignTransaction.tsx`, `ViemWriteContract.tsx`, `EthersWriteContract.tsx`; `src/screens/wallets/send/ViemSendTransaction.tsx`, `EthersSendTransaction.tsx` |
| Signing (other chains) | `src/para/wallets/<chain>/use<Chain>Signer.ts` (Cosmos: `useCosmosProtoSigner.ts` and `useCosmosAminoSigner.ts`), then the sign and send hooks in that folder. The containers that call them: `src/screens/wallets/sign-message/<Chain>SignMessage.tsx` (Solana, Sui), `src/screens/wallets/sign-transaction/<Chain>SignTransaction.tsx` (Cosmos: `CosmosSignDirect.tsx` and `CosmosSignAmino.tsx`, Stellar also `StellarSignAuthEntry.tsx`), `src/screens/wallets/send/<Chain>Send.tsx`                                                                                                                                                                                                                                                                                        |
| Smart accounts         | `src/para/smart-account/session.ts`, `src/para/smart-account/useAlchemyAccount.ts`, then `src/para/smart-account/useSmartAccountSend.ts`. The container that calls them: `src/screens/smart-account/AlchemyAccount.tsx`, then `src/screens/smart-account/SmartAccountFlow.tsx`. Each other provider has its own `<Provider>Account.tsx` in the same folder                                                                                                                                                                                                                                                                                                                                                                                                                      |
| Ramps                  | `src/para/ramps/useRampOptions.ts`, `src/para/ramps/useRampCheckoutSetup.ts`, `src/para/ramps/hosted/useHostedCheckout.ts`, `src/para/ramps/brale-ach/useBankCheckout.ts`, `src/para/ramps/coinbase-apple-pay/useApplePayContact.ts`, `src/para/ramps/coinbase-apple-pay/useApplePayCheckout.ts`, `src/para/ramps/coinbase-apple-pay/useCoinbaseLimitUpgrade.ts`, `src/para/ramps/meld-headless/useKycStatus.ts`, `src/para/ramps/meld-headless/useVerifyKyc.ts`, `src/para/ramps/meld-headless/useShareKyc.ts`, `src/para/ramps/meld-headless/useCardCheckout.ts`                                                                                                                                                                                                              |
| Account                | `src/para/account/useAccountIdentity.ts`, `src/para/account/useSignOut.ts`, `src/para/account/linking/useLinkedLogins.ts`, `src/para/account/linking/useLinkLogin.ts`, `src/para/account/linking/useUnlinkLogin.ts`, `src/para/account/two-factor/twoFactorPosture.ts`, `src/para/account/two-factor/useAuthenticatorEnrollment.ts`                                                                                                                                                                                                                                                                                                                                                                                                                                             |

## Sign-in states

Inside `ParaProvider`, [SignInFlowProvider](src/para/auth/SignInFlowProvider.tsx) calls `useParaState()`. The hook returns `undefined` until the provider receives its first update. Start sign-in with `useAuthenticateWithEmailOrPhone` or `useAuthenticateWithOAuth`.

- Open the verification URL from `authStateInfo` or the OAuth URL from `onOAuthUrl` with `openAuthSessionAsync`.
- If the user closes the browser early, let them reopen the same URL or cancel the attempt with `cancelAuthFlow`.
- When the browser returns successfully, show “Finishing sign-in”. A new user may still need to choose a credential from `authStateInfo`. A returning user may receive a native passkey prompt through `onPasskeyLoginRequired`.
- Show “Preparing your wallets” when `corePhase` is `wallet_flow`. Keep the browser actions hidden until the SDK requests another step or the attempt ends.

Only a successful authentication request opens Home. A browser redirect alone does not confirm sign-in.

On launch, [useSessionRestore](src/para/auth/useSessionRestore.ts) checks the provider state and `useIsFullyLoggedIn()`. The loading mark stays on screen until the app can open Home or show Welcome.

## Transaction review

When Para requires review, [the client](src/para/client.ts) opens the review URL in the browser. If the user closes the browser before deciding, the request stays pending. Inside `ParaProvider`, [useSigningRequest](src/para/wallets/useSigningRequest.ts) reads `useTransactionReview()` and offers two actions while `status === 'pending'`.

- **Reopen review** calls `reopenReview()` for the same request. Portal may ask the user to verify again.
- **Stop waiting** calls `cancelReview()` to stop the local wait and return to the draft. To deny the request, choose Reject in Portal.

Use the signing call's result to decide what to show next. On iOS, [the browser helper](src/para/transactionReview.ts) dismisses the review browser before the app replaces the signing screen. If one operation needs two approvals, it also dismisses the first review before presenting the next. This keeps an approved review from covering the result.

## Alchemy smart accounts

[useAlchemyAccount](src/para/smart-account/useAlchemyAccount.ts) sets `accountVersion: 'v2'` for new ERC-4337 accounts and EIP-7702. For an existing ERC-4337 account created with v1, keep `accountVersion: 'v1'` or omit the option. Switching versions changes the smart account address and leaves assets at the original address.

## Environment

| Name                                                                                                                                                                                                                           | Use                                                                                                                             |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------- |
| `EXPO_PUBLIC_PARA_API_KEY`                                                                                                                                                                                                     | Your Para API key. Required.                                                                                                    |
| `EXPO_PUBLIC_PARA_ENV`                                                                                                                                                                                                         | `beta` (default), `prod`, `sandbox` or `dev`.                                                                                   |
| `EXPO_PUBLIC_PARA_API_BASE_URL`, `EXPO_PUBLIC_PARA_PORTAL_URL`, `EXPO_PUBLIC_PARA_MPC_NETWORK_URL`, `EXPO_PUBLIC_PARA_RELYING_PARTY_ID`                                                                                        | Local Para services. Read only when `EXPO_PUBLIC_PARA_ENV` is `dev`.                                                            |
| `EXPO_PUBLIC_ALCHEMY_API_KEY`, `EXPO_PUBLIC_ALCHEMY_GAS_POLICY_ID`                                                                                                                                                             | Alchemy smart account with gas sponsorship on Sepolia.                                                                          |
| `EXPO_PUBLIC_BICONOMY_API_KEY`, `EXPO_PUBLIC_CDP_RPC_TOKEN`, `EXPO_PUBLIC_PIMLICO_API_KEY`, `EXPO_PUBLIC_THIRDWEB_CLIENT_ID`, `EXPO_PUBLIC_ZERODEV_PROJECT_ID`, `EXPO_PUBLIC_GELATO_API_KEY`, `EXPO_PUBLIC_RHINESTONE_API_KEY` | Other smart account providers. Safe uses the Pimlico key. Rhinestone needs its own key and the Pimlico key. Porto needs no key. |

Each smart account provider except Porto needs its key.

## Folder layout

```
app/                Expo Router routes. Each route file re-exports one screen.
src/
  para/             Para config, client, provider, and one hook per job.
  screens/          Containers. Call Para hooks, navigate, and pass plain props to one view.
  ui/               Sample design kit: tokens, fonts, icons, primitives, components, views.
  lib/              Pure TypeScript shared by all layers.
scripts/
  check-boundaries.sh
```

To use Para with your own UI and state, copy `src/para/` with `src/lib/chains.ts` and `src/lib/errors.ts`, and keep the `@/*` path alias from `tsconfig.json`. `src/para/` does not import anything from `src/ui/` or `src/screens/`.

In `src/screens/wallets/` and `src/screens/smart-account/`, each chain, EVM library and smart account provider has its own container that calls its Para hook by name. The container file has the name of that hook without `use`: `src/screens/wallets/sign-message/SolanaSignMessage.tsx` calls `useSolanaSignMessage`. The route screen in the same folder picks the container with a `switch`. The flow file in that folder, such as `SignMessageFlow.tsx`, holds the screen state and renders the view.

`src/ui/` never imports Para, so it never hides a Para call. `yarn check:boundaries` checks these import rules.

## Networks

The app uses public testnets: Sepolia, Solana devnet, the Cosmos Hub provider testnet, Stellar testnet and Sui testnet. Biconomy and Coinbase CDP smart accounts run on Base Sepolia. The endpoints are in `src/para/networks.ts`.

## Ramps

Ramps run against the Para environment that `EXPO_PUBLIC_PARA_ENV` selects. The providers that the app shows come from the ramp settings of your API key.

## Development

```bash
yarn start
yarn typecheck
yarn lint
yarn format
yarn check:boundaries
```

## Notes

- `disableWorkers: true` is required in React Native, because Web Workers are not available.
- Para keeps the session in secure storage.
- `metro.config.js` replaces the `eventsource` package with an empty module. The Stellar SDK imports it only for Horizon streaming, which this app does not use.
- `babel.config.js` turns on `unstable_transformImportMeta`, because some wallet dependencies use `import.meta`.
- `metro.config.js` also replaces `libsodium-wrappers-sumo` with an empty module. Only nested `@cosmjs/crypto` imports it, and Hermes has no WebAssembly.
- `src/para/wallets/sui/client.ts` loads an `Intl.PluralRules` polyfill, because `@mysten/sui/grpc` calls it at import and Hermes does not have it.

## Credits

Interface icon paths in `src/ui/icons/glyphs/interfaceGlyphPaths.ts` come from [Phosphor Icons](https://phosphoricons.com) (MIT).

## License

MIT
