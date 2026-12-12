import {
  decodeFunctionData,
  parseAbiItem,
  toFunctionSelector,
  type Abi,
  type AbiFunction,
} from 'viem';
import { shortenAddress } from './format';
import type { Address } from '../types';
import { translateStored } from '../i18n/translations';

/**
 * Pre-flight calldata decoder, 100% client-side.
 *
 * Common 4-byte selectors are decoded locally with viem against a
 * built-in high-risk & standard DeFi ABI dictionary. Unknown selectors
 * fall back to the public 4byte directory (api.openchain.xyz). Nothing
 * here signs or broadcasts, it only explains what a transaction
 * WOULD do, in plain language, before the visitor signs it elsewhere.
 */

export const MAX_UINT256 = 2n ** 256n - 1n;
/** Amounts at/above this are treated as "unlimited" approvals. */
const UNLIMITED_THRESHOLD = 10n ** 30n;

export function isUnlimitedAmount(raw: bigint): boolean {
  return raw >= UNLIMITED_THRESHOLD;
}

/** "1,000,000" or "MaxUint256 (2²⁵⁶−1)" for the classic unlimited value. */
export function formatAmount(raw: bigint): string {
  if (raw === MAX_UINT256) return 'MaxUint256 (2²⁵⁶−1)';
  return raw.toLocaleString('en-US');
}

export interface Finding {
  severity: 'info' | 'warning' | 'critical';
  text: string;
}

export interface DecodedArg {
  name: string;
  type: string;
  /** Human-readable value (addresses shortened). */
  display: string;
  /** Full value for addresses / long hex (shown on hover). */
  full?: string;
  isAddress?: boolean;
  /** Red highlight, dangerous parameter (unlimited amount, operator…). */
  dangerous?: boolean;
  note?: string;
}

export interface InnerCall {
  selector: string;
  name: string | null;
  /** True when the inner call is an approval / permit. */
  risky: boolean;
  /** True when an inner approval uses an unlimited amount. */
  unlimited: boolean;
}

export interface DecodedCall {
  selector: string;
  known: boolean;
  source: 'builtin' | 'openchain' | 'unknown';
  functionName: string | null;
  signature: string | null;
  args: DecodedArg[];
  spender?: Address;
  operator?: Address;
  token?: Address;
  amount?: { raw: bigint; display: string; unlimited: boolean };
  /** setApprovalForAll approved flag. */
  approved?: boolean;
  innerCalls?: InnerCall[];
  /** True when a multicall contains an unlimited inner approval. */
  innerUnlimited?: boolean;
  findings: Finding[];
  /** Candidate signatures from the 4byte directory (unknown selector). */
  openchainNames?: string[];
}

interface FunctionEntry {
  key: string;
  name: string;
  signature: string;
  abi: string;
  category: 'approval' | 'transfer' | 'swap' | 'batch' | 'other';
  description: string;
}

const FUNCTION_ENTRIES: readonly FunctionEntry[] = [
  {
    key: 'approve',
    name: 'approve',
    signature: 'approve(address,uint256)',
    abi: 'function approve(address spender, uint256 amount)',
    category: 'approval',
    description: 'ERC-20 approval: allow the spender to use this token.',
  },
  {
    key: 'increaseAllowance',
    name: 'increaseAllowance',
    signature: 'increaseAllowance(address,uint256)',
    abi: 'function increaseAllowance(address spender, uint256 addedValue)',
    category: 'approval',
    description: 'Increase the ERC-20 allowance for the spender.',
  },
  {
    key: 'setApprovalForAll',
    name: 'setApprovalForAll',
    signature: 'setApprovalForAll(address,bool)',
    abi: 'function setApprovalForAll(address operator, bool approved)',
    category: 'approval',
    description: 'Full NFT collection approval (ERC-721 / ERC-1155).',
  },
  {
    key: 'permit',
    name: 'permit',
    signature: 'permit(address,address,uint256,uint256,uint8,bytes32,bytes32)',
    abi: 'function permit(address owner, address spender, uint256 value, uint256 deadline, uint8 v, bytes32 r, bytes32 s)',
    category: 'approval',
    description: 'EIP-2612 permit: approval via signature, no separate approve transaction.',
  },
  {
    key: 'permit2Approve',
    name: 'approve (Permit2)',
    signature: 'approve(address,address,uint160,uint48)',
    abi: 'function approve(address token, address spender, uint160 amount, uint48 expiration)',
    category: 'approval',
    description: 'Uniswap Permit2 approval: allowance via the Permit2 contract.',
  },
  {
    key: 'transfer',
    name: 'transfer',
    signature: 'transfer(address,uint256)',
    abi: 'function transfer(address to, uint256 amount)',
    category: 'transfer',
    description: 'Send ERC-20 tokens to another address.',
  },
  {
    key: 'transferFrom',
    name: 'transferFrom',
    signature: 'transferFrom(address,address,uint256)',
    abi: 'function transferFrom(address from, address to, uint256 amount)',
    category: 'transfer',
    description: 'Move tokens from one address to another (requires allowance).',
  },
  {
    key: 'multicall',
    name: 'multicall',
    signature: 'multicall(bytes[])',
    abi: 'function multicall(bytes[] data)',
    category: 'batch',
    description: 'Batch several calls in one transaction.',
  },
  {
    key: 'swapExactTokensForTokens',
    name: 'swapExactTokensForTokens',
    signature: 'swapExactTokensForTokens(uint256,uint256,address[],address,uint256)',
    abi: 'function swapExactTokensForTokens(uint256 amountIn, uint256 amountOutMin, address[] path, address to, uint256 deadline)',
    category: 'swap',
    description: 'Swap tokens via a router (Uniswap-style).',
  },
  {
    key: 'execute',
    name: 'execute',
    signature: 'execute(bytes,bytes[],uint256)',
    abi: 'function execute(bytes commands, bytes[] inputs, uint256 deadline)',
    category: 'other',
    description: 'Uniswap Universal Router execute: inner commands are not decoded here.',
  },
];

const SELECTOR_MAP: ReadonlyMap<string, FunctionEntry> = new Map(
  FUNCTION_ENTRIES.map((e) => [
    toFunctionSelector(parseAbiItem(e.abi) as AbiFunction).toLowerCase(),
    e,
  ]),
);

const ADDRESS_RE = /^0x[0-9a-fA-F]{40}$/;

function asAddress(v: unknown): Address | undefined {
  return typeof v === 'string' && ADDRESS_RE.test(v)
    ? (v as Address)
    : undefined;
}

function asBigint(v: unknown): bigint | undefined {
  return typeof v === 'bigint' ? v : undefined;
}

function formatDecodedArg(
  name: string,
  type: string,
  value: unknown,
): DecodedArg {
  if (typeof value === 'bigint') {
    return { name, type, display: formatAmount(value) };
  }
  if (typeof value === 'string') {
    if (ADDRESS_RE.test(value)) {
      return {
        name,
        type,
        display: shortenAddress(value),
        full: value,
        isAddress: true,
      };
    }
    if (type.startsWith('bytes')) {
      const bytes = Math.max(0, (value.length - 2) / 2);
      return {
        name,
        type,
        display: `${value.slice(0, 18)}… (${bytes} bytes)`,
        full: value,
      };
    }
    return { name, type, display: value };
  }
  if (typeof value === 'boolean') {
    return { name, type, display: value ? 'true' : 'false' };
  }
  if (Array.isArray(value)) {
    if (value.length === 0) return { name, type, display: '[] (empty)' };
    const items = value.map((v) =>
      typeof v === 'string' && ADDRESS_RE.test(v)
        ? shortenAddress(v)
        : typeof v === 'string' && v.startsWith('0x')
          ? `${v.slice(0, 10)}…`
          : typeof v === 'bigint'
            ? formatAmount(v)
            : String(v),
    );
    return { name, type, display: items.join(', ') };
  }
  return { name, type, display: String(value) };
}

/** Decode one calldata blob. Depth 1 = shallow (no multicall recursion). */
function decodeInternal(data: string, depth: 0 | 1): DecodedCall {
  const clean = data.trim();
  if (clean === '' || clean === '0x') {
    return {
      selector: '0x',
      known: true,
      source: 'builtin',
      functionName: '(native transfer)',
      signature: null,
      args: [],
      findings: [
        {
          severity: 'info',
          text: translateStored('lib.calldata.nativeTransfer'),
        },
      ],
    };
  }
  if (!/^0x[0-9a-fA-F]*$/.test(clean) || clean.length % 2 !== 0) {
    return {
      selector: '',
      known: false,
      source: 'unknown',
      functionName: null,
      signature: null,
      args: [],
      findings: [
        {
          severity: 'warning',
          text: translateStored('lib.calldata.invalidHex'),
        },
      ],
    };
  }
  const selector = clean.slice(0, 10).toLowerCase();
  const entry = SELECTOR_MAP.get(selector);
  if (!entry) {
    return {
      selector,
      known: false,
      source: 'unknown',
      functionName: null,
      signature: null,
      args: [],
      findings: [
        {
          severity: 'warning',
          text: translateStored('lib.calldata.unknownSelector', { selector }),
        },
      ],
    };
  }
  return decodeWithEntry(entry, clean, depth);
}

function decodeWithEntry(
  entry: FunctionEntry,
  data: string,
  depth: 0 | 1,
): DecodedCall {
  const item = parseAbiItem(entry.abi) as AbiFunction;
  const selector = data.slice(0, 10).toLowerCase();
  const base: Omit<DecodedCall, 'args' | 'findings'> = {
    selector,
    known: true,
    source: 'builtin',
    functionName: entry.name,
    signature: entry.signature,
  };
  let list: readonly unknown[];
  try {
    const decoded = decodeFunctionData({
      abi: [item] as unknown as Abi,
      data: data as `0x${string}`,
    });
    list = decoded.args as readonly unknown[];
  } catch {
    return {
      ...base,
      args: [],
      findings: [
        {
          severity: 'warning',
          text: translateStored('lib.calldata.decodeFailed', { name: entry.name }),
        },
      ],
    };
  }
  const args: DecodedArg[] = (item.inputs ?? []).map((input, i) =>
    formatDecodedArg(input.name ?? `arg${i}`, input.type, list[i]),
  );
  const findings: Finding[] = [];

  const amountOf = (
    raw: bigint | undefined,
  ): { raw: bigint; display: string; unlimited: boolean } | undefined =>
    raw === undefined
      ? undefined
      : {
          raw,
          display: formatAmount(raw),
          unlimited: isUnlimitedAmount(raw),
        };

  switch (entry.key) {
    case 'approve':
    case 'increaseAllowance': {
      const spender = asAddress(list[0]);
      const amount = amountOf(asBigint(list[1]));
      if (amount?.unlimited) {
        findings.push({
          severity: 'critical',
          text: translateStored('lib.calldata.unlimitedApproval'),
        });
        if (args[1]) {
          args[1].dangerous = true;
          args[1].note = translateStored('lib.calldata.unlimitedAmount');
        }
      } else if (amount) {
        findings.push({
          severity: 'info',
          text: translateStored('lib.calldata.limitedApproval', { amount: amount.display }),
        });
      }
      if (spender && args[0]) {
        args[0].note = translateStored('lib.calldata.spenderNote');
      }
      return { ...base, args, findings, spender, amount };
    }
    case 'setApprovalForAll': {
      const operator = asAddress(list[0]);
      const approved = list[1] === true;
      if (approved) {
        findings.push({
          severity: 'critical',
          text: translateStored('lib.calldata.fullCollectionApproval'),
        });
        if (args[0]) {
          args[0].dangerous = true;
          args[0].note = translateStored('lib.calldata.operatorNote');
        }
        if (args[1]) args[1].dangerous = true;
      } else {
        findings.push({
          severity: 'info',
          text: translateStored('lib.calldata.revokingCollection'),
        });
      }
      return { ...base, args, findings, operator, approved };
    }
    case 'permit':
    case 'permit2Approve': {
      // permit: (owner, spender, value, …), permit2: (token, spender, amount, …)
      // Both put spender at index 1 and amount at index 2.
      const token =
        entry.key === 'permit2Approve' ? asAddress(list[0]) : undefined;
      const spender = asAddress(list[1]);
      const amount = amountOf(asBigint(list[2]));
      if (amount?.unlimited) {
        findings.push({
          severity: 'critical',
          text: translateStored('lib.calldata.unlimitedPermit'),
        });
        const amountIdx = 2;
        if (args[amountIdx]) {
          args[amountIdx].dangerous = true;
          args[amountIdx].note = translateStored('lib.calldata.unlimitedAmount');
        }
      } else {
        findings.push({
          severity: 'warning',
          text: translateStored('lib.calldata.permit'),
        });
      }
      return { ...base, args, findings, spender, token, amount };
    }
    case 'transfer':
    case 'transferFrom': {
      findings.push({
        severity: 'info',
        text: translateStored('lib.calldata.plainTransfer'),
      });
      return { ...base, args, findings };
    }
    case 'multicall': {
      const inner = Array.isArray(list[0])
        ? (list[0] as readonly unknown[]).filter(
            (v): v is string => typeof v === 'string',
          )
        : [];
      const innerCalls: InnerCall[] = inner.map((call) => {
        const sel = call.slice(0, 10).toLowerCase();
        const innerEntry = SELECTOR_MAP.get(sel);
        let unlimited = false;
        let risky = false;
        if (
          innerEntry &&
          (innerEntry.category === 'approval' || innerEntry.key === 'permit')
        ) {
          risky = true;
          // One level deep only: never recurse into nested multicalls.
          if (depth === 0 && innerEntry.key !== 'multicall') {
            try {
              const sub = decodeWithEntry(innerEntry, call, 1);
              unlimited = sub.amount?.unlimited ?? false;
            } catch {
              unlimited = false;
            }
          }
        }
        return {
          selector: sel,
          name: innerEntry?.name ?? null,
          risky,
          unlimited,
        };
      });
      const riskyCount = innerCalls.filter((c) => c.risky).length;
      const innerUnlimited = innerCalls.some((c) => c.unlimited);
      if (innerUnlimited) {
        findings.push({
          severity: 'critical',
          text: translateStored('lib.calldata.multicallUnlimited'),
        });
      } else if (riskyCount > 0) {
        findings.push({
          severity: 'warning',
          text: translateStored('lib.calldata.multicallApprovals', { count: inner.length, risky: riskyCount }),
        });
      } else {
        findings.push({
          severity: 'info',
          text: translateStored('lib.calldata.multicallBatch', { count: inner.length }),
        });
      }
      return { ...base, args, findings, innerCalls, innerUnlimited };
    }
    case 'swapExactTokensForTokens': {
      findings.push({
        severity: 'info',
        text: translateStored('lib.calldata.swapRouter'),
      });
      return { ...base, args, findings };
    }
    case 'execute': {
      findings.push({
        severity: 'warning',
        text: translateStored('lib.calldata.universalRouter'),
      });
      return { ...base, args, findings };
    }
    default: {
      return { ...base, args, findings };
    }
  }
}

/** Decode calldata against the built-in dictionary. */
export function decodeCalldata(data: string): DecodedCall {
  return decodeInternal(data, 0);
}

/** 4byte directory lookup (openchain.xyz) for an unknown selector. */
export async function lookupSelectorOpenChain(
  selector: string,
): Promise<string[]> {
  try {
    const res = await fetch(
      `https://api.openchain.xyz/signature-database/v1/lookup?function=${selector}&filter=true`,
      { signal: AbortSignal.timeout(10000) },
    );
    if (!res.ok) return [];
    const json = (await res.json()) as {
      ok?: boolean;
      result?: { function?: Record<string, { name: string }[]> };
    };
    const list =
      json.result?.function?.[selector.toLowerCase()] ??
      json.result?.function?.[selector] ??
      [];
    return [...new Set(list.map((x) => x.name))].slice(0, 5);
  } catch {
    return [];
  }
}

/**
 * Try decoding with a signature from the 4byte directory, e.g.
 * "transfer(address,uint256)". Returns null when the signature does
 * not match the calldata.
 */
export function decodeWithSignature(
  name: string,
  data: string,
): DecodedCall | null {
  try {
    const item = parseAbiItem(`function ${name}`) as AbiFunction;
    const decoded = decodeFunctionData({
      abi: [item] as unknown as Abi,
      data: data as `0x${string}`,
    });
    const list = decoded.args as readonly unknown[];
    const args: DecodedArg[] = (item.inputs ?? []).map((input, i) =>
      formatDecodedArg(input.name ?? `arg${i}`, input.type, list[i]),
    );
    const selector = data.slice(0, 10).toLowerCase();
    // Best-effort spender/operator extraction from common arg names.
    const byName = (n: string): Address | undefined => {
      const idx = (item.inputs ?? []).findIndex(
        (input) => input.name === n,
      );
      return idx >= 0 ? asAddress(list[idx]) : undefined;
    };
    const spender = byName('spender');
    const operator = byName('operator');
    return {
      selector,
      known: true,
      source: 'openchain',
      functionName: item.name ?? name,
      signature: name,
      args,
      spender,
      operator,
      findings: [
        {
          severity: 'info',
          text: translateStored('lib.calldata.fourByte', { name }),
        },
      ],
    };
  } catch {
    return null;
  }
}

/* ------------------------------ Verdict ------------------------------ */

export type Verdict = 'safe' | 'caution' | 'critical';

/** Minimal reputation facts the verdict needs (mapped from scanContractRisk). */
export interface ReputationSummary {
  hasCode: boolean;
  verified: boolean;
  honeypot: boolean | null;
  cannotSellAll: boolean | null;
}

export interface VerdictResult {
  verdict: Verdict;
  title: string;
  reasons: string[];
}

export function computeVerdict(
  decoded: DecodedCall,
  target: ReputationSummary | null,
  spender: ReputationSummary | null,
  valueWei: bigint,
): VerdictResult {
  const reasons: string[] = [];
  let critical = false;
  let caution = false;
  // Title flags: the banner must name only risks that actually
  // fired. A caution from an unknown selector is not an unlimited
  // approval, and the title must never claim it is.
  let flaggedContract = false;
  let unlimitedApproval = false;
  let unknownFunction = false;
  let unverifiedTarget = false;

  // Plain native transfer, nothing to decode.
  if (decoded.functionName === '(native transfer)') {
    if (target && !target.hasCode) {
      reasons.push(
        'Native transfer to an EOA: no contract code at the destination address.',
      );
    } else {
      reasons.push(
        'Plain native transfer without calldata: no function is called.',
      );
    }
    return { verdict: 'safe', title: translateStored('lib.calldata.verdictSafe'), reasons };
  }

  if (target) {
    if (!target.hasCode) {
      caution = true;
      reasons.push(
        'Destination address is not a contract (EOA) but has calldata; this call will not execute any code.',
      );
    } else {
      if (target.honeypot === true) {
        critical = true;
        flaggedContract = true;
        reasons.push('Target flagged as a honeypot by GoPlus.');
      }
      if (target.cannotSellAll === true) {
        critical = true;
        flaggedContract = true;
        reasons.push(
          'Target token cannot be fully sold by holders (cannotSellAll).',
        );
      }
      if (!target.verified) {
        caution = true;
        unverifiedTarget = true;
        reasons.push(
          'Target source code is not verified on Sourcify.',
        );
      }
    }
  } else {
    caution = true;
    unverifiedTarget = true;
    reasons.push(
      'Target reputation could not be checked (API / RPC not responding).',
    );
  }

  if (decoded.approved === true) {
    critical = true;
    unlimitedApproval = true;
    reasons.push(
      'setApprovalForAll(true): the operator can move ALL NFTs in this collection.',
    );
  }

  if (decoded.amount?.unlimited) {
    unlimitedApproval = true;
    const spenderUnverified = !spender || !spender.verified;
    if (spenderUnverified) {
      critical = true;
      reasons.push(
        'Unlimited approval to an unverified spender.',
      );
    } else {
      caution = true;
      reasons.push(
        'Unlimited approval: amount is unlimited, even though the spender is verified.',
      );
    }
  }

  if (decoded.innerUnlimited) {
    critical = true;
    unlimitedApproval = true;
    reasons.push(
      'Multicall contains an unlimited approval inside.',
    );
  } else if ((decoded.innerCalls?.filter((c) => c.risky).length ?? 0) > 0) {
    caution = true;
    reasons.push('Multicall contains approval calls inside.');
  }

  if (spender) {
    if (spender.honeypot === true) {
      critical = true;
      flaggedContract = true;
      reasons.push('Spender flagged as a honeypot by GoPlus.');
    }
    if (!spender.hasCode) {
      caution = true;
      reasons.push(
        'Spender is an EOA (wallet), not a contract; it can move the approved tokens directly.',
      );
    } else if (!spender.verified) {
      caution = true;
      reasons.push('Spender source code is not verified on Sourcify.');
    }
  }

  if (!decoded.known) {
    caution = true;
    unknownFunction = true;
    reasons.push(
      'Unknown selector: the function is in neither the local dictionary nor the 4byte directory.',
    );
    if (valueWei > 0n) {
      caution = true;
      reasons.push(
        'Transaction carries native value to an unknown function.',
      );
    }
  }

  if (decoded.findings.some((f) => f.text.includes('Universal Router'))) {
    caution = true;
    reasons.push('Universal Router execute: inner commands are not decoded.');
  }

  if (critical) {
    return {
      verdict: 'critical',
      title: translateStored(
        flaggedContract
          ? 'lib.calldata.verdictCriticalFlagged'
          : unlimitedApproval
            ? 'lib.calldata.verdictCriticalUnlimited'
            : 'lib.calldata.verdictCritical',
      ),
      reasons,
    };
  }
  if (caution) {
    return {
      verdict: 'caution',
      title: translateStored(
        unlimitedApproval
          ? 'lib.calldata.verdictCautionUnlimited'
          : unknownFunction
            ? 'lib.calldata.verdictCautionUnknown'
            : unverifiedTarget
              ? 'lib.calldata.verdictCautionUnverified'
              : 'lib.calldata.verdictCaution',
      ),
      reasons,
    };
  }
  reasons.push(
    'Known function, verified target, and no unlimited approval.',
  );
  return { verdict: 'safe', title: translateStored('lib.calldata.verdictSafe'), reasons };
}
