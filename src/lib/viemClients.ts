import { createPublicClient, fallback, http } from 'viem';
import { arbitrum, base, bsc, mainnet, polygon } from 'viem/chains';
import type { ChainId } from '../types';

/**
 * viem public clients over the public RPCs, no API key, no Node
 * polyfills in Vite. Used for real gas prices (getGasPrice) and any
 * other read-only call the app needs.
 *
 * Each chain uses viem's `fallback()` transport with the same
 * ordered public endpoints as src/lib/rpc.ts, so a 429 / timeout
 * on one endpoint automatically retries the next. Dead endpoints
 * (llamarpc 525, polygon-rpc 401) were removed 2026-12-13 after
 * live probing; publicnode endpoints lead where verified.
 *
 * The Ethereum client is rebuildable: a user-supplied RPC URL
 * (Settings drawer) is prepended to the fallback list, so the
 * custom endpoint is tried first and the public endpoints still
 * catch any failure. Other chains have no custom-URL setting.
 *
 * Each entry keeps its own chain-specific client type (Base has
 * deposit transactions, so the clients are not interchangeable),
 * the map is a union, not a single narrowed type.
 */
const DEFAULT_ETHEREUM_TRANSPORTS = [
  http('https://ethereum-rpc.publicnode.com'),
  http('https://eth.drpc.org'),
  http('https://cloudflare-eth.com'),
];

function buildEthereumClient(customUrl: string | null) {
  return createPublicClient({
    chain: mainnet,
    transport: fallback(
      customUrl
        ? [http(customUrl), ...DEFAULT_ETHEREUM_TRANSPORTS]
        : DEFAULT_ETHEREUM_TRANSPORTS,
    ),
  });
}

/** Current Ethereum client, rebuilt when the custom RPC changes. */
let ethereumClient = buildEthereumClient(null);

/** Swap the Ethereum client to (or back from) a custom RPC URL. */
export function setCustomEthereumRpcClient(url: string | null): void {
  ethereumClient = buildEthereumClient(url);
}

/** Current Ethereum mainnet client (custom-RPC aware), ENS reads use it. */
export function getEthereumClient() {
  return ethereumClient;
}

const CLIENTS = {
  ethereum: createPublicClient({
    chain: mainnet,
    transport: fallback(DEFAULT_ETHEREUM_TRANSPORTS),
  }),
  bsc: createPublicClient({
    chain: bsc,
    transport: fallback([
      http('https://bsc-dataseed.binance.org'),
      http('https://bsc-dataseed1.bnbchain.org'),
      http('https://bsc.publicnode.com'),
    ]),
  }),
  base: createPublicClient({
    chain: base,
    transport: fallback([
      http('https://mainnet.base.org'),
      http('https://base.publicnode.com'),
    ]),
  }),
  arbitrum: createPublicClient({
    chain: arbitrum,
    transport: fallback([
      http('https://arb1.arbitrum.io/rpc'),
      http('https://arbitrum-one.publicnode.com'),
    ]),
  }),
  polygon: createPublicClient({
    chain: polygon,
    transport: fallback([
      http('https://polygon-bor-rpc.publicnode.com'),
      http('https://polygon-bor.publicnode.com'),
      http('https://polygon.drpc.org'),
    ]),
  }),
  solana: null,
  bitcoin: null,
} satisfies Record<ChainId, unknown>;

/** Native gas price (wei) for an EVM chain via viem getGasPrice(). */
export async function getGasPriceWei(chain: ChainId): Promise<bigint> {
  // Ethereum reads the rebuildable client (custom RPC aware); other
  // chains read the static map.
  const client =
    chain === 'ethereum' ? ethereumClient : CLIENTS[chain];
  if (!client) throw new Error(`No viem client for ${chain}`);
  return client.getGasPrice();
}
