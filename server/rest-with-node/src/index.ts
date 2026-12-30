import express, { Request, Response } from 'express';
import dotenv from 'dotenv';
import { createHmac, randomUUID, timingSafeEqual } from 'crypto';

dotenv.config();

const app = express();
app.post('/webhooks/para', express.raw({ type: 'application/json' }), handleParaWebhook);
app.use(express.json());

const PORT = Number(process.env.PORT ?? 4000);
const PARA_API_KEY = process.env.PARA_API_KEY;
const PARA_REST_BASE_URL = process.env.PARA_REST_BASE_URL ?? 'https://api.beta.getpara.com';
const PARA_WEBHOOK_SECRET = process.env.PARA_WEBHOOK_SECRET;

if (!PARA_API_KEY) {
  console.warn('PARA_API_KEY is not set. Requests to Para will fail until you add it to .env');
}

type WalletType = 'EVM' | 'SOLANA' | 'COSMOS' | 'STELLAR';

type WalletScheme = 'DKLS' | 'CGGMP' | 'ED25519';

type Wallet = {
  id: string;
  type: WalletType;
  scheme: WalletScheme;
  status: 'creating' | 'ready' | 'archived';
  address?: string;
  publicKey?: string;
  createdAt: string;
};

type CreateWalletBody = {
  type: WalletType;
  userIdentifier: string;
  userIdentifierType: string;
  scheme?: WalletScheme;
  cosmosPrefix?: string;
};

class ParaError extends Error {
  constructor(
    message: string,
    public status: number,
    public body: unknown,
  ) {
    super(message);
  }
}

async function callPara<T>(
  path: string,
  options: { method?: 'GET' | 'POST' | 'PATCH'; body?: unknown; idempotencyKey?: string } = {},
): Promise<T> {
  if (!PARA_API_KEY) {
    throw new Error('Set PARA_API_KEY in your .env first.');
  }

  const { method = 'GET', body, idempotencyKey } = options;
  const headers: Record<string, string> = {
    'X-API-Key': PARA_API_KEY,
    'X-Request-Id': randomUUID(),
  };

  if (idempotencyKey) {
    headers['Idempotency-Key'] = idempotencyKey;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const response = await fetch(`${PARA_REST_BASE_URL}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await response.text();
  let parsed: unknown = {};

  if (text) {
    try {
      parsed = JSON.parse(text);
    } catch {
      throw new ParaError('Para returned invalid JSON', response.status, text);
    }
  }

  if (!response.ok) {
    throw new ParaError(`Para responded with ${response.status}`, response.status, parsed);
  }

  return parsed as T;
}

function handleError(res: Response, error: unknown): void {
  if (error instanceof ParaError) {
    res.status(error.status).json({ error: error.message, details: error.body });
    return;
  }
  res.status(500).json({ error: error instanceof Error ? error.message : 'Unknown error' });
}

app.get('/', (_req, res) => {
  res.json({ message: 'Para REST example is running. See README for usage.' });
});

app.post('/rest/wallets', async (req: Request<unknown, unknown, CreateWalletBody>, res: Response) => {
  const { type, userIdentifier, userIdentifierType, scheme, cosmosPrefix } = req.body;

  if (!type || !userIdentifier || !userIdentifierType) {
    return res.status(400).json({ error: 'type, userIdentifier, and userIdentifierType are required' });
  }

  try {
    const wallet = await callPara<Wallet>('/v1/wallets', {
      method: 'POST',
      body: { type, userIdentifier, userIdentifierType, scheme, cosmosPrefix },
    });
    res.status(201).json(wallet);
  } catch (error) {
    handleError(res, error);
  }
});

app.get('/rest/wallets', async (req: Request, res: Response) => {
  const { userIdentifier, userIdentifierType, status } = req.query;

  if (!userIdentifier || !userIdentifierType) {
    return res.status(400).json({ error: 'userIdentifier and userIdentifierType query params are required' });
  }

  // Archived wallets are left out unless status=archived is passed, which lists only them.
  const query = new URLSearchParams({
    userIdentifier: String(userIdentifier),
    userIdentifierType: String(userIdentifierType),
  });
  if (status) query.set('status', String(status));

  try {
    const result = await callPara<{ data: Wallet[] }>(`/v1/wallets?${query}`);
    res.json(result);
  } catch (error) {
    handleError(res, error);
  }
});

app.get('/rest/wallets/:walletId', async (req: Request, res: Response) => {
  try {
    const wallet = await callPara<Wallet>(`/v1/wallets/${req.params.walletId}`);
    res.json(wallet);
  } catch (error) {
    handleError(res, error);
  }
});

app.patch('/rest/wallets/:walletId', async (req: Request<{ walletId: string }>, res: Response) => {
  const { userIdentifier, userIdentifierType } = req.body;

  if (!userIdentifier || !userIdentifierType) {
    return res.status(400).json({ error: 'userIdentifier and userIdentifierType are required' });
  }

  try {
    const wallet = await callPara<Wallet>(`/v1/wallets/${req.params.walletId}`, {
      method: 'PATCH',
      body: { userIdentifier, userIdentifierType },
    });
    res.json(wallet);
  } catch (error) {
    handleError(res, error);
  }
});

// Archive retires an unclaimed wallet: it drops out of GET /v1/wallets and every new operation on it (signing,
// transfers, identifier updates) returns 409 WALLET_ARCHIVED. Keys and funds are untouched. Restore puts it back
// exactly as it was. Both are idempotent and take no body.
app.post('/rest/wallets/:walletId/archive', async (req: Request<{ walletId: string }>, res: Response) => {
  try {
    const wallet = await callPara<Wallet>(`/v1/wallets/${encodeURIComponent(req.params.walletId)}/archive`, {
      method: 'POST',
    });
    res.json(wallet);
  } catch (error) {
    handleError(res, error);
  }
});

app.post('/rest/wallets/:walletId/restore', async (req: Request<{ walletId: string }>, res: Response) => {
  try {
    const wallet = await callPara<Wallet>(`/v1/wallets/${encodeURIComponent(req.params.walletId)}/restore`, {
      method: 'POST',
    });
    res.json(wallet);
  } catch (error) {
    handleError(res, error);
  }
});

app.post('/rest/wallets/:walletId/sign-raw', async (req: Request<{ walletId: string }>, res: Response) => {
  const { data } = req.body;

  if (!data || typeof data !== 'string' || !data.startsWith('0x')) {
    return res.status(400).json({ error: 'data must be a 0x-prefixed hex string' });
  }

  try {
    const result = await callPara<{ signature: string }>(`/v1/wallets/${req.params.walletId}/sign-raw`, {
      method: 'POST',
      body: { data },
    });
    res.json(result);
  } catch (error) {
    handleError(res, error);
  }
});

app.post(
  '/rest/wallets/:walletId/sign-transaction',
  async (req: Request<{ walletId: string }>, res: Response) => {
    const { transaction } = req.body;

    // EVM: transaction is an object with { to, chainId, ... }.
    // Solana: transaction is a base64-encoded string. Both legacy `Transaction` and
    // v0 `VersionedTransaction` (with Address Lookup Tables) are accepted — the REST
    // API auto-detects the format.
    const isEvm = transaction && typeof transaction === 'object' && !Array.isArray(transaction);
    const isSolana = typeof transaction === 'string' && transaction.length > 0;

    if (!isEvm && !isSolana) {
      return res.status(400).json({
        error:
          'transaction must be an EVM object ({ to, chainId, ... }) or a base64-encoded Solana transaction string',
      });
    }

    if (isEvm && (!transaction.to || !transaction.chainId)) {
      return res.status(400).json({ error: 'EVM transaction.to and transaction.chainId are required' });
    }

    try {
      const result = await callPara<{ signedTransaction: string }>(
        `/v1/wallets/${req.params.walletId}/sign-transaction`,
        { method: 'POST', body: { transaction } },
      );
      res.json(result);
    } catch (error) {
      handleError(res, error);
    }
  },
);

app.post(
  '/rest/wallets/:walletId/sign-typed-data',
  async (req: Request<{ walletId: string }>, res: Response) => {
    const { typedData } = req.body;

    if (!typedData || typeof typedData !== 'object') {
      return res.status(400).json({ error: 'typedData object is required' });
    }

    if (!typedData.domain || !typedData.types || !typedData.primaryType || !typedData.message) {
      return res.status(400).json({ error: 'typedData must include domain, types, primaryType, and message' });
    }

    try {
      const result = await callPara<{ signature: string }>(
        `/v1/wallets/${req.params.walletId}/sign-typed-data`,
        { method: 'POST', body: { typedData } },
      );
      res.json(result);
    } catch (error) {
      handleError(res, error);
    }
  },
);

app.post(
  '/rest/wallets/:walletId/sign-authorization',
  async (req: Request<{ walletId: string }>, res: Response) => {
    const { authorization } = req.body;

    if (!authorization || typeof authorization !== 'object') {
      return res.status(400).json({ error: 'authorization object is required' });
    }

    const address = authorization.contractAddress ?? authorization.address;
    if (!address || typeof address !== 'string') {
      return res.status(400).json({ error: 'authorization.address (or contractAddress) is required' });
    }

    if (authorization.chainId == null || authorization.nonce == null) {
      return res.status(400).json({ error: 'authorization.chainId and authorization.nonce are required' });
    }

    try {
      const result = await callPara<{
        address: string;
        chainId: number;
        nonce: number;
        r: string;
        s: string;
        yParity: number;
        signature: string;
      }>(`/v1/wallets/${req.params.walletId}/sign-authorization`, {
        method: 'POST',
        body: { authorization },
      });
      res.json(result);
    } catch (error) {
      handleError(res, error);
    }
  },
);

// Bridge USDC between EVM chains and Solana through Circle CCTP. chainId and destinationChainId are EVM chain IDs or
// "SOLANA" / "SOLANA_DEVNET". Replay the same body and Idempotency-Key to retry safely.
app.post('/rest/wallets/:walletId/bridge', async (req: Request<{ walletId: string }>, res: Response) => {
  const idempotencyKey = req.header('Idempotency-Key');
  const { chainId, destinationChainId, recipient, amount, speed, screeningRelease } = req.body;

  if (!idempotencyKey) {
    return res.status(400).json({ error: 'Idempotency-Key header is required' });
  }

  if (!chainId || !destinationChainId || !recipient || !amount) {
    return res.status(400).json({ error: 'chainId, destinationChainId, recipient and amount are required' });
  }

  try {
    const operation = await callPara<{ id: string; status: string }>(`/v1/wallets/${req.params.walletId}/bridge`, {
      method: 'POST',
      body: { chainId, destinationChainId, recipient, amount, speed, screeningRelease },
      idempotencyKey,
    });
    res.json(operation);
  } catch (error) {
    handleError(res, error);
  }
});

app.get('/rest/wallets/:walletId/bridge/operations/:operationId', async (req: Request, res: Response) => {
  try {
    const operation = await callPara<{ id: string; status: string }>(
      `/v1/wallets/${req.params.walletId}/bridge/operations/${req.params.operationId}`,
    );
    res.json(operation);
  } catch (error) {
    handleError(res, error);
  }
});

type BankAccount = { id: string; status: string; bankName: string | null; accountNumberMask: string | null };

type DirectBankBody = {
  accountHolderName: string;
  accountType: 'checking' | 'savings';
  routingNumber: string;
  accountNumber: string;
  bankName: string;
  rails: Array<'ach_credit' | 'same_day_ach_credit' | 'fednow_credit' | 'wire'>;
};

type BankAccountBody = ({ linkMethod: 'direct' } & DirectBankBody) | { linkMethod: 'plaid' };

type RampOrderBody = {
  direction: 'onramp' | 'offramp';
  walletId: string;
  amountUsd: string;
  bankAccountId: string;
  payoutRail?: DirectBankBody['rails'][number];
};

type RampOrder = { id: string; status: string; confirmationRevision: number };

type RampTarget =
  | { kind: 'bank_link'; bankAccountId: string }
  | { kind: 'order_confirmation'; orderId: string; revision: number };

app.post('/rest/ramps/brale/bank-accounts', async (req: Request<object, object, BankAccountBody>, res: Response) => {
  try {
    const result = await callPara<{ bankAccount: BankAccount }>('/v1/ramps/brale/bank-accounts', {
      method: 'POST',
      body: req.body,
    });
    res.status(201).json(result);
  } catch (error) {
    handleError(res, error);
  }
});

app.post('/rest/ramps/brale/orders', async (req: Request<object, object, RampOrderBody>, res: Response) => {
  const idempotencyKey = req.header('Idempotency-Key');
  if (!idempotencyKey) {
    return res.status(400).json({ error: 'Idempotency-Key header is required' });
  }

  try {
    const order = await callPara<RampOrder>('/v1/ramps/brale/orders', {
      method: 'POST',
      body: { ...req.body, provider: 'BRALE' },
      idempotencyKey,
    });
    res.status(201).json(order);
  } catch (error) {
    handleError(res, error);
  }
});

app.get('/rest/ramps/brale/orders/:orderId', async (req: Request<{ orderId: string }>, res: Response) => {
  try {
    const order = await callPara<RampOrder>(`/v1/ramps/brale/orders/${encodeURIComponent(req.params.orderId)}`);
    res.json(order);
  } catch (error) {
    handleError(res, error);
  }
});

app.post(
  '/rest/ramps/handoffs',
  async (req: Request<object, object, { email: string; target: RampTarget }>, res: Response) => {
    const { email, target } = req.body;
    if (!email || !target) {
      return res.status(400).json({ error: 'email and target are required' });
    }

    try {
      const handoff = await callPara<{ id: string; url: string; expiresAt: string }>('/v1/portal-handoffs', {
        method: 'POST',
        body: { action: 'ramp', target, expectedIdentity: { type: 'EMAIL', email } },
      });
      res.status(201).json(handoff);
    } catch (error) {
      handleError(res, error);
    }
  },
);

function hasValidSignature(rawBody: string, timestamp: string, signatureHeader: string, secret: string): boolean {
  const expected = Buffer.from(createHmac('sha256', secret).update(`${timestamp}.${rawBody}`).digest('base64'));
  return signatureHeader.split(' ').some((entry) => {
    const received = Buffer.from(entry.replace(/^v1,/, ''));
    return received.length === expected.length && timingSafeEqual(received, expected);
  });
}

function handleParaWebhook(req: Request, res: Response) {
  const timestamp = req.header('webhook-timestamp');
  const signature = req.header('webhook-signature');
  const rawBody = Buffer.isBuffer(req.body) ? req.body.toString('utf8') : '';
  const isFresh = Math.abs(Date.now() / 1000 - Number(timestamp)) <= 300;

  if (!PARA_WEBHOOK_SECRET || !timestamp || !signature || !isFresh) {
    return res.status(401).json({ error: 'Unverified webhook' });
  }
  if (!hasValidSignature(rawBody, timestamp, signature, PARA_WEBHOOK_SECRET)) {
    return res.status(401).json({ error: 'Unverified webhook' });
  }

  const event: { id: string; type: string; data: { orderId?: string } } = JSON.parse(rawBody);
  if (['offramp.completed', 'offramp.cancelled', 'offramp.reversed'].includes(event.type)) {
    console.log(`Order ${event.data.orderId}: ${event.type} (${event.id})`);
  }
  res.status(204).end();
}

app.listen(PORT, () => {
  console.log(`Para REST example listening on http://localhost:${PORT}`);
});
