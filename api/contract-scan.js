/**
 * GET /api/contract-scan?address=0x...&chain=ethereum|bsc|base|arbitrum|polygon
 *
 * Server-side proxy for the Contract Scan: bytecode (eth_getCode)
 * + owner() via public RPCs, Sourcify verification, and GoPlus
 * token_security, so browser CORS/rate-limits never trigger a
 * spurious "Live check failed". Honest failure semantics are
 * identical to the client path (shared core):
 *   - RPC failure on every endpoint -> 502 no-store (the browser
 *     then falls back to its direct scan); NEVER a fake
 *     "not a contract (EOA)".
 *   - Sourcify unreachable -> verificationUnknown: true.
 *   - GoPlus down -> goplus: null ("Unknown" pills).
 * A real EOA is a 200 with hasCode: false.
 */
import {
  SCAN_CHAINS,
  scanContractCore,
} from './_lib/contractScanCore.js';
import {
  fetchWithTimeout,
  isValidAddress,
  queryParam,
  rejectNonGet,
  sendJson,
  NO_STORE,
} from './_lib/http.js';

/** Public RPC endpoints per chain (same set the browser uses). */
const RPC_ENDPOINTS = {
  ethereum: [
    'https://ethereum-rpc.publicnode.com',
    'https://eth.drpc.org',
    'https://cloudflare-eth.com',
  ],
  bsc: [
    'https://bsc-dataseed.binance.org',
    'https://bsc-dataseed1.bnbchain.org',
    'https://bsc-dataseed2.bnbchain.org',
    'https://bsc.publicnode.com',
  ],
  base: [
    'https://mainnet.base.org',
    'https://base.publicnode.com',
  ],
  arbitrum: [
    'https://arb1.arbitrum.io/rpc',
    'https://arbitrum-one.publicnode.com',
  ],
  polygon: [
    'https://polygon-bor-rpc.publicnode.com',
    'https://polygon-bor.publicnode.com',
    'https://polygon.drpc.org',
  ],
};

/**
 * JSON-RPC call trying endpoints in order, 7s timeout each,
 * at most 3 endpoints so a dead chain cannot hang the function.
 * Throws when every tried endpoint fails.
 */
async function rpcCall(chain, method, params) {
  const endpoints = (RPC_ENDPOINTS[chain] ?? []).slice(0, 3);
  let lastError = new Error(`No RPC endpoint for ${chain}`);
  for (const url of endpoints) {
    try {
      const res = await fetchWithTimeout(url, {
        timeoutMs: 7000,
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ jsonrpc: '2.0', method, params, id: 1 }),
      });
      if (!res.ok) throw new Error(`RPC HTTP ${res.status}`);
      const json = await res.json();
      if (json?.error) {
        throw new Error(json.error.message ?? 'RPC error');
      }
      return json?.result;
    } catch (e) {
      lastError = e instanceof Error ? e : lastError;
    }
  }
  throw lastError;
}

const deps = {
  rpcCall,
  fetchText: async (url) => {
    const res = await fetchWithTimeout(url, {
      timeoutMs: 7000,
      headers: { accept: 'application/json' },
    });
    return { ok: res.ok, status: res.status, text: await res.text() };
  },
  fetchJson: async (url) => {
    const res = await fetchWithTimeout(url, {
      timeoutMs: 7000,
      headers: { accept: 'application/json' },
    });
    if (!res.ok) throw new Error(`Upstream HTTP ${res.status}`);
    return res.json();
  },
};

export default async function handler(req, res) {
  if (rejectNonGet(req, res)) return;
  const address = queryParam(req, 'address');
  const chain = queryParam(req, 'chain');
  if (!isValidAddress(address)) {
    sendJson(
      res,
      400,
      { error: 'Invalid address: expected 0x followed by 40 hex characters.' },
      NO_STORE,
    );
    return;
  }
  if (!chain || !SCAN_CHAINS.includes(chain)) {
    sendJson(
      res,
      400,
      { error: `Invalid chain. Expected one of: ${SCAN_CHAINS.join(', ')}.` },
      NO_STORE,
    );
    return;
  }
  try {
    const result = await scanContractCore(address, chain, deps);
    sendJson(res, 200, result);
  } catch {
    // Base scan could not run (RPC down everywhere we tried).
    // 502 + no-store: the browser falls back to its direct scan
    // and renders its honest live-error state if that fails too.
    sendJson(
      res,
      502,
      { error: 'Live check failed: RPC / API not responding.' },
      NO_STORE,
    );
  }
}
