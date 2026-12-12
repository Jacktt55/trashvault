/**
 * App / Overview strings: App.tsx shell + Overview bento, holdings
 * summary, KPI cards, section headers, toasts, sparkline, share-card
 * and export-report modals. Web3 terms (APY, TVL, Swap, Revoke,
 * Stake, ENS, chain/token names) stay as-is in Indonesian.
 */
export const en = {
  // App shell / scope / toasts
  'app.apyInfo':
    'APY (Annual Percentage Yield) = estimated yearly return if funds stay in the pool, including compounding. Not a guarantee. APY can change at any time.',
  'app.scope.allWallets': 'All Tracked Wallets · {count} wallets',
  'app.scope.noWallet': 'No wallet',
  'app.toast.walletConnected': 'Wallet connected: {address}.',
  'app.toast.walletConnectedChain': 'Wallet connected: {address} · {chain}.',
  'app.toast.chainFallback': 'chain {id}',
  'app.nativeTokenName': '{chain} (native)',
  'app.toast.activeWallet': 'Active wallet: {address}.',
  'app.toast.walletDisconnected': 'Wallet disconnected.',
  'app.quickInspect.showingExisting':
    'Showing {label}, already in your watchlist.',
  'app.quickInspect.inspectingNamed':
    'Inspecting {name} ({address}), live read-only portfolio loading.',
  'app.quickInspect.inspecting':
    'Inspecting {address}, live read-only portfolio loading.',
  'app.revoke.notInWatchlist': 'This approval is not in the live watchlist.',
  'app.revoke.reverted': 'Revoke transaction reverted on-chain.',
  'app.toast.revoked': 'Revoked {token} → {spender}: {hash}.',
  'app.explorer.viewOn': 'View on {host} ↗',
  'app.status.liveUpdated': 'Live · updated {time}',
  'app.status.cached': 'Cached · stored data in use (rate-limit / offline)',
  'app.status.waiting': 'Waiting for first live data…',
  'app.status.manualRefresh': 'Manual refresh',
  'app.status.refreshNow': 'Refresh data now',
  'app.exportFlexCard': 'Export Flex Card',

  // Overview hero
  'app.overview.totalNetWorth': 'Total Net Worth',
  'app.overview.enterWalletValue': 'Enter a wallet to see its value',
  'app.overview.combinedCounts':
    'Combined across {wallets} wallets · {assets} assets · {chains} chains',
  'app.overview.counts': '{assets} assets · {chains} chains',
  'app.overview.exportReport': 'Export Report',

  // Holdings summary
  'app.holdings.title': 'Holdings',
  'app.holdings.hideDust': 'Hide dust (<{amount})',
  'app.holdings.viewDetails': 'View {symbol} details',
  'app.holdings.more': '+{count} more',
  'app.holdings.scanContract': 'Scan {symbol} contract on {chain}',

  // Allocation treemap
  'app.treemap.title': 'Allocation Map',
  'app.treemap.subtitle':
    'Sized by value, grouped and colored by chain. Select a cell for token details.',
  'app.treemap.empty':
    'No priced holdings yet, so there is nothing to map.',
  'app.treemap.other': 'Other',
  'app.treemap.cellLabel': '{symbol} on {chain}, {pct} of portfolio',
  'app.treemap.otherLabel': 'Other holdings, {pct} of portfolio',
  'app.treemap.summary':
    'Allocation treemap. Largest holding {symbol} at {pct}.',

  // KPI cards
  'app.kpi.change24h': '24h Portfolio Change',
  'app.kpi.changeIn24h': '≈ {amount} in 24h',
  'app.kpi.enterWalletChange': 'Enter a wallet to see the change',
  'app.kpi.topMarketApy': 'Top Market APY',
  'app.kpi.topPool':
    'Top pool · {protocol} · {pair} · TVL {tvl} · {risk} risk',
  'app.kpi.poolDataUnavailable': 'Pool data unavailable, check connection',
  'app.kpi.noVerifiedPools': 'No verified pools available',
  'app.kpi.securityScore': 'Security Health Score',
  'app.kpi.checkingApprovals': 'Checking approvals…',
  'app.kpi.enterWalletScore': 'Enter a wallet to see your score',
  'app.kpi.approvalsAtRiskOne': '{count} active approval · {amount} at risk',
  'app.kpi.approvalsAtRiskMany': '{count} active approvals · {amount} at risk',
  'app.kpi.healthy': 'Healthy · approvals verified clean',
  'app.kpi.fair': 'Fair · some risky approvals',
  'app.kpi.needsAttention': 'Needs attention · many risky approvals',
  'app.kpi.reviewApprovals': 'Review Approvals',
  'app.riskLevel.low': 'Low',
  'app.riskLevel.medium': 'Medium',
  'app.riskLevel.high': 'High',
  'app.category.lending': 'lending',
  'app.category.lp': 'lp',
  'app.category.staking': 'staking',
  'app.category.vault': 'vault',

  // Live prices
  'app.prices.title': 'Live Prices',
  'app.prices.cachedSource': 'Cached · DefiLlama',
  'app.prices.waiting': 'Waiting…',
  'app.prices.change24h': '24h {change}',

  // Crypto / security tab bars (labels live in App.tsx)
  'app.crypto.tokenPortfolio': 'Token Portfolio',
  'app.crypto.yieldRisk': 'DeFi Yield & Risk',
  'app.crypto.workspaceAria': 'Crypto workspace',
  'app.security.contractScan': 'Contract Scan',
  'app.security.allowances': 'Allowances',
  'app.security.decoder': 'Pre-Flight Tx Decoder',
  'app.security.toolsAria': 'Security tools',
  'app.security.approvalCheckerTitle':
    'Approval Checker: explore without a wallet',

  // NFT view section
  'app.nft.title': 'NFT Collection',
  'app.nft.liveBadge': 'Live Read-Only · Blockscout',
  'app.nft.emptyTitle': 'NFT Hub: connect or enter a wallet address',
  'app.nft.noneFound': 'No NFTs found for this address.',
  'app.nft.readFrom':
    'Read live from Ethereum, Base, Arbitrum, and Polygon explorers{scope}.',
  'app.nft.acrossWallets': ' across all tracked wallets',
  'app.nft.realNote':
    'Real NFTs read live on-chain{showing}. Click a card for contract, token ID, and traits.',
  'app.nft.showing': ', showing {shown} of {total} fetched',
  'app.nft.chainLoadError':
    '{chain} NFTs could not be loaded right now ({message}), other chains are unaffected.',
  'app.nft.chainUnavailable':
    '{chain} has no free public NFT API, so {chain} NFTs are not listed here. Check the explorer for the full collection.',

  // Activity view section
  'app.activity.emptyTitle': 'Activity Log: connect or enter a wallet address',
  'app.activity.historyTitle': 'History in Explorer',
  'app.activity.historyBody':
    "The full history of this address lives in each chain's explorer.",

  // Detail drawer (pool / NFT bodies live in App.tsx)
  'app.drawer.detail': 'Detail',
  'app.drawer.chain': 'Chain',
  'app.drawer.risk': 'Risk',
  'app.drawer.category': 'Category',
  'app.drawer.audit': 'Audit',
  'app.drawer.auditSummary':
    "Audit summary: the badge above combines a list of major audited protocols + an APY-derived risk score, not a full audit report. High APY usually means higher risk. Always check the protocol's official audit before depositing.",
  'app.drawer.stakeSimulation': 'Stake simulation (not a transaction)',
  'app.drawer.depositAmountAria': 'Deposit amount in USD',
  'app.drawer.simulationDurationAria': 'Simulation duration',
  'app.drawer.oneMonth': '1 month',
  'app.drawer.threeMonths': '3 months',
  'app.drawer.sixMonths': '6 months',
  'app.drawer.oneYear': '1 year',
  'app.drawer.estimatedReturn': 'Estimated return:',
  'app.drawer.apyMayChange': '· APY may change',
  'app.drawer.noArtwork': 'No artwork in this token’s metadata',
  'app.drawer.nftNote':
    'Real NFT read live on-chain via Blockscout. Floor price is not available from this API.',
  'app.drawer.collection': 'Collection',
  'app.drawer.owner': 'Owner',
  'app.drawer.tokenId': 'Token ID',
  'app.drawer.tokenType': 'Token type',
  'app.drawer.contract': 'Contract',
  'app.drawer.traits': 'Traits',

  // Portfolio sparkline
  'app.sparkline.title': 'Portfolio trend',
  'app.sparkline.aria': 'Portfolio trend, {change} over {range}',
  'app.sparkline.timeframeAria': 'Sparkline timeframe',
  'app.sparkline.tooltip':
    '24H is read live from the portfolio change; 7D / 30D / ALL are illustrative extrapolations of the same live move, no history endpoint exists.',
  'app.sparkline.all': 'ALL',
  'app.sparkline.illustrative':
    'Illustrative trend: 24H is live, longer ranges extrapolate the same move.',

  // Share card modal
  'app.share.downloadedToast': 'Flex card downloaded as PNG.',
  'app.share.downloadFailed': 'PNG download failed, try again.',
  'app.share.copiedToast': 'Flex card image copied to clipboard.',
  'app.share.copyUnsupported':
    'This browser does not support copying images, use Download PNG.',
  'app.share.copyFailed': 'Failed to copy the image, use Download PNG.',
  'app.share.description':
    '1200×630 card ready to share: only allocation percentages, security score, and chain count. Exact values are hidden by default.',
  'app.share.previewAria': 'Preview flex card',
  'app.share.showExactAria': 'Show exact values',
  'app.share.showExact': 'Show exact values on the card',
  'app.share.privacyOn': 'Privacy mode on, values stay hidden',
  'app.share.downloadPng': 'Download PNG',
  'app.share.copyImage': 'Copy Image to Clipboard',

  // Export report modal
  'app.export.tabExport': 'Export Data',
  'app.export.tabSnapshots': 'Portfolio Snapshots',
  'app.export.downloadedToast': '{filename} downloaded.',
  'app.export.holdingsFailed': 'Holdings download failed, try again.',
  'app.export.activityFailed': 'Activity download failed, try again.',
  'app.export.jsonFailed': 'JSON backup download failed, try again.',
  'app.export.snapshotSaved': 'Snapshot saved.',
  'app.export.snapshotDeleted': 'Snapshot deleted.',
  'app.export.dialogAria': 'Export portfolio report',
  'app.export.title': 'Export Portfolio Report',
  'app.export.tabsAria': 'Export report tabs',
  'app.export.scopeLabel': 'Scope:',
  'app.export.holdingCountOne': '{count} holding',
  'app.export.holdingCountMany': '{count} holdings',
  'app.export.valuesIn': 'values in {currency}',
  'app.export.aggregatedNote': ', each wallet’s share is its own row.',
  'app.export.privacyWarning':
    'Privacy Mode is on. Exported files contain unmasked figures. Masking only affects what you see on screen, not what is written to files.',
  'app.export.noHoldings': 'No holdings to export, enter a wallet first.',
  'app.export.holdingsCsvTitle': 'Holdings CSV',
  'app.export.holdingsCsvDesc':
    'Wallet, chain, token, contract, balance, price, value ({currency}), 24h change',
  'app.export.activityCsvTitle': 'Activity CSV',
  'app.export.activityCsvDesc':
    'Live on-chain activity: timestamp, wallet, chain, type, asset, amount, status, tx hash',
  'app.export.jsonTitle': 'Full JSON Backup',
  'app.export.jsonDesc':
    'Holdings, activity, and preferences. No private keys, seed phrases, or secrets. TrashGod Vault never stores them.',
  'app.export.activityNote':
    'Activity rows are the wallet’s real on-chain transactions (latest 50 across readable chains)',
  'app.export.activityLoadingNote':
    ', still loading, download again in a moment for the full list',
  'app.export.activityEmptyNote':
    ', none found yet, so the activity export contains headers only',
  'app.export.csvSanitized':
    '. CSV cells are sanitized against spreadsheet formula injection.',
  'app.export.snapshotsIntro':
    'Snapshots store Net Worth in USD, so currency changes never distort history. Values below are converted to your current display currency ({currency}).',
  'app.export.saveSnapshot': 'Save Current Snapshot',
  'app.export.noNetWorth':
    'No Net Worth to snapshot yet, enter a wallet first.',
  'app.export.noSnapshots':
    'No snapshots yet, save your first snapshot to track Net Worth over time.',
  'app.export.assetCountOne': '{count} asset',
  'app.export.assetCountMany': '{count} assets',
  'app.export.topHoldings': 'Top: {holdings}',
  'app.export.deleteSnapshotAria': 'Delete snapshot from {date}',
  'app.export.deleteSnapshotTitle': 'Delete snapshot',
  'app.export.vsNow': '({pct}% vs now)',
  'app.export.noLiveCompare': 'No live Net Worth to compare',
  'app.export.snapshotCap':
    'Up to 30 snapshots are kept. The oldest is dropped first when full.',
  'app.export.downloadAria': 'Download {title}',
  'app.export.downloaded': 'Downloaded',
  'app.export.download': 'Download',
} as const;

export const id: Record<keyof typeof en, string> = {
  // App shell / scope / toasts
  'app.apyInfo':
    'APY (Annual Percentage Yield) = estimasi hasil tahunan jika dana tetap di pool, termasuk compounding. Bukan jaminan. APY bisa berubah kapan saja.',
  'app.scope.allWallets': 'Semua Wallet Terlacak · {count} wallet',
  'app.scope.noWallet': 'Tidak ada wallet',
  'app.toast.walletConnected': 'Wallet terhubung: {address}.',
  'app.toast.walletConnectedChain': 'Wallet terhubung: {address} · {chain}.',
  'app.toast.chainFallback': 'chain {id}',
  'app.nativeTokenName': '{chain} (token asli)',
  'app.toast.activeWallet': 'Wallet aktif: {address}.',
  'app.toast.walletDisconnected': 'Wallet terputus.',
  'app.quickInspect.showingExisting':
    'Menampilkan {label}, sudah ada di watchlist kamu.',
  'app.quickInspect.inspectingNamed':
    'Menginspeksi {name} ({address}), memuat portofolio live read-only.',
  'app.quickInspect.inspecting':
    'Menginspeksi {address}, memuat portofolio live read-only.',
  'app.revoke.notInWatchlist': 'Persetujuan ini tidak ada di watchlist live.',
  'app.revoke.reverted': 'Transaksi Revoke gagal (revert) on-chain.',
  'app.toast.revoked': 'Revoke {token} → {spender} berhasil: {hash}.',
  'app.explorer.viewOn': 'Lihat di {host} ↗',
  'app.status.liveUpdated': 'Langsung · diperbarui {time}',
  'app.status.cached': 'Cache · memakai data tersimpan (rate-limit / offline)',
  'app.status.waiting': 'Menunggu data terkini pertama…',
  'app.status.manualRefresh': 'Penyegaran manual',
  'app.status.refreshNow': 'Penyegaran data sekarang',
  'app.exportFlexCard': 'Ekspor Kartu Flex',

  // Overview hero
  'app.overview.totalNetWorth': 'Total Kekayaan Bersih',
  'app.overview.enterWalletValue': 'Masukkan wallet untuk melihat nilainya',
  'app.overview.combinedCounts':
    'Gabungan {wallets} wallet · {assets} aset · {chains} chain',
  'app.overview.counts': '{assets} aset · {chains} chain',
  'app.overview.exportReport': 'Ekspor Laporan',

  // Holdings summary
  'app.holdings.title': 'Kepemilikan',
  'app.holdings.hideDust': 'Sembunyikan saldo kecil (<{amount})',
  'app.holdings.viewDetails': 'Lihat detail {symbol}',
  'app.holdings.more': '+{count} lainnya',
  'app.holdings.scanContract': 'Scan kontrak {symbol} di {chain}',

  // Allocation treemap
  'app.treemap.title': 'Peta Alokasi',
  'app.treemap.subtitle':
    'Ukuran menurut nilai, dikelompokkan dan diwarnai per chain. Pilih sel untuk detail token.',
  'app.treemap.empty':
    'Belum ada kepemilikan berharga, jadi belum ada yang bisa dipetakan.',
  'app.treemap.other': 'Lainnya',
  'app.treemap.cellLabel': '{symbol} di {chain}, {pct} dari portofolio',
  'app.treemap.otherLabel': 'Kepemilikan lainnya, {pct} dari portofolio',
  'app.treemap.summary':
    'Treemap alokasi. Kepemilikan terbesar {symbol} sebesar {pct}.',

  // KPI cards
  'app.kpi.change24h': 'Perubahan Portofolio 24 Jam',
  'app.kpi.changeIn24h': '≈ {amount} dalam 24 jam',
  'app.kpi.enterWalletChange': 'Masukkan wallet untuk melihat perubahannya',
  'app.kpi.topMarketApy': 'APY Pasar Tertinggi',
  'app.kpi.topPool':
    'Pool teratas · {protocol} · {pair} · TVL {tvl} · risiko {risk}',
  'app.kpi.poolDataUnavailable':
    'Data pool tidak tersedia, periksa koneksi',
  'app.kpi.noVerifiedPools': 'Tidak ada pool terverifikasi yang tersedia',
  'app.kpi.securityScore': 'Skor Kesehatan Keamanan',
  'app.kpi.checkingApprovals': 'Memeriksa persetujuan…',
  'app.kpi.enterWalletScore': 'Masukkan wallet untuk melihat skormu',
  'app.kpi.approvalsAtRiskOne': '{count} persetujuan aktif · {amount} berisiko',
  'app.kpi.approvalsAtRiskMany':
    '{count} persetujuan aktif · {amount} berisiko',
  'app.kpi.healthy': 'Sehat · persetujuan terverifikasi bersih',
  'app.kpi.fair': 'Cukup · ada beberapa persetujuan berisiko',
  'app.kpi.needsAttention': 'Perlu perhatian · banyak persetujuan berisiko',
  'app.kpi.reviewApprovals': 'Tinjau Persetujuan',
  'app.riskLevel.low': 'rendah',
  'app.riskLevel.medium': 'sedang',
  'app.riskLevel.high': 'tinggi',
  'app.category.lending': 'lending',
  'app.category.lp': 'lp',
  'app.category.staking': 'staking',
  'app.category.vault': 'vault',

  // Live prices
  'app.prices.title': 'Harga Terkini',
  'app.prices.cachedSource': 'Cache · DefiLlama',
  'app.prices.waiting': 'Menunggu…',
  'app.prices.change24h': '24 jam {change}',

  // Crypto / security tab bars (labels live in App.tsx)
  'app.crypto.tokenPortfolio': 'Portofolio Token',
  'app.crypto.yieldRisk': 'Yield & Risiko DeFi',
  'app.crypto.workspaceAria': 'Workspace kripto',
  'app.security.contractScan': 'Scan Kontrak',
  'app.security.allowances': 'Allowance',
  'app.security.decoder': 'Decoder Tx Pre-Flight',
  'app.security.toolsAria': 'Tools keamanan',
  'app.security.approvalCheckerTitle':
    'Persetujuan Checker: jelajahi tanpa wallet',

  // NFT view section
  'app.nft.title': 'Koleksi NFT',
  'app.nft.liveBadge': 'Langsung · Hanya Baca · Blockscout',
  'app.nft.emptyTitle': 'Koleksi NFT: hubungkan atau masukkan alamat wallet',
  'app.nft.noneFound': 'Tidak ada NFT untuk alamat ini.',
  'app.nft.readFrom':
    'Dibaca live dari explorer Ethereum, Base, Arbitrum, dan Polygon{scope}.',
  'app.nft.acrossWallets': ' di semua wallet terlacak',
  'app.nft.realNote':
    'NFT asli dibaca live on-chain{showing}. Klik kartu untuk melihat kontrak, token ID, dan trait.',
  'app.nft.showing': ', menampilkan {shown} dari {total} yang diambil',
  'app.nft.chainLoadError':
    'NFT {chain} tidak bisa dimuat saat ini ({message}), chain lain tidak terpengaruh.',
  'app.nft.chainUnavailable':
    '{chain} tidak punya API NFT publik gratis, jadi NFT {chain} tidak ditampilkan di sini. Cek explorer untuk koleksi lengkapnya.',

  // Activity view section
  'app.activity.emptyTitle': 'Log Aktivitas: hubungkan atau masukkan alamat wallet',
  'app.activity.historyTitle': 'Riwayat di Explorer',
  'app.activity.historyBody':
    'Riwayat lengkap alamat ini ada di explorer masing-masing chain.',

  // Detail drawer (pool / NFT bodies live in App.tsx)
  'app.drawer.detail': 'Detail',
  'app.drawer.chain': 'Chain',
  'app.drawer.risk': 'Risiko',
  'app.drawer.category': 'Kategori',
  'app.drawer.audit': 'Audit',
  'app.drawer.auditSummary':
    'Ringkasan audit: badge di atas menggabungkan daftar protokol besar yang sudah diaudit + skor risiko dari APY, bukan laporan audit lengkap. APY tinggi biasanya berarti risiko lebih tinggi. Selalu cek audit resmi protokol sebelum deposit.',
  'app.drawer.stakeSimulation': 'Simulasi Stake (bukan transaksi)',
  'app.drawer.depositAmountAria': 'Jumlah deposit dalam USD',
  'app.drawer.simulationDurationAria': 'Durasi simulasi',
  'app.drawer.oneMonth': '1 bulan',
  'app.drawer.threeMonths': '3 bulan',
  'app.drawer.sixMonths': '6 bulan',
  'app.drawer.oneYear': '1 tahun',
  'app.drawer.estimatedReturn': 'Estimasi hasil:',
  'app.drawer.apyMayChange': '· APY bisa berubah',
  'app.drawer.noArtwork': 'Tidak ada artwork di metadata token ini',
  'app.drawer.nftNote':
    'NFT asli dibaca live on-chain via Blockscout. Floor price tidak tersedia dari API ini.',
  'app.drawer.collection': 'Koleksi',
  'app.drawer.owner': 'Pemilik',
  'app.drawer.tokenId': 'Token ID',
  'app.drawer.tokenType': 'Tipe token',
  'app.drawer.contract': 'Kontrak',
  'app.drawer.traits': 'Trait',

  // Portfolio sparkline
  'app.sparkline.title': 'Tren portofolio',
  'app.sparkline.aria': 'Tren portofolio, {change} selama {range}',
  'app.sparkline.timeframeAria': 'Rentang waktu sparkline',
  'app.sparkline.tooltip':
    '24H dibaca live dari perubahan portofolio; 7D / 30D / ALL adalah ekstrapolasi ilustratif dari pergerakan live yang sama, tidak ada endpoint riwayat.',
  'app.sparkline.all': 'SEMUA',
  'app.sparkline.illustrative':
    'Tren ilustratif: 24H live, rentang lebih panjang mengekstrapolasi pergerakan yang sama.',

  // Share card modal
  'app.share.downloadedToast': 'Flex card terunduh sebagai PNG.',
  'app.share.downloadFailed': 'Unduhan PNG gagal, coba lagi.',
  'app.share.copiedToast': 'Gambar flex card tersalin ke clipboard.',
  'app.share.copyUnsupported':
    'Browser ini tidak mendukung penyalinan gambar, gunakan Unduh PNG.',
  'app.share.copyFailed': 'Gagal menyalin gambar, gunakan Unduh PNG.',
  'app.share.description':
    'Kartu 1200×630 siap dibagikan: hanya persentase alokasi, skor keamanan, dan jumlah chain. Nilai persis disembunyikan secara default.',
  'app.share.previewAria': 'Pratinjau flex card',
  'app.share.showExactAria': 'Tampilkan nilai persis',
  'app.share.showExact': 'Tampilkan nilai persis di kartu',
  'app.share.privacyOn': 'Mode privasi aktif, nilai tetap tersembunyi',
  'app.share.downloadPng': 'Unduh PNG',
  'app.share.copyImage': 'Salin Gambar ke Clipboard',

  // Export report modal
  'app.export.tabExport': 'Ekspor Data',
  'app.export.tabSnapshots': 'Snapshot Portofolio',
  'app.export.downloadedToast': '{filename} terunduh.',
  'app.export.holdingsFailed': 'Unduhan holdings gagal, coba lagi.',
  'app.export.activityFailed': 'Unduhan aktivitas gagal, coba lagi.',
  'app.export.jsonFailed': 'Unduhan backup JSON gagal, coba lagi.',
  'app.export.snapshotSaved': 'Snapshot tersimpan.',
  'app.export.snapshotDeleted': 'Snapshot terhapus.',
  'app.export.dialogAria': 'Ekspor laporan portofolio',
  'app.export.title': 'Ekspor Laporan Portofolio',
  'app.export.tabsAria': 'Tab laporan ekspor',
  'app.export.scopeLabel': 'Cakupan:',
  'app.export.holdingCountOne': '{count} holding',
  'app.export.holdingCountMany': '{count} holding',
  'app.export.valuesIn': 'nilai dalam {currency}',
  'app.export.aggregatedNote': ', porsi tiap wallet jadi baris tersendiri.',
  'app.export.privacyWarning':
    'Mode Privasi aktif. File yang diekspor berisi angka tanpa masking. Masking hanya memengaruhi tampilan di layar, bukan isi file.',
  'app.export.noHoldings':
    'Tidak ada holding untuk diekspor, masukkan wallet dulu.',
  'app.export.holdingsCsvTitle': 'CSV Holdings',
  'app.export.holdingsCsvDesc':
    'Wallet, chain, token, kontrak, saldo, harga, nilai ({currency}), perubahan 24 jam',
  'app.export.activityCsvTitle': 'CSV Aktivitas',
  'app.export.activityCsvDesc':
    'Aktivitas on-chain live: timestamp, wallet, chain, tipe, aset, jumlah, status, tx hash',
  'app.export.jsonTitle': 'Backup JSON Lengkap',
  'app.export.jsonDesc':
    'Holding, aktivitas, dan preferensi. Tanpa private key, seed phrase, atau secret. TrashGod Vault tidak pernah menyimpannya.',
  'app.export.activityNote':
    'Baris aktivitas adalah transaksi on-chain asli wallet (50 terbaru dari chain yang bisa dibaca)',
  'app.export.activityLoadingNote':
    ', masih dimuat, unduh lagi sebentar lagi untuk daftar lengkapnya',
  'app.export.activityEmptyNote':
    ', belum ada yang ditemukan, jadi ekspor aktivitas hanya berisi header',
  'app.export.csvSanitized':
    '. Sel CSV disanitasi dari injeksi formula spreadsheet.',
  'app.export.snapshotsIntro':
    'Snapshot menyimpan Net Worth dalam USD, jadi perubahan mata uang tidak pernah mengubah riwayat. Nilai di bawah dikonversi ke mata uang tampilan kamu saat ini ({currency}).',
  'app.export.saveSnapshot': 'Simpan Snapshot Saat Ini',
  'app.export.noNetWorth':
    'Belum ada Net Worth untuk di-snapshot, masukkan wallet dulu.',
  'app.export.noSnapshots':
    'Belum ada snapshot, simpan snapshot pertamamu untuk melacak Net Worth dari waktu ke waktu.',
  'app.export.assetCountOne': '{count} aset',
  'app.export.assetCountMany': '{count} aset',
  'app.export.topHoldings': 'Teratas: {holdings}',
  'app.export.deleteSnapshotAria': 'Hapus snapshot dari {date}',
  'app.export.deleteSnapshotTitle': 'Hapus snapshot',
  'app.export.vsNow': '({pct}% vs sekarang)',
  'app.export.noLiveCompare': 'Tidak ada Net Worth live untuk dibandingkan',
  'app.export.snapshotCap':
    'Maksimal 30 snapshot disimpan. Yang terlama dibuang duluan saat penuh.',
  'app.export.downloadAria': 'Unduh {title}',
  'app.export.downloaded': 'Terunduh',
  'app.export.download': 'Unduh',
};
