/**
 * Feature-area strings: Activity, Gas, Portfolio, Yield, NFT,
 * Approvals, Contract Scanner. Web3 terms (APY, TVL, gwei, RPC,
 * Honeypot, Swap, Mint, Stake, Revoke, ENS, token symbols, chain
 * and protocol names) stay as-is in both languages.
 */
export const en = {
  // Shared across feature areas
  'features.chain': 'Chain',
  'features.contract': 'Contract',
  'features.contractAddress': 'Contract address',
  'features.tokenId': 'Token ID',
  'features.verified': 'Verified',
  'features.notVerified': 'Not verified',
  'features.honeypot': 'Honeypot',
  'features.notHoneypot': 'Not a honeypot',
  'features.sourceVerified': 'Source verified · Sourcify',
  'features.sourceNotVerified': 'Source not verified',
  'features.risk.low': 'low',
  'features.risk.medium': 'medium',
  'features.risk.high': 'high',
  'features.risk.critical': 'critical',
  'features.more': '+{count} more',

  // Activity log
  'features.activity.title': 'Activity Log',
  'features.activity.exportReport': 'Export Report',
  'features.activity.loadingMoreChains': ' · loading more chains…',
  'features.activity.sourceBlockscout': 'Live · Blockscout',
  'features.activity.sourceAlchemy': 'Live · Alchemy',
  'features.activity.sourceBoth': 'Live · Blockscout + Alchemy',
  'features.activity.filterAria': 'Filter activity',
  'features.activity.kind.transfer': 'Transfer',
  'features.activity.kind.swap': 'Swap',
  'features.activity.kind.approve': 'Approve',
  'features.activity.kind.revoke': 'Revoke',
  'features.activity.kind.mint': 'Mint',
  'features.activity.kind.stake': 'Stake',
  'features.activity.kind.contract': 'Contract Call',
  'features.activity.status.success': 'Succeeded',
  'features.activity.status.pending': 'Pending',
  'features.activity.status.failed': 'Failed',
  'features.activity.emptyNone':
    'No transactions found for this address on the readable chains.',
  'features.activity.emptyFilter': 'No activity for this filter.',
  'features.activity.viewOnHost': 'View on {host}',
  'features.activity.fromAddress': ' · from {address}',
  'features.activity.toAddress': ' · to {address}',
  'features.activity.contractCreation': ' · contract creation',
  'features.activity.scanContractTitle':
    'Scan contract {address} on {chain}',
  'features.activity.enrichmentNote':
    'Token amounts for {chain} could not be loaded right now. Affected rows say “Token amount unavailable” instead of showing a blank. Retrying automatically.',
  'features.activity.errorNote':
    '{chain} history could not be loaded right now ({message}), other chains are unaffected.',
  'features.activity.unavailableNote':
    '{chain} has no free public history API, so its transactions are not listed here. Use the explorer links below for the full {chain} history.',
  // Value-line fragments produced by lib/activityValue, mapped here
  'features.activity.value.tokenAmountUnavailable':
    'Token amount unavailable',
  'features.activity.value.tokenAmountUnavailableSuffix':
    ' · token amount unavailable',
  'features.activity.value.approveUnlimited': 'Approve unlimited {label}',
  'features.activity.value.approveAll': 'Approve all {label}',
  'features.activity.value.revokeAll': 'Revoke all {label}',
  'features.activity.value.approve': 'Approve {rest}',
  'features.activity.value.revoke': 'Revoke {rest}',
  'features.activity.value.moreSuffix': ' · +{count} more',

  // Gas tracker
  'features.gas.title': 'Gas Tracker',
  'features.gas.tooltip':
    'Gas fee = the cost of running a transaction on the blockchain. The busier the network, the higher the fee. Fees go to validators, not to TrashGod Vault.',
  'features.gas.cachedBadge': 'Cached RPC · Live Fallback',
  'features.gas.liveManual': 'Live · Manual',
  'features.gas.liveRpc': 'Live · RPC {seconds}s',
  'features.gas.loadingBadge': 'Loading live gas…',
  'features.gas.cheapest': 'Cheapest',
  'features.gas.feeMarket': 'fee market',
  'features.gas.readingLive': 'Reading live gas prices from public RPCs…',
  'features.gas.noChainMatch': 'No chain matches “{query}”.',

  // Token portfolio
  'features.portfolio.title': 'Token Portfolio',
  'features.portfolio.emptyTitle':
    'Token Portfolio: explore without a wallet',
  'features.portfolio.liveBadge': 'LIVE · DefiLlama',
  'features.portfolio.waitingPrices': 'Waiting for live prices',
  'features.portfolio.assetsShown': '{count} assets · {shown} shown',
  'features.portfolio.totalValue': 'Total Value',
  'features.portfolio.hideDust': 'Hide dust (<{amount})',
  'features.portfolio.col.asset': 'Asset',
  'features.portfolio.col.price': 'Price',
  'features.portfolio.col.balance': 'Balance',
  'features.portfolio.col.value': 'Value',
  'features.portfolio.viewDetailsAria': 'View {symbol} details',
  'features.portfolio.scanTitle': 'Scan {symbol} contract on {chain}',
  'features.portfolio.noMatch': 'No assets match “{query}”.',
  'features.portfolio.noneShown':
    'No assets shown, try turning off the small-balance filter.',

  // DeFi yield
  'features.yield.title': 'DeFi Yield',
  'features.yield.tooltip':
    'TVL (Total Value Locked) = the total funds everyone has deposited in this pool. A larger TVL usually means a busier, more liquid pool.',
  'features.yield.liveBadge': 'Live · DefiLlama',
  'features.yield.loadingBadge': 'Loading live pools…',
  'features.yield.loadingPools': 'Loading live pools from DefiLlama…',
  'features.yield.noPoolMatch': 'No pool matches “{query}”.',
  'features.yield.col.pool': 'Pool',
  'features.yield.col.risk': 'Risk',
  'features.yield.simulate': 'Simulate',
  'features.yield.audited': 'Audited',
  'features.yield.unaudited': 'Unaudited',
  'features.yield.auditBadge': '{audit} • {risk} Risk',
  'features.yield.footnote':
    'Audit badge = audited protocol + APY-derived risk score, not a full audit report.',
  'features.yield.earnBadge': 'Earn ~{apy} APY',
  'features.yield.earnBadgeAria':
    'See yield pools for idle {symbol}, best matching APY about {apy}',
  'features.yield.tokenFilter': 'Pools for {symbol}',
  'features.yield.clearTokenFilter': 'Clear token filter',
  'features.chainFilter.all': 'All Chains',
  'features.chainFilter.aria': 'Filter by chain',
  'features.chainFilter.empty': 'Nothing on this chain for the current filter.',
  'features.activity.decode': 'Decode',
  'features.activity.decodeTitle': 'Decode transaction {hash}',

  // NFT grid + lookup
  'features.nft.noArtwork': 'No artwork in metadata',
  'features.nft.loading': 'Loading NFTs from explorers…',
  'features.nft.showSpam': 'Show suspected spam ({count})',
  'features.nft.hideSpam': 'Hide suspected spam ({count})',
  'features.nft.spamNote':
    'Hidden by default. Artwork stays blurred so QR codes cannot be scanned.',
  'features.nft.suspectedSpam': 'Suspected spam',
  'features.nft.spamWarning':
    'This looks like a scam airdrop. Never scan QR codes or visit sites promoted by unsolicited NFTs.',
  'features.nft.allSpam':
    'Every NFT found here looks like suspected spam. Use the toggle above to inspect them blurred.',
  'features.nft.showMore': 'Show more',
  'features.nft.showingCount': 'Showing {shown} of {total}',
  'features.nft.lookup.title': 'Check NFT',
  'features.nft.lookup.description':
    'Paste an ERC-721 contract address and token ID. Metadata is read on-chain (tokenURI) and shown below.',
  'features.nft.lookup.contractPlaceholder': 'Contract address 0x…',
  'features.nft.lookup.viewNft': 'View NFT',
  'features.nft.lookup.reading': 'Reading…',
  'features.nft.lookup.errorInvalidContract':
    'Invalid contract address: must be 0x followed by 40 hex characters.',
  'features.nft.lookup.errorTokenId': 'Token ID must be a number.',
  'features.nft.lookup.errorNotFound':
    'Metadata not found, make sure this contract is ERC-721 and the token ID exists.',
  'features.nft.lookup.errorFailed':
    'Failed to read metadata: RPC / IPFS not responding.',
  'features.nft.lookup.tokenLine': 'Token #{tokenId} · {chain}',
  'features.nft.lookup.viewDetails': 'View details',
  'features.nft.lookup.detailsTitle': 'NFT details',
  'features.nft.lookup.drawerNote':
    'Metadata read on-chain via tokenURI, not demo data.',
  'features.nft.lookup.traits': 'Traits',

  // Approval checker
  'features.security.approvals.title': 'Approval Checker',
  'features.security.approvals.liveBadge': 'Live · on-chain',
  'features.security.approvals.waitingData': 'Waiting for live data',
  'features.security.approvals.activeCount': '{count} active',
  'features.security.approvals.description':
    "Token approvals to spenders, read directly from the chain (watchlist token × spender). Revoke ones you no longer use to reduce your wallet's attack surface.",
  'features.security.approvals.emptyClean':
    'No approvals found among checked token and spender pairs.',
  'features.security.approvals.emptyCleanNote':
    'Read on-chain from watchlist token × spender.',
  'features.security.approvals.emptyNotRead':
    'On-chain read has not succeeded yet.',
  'features.security.approvals.emptyNotReadNote':
    'RPC not responding, try refreshing the page.',
  'features.security.approvals.allowance': 'Allowance: {amount}',
  'features.security.approvals.lastUsed': 'Last used {when}',
  'features.security.approvals.notRecorded': 'not recorded',
  'features.security.approvals.tokenRiskChecking': 'Token risk: checking…',
  'features.security.approvals.notHoneypotGoplus':
    'Not a honeypot · GoPlus',
  'features.security.approvals.honeypotUnknown': 'Honeypot: unknown',
  'features.security.approvals.buyTax': 'Buy tax {tax}%',
  'features.security.approvals.revoke': 'Revoke',
  'features.security.approvals.signing': 'Signing...',
  'features.security.approvals.confirming': 'Confirming...',
  'features.security.approvals.revoked': 'Revoked',
  'features.security.approvals.hintConnect':
    'Connect wallet to revoke: read-only mode cannot send transactions.',
  'features.security.approvals.hintOwnerMismatch':
    'Connect wallet to revoke: this approval belongs to {owner} ({ownerAddress}), not the connected wallet {connected}.',
  'features.security.approvals.hintSend':
    'Send approve(spender, 0) from the connected wallet',
  'features.security.approvals.valueAtRisk': 'Total Value at Risk',
  'features.security.approvals.valueAtRiskNote':
    'Balance exposed to unlimited approvals, counted once per token even with several spenders.',
  'features.security.approvals.hygiene': 'Wallet Hygiene',
  'features.security.approvals.hygieneClean': 'Clean',
  'features.security.approvals.hygieneModerate': 'Moderate',
  'features.security.approvals.hygieneHighRisk': 'High Risk',
  'features.security.approvals.hygieneNote':
    'High Risk at 3 or more unlimited approvals, $10,000 or more exposed, or a high risk approval. Moderate with any unlimited approval or $100 or more exposed.',
  'features.security.approvals.revokeAllUnlimited':
    'Revoke All Unlimited ({count})',
  'features.security.approvals.revokeAllProgress':
    'Revoking {done} of {total}...',
  'features.security.approvals.revokeAllNone':
    'No unlimited approvals to revoke',
  'features.security.approvals.revokeAllHint':
    'Prompts one revoke transaction at a time in your wallet. Nothing is signed automatically.',

  // Contract risk scanner
  'features.security.scanner.title': 'Contract Risk Checker',
  'features.security.scanner.description':
    'Paste a contract address to check honeypot risk, buy/sell tax, liquidity, and ownership, live via RPC, Sourcify, and GoPlus.',
  'features.security.scanner.scan': 'Scan',
  'features.security.scanner.scanning': 'Scanning…',
  'features.security.scanner.examples': 'Examples:',
  'features.security.scanner.errorInvalid':
    'Invalid address: must be 0x followed by 40 hex characters.',
  'features.security.scanner.errorFailed':
    'Live check failed: RPC / API not responding.',
  'features.security.scanner.verificationUnknown':
    'Verification unknown · Sourcify unreachable',
  'features.security.scanner.honeypotDetected': 'Honeypot detected',
  'features.security.scanner.cannotBuy': 'This token cannot be bought.',
  'features.security.scanner.cannotSellAll':
    'Not all tokens can be sold.',
  'features.security.scanner.goplusData': 'Data: GoPlus',
  'features.security.scanner.buyTaxLabel': 'Buy Tax',
  'features.security.scanner.buyTaxHint': 'Tax when buying the token.',
  'features.security.scanner.sellTaxLabel': 'Sell Tax',
  'features.security.scanner.sellTaxHint': 'Tax when selling the token.',
  'features.security.scanner.liquidity': 'Liquidity',
  'features.security.scanner.locked': 'Locked {percent}%',
  'features.security.scanner.onDexLockUnknown':
    'On a DEX, lock not verified',
  'features.security.scanner.notOnDex': 'Not on a DEX',
  'features.security.scanner.liquidityHint':
    'Share of top holders that is locked (GoPlus).',
  'features.security.scanner.ownership': 'Ownership',
  'features.security.scanner.renounced': 'Renounced',
  'features.security.scanner.takeBack': 'Owner can take back control',
  'features.security.scanner.ownerActive': 'Owner active',
  'features.security.scanner.ownerRenouncedHint':
    'Owner = 0x000…000, cannot be changed again.',
  'features.security.scanner.ownerHint': 'Owner: {address}',
  'features.security.scanner.ownerNoResponse':
    'owner() did not respond (not Ownable?).',
  'features.security.scanner.sourceCode': 'Source Code',
  'features.security.scanner.sourceHint':
    'Source verification on Sourcify v2.',
  'features.security.scanner.goplusDown':
    'GoPlus is not responding right now. The honeypot, tax, and liquidity pills show "Unknown". The bytecode, verification, and owner() checks above are still live from RPC.',
  'features.security.scanner.disclaimer':
    'The risk score is computed from bytecode + verification; a honeypot cannot be proven 100% from static data; always check for yourself before interacting with a new token.',
  'features.security.scanner.notContract':
    'This address is not a contract (EOA or not deployed yet): there is no bytecode at this address.',
} as const;

export const id: Record<keyof typeof en, string> = {
  // Shared across feature areas
  'features.chain': 'Chain',
  'features.contract': 'Kontrak',
  'features.contractAddress': 'Alamat kontrak',
  'features.tokenId': 'Token ID',
  'features.verified': 'Terverifikasi',
  'features.notVerified': 'Belum terverifikasi',
  'features.honeypot': 'Honeypot',
  'features.notHoneypot': 'Bukan honeypot',
  'features.sourceVerified': 'Kode sumber terverifikasi · Sourcify',
  'features.sourceNotVerified': 'Kode sumber belum terverifikasi',
  'features.risk.low': 'rendah',
  'features.risk.medium': 'sedang',
  'features.risk.high': 'tinggi',
  'features.risk.critical': 'kritis',
  'features.more': '+{count} lagi',

  // Activity log
  'features.activity.title': 'Log Aktivitas',
  'features.activity.exportReport': 'Ekspor Laporan',
  'features.activity.loadingMoreChains': ' · memuat chain lain…',
  'features.activity.sourceBlockscout': 'Langsung · Blockscout',
  'features.activity.sourceAlchemy': 'Langsung · Alchemy',
  'features.activity.sourceBoth': 'Langsung · Blockscout + Alchemy',
  'features.activity.filterAria': 'Filter aktivitas',
  'features.activity.kind.transfer': 'Transfer',
  'features.activity.kind.swap': 'Swap',
  'features.activity.kind.approve': 'Setujui',
  'features.activity.kind.revoke': 'Revoke',
  'features.activity.kind.mint': 'Mint',
  'features.activity.kind.stake': 'Stake',
  'features.activity.kind.contract': 'Panggilan Kontrak',
  'features.activity.status.success': 'Berhasil',
  'features.activity.status.pending': 'Menunggu',
  'features.activity.status.failed': 'Gagal',
  'features.activity.emptyNone':
    'Tidak ada transaksi ditemukan untuk alamat ini di chain yang dapat dibaca.',
  'features.activity.emptyFilter': 'Tidak ada aktivitas untuk filter ini.',
  'features.activity.viewOnHost': 'Lihat di {host}',
  'features.activity.fromAddress': ' · dari {address}',
  'features.activity.toAddress': ' · ke {address}',
  'features.activity.contractCreation': ' · pembuatan kontrak',
  'features.activity.scanContractTitle':
    'Pindai kontrak {address} di {chain}',
  'features.activity.enrichmentNote':
    'Jumlah token untuk {chain} tidak bisa dimuat saat ini. Baris yang terdampak menampilkan “Jumlah token tidak tersedia”, bukan kosong. Mencoba lagi secara otomatis.',
  'features.activity.errorNote':
    'Riwayat {chain} tidak bisa dimuat saat ini ({message}), chain lain tidak terpengaruh.',
  'features.activity.unavailableNote':
    '{chain} tidak punya API riwayat publik gratis, jadi transaksinya tidak ditampilkan di sini. Gunakan tautan explorer di bawah untuk riwayat {chain} selengkapnya.',
  'features.activity.value.tokenAmountUnavailable':
    'Jumlah token tidak tersedia',
  'features.activity.value.tokenAmountUnavailableSuffix':
    ' · jumlah token tidak tersedia',
  'features.activity.value.approveUnlimited': 'Setujui {label} tanpa batas',
  'features.activity.value.approveAll': 'Setujui semua {label}',
  'features.activity.value.revokeAll': 'Revoke semua {label}',
  'features.activity.value.approve': 'Setujui {rest}',
  'features.activity.value.revoke': 'Revoke {rest}',
  'features.activity.value.moreSuffix': ' · +{count} lagi',

  // Gas tracker
  'features.gas.title': 'Pelacak Gas',
  'features.gas.tooltip':
    'Biaya gas = biaya menjalankan transaksi di blockchain. Semakin sibuk jaringan, semakin tinggi biayanya. Biaya masuk ke validator, bukan ke TrashGod Vault.',
  'features.gas.cachedBadge': 'Cache RPC · Cadangan Langsung',
  'features.gas.liveManual': 'Langsung · Manual',
  'features.gas.liveRpc': 'Langsung · RPC {seconds} dtk',
  'features.gas.loadingBadge': 'Memuat gas live…',
  'features.gas.cheapest': 'Termurah',
  'features.gas.feeMarket': 'pasar fee',
  'features.gas.readingLive': 'Membaca harga gas live dari RPC publik…',
  'features.gas.noChainMatch': 'Tidak ada chain yang cocok dengan “{query}”.',

  // Token portfolio
  'features.portfolio.title': 'Portofolio Token',
  'features.portfolio.emptyTitle':
    'Portofolio Token: jelajahi tanpa wallet',
  'features.portfolio.liveBadge': 'LIVE · DefiLlama',
  'features.portfolio.waitingPrices': 'Menunggu harga live',
  'features.portfolio.assetsShown': '{count} aset · {shown} ditampilkan',
  'features.portfolio.totalValue': 'Total Nilai',
  'features.portfolio.hideDust': 'Sembunyikan saldo kecil (<{amount})',
  'features.portfolio.col.asset': 'Aset',
  'features.portfolio.col.price': 'Harga',
  'features.portfolio.col.balance': 'Saldo',
  'features.portfolio.col.value': 'Nilai',
  'features.portfolio.viewDetailsAria': 'Lihat detail {symbol}',
  'features.portfolio.scanTitle': 'Pindai kontrak {symbol} di {chain}',
  'features.portfolio.noMatch': 'Tidak ada aset yang cocok dengan “{query}”.',
  'features.portfolio.noneShown':
    'Tidak ada aset ditampilkan, coba matikan filter saldo kecil.',

  // DeFi yield
  'features.yield.title': 'Yield DeFi',
  'features.yield.tooltip':
    'TVL (Total Value Locked) = total dana yang didepositkan semua orang di pool ini. TVL yang lebih besar biasanya berarti pool lebih ramai dan likuid.',
  'features.yield.liveBadge': 'Langsung · DefiLlama',
  'features.yield.loadingBadge': 'Memuat pool live…',
  'features.yield.loadingPools': 'Memuat pool live dari DefiLlama…',
  'features.yield.noPoolMatch': 'Tidak ada pool yang cocok dengan “{query}”.',
  'features.yield.col.pool': 'Pool',
  'features.yield.col.risk': 'Risiko',
  'features.yield.simulate': 'Simulasi',
  'features.yield.audited': 'Teraudit',
  'features.yield.unaudited': 'Belum teraudit',
  'features.yield.auditBadge': '{audit} • Risiko {risk}',
  'features.yield.footnote':
    'Badge audit = protokol teraudit + skor risiko dari APY, bukan laporan audit lengkap.',
  'features.yield.earnBadge': 'Hasilkan ~{apy} APY',
  'features.yield.earnBadgeAria':
    'Lihat pool yield untuk {symbol} yang menganggur, APY cocok terbaik sekitar {apy}',
  'features.yield.tokenFilter': 'Pool untuk {symbol}',
  'features.yield.clearTokenFilter': 'Hapus filter token',
  'features.chainFilter.all': 'Semua Chain',
  'features.chainFilter.aria': 'Filter berdasarkan chain',
  'features.chainFilter.empty': 'Tidak ada apa-apa di chain ini untuk filter saat ini.',
  'features.activity.decode': 'Decode',
  'features.activity.decodeTitle': 'Decode transaksi {hash}',

  // NFT grid + lookup
  'features.nft.noArtwork': 'Tidak ada gambar di metadata',
  'features.nft.loading': 'Memuat NFT dari explorer…',
  'features.nft.showSpam': 'Tampilkan dugaan spam ({count})',
  'features.nft.hideSpam': 'Sembunyikan dugaan spam ({count})',
  'features.nft.spamNote':
    'Disembunyikan secara default. Gambar tetap diburamkan agar kode QR tidak bisa dipindai.',
  'features.nft.suspectedSpam': 'Dugaan spam',
  'features.nft.spamWarning':
    'Ini terlihat seperti airdrop penipuan. Jangan pernah memindai kode QR atau membuka situs yang dipromosikan NFT tak dikenal.',
  'features.nft.allSpam':
    'Semua NFT di sini terlihat seperti dugaan spam. Gunakan tombol di atas untuk memeriksanya dalam keadaan buram.',
  'features.nft.showMore': 'Tampilkan lagi',
  'features.nft.showingCount': 'Menampilkan {shown} dari {total}',
  'features.nft.lookup.title': 'Cek NFT',
  'features.nft.lookup.description':
    'Tempel alamat kontrak ERC-721 dan token ID. Metadata dibaca on-chain (tokenURI) dan ditampilkan di bawah.',
  'features.nft.lookup.contractPlaceholder': 'Alamat kontrak 0x…',
  'features.nft.lookup.viewNft': 'Lihat NFT',
  'features.nft.lookup.reading': 'Membaca…',
  'features.nft.lookup.errorInvalidContract':
    'Alamat kontrak tidak valid: harus 0x diikuti 40 karakter hex.',
  'features.nft.lookup.errorTokenId': 'Token ID harus berupa angka.',
  'features.nft.lookup.errorNotFound':
    'Metadata tidak ditemukan, pastikan kontrak ini ERC-721 dan token ID-nya ada.',
  'features.nft.lookup.errorFailed':
    'Gagal membaca metadata: RPC / IPFS tidak merespons.',
  'features.nft.lookup.tokenLine': 'Token #{tokenId} · {chain}',
  'features.nft.lookup.viewDetails': 'Lihat detail',
  'features.nft.lookup.detailsTitle': 'Detail NFT',
  'features.nft.lookup.drawerNote':
    'Metadata dibaca on-chain via tokenURI, bukan data demo.',
  'features.nft.lookup.traits': 'Atribut',

  // Persetujuan checker
  'features.security.approvals.title': 'Pemeriksa Persetujuan',
  'features.security.approvals.liveBadge': 'Langsung · on-chain',
  'features.security.approvals.waitingData': 'Menunggu data terkini',
  'features.security.approvals.activeCount': '{count} aktif',
  'features.security.approvals.description':
    'Persetujuan token ke spender, dibaca langsung dari chain (token watchlist × spender). Revoke yang sudah tidak dipakai untuk mengurangi permukaan serangan wallet kamu.',
  'features.security.approvals.emptyClean':
    'Tidak ada persetujuan ditemukan di antara pasangan token dan spender yang diperiksa.',
  'features.security.approvals.emptyCleanNote':
    'Dibaca on-chain dari token watchlist × spender.',
  'features.security.approvals.emptyNotRead':
    'Pembacaan on-chain belum berhasil.',
  'features.security.approvals.emptyNotReadNote':
    'RPC tidak merespons, coba muat ulang halaman.',
  'features.security.approvals.allowance': 'Allowance: {amount}',
  'features.security.approvals.lastUsed': 'Terakhir dipakai {when}',
  'features.security.approvals.notRecorded': 'tidak tercatat',
  'features.security.approvals.tokenRiskChecking':
    'Risiko token: memeriksa…',
  'features.security.approvals.notHoneypotGoplus':
    'Bukan honeypot · GoPlus',
  'features.security.approvals.honeypotUnknown':
    'Honeypot: tidak diketahui',
  'features.security.approvals.buyTax': 'Pajak beli {tax}%',
  'features.security.approvals.revoke': 'Revoke',
  'features.security.approvals.signing': 'Menandatangani...',
  'features.security.approvals.confirming': 'Mengonfirmasi...',
  'features.security.approvals.revoked': 'Sudah direvoke',
  'features.security.approvals.hintConnect':
    'Hubungkan wallet untuk revoke: mode read-only tidak bisa mengirim transaksi.',
  'features.security.approvals.hintOwnerMismatch':
    'Hubungkan wallet untuk revoke: persetujuan ini milik {owner} ({ownerAddress}), bukan wallet yang terhubung {connected}.',
  'features.security.approvals.hintSend':
    'Kirim approve(spender, 0) dari wallet yang terhubung',
  'features.security.approvals.valueAtRisk': 'Total Nilai Berisiko',
  'features.security.approvals.valueAtRiskNote':
    'Saldo yang terekspos persetujuan unlimited, dihitung sekali per token meski spender-nya beberapa.',
  'features.security.approvals.hygiene': 'Kebersihan Wallet',
  'features.security.approvals.hygieneClean': 'Bersih',
  'features.security.approvals.hygieneModerate': 'Sedang',
  'features.security.approvals.hygieneHighRisk': 'Risiko Tinggi',
  'features.security.approvals.hygieneNote':
    'Risiko Tinggi pada 3 persetujuan unlimited atau lebih, eksposur $10.000 atau lebih, atau persetujuan berisiko tinggi. Sedang bila ada persetujuan unlimited atau eksposur $100 atau lebih.',
  'features.security.approvals.revokeAllUnlimited':
    'Revoke Semua Unlimited ({count})',
  'features.security.approvals.revokeAllProgress':
    'Me-revoke {done} dari {total}...',
  'features.security.approvals.revokeAllNone':
    'Tidak ada persetujuan unlimited untuk di-revoke',
  'features.security.approvals.revokeAllHint':
    'Meminta satu transaksi revoke dalam satu waktu di wallet kamu. Tidak ada yang ditandatangani otomatis.',

  // Contract risk scanner
  'features.security.scanner.title': 'Pemeriksa Risiko Kontrak',
  'features.security.scanner.description':
    'Tempel alamat kontrak untuk memeriksa risiko honeypot, pajak beli/jual, likuiditas, dan kepemilikan, live via RPC, Sourcify, dan GoPlus.',
  'features.security.scanner.scan': 'Pindai',
  'features.security.scanner.scanning': 'Memindai…',
  'features.security.scanner.examples': 'Contoh:',
  'features.security.scanner.errorInvalid':
    'Alamat tidak valid: harus 0x diikuti 40 karakter hex.',
  'features.security.scanner.errorFailed':
    'Pemeriksaan live gagal: RPC / API tidak merespons.',
  'features.security.scanner.verificationUnknown':
    'Verifikasi tidak diketahui · Sourcify tidak terjangkau',
  'features.security.scanner.honeypotDetected': 'Honeypot terdeteksi',
  'features.security.scanner.cannotBuy': 'Token ini tidak bisa dibeli.',
  'features.security.scanner.cannotSellAll':
    'Tidak semua token bisa dijual.',
  'features.security.scanner.goplusData': 'Data: GoPlus',
  'features.security.scanner.buyTaxLabel': 'Pajak Beli',
  'features.security.scanner.buyTaxHint': 'Pajak saat membeli token.',
  'features.security.scanner.sellTaxLabel': 'Pajak Jual',
  'features.security.scanner.sellTaxHint': 'Pajak saat menjual token.',
  'features.security.scanner.liquidity': 'Likuiditas',
  'features.security.scanner.locked': 'Terkunci {percent}%',
  'features.security.scanner.onDexLockUnknown':
    'Di DEX, kunci belum terverifikasi',
  'features.security.scanner.notOnDex': 'Tidak di DEX',
  'features.security.scanner.liquidityHint':
    'Porsi holder teratas yang terkunci (GoPlus).',
  'features.security.scanner.ownership': 'Kepemilikan',
  'features.security.scanner.renounced': 'Dilepas',
  'features.security.scanner.takeBack':
    'Owner bisa mengambil alih kembali',
  'features.security.scanner.ownerActive': 'Owner aktif',
  'features.security.scanner.ownerRenouncedHint':
    'Owner = 0x000…000, tidak bisa diubah lagi.',
  'features.security.scanner.ownerHint': 'Owner: {address}',
  'features.security.scanner.ownerNoResponse':
    'owner() tidak merespons (bukan Ownable?).',
  'features.security.scanner.sourceCode': 'Kode Sumber',
  'features.security.scanner.sourceHint':
    'Verifikasi kode sumber di Sourcify v2.',
  'features.security.scanner.goplusDown':
    'GoPlus sedang tidak merespons. Pill honeypot, pajak, dan likuiditas menampilkan "Tidak diketahui". Pemeriksaan bytecode, verifikasi, dan owner() di atas tetap live dari RPC.',
  'features.security.scanner.disclaimer':
    'Skor risiko dihitung dari bytecode + verifikasi; honeypot tidak bisa dibuktikan 100% dari data statis; selalu periksa sendiri sebelum berinteraksi dengan token baru.',
  'features.security.scanner.notContract':
    'Alamat ini bukan kontrak (EOA atau belum di-deploy): tidak ada bytecode di alamat ini.',
};
