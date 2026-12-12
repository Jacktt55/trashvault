import { useEffect, useRef, useState } from 'react';
import { encodeFunctionData, parseAbiItem, parseEther } from 'viem';
import {
  FileSearch,
  ShieldAlert,
  ShieldCheck,
  TriangleAlert,
} from 'lucide-react';
import { CHAINS, chainInfo } from '../data';
import { formatUnits, isAddress, shortenAddress } from '../lib/format';
import {
  MAX_UINT256,
  computeVerdict,
  decodeCalldata,
  decodeWithSignature,
  lookupSelectorOpenChain,
  type DecodedCall,
  type ReputationSummary,
  type VerdictResult,
} from '../lib/calldata';
import {
  APPROVAL_WATCHLIST,
  scanContractRisk,
  type ContractRiskResult,
} from '../lib/live';
import type { Address, ChainId, LiveTx } from '../types';
import { rpcRequest } from '../lib/rpc';
import SegmentedControl from './ui/SegmentedControl';
import Badge from './ui/Badge';
import { useLanguage } from '../i18n/useLanguage';
import type { TranslationKey } from '../i18n/translations';
import SkeletonCard from './ui/SkeletonCard';

const EVM_CHAINS = CHAINS.filter((c) =>
  ['ethereum', 'bsc', 'base', 'arbitrum', 'polygon'].includes(c.id),
);

function toSummary(r: ContractRiskResult | null): ReputationSummary | null {
  if (!r) return null;
  return {
    hasCode: r.hasCode,
    verified: r.verified,
    honeypot: r.goplus?.isHoneypot ?? null,
    cannotSellAll: r.goplus?.cannotSellAll ?? null,
  };
}

function ReputationCard({
  label,
  address,
  risk,
}: {
  label: string;
  address: Address;
  risk: ContractRiskResult | null;
}) {
  const { t } = useLanguage();
  const gp = risk?.goplus ?? null;
  const rows: { label: string; value: string; tone: 'green' | 'red' | 'amber' | 'grey' }[] = [
    {
      label: t('misc.calldata.repCode'),
      value:
        risk === null
          ? t('common.unknown')
          : risk.hasCode
            ? t('misc.calldata.repContractBytecode')
            : t('misc.calldata.repEoa'),
      tone: risk === null ? 'grey' : risk.hasCode ? 'green' : 'amber',
    },
    {
      label: t('misc.calldata.repSource'),
      value:
        risk === null
          ? t('common.unknown')
          : risk.verified
            ? t('misc.calldata.repVerified')
            : t('misc.calldata.repNotVerified'),
      tone: risk === null ? 'grey' : risk.verified ? 'green' : 'red',
    },
    {
      label: t('misc.calldata.repHoneypot'),
      value:
        gp?.isHoneypot === true
          ? t('misc.calldata.repHoneypotDetected')
          : gp?.isHoneypot === false
            ? t('misc.calldata.repNotHoneypot')
            : t('common.unknown'),
      tone:
        gp?.isHoneypot === true
          ? 'red'
          : gp?.isHoneypot === false
            ? 'green'
            : 'grey',
    },
    {
      label: t('misc.calldata.repBuySellTax'),
      value:
        gp !== null && gp.buyTax !== null && gp.buyTax !== undefined
          ? `${gp.buyTax}% / ${gp.sellTax ?? '?'}%`
          : t('common.unknown'),
      tone:
        gp !== null && gp.buyTax !== null && gp.buyTax <= 5
          ? 'green'
          : gp !== null && gp.buyTax !== null
            ? 'amber'
            : 'grey',
    },
    {
      label: t('misc.calldata.repOwner'),
      value:
        risk?.owner !== null && risk?.owner !== undefined
          ? shortenAddress(risk.owner)
          : gp?.ownerAddress
            ? shortenAddress(gp.ownerAddress)
            : t('common.unknown'),
      tone: 'grey',
    },
  ];
  const toneText = {
    green: 'text-profit',
    red: 'text-loss',
    amber: 'text-amber',
    grey: 'text-muted',
  } as const;
  return (
    <div className="rounded-lg border border-line bg-bg p-4">
      <p className="text-xs font-semibold uppercase tracking-wide text-muted">
        {label}
      </p>
      <p className="mt-1 break-all font-mono text-sm font-semibold text-ink">
        {shortenAddress(address)}
      </p>
      <dl className="mt-3 space-y-1.5">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-3 text-sm">
            <dt className="text-muted">{r.label}</dt>
            <dd className={`font-medium ${toneText[r.tone]}`}>{r.value}</dd>
          </div>
        ))}
      </dl>
      {risk === null && (
        <p className="mt-2 text-xs text-muted">
          {t('misc.calldata.repNoResponse')}
        </p>
      )}
    </div>
  );
}

/**
 * Pre-Flight Tx / Calldata Decoder, tempel alamat target + calldata
 * mentah, dan aplikasi menjelaskan fungsi apa yang dipanggil, argumen
 * berbahayanya, serta reputasi target dan spender, SEBELUM kamu
 * menandatangani apa pun. Semua decoding lokal (viem); hanya lookup
 * selector tak dikenal dan pemeriksaan reputasi yang memakai API publik.
 */
export interface DecoderRequest {
  hash: string;
  chain: ChainId;
  nonce: number;
}

interface CalldataDecoderProps {
  /** Tx-hash decode request from an Activity row. */
  request?: DecoderRequest | null;
  /**
   * Loaded activity for the active wallet, used for the prior
   * interaction check. Null means not loaded, reported honestly
   * as unknown instead of guessed.
   */
  activityTxs?: readonly LiveTx[] | null;
}

interface FetchedTx {
  hash: string;
  chain: ChainId;
  from: string;
  to: string | null;
  valueWei: bigint;
  input: string;
}

export default function CalldataDecoder({
  request = null,
  activityTxs = null,
}: CalldataDecoderProps) {
  const { t } = useLanguage();
  const [mode, setMode] = useState<'calldata' | 'hash'>('calldata');
  const [txHash, setTxHash] = useState('');
  const [fetchedTx, setFetchedTx] = useState<FetchedTx | null>(null);
  const [to, setTo] = useState('');
  const [chain, setChain] = useState<ChainId>('ethereum');
  const [data, setData] = useState('');
  const [valueEth, setValueEth] = useState('');
  const [error, setError] = useState<TranslationKey | ''>('');
  const [status, setStatus] = useState<'idle' | 'checking' | 'done'>('idle');
  const [decoded, setDecoded] = useState<DecodedCall | null>(null);
  const [targetRisk, setTargetRisk] = useState<ContractRiskResult | null>(
    null,
  );
  const [spenderRisk, setSpenderRisk] = useState<ContractRiskResult | null>(
    null,
  );
  const [verdict, setVerdict] = useState<VerdictResult | null>(null);

  const weth = APPROVAL_WATCHLIST.find((w) => w.token === 'WETH');
  const usdt = APPROVAL_WATCHLIST.find((w) => w.token === 'USDT');

  function sampleApprove(): void {
    if (!weth) return;
    setChain('ethereum');
    setTo(weth.tokenAddress);
    setValueEth('');
    setData(
      encodeFunctionData({
        abi: [
          parseAbiItem('function approve(address spender, uint256 amount)'),
        ],
        functionName: 'approve',
        args: [weth.spenderAddress as Address, MAX_UINT256],
      }),
    );
  }

  function sampleSetApprovalForAll(): void {
    if (!weth) return;
    setChain('ethereum');
    setTo(weth.tokenAddress);
    setValueEth('');
    setData(
      encodeFunctionData({
        abi: [
          parseAbiItem(
            'function setApprovalForAll(address operator, bool approved)',
          ),
        ],
        functionName: 'setApprovalForAll',
        args: [weth.spenderAddress as Address, true],
      }),
    );
  }

  function sampleTransfer(): void {
    if (!usdt) return;
    setChain('bsc');
    setTo(usdt.tokenAddress);
    setValueEth('');
    setData(
      encodeFunctionData({
        abi: [
          parseAbiItem('function transfer(address to, uint256 amount)'),
        ],
        functionName: 'transfer',
        args: [usdt.spenderAddress as Address, 10n * 10n ** 18n],
      }),
    );
  }

  async function runDecode(overrides?: {
    target: string;
    chain: ChainId;
    calldata: string;
    valueWei: bigint;
  }): Promise<void> {
    const target = overrides?.target ?? to.trim();
    if (!isAddress(target)) {
      setError('misc.calldata.errorInvalidTarget');
      return;
    }
    const calldata =
      overrides?.calldata ?? (data.trim() === '' ? '0x' : data.trim());
    if (!/^0x[0-9a-fA-F]*$/.test(calldata) || calldata.length % 2 !== 0) {
      setError('misc.calldata.errorInvalidCalldata');
      return;
    }
    const decodeChain = overrides?.chain ?? chain;
    let valueWei = overrides?.valueWei ?? 0n;
    if (!overrides) {
      try {
        valueWei =
          valueEth.trim() === ''
            ? 0n
            : parseEther(valueEth.trim() as `${number}`);
      } catch {
        setError('misc.calldata.errorInvalidValue');
        return;
      }
    }
    setError('');
    setStatus('checking');
    setDecoded(null);
    setVerdict(null);
    if (!overrides) setFetchedTx(null);

    let result = decodeCalldata(calldata);
    if (!result.known && result.selector) {
      const names = await lookupSelectorOpenChain(result.selector);
      if (names.length > 0) {
        for (const name of names) {
          const attempt = decodeWithSignature(name, calldata);
          if (attempt) {
            result = attempt;
            break;
          }
        }
        if (!result.known) result = { ...result, openchainNames: names };
      }
    }

    const subject = (result.spender ?? result.operator) as Address | undefined;
    const [targetResult, spenderResult] = await Promise.all([
      scanContractRisk(target, decodeChain).catch(() => null),
      subject
        ? scanContractRisk(subject, decodeChain).catch(() => null)
        : Promise.resolve(null),
    ]);

    setDecoded(result);
    setTargetRisk(targetResult);
    setSpenderRisk(spenderResult);
    setVerdict(
      computeVerdict(
        result,
        toSummary(targetResult),
        toSummary(spenderResult),
        valueWei,
      ),
    );
    setStatus('done');
  }

  /**
   * Tx hash lookup: fetch to, value, and input via public RPC
   * (eth_getTransactionByHash), trying the selected chain first
   * and then the other supported EVM chains, then run the exact
   * same decode and reputation flow as pasted calldata.
   */
  async function runHashLookup(
    hashInput: string,
    preferredChain: ChainId,
  ): Promise<void> {
    const hash = hashInput.trim();
    if (!/^0x[0-9a-fA-F]{64}$/.test(hash)) {
      setError('misc.calldata.errorInvalidHash');
      return;
    }
    setError('');
    setStatus('checking');
    setDecoded(null);
    setVerdict(null);
    setFetchedTx(null);
    const order = [
      preferredChain,
      ...EVM_CHAINS.map((c) => c.id).filter((id) => id !== preferredChain),
    ];
    let found: FetchedTx | null = null;
    let anyRpcAnswered = false;
    for (const candidate of order) {
      try {
        const raw = (await rpcRequest(
          candidate,
          'eth_getTransactionByHash',
          [hash],
        )) as {
          from?: string;
          to?: string | null;
          value?: string;
          input?: string;
        } | null;
        anyRpcAnswered = true;
        if (raw && typeof raw.from === 'string') {
          found = {
            hash,
            chain: candidate,
            from: raw.from,
            to: typeof raw.to === 'string' ? raw.to : null,
            valueWei:
              typeof raw.value === 'string' ? BigInt(raw.value) : 0n,
            input:
              typeof raw.input === 'string' && raw.input !== ''
                ? raw.input
                : '0x',
          };
          break;
        }
      } catch {
        // RPC outage on this chain, try the next one.
      }
    }
    if (!found) {
      setStatus('idle');
      setError(
        anyRpcAnswered
          ? 'misc.calldata.errorTxNotFound'
          : 'misc.calldata.errorTxLookupFailed',
      );
      return;
    }
    setFetchedTx(found);
    setChain(found.chain);
    if (found.to === null) {
      // Contract creation: nothing to decode against a target,
      // show the fetched facts with an honest empty verdict path.
      setStatus('done');
      setDecoded(decodeCalldata(found.input));
      setTargetRisk(null);
      setSpenderRisk(null);
      setVerdict(
        computeVerdict(decodeCalldata(found.input), null, null, found.valueWei),
      );
      return;
    }
    setTo(found.to);
    setData(found.input);
    setValueEth(
      found.valueWei === 0n ? '' : formatUnits(found.valueWei, 18),
    );
    await runDecode({
      target: found.to,
      chain: found.chain,
      calldata: found.input,
      valueWei: found.valueWei,
    });
  }

  /** Activity Decode action: prefill and look up immediately. */
  const handledNonceRef = useRef(0);
  useEffect(() => {
    if (!request || request.nonce === handledNonceRef.current) return;
    handledNonceRef.current = request.nonce;
    setMode('hash');
    setTxHash(request.hash);
    setChain(request.chain);
    void runHashLookup(request.hash, request.chain);
    // runHashLookup reads current state setters only.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [request]);

  const subjectAddress = decoded?.spender ?? decoded?.operator ?? null;
  const subjectLabel = decoded?.spender
    ? t('misc.calldata.spender')
    : decoded?.operator
      ? t('misc.calldata.operator')
      : null;

  /**
   * Plain-language action summary plus contract warnings for a
   * fetched transaction. Prior interaction reads the loaded
   * activity of the active wallet, excluding this very hash; when
   * activity is not loaded the state is unknown, never guessed.
   */
  const fetchedTarget = fetchedTx?.to ?? null;
  const priorInteraction: boolean | null =
    fetchedTx === null || fetchedTarget === null
      ? null
      : activityTxs === null
        ? null
        : activityTxs.some(
            (tx) =>
              tx.hash.toLowerCase() !== fetchedTx.hash.toLowerCase() &&
              (tx.to?.toLowerCase() === fetchedTarget.toLowerCase() ||
                tx.from.toLowerCase() === fetchedTarget.toLowerCase()),
          );
  const summaryText =
    fetchedTx !== null && decoded !== null
      ? fetchedTx.to === null
        ? t('misc.calldata.txCreation')
        : decoded.functionName === null &&
            (fetchedTx.input === '0x' || fetchedTx.input === '')
          ? t('misc.calldata.summaryTransfer', {
              amount: formatUnits(fetchedTx.valueWei, 18),
              symbol: chainInfo(fetchedTx.chain).nativeSymbol,
              target: shortenAddress(fetchedTx.to),
            })
          : fetchedTx.valueWei > 0n
            ? t('misc.calldata.summaryCall', {
                function:
                  decoded.functionName ??
                  t('misc.calldata.unknownFunction'),
                target: shortenAddress(fetchedTx.to),
                amount: formatUnits(fetchedTx.valueWei, 18),
                symbol: chainInfo(fetchedTx.chain).nativeSymbol,
              })
            : t('misc.calldata.summaryCallNoValue', {
                function:
                  decoded.functionName ??
                  t('misc.calldata.unknownFunction'),
                target: shortenAddress(fetchedTx.to),
              })
      : null;

  const verdictStyle =
    verdict?.verdict === 'critical'
      ? 'border-loss/50 bg-loss/10 text-loss'
      : verdict?.verdict === 'caution'
        ? 'border-amber/50 bg-amber/10 text-amber'
        : 'border-profit/50 bg-profit/10 text-profit';

  return (
    <section className="rounded-xl border border-line bg-surface p-6">
      <div className="mb-1 flex items-center gap-2.5">
        <FileSearch className="h-5 w-5 text-accent-2" />
        <h2 className="text-lg font-bold text-ink">
          {t('misc.calldata.title')}
        </h2>
      </div>
      <p className="mb-4 text-sm text-muted">
        {t('misc.calldata.description')}
      </p>

      <div className="mb-3">
        <SegmentedControl
          options={
            [
              { id: 'calldata', label: t('misc.calldata.modeCalldata') },
              { id: 'hash', label: t('misc.calldata.modeTxHash') },
            ] as const
          }
          value={mode}
          onChange={(next) => {
            setMode(next);
            setError('');
          }}
          ariaLabel={t('misc.calldata.modeAria')}
        />
      </div>

      {mode === 'hash' ? (
        <>
          <div className="grid gap-2.5 md:grid-cols-[180px_1fr]">
            <select
              value={chain}
              onChange={(e) => setChain(e.target.value as ChainId)}
              aria-label={t('misc.calldata.chain')}
              className="rounded-lg border border-line bg-bg px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
            >
              {EVM_CHAINS.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
            <input
              value={txHash}
              onChange={(e) => setTxHash(e.target.value)}
              type="text"
              spellCheck={false}
              placeholder={t('misc.calldata.hashPlaceholder')}
              aria-label={t('misc.calldata.hashAria')}
              className="min-w-0 rounded-lg border border-line bg-bg px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
            />
          </div>
          <div className="mt-3">
            <button
              onClick={() => void runHashLookup(txHash, chain)}
              disabled={status === 'checking'}
              className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
            >
              {status === 'checking'
                ? t('misc.calldata.lookingUp')
                : t('misc.calldata.lookupDecode')}
            </button>
          </div>
        </>
      ) : (
        <>
      <div className="grid gap-2.5 md:grid-cols-[180px_1fr]">
        <select
          value={chain}
          onChange={(e) => setChain(e.target.value as ChainId)}
          aria-label={t('misc.calldata.chain')}
          className="rounded-lg border border-line bg-bg px-3 py-2.5 text-sm text-ink focus:border-accent focus:outline-none"
        >
          {EVM_CHAINS.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </select>
        <input
          value={to}
          onChange={(e) => setTo(e.target.value)}
          type="text"
          spellCheck={false}
          placeholder={t('misc.calldata.targetPlaceholder')}
          aria-label={t('misc.calldata.targetAria')}
          className="min-w-0 rounded-lg border border-line bg-bg px-3.5 py-2.5 font-mono text-sm text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        />
      </div>

      <div className="mt-2.5 grid gap-2.5 md:grid-cols-[180px_1fr]">
        <input
          value={valueEth}
          onChange={(e) =>
            setValueEth(e.target.value.replace(/[^0-9.]/g, ''))
          }
          type="text"
          inputMode="decimal"
          placeholder={t('misc.calldata.valuePlaceholder')}
          aria-label={t('misc.calldata.valueAria')}
          className="rounded-lg border border-line bg-bg px-3.5 py-2.5 font-mono text-sm tabular-nums text-ink placeholder:text-muted focus:border-accent focus:outline-none"
        />
        <textarea
          value={data}
          onChange={(e) => setData(e.target.value)}
          rows={3}
          spellCheck={false}
          placeholder={t('misc.calldata.dataPlaceholder')}
          aria-label={t('misc.calldata.dataAria')}
          className="min-w-0 resize-y rounded-lg border border-line bg-bg px-3.5 py-2.5 font-mono text-sm break-all text-ink placeholder:text-muted focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/25"
        />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <button
          onClick={() => void runDecode()}
          disabled={status === 'checking'}
          className="rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-on-accent transition-colors hover:brightness-110 disabled:cursor-wait disabled:opacity-60"
        >
          {status === 'checking'
            ? t('misc.calldata.checking')
            : t('misc.calldata.decodeCheck')}
        </button>
        <span className="text-xs text-muted">{t('misc.calldata.examples')}</span>
        <button
          onClick={sampleApprove}
          disabled={status === 'checking'}
          className="rounded-full border border-line bg-bg px-3 py-1.5 font-mono text-xs text-accent transition-colors hover:border-accent hover:text-ink disabled:opacity-60"
        >
          {t('misc.calldata.sampleApproveUnlimited')}
        </button>
        <button
          onClick={sampleSetApprovalForAll}
          disabled={status === 'checking'}
          className="rounded-full border border-line bg-bg px-3 py-1.5 font-mono text-xs text-accent transition-colors hover:border-accent hover:text-ink disabled:opacity-60"
        >
          setApprovalForAll
        </button>
        <button
          onClick={sampleTransfer}
          disabled={status === 'checking'}
          className="rounded-full border border-line bg-bg px-3 py-1.5 font-mono text-xs text-accent transition-colors hover:border-accent hover:text-ink disabled:opacity-60"
        >
          transfer
        </button>
      </div>
        </>
      )}
      {error !== '' && (
        <p className="mt-2 text-sm text-loss">{t(error)}</p>
      )}

      {status === 'checking' && (
        <div className="mt-5">
          <SkeletonCard lines={3} />
        </div>
      )}

      {status === 'done' && decoded && verdict && (
        <div className="mt-5 space-y-4">
          {/* Verdict banner */}
          <div className={`rounded-lg border p-4 ${verdictStyle}`}>
            <p className="flex items-center gap-2 text-base font-extrabold tracking-tight">
              {verdict.verdict === 'safe' ? (
                <ShieldCheck className="h-5 w-5 shrink-0" />
              ) : verdict.verdict === 'critical' ? (
                <ShieldAlert className="h-5 w-5 shrink-0" />
              ) : (
                <TriangleAlert className="h-5 w-5 shrink-0" />
              )}
              {verdict.title}
            </p>
            <ul className="mt-2 space-y-1 text-sm leading-relaxed text-ink-2">
              {verdict.reasons.map((r) => (
                <li key={r} className="flex gap-2">
                  <span aria-hidden>•</span>
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Plain-language summary for a fetched transaction */}
          {fetchedTx !== null && summaryText !== null && (
            <div className="rounded-lg border border-line bg-bg p-4">
              <div className="flex flex-wrap items-center gap-1.5">
                <Badge variant="blue">
                  {t('misc.calldata.foundOnChain', {
                    chain: chainInfo(fetchedTx.chain).name,
                  })}
                </Badge>
                {targetRisk !== null &&
                  targetRisk.hasCode &&
                  !targetRisk.verified && (
                    <Badge variant="amber">
                      <TriangleAlert className="h-3 w-3" />
                      {t('misc.calldata.warnUnverified')}
                    </Badge>
                  )}
                {priorInteraction === false && (
                  <Badge variant="amber">
                    <TriangleAlert className="h-3 w-3" />
                    {t('misc.calldata.warnNoPriorInteraction')}
                  </Badge>
                )}
              </div>
              <p className="mt-2 text-base font-semibold text-ink">
                {summaryText}
              </p>
              <p className="mt-1 font-mono text-xs text-muted">
                {t('misc.calldata.txFrom', {
                  address: shortenAddress(fetchedTx.from),
                })}
                {fetchedTx.to !== null &&
                  ` · ${t('misc.calldata.txTo', {
                    address: shortenAddress(fetchedTx.to),
                  })}`}
              </p>
              {priorInteraction === null && fetchedTx.to !== null && (
                <p className="mt-1 text-xs text-muted">
                  {t('misc.calldata.priorInteractionUnknown')}
                </p>
              )}
            </div>
          )}

          {/* Decoded function */}
          <div className="rounded-lg border border-line bg-bg p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="font-mono text-sm font-bold text-ink">
                {decoded.functionName ?? t('misc.calldata.unknownFunction')}
              </p>
              <span className="flex gap-1.5">
                <Badge
                  variant={
                    decoded.source === 'builtin'
                      ? 'green'
                      : decoded.source === 'openchain'
                        ? 'blue'
                        : 'muted'
                  }
                >
                  {decoded.source === 'builtin'
                    ? t('misc.calldata.localDictionary')
                    : decoded.source === 'openchain'
                      ? t('misc.calldata.fourByteDirectory')
                      : t('common.unknown')}
                </Badge>
                <Badge variant="muted">{decoded.selector || '-'}</Badge>
              </span>
            </div>
            {decoded.signature && (
              <p className="mt-1 break-all font-mono text-xs text-muted">
                {decoded.signature}
              </p>
            )}
            {decoded.openchainNames && decoded.openchainNames.length > 0 && (
              <p className="mt-2 text-xs text-muted">
                {t('misc.calldata.candidatesPrefix')}{' '}
                <span className="font-mono text-ink-2">
                  {decoded.openchainNames.join(' · ')}
                </span>{' '}
                {t('misc.calldata.candidatesSuffix')}
              </p>
            )}

            {decoded.args.length > 0 && (
              <dl className="mt-3 space-y-1.5">
                {decoded.args.map((a) => (
                  <div
                    key={`${a.name}-${a.type}`}
                    className={`flex flex-wrap items-baseline justify-between gap-2 rounded-lg px-3 py-2 text-sm ${
                      a.dangerous
                        ? 'border border-loss/40 bg-loss/10'
                        : 'bg-surface'
                    }`}
                  >
                    <dt className="text-muted">
                      {a.name}{' '}
                      <span className="font-mono text-xs">{a.type}</span>
                      {a.note && (
                        <span className="ml-2 font-semibold text-loss">
                          {a.note}
                        </span>
                      )}
                    </dt>
                    <dd
                      title={a.full ?? a.display}
                      className={`font-mono break-all ${
                        a.dangerous ? 'font-bold text-loss' : 'text-ink'
                      }`}
                    >
                      {a.display}
                    </dd>
                  </div>
                ))}
              </dl>
            )}

            {decoded.innerCalls && decoded.innerCalls.length > 0 && (
              <div className="mt-3">
                <p className="mb-1.5 text-xs font-semibold uppercase tracking-wide text-muted">
                  {t('misc.calldata.innerCalls')}
                </p>
                <ul className="space-y-1">
                  {decoded.innerCalls.map((c) => (
                    <li
                      key={c.selector}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-surface px-3 py-2 font-mono text-xs"
                    >
                      <span className="text-ink">
                        {c.name ?? t('misc.calldata.unknownLower')}{' '}
                        <span className="text-muted">{c.selector}</span>
                      </span>
                      <span className="flex gap-1.5">
                        {c.risky && (
                          <Badge variant="amber">{t('misc.calldata.approvalBadge')}</Badge>
                        )}
                        {c.unlimited && (
                          <Badge variant="red">{t('misc.calldata.unlimitedBadge')}</Badge>
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Findings */}
          <div className="space-y-1.5">
            {decoded.findings.map((f) => (
              <p
                key={f.text}
                className={`rounded-lg border px-3.5 py-2.5 text-sm leading-relaxed ${
                  f.severity === 'critical'
                    ? 'border-loss/40 bg-loss/10 text-loss'
                    : f.severity === 'warning'
                      ? 'border-amber/40 bg-amber/10 text-amber'
                      : 'border-line bg-bg text-ink-2'
                }`}
              >
                {f.text}
              </p>
            ))}
          </div>

          {/* Reputation checks */}
          <div className="grid gap-3 md:grid-cols-2">
            <ReputationCard
              label={t('misc.calldata.targetContract')}
              address={to.trim() as Address}
              risk={targetRisk}
            />
            {subjectAddress && subjectLabel ? (
              <ReputationCard
                label={subjectLabel}
                address={subjectAddress}
                risk={spenderRisk}
              />
            ) : (
              <div className="rounded-lg border border-line bg-bg p-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-muted">
                  {t('misc.calldata.spenderOperator')}
                </p>
                <p className="mt-2 text-sm text-muted">
                  {t('misc.calldata.noSpenderNote')}
                </p>
              </div>
            )}
          </div>

          <p className="flex items-start gap-2 text-xs leading-relaxed text-muted">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber" />
            {t('misc.calldata.disclaimer')}
          </p>
        </div>
      )}
    </section>
  );
}
