/**
 * Misc components + UI primitives: calldata decoder, token quick
 * inspector, token price chart, yield simulator drawer, address
 * labels, and small shared controls (copy / scan / tooltip).
 */
export const en = {
  // ---- UI primitives ----
  'misc.ui.scan': 'Scan',
  'misc.ui.copyAddress': 'Copy address',
  'misc.ui.copyWalletAddress': 'Copy wallet address',
  'misc.ui.explanation': 'Explanation',

  // ---- Address labels ----
  'misc.label.label': 'Label',
  'misc.label.editTitle': 'Edit label "{label}" ({status})',
  'misc.label.labelAddress': 'Label {address}',
  'misc.label.editFor': 'Edit label for {address}',
  'misc.label.namePlaceholder': 'Name, e.g. Uniswap Router',
  'misc.label.name': 'Label name',
  'misc.label.save': 'Save label',
  'misc.label.deleteTitle': 'Delete label "{label}"',
  'misc.label.delete': 'Delete label {label}',
  'misc.label.statusSafe': 'Safe',
  'misc.label.statusTrusted': 'Trusted',
  'misc.label.statusWatch': 'Watch',
  'misc.label.statusRisky': 'Risky',

  // ---- Calldata decoder ----
  'misc.calldata.title': 'Pre-Flight Tx / Calldata Decoder',
  'misc.calldata.description':
    'Paste the target address + raw calldata before you sign. The app decodes the function, flags dangerous parameters (unlimited approval, setApprovalForAll), and checks the reputation of the target and spender via Sourcify + GoPlus. All decoding is local; nothing is signed from here.',
  'misc.calldata.chain': 'Chain',
  'misc.calldata.targetPlaceholder': 'Target contract (to): 0x…',
  'misc.calldata.targetAria': 'Target contract address',
  'misc.calldata.valuePlaceholder': 'Value (ETH): 0',
  'misc.calldata.valueAria': 'Native value in ETH',
  'misc.calldata.dataPlaceholder':
    'Raw calldata (data): 0x…; leave empty for a plain native transfer',
  'misc.calldata.dataAria': 'Raw calldata',
  'misc.calldata.checking': 'Checking…',
  'misc.calldata.decodeCheck': 'Decode & Check',
  'misc.calldata.examples': 'Examples:',
  'misc.calldata.sampleApproveUnlimited': 'approve unlimited',
  'misc.calldata.errorInvalidTarget':
    'Invalid target address: must be 0x followed by 40 hex characters.',
  'misc.calldata.errorInvalidCalldata':
    'Calldata is not valid hex (must be 0x + an even number of hex characters).',
  'misc.calldata.errorInvalidValue':
    'Invalid native value, use a decimal number, e.g. 0.01.',
  'misc.calldata.unknownFunction': 'Unknown function',
  'misc.calldata.localDictionary': 'Local dictionary',
  'misc.calldata.fourByteDirectory': '4byte directory',
  'misc.calldata.candidatesPrefix': 'Candidates from the 4byte directory:',
  'misc.calldata.candidatesSuffix': '(none match this calldata).',
  'misc.calldata.innerCalls': 'Calls inside the multicall',
  'misc.calldata.unknownLower': 'unknown',
  'misc.calldata.approvalBadge': 'Approval',
  'misc.calldata.unlimitedBadge': 'Unlimited',
  'misc.calldata.targetContract': 'Target contract',
  'misc.calldata.spender': 'Spender',
  'misc.calldata.operator': 'Operator',
  'misc.calldata.spenderOperator': 'Spender / Operator',
  'misc.calldata.noSpenderNote':
    'This function does not extract a spender / operator address, no extra reputation check.',
  'misc.calldata.disclaimer':
    'This decoder only reads and explains. It signs nothing. A honeypot cannot be proven 100% from static data; always check for yourself before interacting with a new contract.',
  'misc.calldata.repCode': 'Code',
  'misc.calldata.repContractBytecode': 'Contract (has bytecode)',
  'misc.calldata.repEoa': 'EOA, not a contract',
  'misc.calldata.repSource': 'Source',
  'misc.calldata.repVerified': 'Verified · Sourcify',
  'misc.calldata.repNotVerified': 'Not verified',
  'misc.calldata.repHoneypot': 'Honeypot',
  'misc.calldata.repHoneypotDetected': 'Honeypot detected',
  'misc.calldata.repNotHoneypot': 'Not a honeypot',
  'misc.calldata.repBuySellTax': 'Buy / Sell Tax',
  'misc.calldata.repOwner': 'Owner',
  'misc.calldata.repNoResponse':
    'Reputation check did not respond (RPC / GoPlus / Sourcify), the verdict uses only the data available.',
  'misc.calldata.modeCalldata': 'Calldata',
  'misc.calldata.modeTxHash': 'Tx Hash',
  'misc.calldata.modeAria': 'Decoder input mode',
  'misc.calldata.hashPlaceholder': 'Transaction hash: 0x…',
  'misc.calldata.hashAria': 'Transaction hash',
  'misc.calldata.lookupDecode': 'Look Up & Decode',
  'misc.calldata.lookingUp': 'Looking up…',
  'misc.calldata.errorInvalidHash':
    'Invalid transaction hash: must be 0x followed by 64 hex characters.',
  'misc.calldata.errorTxNotFound':
    'Transaction not found on the selected chain or the other supported chains. Check the hash and chain.',
  'misc.calldata.errorTxLookupFailed':
    'Transaction lookup failed: RPC not responding. Try again.',
  'misc.calldata.foundOnChain': 'Found on {chain}',
  'misc.calldata.summaryTransfer':
    'Sends {amount} {symbol} to {target}.',
  'misc.calldata.summaryCall':
    'Calls {function} on {target} with {amount} {symbol} attached.',
  'misc.calldata.summaryCallNoValue':
    'Calls {function} on {target} with no native value attached.',
  'misc.calldata.warnUnverified': 'Unverified contract',
  'misc.calldata.warnNoPriorInteraction': 'No prior wallet interaction',
  'misc.calldata.priorInteractionUnknown':
    'Prior interaction unknown: activity for the active wallet is not loaded.',
  'misc.calldata.txFrom': 'From {address}',
  'misc.calldata.txTo': 'To {address}',
  'misc.calldata.txCreation': 'Contract creation transaction',

  // ---- Token quick inspector ----
  'misc.inspector.combinedBalance': 'Combined balance',
  'misc.inspector.combinedValue': 'Combined value',
  'misc.inspector.priceHistory': 'Price history',
  'misc.inspector.priceHistoryFor': 'Price history for {symbol} on {chain}.',
  'misc.inspector.allocationByChain': 'Allocation by chain',
  'misc.inspector.expandBreakdown': 'Expand {chain} wallet breakdown',
  'misc.inspector.collapseBreakdown': 'Collapse {chain} wallet breakdown',
  'misc.inspector.contract': 'Contract',
  'misc.inspector.viewOnHost': 'View on {host} ↗',
  'misc.inspector.nativeGasAsset': 'Native Gas Asset',
  'misc.inspector.openHost': 'Open {host} ↗',
  'misc.inspector.recentActivity': 'Recent activity',
  'misc.inspector.loadingActivity': 'Loading on-chain activity…',
  'misc.inspector.noRecentTx':
    'No recent {symbol} transactions found for this wallet on the readable chains.',
  'misc.inspector.contractCall': 'Contract Call',
  'misc.inspector.txTransfer': 'Transfer',
  'misc.inspector.txSwap': 'Swap',
  'misc.inspector.txApprove': 'Approve',
  'misc.inspector.txRevoke': 'Revoke',
  'misc.inspector.txMint': 'Mint',
  'misc.inspector.txStake': 'Stake',
  'misc.inspector.statusSuccess': 'success',
  'misc.inspector.statusFailed': 'failed',
  'misc.inspector.statusPending': 'pending',
  'misc.inspector.swapSimulation': 'Swap simulation (not a transaction)',
  'misc.inspector.amountOf': 'Amount of {symbol}',

  // ---- Token price chart ----
  'misc.chart.timeframeAria': 'Price history timeframe',
  'misc.chart.liveHistory': 'Live history · DefiLlama',
  'misc.chart.illustrativeTrend': 'Illustrative trend',
  'misc.chart.illustrativeTitle':
    'No price history available for this token on DefiLlama. This curve is extrapolated from the live price and 24h change, like the portfolio sparkline.',
  'misc.chart.loadingHistory': 'Loading history…',
  'misc.chart.noHistory': 'No history',
  'misc.chart.loadingPriceHistory': 'Loading price history',
  'misc.chart.historyUnavailable': 'Price history unavailable for this token.',
  'misc.chart.chartAria': '{symbol} price history, {delta} over {range}',
  'misc.chart.illustrativeSuffix':
    ' (illustrative trend, not fetched history)',
  'misc.chart.lowHigh': 'Low {low} · High {high}',

  // ---- Yield simulator drawer ----
  'misc.yield.simulateTitle': 'Simulate: {protocol} · {pair}',
  'misc.yield.simulatePool': 'Simulate Pool',
  'misc.yield.choosePool': 'Choose a pool to simulate.',
  'misc.yield.apyLive': 'APY {apy}% · live',
  'misc.yield.stablePairBadge': 'Stablecoin Pair · Minimal IL',
  'misc.yield.categoryLending': 'lending',
  'misc.yield.categoryLp': 'lp',
  'misc.yield.categoryStaking': 'staking',
  'misc.yield.categoryVault': 'vault',
  'misc.yield.initialDeposit': 'Initial Deposit (USD)',
  'misc.yield.initialDepositAria': 'Initial deposit in USD',
  'misc.yield.timeHorizon': 'Time Horizon',
  'misc.yield.timeHorizonAria': 'Time horizon',
  'misc.yield.priceChange': 'Simulated Token Price Change',
  'misc.yield.locked': '0% (locked)',
  'misc.yield.priceChangeAria': 'Simulated token price change in percent',
  'misc.yield.stableNote':
    'Stablecoin Pair · Minimal IL: both sides of the pair are pegged to $1, so prices do not move and impermanent loss ≈ 0.',
  'misc.yield.singleAssetNote':
    'Single-asset pool ({category}), no AMM impermanent loss. Price moves affect the position and HODL equally; the only difference is the yield.',
  'misc.yield.ammNote':
    '50/50 AMM model: relative price change of the first token vs the second token in the pair.',
  'misc.yield.yieldEarned': 'Yield Earned',
  'misc.yield.compoundedSimple': 'compounded · simple {amount}',
  'misc.yield.impermanentLoss': 'Impermanent Loss',
  'misc.yield.netVsHodl': 'Net Position vs Simply Holding (HODL)',
  'misc.yield.netPosition': 'Net position',
  'misc.yield.hodlValue': 'HODL value',
  'misc.yield.verdictPositive':
    'Yield covers the impermanent loss, the LP position beats HODL in this scenario.',
  'misc.yield.verdictNegative':
    'Impermanent loss is larger than the yield. HODL wins in this scenario.',
  'misc.yield.enterValidDeposit': 'Enter a valid deposit to see the simulation.',
  'misc.yield.disclaimer':
    'Simulation only, not financial advice. APY changes over time, and IL is computed with the standard constant-product formula. Real pools may use different curves.',
} as const;

export const id: Record<keyof typeof en, string> = {
  // ---- UI primitives ----
  'misc.ui.scan': 'Pindai',
  'misc.ui.copyAddress': 'Salin alamat',
  'misc.ui.copyWalletAddress': 'Salin alamat wallet',
  'misc.ui.explanation': 'Penjelasan',

  // ---- Address labels ----
  'misc.label.label': 'Label',
  'misc.label.editTitle': 'Edit label "{label}" ({status})',
  'misc.label.labelAddress': 'Beri label {address}',
  'misc.label.editFor': 'Edit label untuk {address}',
  'misc.label.namePlaceholder': 'Nama, mis. Uniswap Router',
  'misc.label.name': 'Nama label',
  'misc.label.save': 'Simpan label',
  'misc.label.deleteTitle': 'Hapus label "{label}"',
  'misc.label.delete': 'Hapus label {label}',
  'misc.label.statusSafe': 'Aman',
  'misc.label.statusTrusted': 'Tepercaya',
  'misc.label.statusWatch': 'Dipantau',
  'misc.label.statusRisky': 'Berisiko',

  // ---- Calldata decoder ----
  'misc.calldata.title': 'Decoder Tx / Calldata Pra-Tanda Tangan',
  'misc.calldata.description':
    'Tempel alamat target + calldata mentah sebelum menandatangani. Aplikasi men-decode fungsinya, menandai parameter berbahaya (persetujuan tak terbatas, setApprovalForAll), dan memeriksa reputasi target dan spender lewat Sourcify + GoPlus. Semua decoding lokal; tidak ada yang ditandatangani dari sini.',
  'misc.calldata.chain': 'Chain',
  'misc.calldata.targetPlaceholder': 'Kontrak target (to): 0x…',
  'misc.calldata.targetAria': 'Alamat kontrak target',
  'misc.calldata.valuePlaceholder': 'Nilai (ETH): 0',
  'misc.calldata.valueAria': 'Nilai token asli dalam ETH',
  'misc.calldata.dataPlaceholder':
    'Calldata mentah (data): 0x…; kosongkan untuk transfer token asli biasa',
  'misc.calldata.dataAria': 'Calldata mentah',
  'misc.calldata.checking': 'Memeriksa…',
  'misc.calldata.decodeCheck': 'Decode & Periksa',
  'misc.calldata.examples': 'Contoh:',
  'misc.calldata.sampleApproveUnlimited': 'approve tak terbatas',
  'misc.calldata.errorInvalidTarget':
    'Alamat target tidak valid: harus 0x diikuti 40 karakter hex.',
  'misc.calldata.errorInvalidCalldata':
    'Calldata bukan hex yang valid (harus 0x + jumlah karakter hex genap).',
  'misc.calldata.errorInvalidValue':
    'Nilai token asli tidak valid, pakai angka desimal, mis. 0.01.',
  'misc.calldata.unknownFunction': 'Fungsi tidak diketahui',
  'misc.calldata.localDictionary': 'Kamus lokal',
  'misc.calldata.fourByteDirectory': 'direktori 4byte',
  'misc.calldata.candidatesPrefix': 'Kandidat dari direktori 4byte:',
  'misc.calldata.candidatesSuffix': '(tidak ada yang cocok dengan calldata ini).',
  'misc.calldata.innerCalls': 'Call di dalam multicall',
  'misc.calldata.unknownLower': 'tidak diketahui',
  'misc.calldata.approvalBadge': 'Persetujuan',
  'misc.calldata.unlimitedBadge': 'Tak terbatas',
  'misc.calldata.targetContract': 'Kontrak target',
  'misc.calldata.spender': 'Spender',
  'misc.calldata.operator': 'Operator',
  'misc.calldata.spenderOperator': 'Spender / Operator',
  'misc.calldata.noSpenderNote':
    'Fungsi ini tidak mengekstrak alamat spender / operator, tidak ada pemeriksaan reputasi tambahan.',
  'misc.calldata.disclaimer':
    'Decoder ini hanya membaca dan menjelaskan, tidak menandatangani apa pun. Honeypot tidak bisa dibuktikan 100% dari data statis; selalu periksa sendiri sebelum berinteraksi dengan kontrak baru.',
  'misc.calldata.repCode': 'Kode',
  'misc.calldata.repContractBytecode': 'Kontrak (punya bytecode)',
  'misc.calldata.repEoa': 'EOA, bukan kontrak',
  'misc.calldata.repSource': 'Sumber',
  'misc.calldata.repVerified': 'Terverifikasi · Sourcify',
  'misc.calldata.repNotVerified': 'Tidak terverifikasi',
  'misc.calldata.repHoneypot': 'Honeypot',
  'misc.calldata.repHoneypotDetected': 'Honeypot terdeteksi',
  'misc.calldata.repNotHoneypot': 'Bukan honeypot',
  'misc.calldata.repBuySellTax': 'Pajak Beli / Jual',
  'misc.calldata.repOwner': 'Pemilik',
  'misc.calldata.repNoResponse':
    'Pemeriksaan reputasi tidak merespons (RPC / GoPlus / Sourcify), verdict hanya memakai data yang tersedia.',
  'misc.calldata.modeCalldata': 'Calldata',
  'misc.calldata.modeTxHash': 'Hash Tx',
  'misc.calldata.modeAria': 'Mode input decoder',
  'misc.calldata.hashPlaceholder': 'Hash transaksi: 0x…',
  'misc.calldata.hashAria': 'Hash transaksi',
  'misc.calldata.lookupDecode': 'Cari & Decode',
  'misc.calldata.lookingUp': 'Mencari…',
  'misc.calldata.errorInvalidHash':
    'Hash transaksi tidak valid: harus 0x diikuti 64 karakter hex.',
  'misc.calldata.errorTxNotFound':
    'Transaksi tidak ditemukan di chain terpilih maupun chain lain yang didukung. Periksa hash dan chain-nya.',
  'misc.calldata.errorTxLookupFailed':
    'Pencarian transaksi gagal: RPC tidak merespons. Coba lagi.',
  'misc.calldata.foundOnChain': 'Ditemukan di {chain}',
  'misc.calldata.summaryTransfer':
    'Mengirim {amount} {symbol} ke {target}.',
  'misc.calldata.summaryCall':
    'Memanggil {function} di {target} dengan {amount} {symbol} terlampir.',
  'misc.calldata.summaryCallNoValue':
    'Memanggil {function} di {target} tanpa nilai token asli terlampir.',
  'misc.calldata.warnUnverified': 'Kontrak belum terverifikasi',
  'misc.calldata.warnNoPriorInteraction': 'Belum pernah interaksi dengan wallet',
  'misc.calldata.priorInteractionUnknown':
    'Interaksi sebelumnya tidak diketahui: aktivitas wallet aktif belum dimuat.',
  'misc.calldata.txFrom': 'Dari {address}',
  'misc.calldata.txTo': 'Ke {address}',
  'misc.calldata.txCreation': 'Transaksi pembuatan kontrak',

  // ---- Token quick inspector ----
  'misc.inspector.combinedBalance': 'Saldo gabungan',
  'misc.inspector.combinedValue': 'Nilai gabungan',
  'misc.inspector.priceHistory': 'Riwayat harga',
  'misc.inspector.priceHistoryFor': 'Riwayat harga {symbol} di {chain}.',
  'misc.inspector.allocationByChain': 'Alokasi per chain',
  'misc.inspector.expandBreakdown': 'Buka rincian wallet {chain}',
  'misc.inspector.collapseBreakdown': 'Tutup rincian wallet {chain}',
  'misc.inspector.contract': 'Kontrak',
  'misc.inspector.viewOnHost': 'Lihat di {host} ↗',
  'misc.inspector.nativeGasAsset': 'Aset Gas Native',
  'misc.inspector.openHost': 'Buka {host} ↗',
  'misc.inspector.recentActivity': 'Aktivitas terakhir',
  'misc.inspector.loadingActivity': 'Memuat aktivitas on-chain…',
  'misc.inspector.noRecentTx':
    'Tidak ada transaksi {symbol} terakhir untuk wallet ini di chain yang bisa dibaca.',
  'misc.inspector.contractCall': 'Contract Call',
  'misc.inspector.txTransfer': 'Transfer',
  'misc.inspector.txSwap': 'Swap',
  'misc.inspector.txApprove': 'Approve',
  'misc.inspector.txRevoke': 'Revoke',
  'misc.inspector.txMint': 'Mint',
  'misc.inspector.txStake': 'Stake',
  'misc.inspector.statusSuccess': 'berhasil',
  'misc.inspector.statusFailed': 'gagal',
  'misc.inspector.statusPending': 'tertunda',
  'misc.inspector.swapSimulation': 'Simulasi Swap (bukan transaksi)',
  'misc.inspector.amountOf': 'Jumlah {symbol}',

  // ---- Token price chart ----
  'misc.chart.timeframeAria': 'Jangka waktu riwayat harga',
  'misc.chart.liveHistory': 'Riwayat live · DefiLlama',
  'misc.chart.illustrativeTrend': 'Tren ilustratif',
  'misc.chart.illustrativeTitle':
    'Tidak ada riwayat harga token ini di DefiLlama. Kurva ini diekstrapolasi dari harga live dan perubahan 24 jam, seperti sparkline portofolio.',
  'misc.chart.loadingHistory': 'Memuat riwayat…',
  'misc.chart.noHistory': 'Tidak ada riwayat',
  'misc.chart.loadingPriceHistory': 'Memuat riwayat harga',
  'misc.chart.historyUnavailable': 'Riwayat harga token ini tidak tersedia.',
  'misc.chart.chartAria': 'Riwayat harga {symbol}, {delta} dalam {range}',
  'misc.chart.illustrativeSuffix': ' (tren ilustratif, bukan riwayat yang diambil)',
  'misc.chart.lowHigh': 'Terendah {low} · Tertinggi {high}',

  // ---- Yield simulator drawer ----
  'misc.yield.simulateTitle': 'Simulasi: {protocol} · {pair}',
  'misc.yield.simulatePool': 'Simulasi Pool',
  'misc.yield.choosePool': 'Pilih pool untuk disimulasikan.',
  'misc.yield.apyLive': 'APY {apy}% · live',
  'misc.yield.stablePairBadge': 'Pasangan Stablecoin · IL Minimal',
  'misc.yield.categoryLending': 'lending',
  'misc.yield.categoryLp': 'lp',
  'misc.yield.categoryStaking': 'staking',
  'misc.yield.categoryVault': 'vault',
  'misc.yield.initialDeposit': 'Deposit Awal (USD)',
  'misc.yield.initialDepositAria': 'Deposit awal dalam USD',
  'misc.yield.timeHorizon': 'Jangka Waktu',
  'misc.yield.timeHorizonAria': 'Jangka waktu',
  'misc.yield.priceChange': 'Perubahan Harga Token (Simulasi)',
  'misc.yield.locked': '0% (terkunci)',
  'misc.yield.priceChangeAria': 'Perubahan harga token simulasi dalam persen',
  'misc.yield.stableNote':
    'Pasangan Stablecoin · IL Minimal: kedua sisi pasangan terikat ke $1, jadi harga tidak bergerak dan impermanent loss ≈ 0.',
  'misc.yield.singleAssetNote':
    'Pool aset tunggal ({category}), tidak ada impermanent loss AMM. Pergerakan harga memengaruhi posisi dan HODL sama besar; bedanya hanya yield-nya.',
  'misc.yield.ammNote':
    'Model AMM 50/50: perubahan harga relatif token pertama vs token kedua dalam pasangan.',
  'misc.yield.yieldEarned': 'Yield yang Didapat',
  'misc.yield.compoundedSimple': 'majemuk · sederhana {amount}',
  'misc.yield.impermanentLoss': 'Impermanent Loss',
  'misc.yield.netVsHodl': 'Posisi Bersih vs Sekadar Hold (HODL)',
  'misc.yield.netPosition': 'Posisi bersih',
  'misc.yield.hodlValue': 'Nilai HODL',
  'misc.yield.verdictPositive':
    'Yield menutupi impermanent loss, posisi LP mengalahkan HODL dalam skenario ini.',
  'misc.yield.verdictNegative':
    'Impermanent loss lebih besar dari yield. HODL menang dalam skenario ini.',
  'misc.yield.enterValidDeposit': 'Masukkan deposit yang valid untuk melihat simulasi.',
  'misc.yield.disclaimer':
    'Hanya simulasi, bukan saran keuangan. APY berubah seiring waktu, dan IL dihitung dengan rumus constant-product standar. Pool asli mungkin memakai kurva berbeda.',
};
