/** Layout chrome: nav, topbar, footer, palette, settings, wallet UI, gas/price alerts, quick inspect, drawers/modals. */
export const en = {
  // Navigation / views (router label + description keys)
  'layout.nav.overview': 'Overview',
  'layout.nav.overviewDesc':
    'Net worth, holdings, live prices and gas across chains.',
  'layout.nav.crypto': 'Crypto & DeFi',
  'layout.nav.cryptoDesc':
    "Token portfolio, gas tracker, and DeFi yield comparison.",
  'layout.nav.nft': 'NFT Hub',
  'layout.nav.nftDesc':
    'Your NFTs across chains, with suspected spam hidden by default.',
  'layout.nav.security': 'Security Scanner',
  'layout.nav.securityDesc':
    "Scan contract risk and check your wallet's approvals.",
  'layout.nav.activity': 'Activity',
  'layout.nav.activityDesc':
    "On-chain transaction history with amounts, filters and explorer links.",
  'layout.nav.mainNavigation': 'Main navigation',
  'layout.nav.footerNavigation': 'Footer navigation',

  // Footer
  'layout.footer.onX': 'TrashGod on X',
  'layout.footer.onTelegram': 'TrashGod on Telegram',
  'layout.footer.onGitHub': 'TrashGod on GitHub',
  'layout.footer.email': 'Email TrashGod',
  'layout.footer.copyright':
    '© 2026 TrashGod Vault · Web3 · Non-Custodial · Read-Only.',
  'layout.footer.backToTop': 'Back to top ↑',

  // Sidebar gas mini-widget
  'layout.sidebar.liveGas': 'Live gas',
  'layout.sidebar.gasLoading': 'Reading live gas…',
  'layout.sidebar.openGasTracker': 'Open Gas Tracker',

  // Topbar
  'layout.topbar.privacyOnTitle': 'Privacy mode on, click to show balances',
  'layout.topbar.privacyOffTitle': 'Privacy mode, click to hide balances',
  'layout.topbar.privacyTurnOff': 'Turn off privacy mode',
  'layout.topbar.privacyToggle': 'Toggle privacy mode',
  'layout.topbar.settings': 'Settings',
  'layout.topbar.openSettings': 'Open settings',
  'layout.topbar.switchLanguage': 'Switch language',
  'layout.topbar.switchToLight': 'Switch to Light Mode',
  'layout.topbar.switchToDark': 'Switch to Dark Mode',

  // Command palette
  'layout.palette.quickCommands': 'Quick commands',
  'layout.palette.placeholder':
    'Go to a page, paste a 0x address, or type name.eth…',
  'layout.palette.results': 'Results',
  'layout.palette.resolvingEns': 'Resolving ENS name on Ethereum mainnet…',
  'layout.palette.noMatches':
    'No matches, type a page name, paste a 0x address, or type an ENS name like vitalik.eth.',
  'layout.palette.inspectTarget': 'Inspect {target}',
  'layout.palette.inspectHint': "Open this address's portfolio in Overview",
  'layout.palette.openSettings': 'Open Settings',
  'layout.palette.openSettingsHint':
    'Preferences: currency, refresh, RPC, watchlist',
  'layout.palette.exportReport': 'Export Portfolio Report',
  'layout.palette.exportReportHint':
    'Holdings & activity CSV, JSON backup, snapshots',
  'layout.palette.select': 'select',
  'layout.palette.open': 'open',
  'layout.palette.close': 'close',

  // Shared layout bits
  'layout.copiedExclaim': 'Copied!',
  'layout.readOnlyBadge': '100% Read-Only · No Signature Required',
  'layout.connectWallet': 'Connect Wallet',
  'layout.addedToWatchlist': '"{label}" added to watchlist.',
  'layout.removeFromWatchlistTitle': 'Remove "{label}" from watchlist',
  'layout.removeAria': 'Remove {label}',
  'layout.addressPlaceholder': '0x… address or name.eth',
  'layout.addressLabelAria': 'Address label',
  'layout.resolving': 'Resolving…',
  'layout.add': 'Add',

  // Settings drawer
  'layout.settings.title': 'Settings',
  'layout.settings.displayTitle': 'Display & Portfolio',
  'layout.settings.displayHint':
    'How values are shown across Net Worth, Holdings, and Live Prices.',
  'layout.settings.languageHint':
    'Interface language: applies instantly, wallet data is untouched.',
  'layout.settings.baseCurrency': 'Base Currency',
  'layout.settings.baseCurrencyAria': 'Base currency',
  'layout.settings.ratesPrefix': 'Converted from USD prices · Rates:',
  'layout.settings.ratesLive': 'live',
  'layout.settings.ratesUpdated': '· updated {time}',
  'layout.settings.ratesFallback':
    'fallback (static) · live fetch unavailable',
  'layout.settings.dustLabel': 'Global Dust Threshold',
  'layout.settings.dustAria': 'Global dust threshold',
  'layout.settings.dustOff': 'Off',
  'layout.settings.dustHint':
    'Hides low-value rows in Holdings and Token Portfolio. Applies to USD value · synced with the “Hide dust” toggle.',
  'layout.settings.networkTitle': 'Network & Data Refresh',
  'layout.settings.networkHint': 'How the app fetches live data.',
  'layout.settings.refreshLabel': 'Auto-Refresh Interval',
  'layout.settings.refreshAria': 'Auto-refresh interval',
  'layout.settings.manualOnly': 'Manual only',
  'layout.settings.refreshHint':
    'Controls the background polling shown in the “Live · updated” status bar. Manual only stops background polling, use the refresh button instead.',
  'layout.settings.rpcLabel': 'Custom Ethereum RPC URL (Optional)',
  'layout.settings.rpcAria': 'Custom Ethereum RPC URL',
  'layout.settings.saveAndTest': 'Save & Test',
  'layout.settings.testing': 'Testing…',
  'layout.settings.resetDefault': 'Reset to Default',
  'layout.settings.connected': 'Connected',
  'layout.settings.unverified': 'Unverified',
  'layout.settings.error': 'Error',
  'layout.settings.default': 'Default',
  'layout.settings.applyAnyway': 'Apply anyway',
  'layout.settings.applyAnywayHint':
    'The probe could not verify this endpoint, it may be blocked by the browser or temporarily down. Reads fall back to the default endpoints if it fails.',
  'layout.settings.rpcConnectedDetail':
    'Connected · Ethereum chain {chainId}.',
  'layout.settings.rpcUnverifiedDetail':
    'Applied without verification, reads will fall back to the default endpoints if this one fails.',
  'layout.settings.rpcDefaultDetail': 'Using default public endpoints.',
  'layout.settings.rpcHint':
    'Your own Alchemy, Infura, or public endpoint for Ethereum reads. The URL is validated and probed before it is applied; if the probe cannot reach it (for example a browser CORS block), you can still apply it. Reads fall back to the defaults if it fails.',
  'layout.settings.walletWatchlistTitle': 'Wallet & Watchlist Manager',
  'layout.settings.walletWatchlistHint':
    'Saved addresses: synced with the header Wallet Switcher. Click a label to rename it.',
  'layout.settings.noSavedAddresses': 'No saved addresses yet, add one below.',
  'layout.settings.addWatchlistLabel': 'Add Watchlist Address',
  'layout.settings.newAddressAria': 'New watchlist address',
  'layout.settings.labelPlaceholder': 'Label, e.g. Main Vault',
  'layout.settings.labelForAddress': 'Label for {address}',
  'layout.settings.copyAddressTitle': 'Copy {address}',
  'layout.settings.copyLabelAria': 'Copy {label}',
  'layout.settings.labelsTitle': 'Saved Contract Labels',
  'layout.settings.labelsHint':
    'Your address book: labels you tagged Safe, Trusted, Watch, or Risky from Activity, Allowances, or Contract Scan. Stored only in this browser.',
  'layout.settings.noSavedLabels':
    'No saved labels yet. Use the Label button next to an address in Activity, Allowances, or Contract Scan.',
  'layout.settings.deleteLabelTitle': 'Delete label "{label}"',
  'layout.settings.deleteLabelAria': 'Delete label {label}',
  'layout.settings.statusSafe': 'Safe',
  'layout.settings.statusTrusted': 'Trusted',
  'layout.settings.statusWatch': 'Watch',
  'layout.settings.statusRisky': 'Risky',
  'layout.settings.dangerTitle': 'Danger Zone',
  'layout.settings.dangerHint':
    'Reset clears only your preferences: base currency, dust threshold, refresh interval, and custom RPC URL. Your watchlist, privacy mode, and gas alert settings are kept.',
  'layout.settings.resetConfirm': 'Click again to confirm reset',
  'layout.settings.resetAll': 'Reset All Preferences to Default',
  'layout.settings.resetDone': 'Preferences reset to defaults.',

  // Wallet modal
  'layout.walletModal.aria': 'Connect wallet',
  'layout.walletModal.connected': 'Wallet connected (wagmi)',
  'layout.walletModal.chain': 'Chain:',
  'layout.walletModal.chainFallback': 'Chain {chainId}',
  'layout.walletModal.balance': 'Balance:',
  'layout.walletModal.readOnlyNote':
    'Read-only, no signing, no transactions from this app.',
  'layout.walletModal.switchNetwork': 'Switch network',
  'layout.walletModal.switchingNetwork': 'Asking wallet to switch network…',
  'layout.walletModal.switchFailed':
    'Network switch failed, try from your wallet directly.',
  'layout.walletModal.disconnectWallet': 'Disconnect wallet',
  'layout.walletModal.realWallet': 'Real wallet',
  'layout.walletModal.connecting': 'Connecting…',
  'layout.walletModal.connectBrowserWallet': 'Connect browser wallet',
  'layout.walletModal.noWalletDetected':
    'No wallet detected in this browser, install MetaMask or inspect any address below.',
  'layout.walletModal.walletConnectFailed':
    'WalletConnect failed, try again or inspect any address below.',
  'layout.walletModal.walletConnectNeedsId':
    'WalletConnect needs VITE_WALLETCONNECT_PROJECT_ID (see README), use a browser wallet or inspect an address below.',
  'layout.walletModal.orInspect': 'or inspect an address (read-only)',
  'layout.walletModal.inspectIntroBefore':
    'Type any EVM address: it is only used to ',
  'layout.walletModal.inspectIntroBold': 'read public on-chain data',
  'layout.walletModal.inspectIntroAfter':
    ' (approvals, native balances, transaction previews). No wallet connection wallet, no signatures, and nothing can move funds.',
  'layout.walletModal.inspectPublicTitle':
    'Inspect the public vitalik.eth address · live read-only on-chain data',
  'layout.walletModal.inspectPublicButton':
    'Inspect Public Wallet ({label}) · {address}',
  'layout.walletModal.addressLabel': 'Wallet address (EVM) or ENS name',
  'layout.walletModal.addressPlaceholder': '0x… or name.eth',
  'layout.walletModal.resolvingEnsName':
    'Resolving {name} on Ethereum mainnet…',
  'layout.walletModal.invalidAddress':
    'Invalid address: enter 0x followed by 40 hex characters, or an ENS name like vitalik.eth.',
  'layout.walletModal.realWalletConnectedNote':
    'A real wallet is connected, disconnect it first to use a manual address.',
  'layout.walletModal.currentlyActive': 'Currently active wallet',
  'layout.walletModal.nativeBalances': 'Native balances of this address',
  'layout.walletModal.checkingBalances': 'Checking on-chain balances…',
  'layout.walletModal.unreadableBalances':
    'Unreadable (RPC not responding), the address can still be used.',
  'layout.walletModal.useThisAddress': 'Use this address',
  'layout.walletModal.disconnect': 'Disconnect',
  'layout.walletModal.storedLocally':
    'The address is stored in this browser only (localStorage); every visitor uses their own address.',

  // Wallet switcher
  'layout.switcher.allTracked': 'All Tracked Wallets',
  'layout.switcher.connectedWallet': 'Connected Wallet',
  'layout.switcher.manualWallet': 'Manual Wallet',
  'layout.switcher.walletCountOne': '{count} wallet',
  'layout.switcher.walletCountMany': '{count} wallets',
  'layout.switcher.switchTitle':
    'Switch active wallet: connected, watchlist, or all wallets',
  'layout.switcher.closePicker': 'Close wallet picker',
  'layout.switcher.activeWallet': 'Active wallet',
  'layout.switcher.activeWalletHint':
    'Switch data source, every view follows this choice.',
  'layout.switcher.allTrackedCountOne':
    'All Tracked Wallets · {count} wallet',
  'layout.switcher.allTrackedCountMany':
    'All Tracked Wallets · {count} wallets',
  'layout.switcher.active': 'active',
  'layout.switcher.combinedDesc':
    'Combined across {count} wallets: Net Worth, tokens, and approvals merged',
  'layout.switcher.connectBrowserWallet': 'Connect browser wallet…',
  'layout.switcher.metaMaskHint': 'MetaMask / wallet browser via wagmi',
  'layout.switcher.watchlistCount': 'Watchlist · {count}',
  'layout.switcher.newNameAria': 'New name',
  'layout.switcher.renameTitle': 'Rename "{label}"',
  'layout.switcher.renameAria': 'Rename {label}',
  'layout.switcher.addToWatchlist': 'Add to watchlist',
  'layout.switcher.newAddressAria': 'New EVM address',
  'layout.switcher.labelPlaceholder': 'Label, e.g. Whale Watch',
  'layout.switcher.watchAddAddress': 'Watch / Add Address',
  'layout.switcher.manageWatchlist': 'Manage Watchlist',
  'layout.switcher.openConnectWallet': 'Open Connect Wallet…',

  // Gas / price alert pill
  'layout.gas.levelLow': 'Low',
  'layout.gas.levelMedium': 'Medium',
  'layout.gas.levelHigh': 'High',
  'layout.gas.live': 'live',
  'layout.gas.cached': 'cached',
  'layout.gas.ariaSettings': 'Gas and price alert settings',
  'layout.gas.title':
    'Ethereum gas {gwei} gwei, {level} ({state}), click to set gas / price alerts',
  'layout.gas.titleArmedSuffix': ' (alert armed)',
  'layout.gas.alertArmedTitle': 'An alert is armed',
  'layout.gas.closePopover': 'Close gas popover',
  'layout.gas.alertTypeAria': 'Alert type',
  'layout.gas.gasAlert': 'Gas Alert',
  'layout.gas.priceAlert': 'Price Alert',
  'layout.gas.gasAlertDesc': 'Notify me when ETH gas drops to target.',
  'layout.gas.notifyWhenGas': 'Notify me when ETH gas ≤',
  'layout.gas.gasTargetAria': 'Gas alert target in gwei',
  'layout.gas.gasRange':
    'Range {min}–{max} gwei · current gas {current} gwei ({state})',
  'layout.gas.alertOn': 'Alert on',
  'layout.gas.alertOff': 'Alert off',
  'layout.gas.gasNotifBlocked':
    'Notifications are blocked in this browser, allow notifications for this site in browser settings so alerts can appear.',
  'layout.gas.gasNotifUnsupported':
    'This browser does not support Web Notifications, the alert only shows as a pulse on the gas pill.',
  'layout.gas.gasFootnote':
    'At most 1 notification per 30 minutes per drop below target. Settings are stored in this browser only.',
  'layout.gas.priceAlertDesc':
    'Notify me when a token crosses my target price.',
  'layout.gas.priceTokenAria': 'Price alert token',
  'layout.gas.above': 'Above ≥',
  'layout.gas.below': 'Below ≤',
  'layout.gas.targetPlaceholder': 'Target',
  'layout.gas.priceTargetAria': 'Price alert target in {currency}',
  'layout.gas.currentPrice':
    'Current {token} {price} · target stored in USD',
  'layout.gas.waitingPrice': 'Waiting for live {token} price…',
  'layout.gas.triggeredPaused': 'Triggered · paused',
  'layout.gas.enableAlert': 'Enable Alert',
  'layout.gas.priceTriggeredNote':
    'Target reached, alert paused so it does not spam. Toggle off and on, or edit the target, to re-arm.',
  'layout.gas.priceNotifBlocked':
    'Notifications are blocked in this browser, the alert still shows as an in-app toast.',
  'layout.gas.priceNotifUnsupported':
    'This browser does not support Web Notifications, the alert shows as an in-app toast only.',
  'layout.gas.priceFootnote':
    'Checked on every live price refresh. Fires once per crossing, then pauses. Settings are stored in this browser only.',

  // Quick inspect
  'layout.quickInspect.searchAria': 'Quick inspect a wallet',
  'layout.quickInspect.placeholder': 'Inspect 0x / ENS...',
  'layout.quickInspect.inputAria': 'Wallet address or ENS name to inspect',
  'layout.quickInspect.quickCommandsTitle': 'Quick commands (Ctrl+K / Cmd+K)',
  'layout.quickInspect.openQuickCommands': 'Open quick commands',
  'layout.quickInspect.inspect': 'Inspect',
  'layout.quickInspect.dismiss': 'Dismiss',
  'layout.quickInspect.notableAria': 'Notable public wallets',
  'layout.quickInspect.notableWallets': 'Notable Wallets:',

  // Wallet address pill
  'layout.walletPill.copyActiveAddress': 'Copy active wallet address',

  // Public wallet empty state
  'layout.emptyState.title': 'Explore without a wallet',
  'layout.emptyState.liveReadOnly': 'Live Read-Only',
  'layout.emptyState.descriptionBefore':
    'View live balances, DeFi yield, NFTs, activity, and approvals from the public address ',
  'layout.emptyState.descriptionAfter':
    ', real on-chain data, without connecting any wallet.',
  'layout.emptyState.inspectPublic': 'Inspect Public Wallet ({label})',
  'layout.emptyState.footnote':
    'Or type any EVM address in Connect Wallet: data is read on-chain, nothing is stored on a server.',

  // Detail drawer
  'layout.drawer.closePanel': 'Close panel',

  // Tx preview modal
  'layout.txPreview.previewAria': 'Preview {title}',
  'layout.txPreview.closePreview': 'Close preview',
  'layout.txPreview.canSendInfo':
    'Check the details below, then send from your wallet. Your wallet will ask for the final signature. Your wallet pays the gas.',
  'layout.txPreview.previewOnlyBefore': 'This is ',
  'layout.txPreview.previewOnlyBold': 'a preview only',
  'layout.txPreview.previewOnlyAfter':
    ', no transaction is sent from this app. Connect a wallet to send this revoke, or execute it from your own wallet after double-checking the details.',
  'layout.txPreview.chain': 'Chain',
  'layout.txPreview.from': 'From',
  'layout.txPreview.toContract': 'To (contract)',
  'layout.txPreview.function': 'Function',
  'layout.txPreview.value': 'Value',
  'layout.txPreview.estimatedGas': 'Estimated gas',
  'layout.txPreview.notEstimated': '- (not estimated yet)',
  'layout.txPreview.fee': 'Fee',
  'layout.txPreview.calldata': 'Calldata',
  'layout.txPreview.waitingSignature': 'Waiting for signature…',
  'layout.txPreview.waitingConfirmation': 'Waiting for confirmation…',
  'layout.txPreview.sendRevoke': 'Send revoke from wallet',
  'layout.txPreview.copySummary': 'Copy summary',
  'layout.txPreview.revokeSent': 'Revoke sent, ',
  'layout.txPreview.txFailed': 'Transaction failed or cancelled.',
  'layout.txPreview.footerNote':
    'Copy the summary and execute from your wallet. Always check the chain, addresses & calldata before signing.',
} as const;

export const id: Record<keyof typeof en, string> = {
  'layout.nav.overview': 'Ringkasan',
  'layout.nav.overviewDesc':
    'Kekayaan bersih, kepemilikan, harga terkini, dan gas lintas chain.',
  'layout.nav.crypto': 'Kripto & DeFi',
  'layout.nav.cryptoDesc':
    'Portofolio token, pelacak gas, dan perbandingan yield DeFi.',
  'layout.nav.nft': 'Koleksi NFT',
  'layout.nav.nftDesc':
    'NFT kamu lintas chain, dengan dugaan spam disembunyikan secara bawaan.',
  'layout.nav.security': 'Pemindai Keamanan',
  'layout.nav.securityDesc':
    'Pindai risiko kontrak dan periksa persetujuan wallet kamu.',
  'layout.nav.activity': 'Aktivitas',
  'layout.nav.activityDesc':
    'Riwayat transaksi on-chain dengan nominal, filter, dan tautan explorer.',
  'layout.nav.mainNavigation': 'Navigasi utama',
  'layout.nav.footerNavigation': 'Navigasi footer',

  'layout.footer.onX': 'TrashGod di X',
  'layout.footer.onTelegram': 'TrashGod di Telegram',
  'layout.footer.onGitHub': 'TrashGod di GitHub',
  'layout.footer.email': 'Email TrashGod',
  'layout.footer.copyright':
    '© 2026 TrashGod Vault · Web3 · Non-Kustodial · Hanya Baca.',
  'layout.footer.backToTop': 'Kembali ke atas ↑',

  'layout.sidebar.liveGas': 'Gas langsung',
  'layout.sidebar.gasLoading': 'Membaca gas langsung…',
  'layout.sidebar.openGasTracker': 'Buka Pelacak Gas',

  'layout.topbar.privacyOnTitle':
    'Mode privasi aktif, klik untuk menampilkan saldo',
  'layout.topbar.privacyOffTitle':
    'Mode privasi, klik untuk menyembunyikan saldo',
  'layout.topbar.privacyTurnOff': 'Matikan mode privasi',
  'layout.topbar.privacyToggle': 'Aktifkan/nonaktifkan mode privasi',
  'layout.topbar.settings': 'Pengaturan',
  'layout.topbar.openSettings': 'Buka pengaturan',
  'layout.topbar.switchLanguage': 'Ganti bahasa',
  'layout.topbar.switchToLight': 'Ganti ke Mode Terang',
  'layout.topbar.switchToDark': 'Ganti ke Mode Gelap',

  'layout.palette.quickCommands': 'Perintah cepat',
  'layout.palette.placeholder':
    'Ke halaman, tempel alamat 0x, atau ketik name.eth…',
  'layout.palette.results': 'Hasil',
  'layout.palette.resolvingEns':
    'Menyelesaikan nama ENS di Ethereum mainnet…',
  'layout.palette.noMatches':
    'Tidak ada yang cocok, ketik nama halaman, tempel alamat 0x, atau ketik nama ENS seperti vitalik.eth.',
  'layout.palette.inspectTarget': 'Periksa {target}',
  'layout.palette.inspectHint':
    'Buka portofolio alamat ini di Ringkasan',
  'layout.palette.openSettings': 'Buka Pengaturan',
  'layout.palette.openSettingsHint':
    'Preferensi: mata uang, penyegaran, RPC, watchlist',
  'layout.palette.exportReport': 'Ekspor Laporan Portofolio',
  'layout.palette.exportReportHint':
    'CSV holdings & aktivitas, backup JSON, snapshot',
  'layout.palette.select': 'pilih',
  'layout.palette.open': 'buka',
  'layout.palette.close': 'tutup',

  'layout.copiedExclaim': 'Tersalin!',
  'layout.readOnlyBadge': '100% Hanya Baca · Tanpa Tanda Tangan',
  'layout.connectWallet': 'Hubungkan Wallet',
  'layout.addedToWatchlist': '"{label}" ditambahkan ke watchlist.',
  'layout.removeFromWatchlistTitle': 'Hapus "{label}" dari watchlist',
  'layout.removeAria': 'Hapus {label}',
  'layout.addressPlaceholder': 'Alamat 0x… atau name.eth',
  'layout.addressLabelAria': 'Label alamat',
  'layout.resolving': 'Menyelesaikan…',
  'layout.add': 'Tambah',

  'layout.settings.title': 'Pengaturan',
  'layout.settings.displayTitle': 'Tampilan & Portofolio',
  'layout.settings.displayHint':
    'Cara nilai ditampilkan di Kekayaan Bersih, Kepemilikan, dan Harga Terkini.',
  'layout.settings.languageHint':
    'Bahasa antarmuka: langsung diterapkan, data wallet tidak berubah.',
  'layout.settings.baseCurrency': 'Mata Uang Dasar',
  'layout.settings.baseCurrencyAria': 'Mata uang dasar',
  'layout.settings.ratesPrefix': 'Dikonversi dari harga USD · Kurs:',
  'layout.settings.ratesLive': 'live',
  'layout.settings.ratesUpdated': '· diperbarui {time}',
  'layout.settings.ratesFallback':
    'cadangan (statis) · data terkini tidak tersedia',
  'layout.settings.dustLabel': 'Ambang Saldo Kecil Global',
  'layout.settings.dustAria': 'Ambang saldo kecil global',
  'layout.settings.dustOff': 'Mati',
  'layout.settings.dustHint':
    'Menyembunyikan baris bernilai kecil di Kepemilikan dan Portofolio Token. Berlaku untuk nilai USD · tersinkron dengan toggle “Sembunyikan saldo kecil”.',
  'layout.settings.networkTitle': 'Jaringan & Penyegaran Data',
  'layout.settings.networkHint': 'Cara aplikasi mengambil data terkini.',
  'layout.settings.refreshLabel': 'Interval Penyegaran Otomatis',
  'layout.settings.refreshAria': 'Interval penyegaran otomatis',
  'layout.settings.manualOnly': 'Manual saja',
  'layout.settings.refreshHint':
    'Mengontrol polling latar yang ditampilkan di bilah status “Langsung · diperbarui”. Manual saja menghentikan polling latar, gunakan tombol penyegaran.',
  'layout.settings.rpcLabel': 'URL RPC Ethereum Kustom (Opsional)',
  'layout.settings.rpcAria': 'URL RPC Ethereum kustom',
  'layout.settings.saveAndTest': 'Simpan & Tes',
  'layout.settings.testing': 'Menguji…',
  'layout.settings.resetDefault': 'Reset ke Default',
  'layout.settings.connected': 'Terhubung',
  'layout.settings.unverified': 'Belum terverifikasi',
  'layout.settings.error': 'Error',
  'layout.settings.default': 'Default',
  'layout.settings.applyAnyway': 'Terapkan saja',
  'layout.settings.applyAnywayHint':
    'Probe tidak bisa memverifikasi endpoint ini, mungkin diblokir browser atau sedang down. Pembacaan akan kembali ke endpoint default jika gagal.',
  'layout.settings.rpcConnectedDetail':
    'Terhubung · chain Ethereum {chainId}.',
  'layout.settings.rpcUnverifiedDetail':
    'Diterapkan tanpa verifikasi, pembacaan akan kembali ke endpoint default jika yang ini gagal.',
  'layout.settings.rpcDefaultDetail': 'Menggunakan endpoint publik default.',
  'layout.settings.rpcHint':
    'Endpoint Alchemy, Infura, atau publik milikmu untuk pembacaan Ethereum. URL divalidasi dan di-probe sebelum diterapkan; jika probe tidak bisa menjangkaunya (misalnya blokir CORS browser), kamu tetap bisa menerapkannya. Pembacaan kembali ke default jika gagal.',
  'layout.settings.walletWatchlistTitle': 'Pengelola Wallet & Watchlist',
  'layout.settings.walletWatchlistHint':
    'Alamat tersimpan: tersinkron dengan Wallet Switcher di header. Klik label untuk mengganti namanya.',
  'layout.settings.noSavedAddresses':
    'Belum ada alamat tersimpan, tambahkan di bawah.',
  'layout.settings.addWatchlistLabel': 'Tambah Alamat Watchlist',
  'layout.settings.newAddressAria': 'Alamat watchlist baru',
  'layout.settings.labelPlaceholder': 'Label, mis. Main Vault',
  'layout.settings.labelForAddress': 'Label untuk {address}',
  'layout.settings.copyAddressTitle': 'Salin {address}',
  'layout.settings.copyLabelAria': 'Salin {label}',
  'layout.settings.labelsTitle': 'Label Kontrak Tersimpan',
  'layout.settings.labelsHint':
    'Buku alamatmu: label yang kamu tandai Aman, Tepercaya, Pantau, atau Berisiko dari Aktivitas, Allowances, atau Pindai Kontrak. Hanya tersimpan di browser ini.',
  'layout.settings.noSavedLabels':
    'Belum ada label tersimpan. Gunakan tombol Label di samping alamat di Aktivitas, Allowances, atau Pindai Kontrak.',
  'layout.settings.deleteLabelTitle': 'Hapus label "{label}"',
  'layout.settings.deleteLabelAria': 'Hapus label {label}',
  'layout.settings.statusSafe': 'Aman',
  'layout.settings.statusTrusted': 'Tepercaya',
  'layout.settings.statusWatch': 'Pantau',
  'layout.settings.statusRisky': 'Berisiko',
  'layout.settings.dangerTitle': 'Zona Berbahaya',
  'layout.settings.dangerHint':
    'Reset hanya menghapus preferensimu: mata uang dasar, ambang saldo kecil, interval penyegaran, dan URL RPC kustom. Watchlist, mode privasi, dan pengaturan alert gas tetap disimpan.',
  'layout.settings.resetConfirm': 'Klik lagi untuk konfirmasi reset',
  'layout.settings.resetAll': 'Reset Semua Preferensi ke Default',
  'layout.settings.resetDone': 'Preferensi direset ke default.',

  'layout.walletModal.aria': 'Hubungkan wallet',
  'layout.walletModal.connected': 'Wallet terhubung (wagmi)',
  'layout.walletModal.chain': 'Jaringan:',
  'layout.walletModal.chainFallback': 'Chain {chainId}',
  'layout.walletModal.balance': 'Saldo:',
  'layout.walletModal.readOnlyNote':
    'Hanya baca, tanpa tanda tangan, tanpa transaksi dari aplikasi ini.',
  'layout.walletModal.switchNetwork': 'Ganti jaringan',
  'layout.walletModal.switchingNetwork':
    'Meminta wallet mengganti jaringan…',
  'layout.walletModal.switchFailed':
    'Gagal mengganti jaringan, coba langsung dari wallet kamu.',
  'layout.walletModal.disconnectWallet': 'Putuskan wallet',
  'layout.walletModal.realWallet': 'Wallet asli',
  'layout.walletModal.connecting': 'Menghubungkan…',
  'layout.walletModal.connectBrowserWallet': 'Hubungkan wallet browser',
  'layout.walletModal.noWalletDetected':
    'Tidak ada wallet terdeteksi di browser ini, pasang MetaMask atau periksa alamat apa pun di bawah.',
  'layout.walletModal.walletConnectFailed':
    'WalletConnect gagal, coba lagi atau periksa alamat apa pun di bawah.',
  'layout.walletModal.walletConnectNeedsId':
    'WalletConnect butuh VITE_WALLETCONNECT_PROJECT_ID (lihat README), gunakan wallet browser atau periksa alamat di bawah.',
  'layout.walletModal.orInspect': 'atau periksa alamat (hanya baca)',
  'layout.walletModal.inspectIntroBefore':
    'Ketik alamat EVM apa pun, alamat itu hanya dipakai untuk ',
  'layout.walletModal.inspectIntroBold': 'membaca data on-chain publik',
  'layout.walletModal.inspectIntroAfter':
    ' (persetujuan, saldo token asli, pratinjau transaksi). Tanpa koneksi wallet, tanpa tanda tangan, dan tidak ada yang bisa memindahkan dana.',
  'layout.walletModal.inspectPublicTitle':
    'Periksa alamat publik vitalik.eth · data on-chain live hanya baca',
  'layout.walletModal.inspectPublicButton':
    'Periksa Wallet Publik ({label}) · {address}',
  'layout.walletModal.addressLabel': 'Alamat wallet (EVM) atau nama ENS',
  'layout.walletModal.addressPlaceholder': '0x… atau name.eth',
  'layout.walletModal.resolvingEnsName':
    'Menyelesaikan {name} di Ethereum mainnet…',
  'layout.walletModal.invalidAddress':
    'Alamat tidak valid: masukkan 0x diikuti 40 karakter hex, atau nama ENS seperti vitalik.eth.',
  'layout.walletModal.realWalletConnectedNote':
    'Wallet asli sedang terhubung, putuskan dulu untuk memakai alamat manual.',
  'layout.walletModal.currentlyActive': 'Wallet aktif saat ini',
  'layout.walletModal.nativeBalances': 'Saldo token asli alamat ini',
  'layout.walletModal.checkingBalances': 'Memeriksa saldo on-chain…',
  'layout.walletModal.unreadableBalances':
    'Tidak terbaca (RPC tidak merespons), alamat tetap bisa dipakai.',
  'layout.walletModal.useThisAddress': 'Pakai alamat ini',
  'layout.walletModal.disconnect': 'Putuskan',
  'layout.walletModal.storedLocally':
    'Alamat hanya tersimpan di browser ini (localStorage); setiap pengunjung memakai alamatnya sendiri.',

  'layout.switcher.allTracked': 'Semua Wallet Terlacak',
  'layout.switcher.connectedWallet': 'Wallet Terhubung',
  'layout.switcher.manualWallet': 'Wallet Manual',
  'layout.switcher.walletCountOne': '{count} wallet',
  'layout.switcher.walletCountMany': '{count} wallet',
  'layout.switcher.switchTitle':
    'Ganti wallet aktif: terhubung, watchlist, atau semua wallet',
  'layout.switcher.closePicker': 'Tutup pemilih wallet',
  'layout.switcher.activeWallet': 'Wallet aktif',
  'layout.switcher.activeWalletHint':
    'Ganti sumber data, semua tampilan mengikuti pilihan ini.',
  'layout.switcher.allTrackedCountOne':
    'Semua Wallet Terlacak · {count} wallet',
  'layout.switcher.allTrackedCountMany':
    'Semua Wallet Terlacak · {count} wallet',
  'layout.switcher.active': 'aktif',
  'layout.switcher.combinedDesc':
    'Digabung dari {count} wallet: Kekayaan bersih, token, dan persetujuan disatukan',
  'layout.switcher.connectBrowserWallet': 'Hubungkan wallet browser…',
  'layout.switcher.metaMaskHint': 'MetaMask / browser wallet via wagmi',
  'layout.switcher.watchlistCount': 'Watchlist · {count}',
  'layout.switcher.newNameAria': 'Nama baru',
  'layout.switcher.renameTitle': 'Ganti nama "{label}"',
  'layout.switcher.renameAria': 'Ganti nama {label}',
  'layout.switcher.addToWatchlist': 'Tambah ke watchlist',
  'layout.switcher.newAddressAria': 'Alamat EVM baru',
  'layout.switcher.labelPlaceholder': 'Label, mis. Whale Watch',
  'layout.switcher.watchAddAddress': 'Pantau / Tambah Alamat',
  'layout.switcher.manageWatchlist': 'Kelola Watchlist',
  'layout.switcher.openConnectWallet': 'Buka Hubungkan Wallet…',

  'layout.gas.levelLow': 'Rendah',
  'layout.gas.levelMedium': 'Sedang',
  'layout.gas.levelHigh': 'Tinggi',
  'layout.gas.live': 'live',
  'layout.gas.cached': 'cache',
  'layout.gas.ariaSettings': 'Pengaturan alert gas dan harga',
  'layout.gas.title':
    'Gas Ethereum {gwei} gwei, {level} ({state}), klik untuk mengatur alert gas / harga',
  'layout.gas.titleArmedSuffix': ' (alert aktif)',
  'layout.gas.alertArmedTitle': 'Ada alert yang aktif',
  'layout.gas.closePopover': 'Tutup popover gas',
  'layout.gas.alertTypeAria': 'Jenis alert',
  'layout.gas.gasAlert': 'Alert Gas',
  'layout.gas.priceAlert': 'Alert Harga',
  'layout.gas.gasAlertDesc': 'Beri tahu saya saat gas ETH turun ke target.',
  'layout.gas.notifyWhenGas': 'Beri tahu saya saat gas ETH ≤',
  'layout.gas.gasTargetAria': 'Target alert gas dalam gwei',
  'layout.gas.gasRange':
    'Rentang {min}–{max} gwei · gas saat ini {current} gwei ({state})',
  'layout.gas.alertOn': 'Alert aktif',
  'layout.gas.alertOff': 'Alert mati',
  'layout.gas.gasNotifBlocked':
    'Notifikasi diblokir di browser ini, izinkan notifikasi untuk situs ini di pengaturan browser agar alert bisa muncul.',
  'layout.gas.gasNotifUnsupported':
    'Browser ini tidak mendukung Web Notifications, alert hanya tampil sebagai denyut di pill gas.',
  'layout.gas.gasFootnote':
    'Maksimal 1 notifikasi per 30 menit untuk setiap penurunan di bawah target. Pengaturan hanya tersimpan di browser ini.',
  'layout.gas.priceAlertDesc':
    'Beri tahu saya saat harga token melewati target saya.',
  'layout.gas.priceTokenAria': 'Token alert harga',
  'layout.gas.above': 'Di atas ≥',
  'layout.gas.below': 'Di bawah ≤',
  'layout.gas.targetPlaceholder': 'Target',
  'layout.gas.priceTargetAria': 'Target alert harga dalam {currency}',
  'layout.gas.currentPrice':
    '{token} saat ini {price} · target tersimpan dalam USD',
  'layout.gas.waitingPrice': 'Menunggu harga live {token}…',
  'layout.gas.triggeredPaused': 'Terpicu · dijeda',
  'layout.gas.enableAlert': 'Aktifkan Alert',
  'layout.gas.priceTriggeredNote':
    'Target tercapai, alert dijeda agar tidak spam. Matikan lalu nyalakan lagi, atau ubah target, untuk mengaktifkan kembali.',
  'layout.gas.priceNotifBlocked':
    'Notifikasi diblokir di browser ini, alert tetap tampil sebagai toast di aplikasi.',
  'layout.gas.priceNotifUnsupported':
    'Browser ini tidak mendukung Web Notifications, alert hanya tampil sebagai toast di aplikasi.',
  'layout.gas.priceFootnote':
    'Diperiksa setiap penyegaran harga live. Terpicu sekali per persilangan, lalu dijeda. Pengaturan hanya tersimpan di browser ini.',

  'layout.quickInspect.searchAria': 'Periksa cepat sebuah wallet',
  'layout.quickInspect.placeholder': 'Periksa 0x / ENS...',
  'layout.quickInspect.inputAria':
    'Alamat wallet atau nama ENS untuk diperiksa',
  'layout.quickInspect.quickCommandsTitle':
    'Perintah cepat (Ctrl+K / Cmd+K)',
  'layout.quickInspect.openQuickCommands': 'Buka perintah cepat',
  'layout.quickInspect.inspect': 'Periksa',
  'layout.quickInspect.dismiss': 'Tutup',
  'layout.quickInspect.notableAria': 'Wallet publik terkenal',
  'layout.quickInspect.notableWallets': 'Wallet Terkenal:',

  'layout.walletPill.copyActiveAddress': 'Salin alamat wallet aktif',

  'layout.emptyState.title': 'Jelajahi tanpa wallet',
  'layout.emptyState.liveReadOnly': 'Langsung · Hanya Baca',
  'layout.emptyState.descriptionBefore':
    'Lihat saldo terkini, yield DeFi, NFT, aktivitas, dan persetujuan dari alamat publik ',
  'layout.emptyState.descriptionAfter':
    ', data on-chain asli, tanpa menghubungkan wallet apa pun.',
  'layout.emptyState.inspectPublic': 'Periksa Wallet Publik ({label})',
  'layout.emptyState.footnote':
    'Atau ketik alamat EVM apa pun di Hubungkan Wallet: data dibaca on-chain, tidak ada yang tersimpan di server.',

  'layout.drawer.closePanel': 'Tutup panel',

  'layout.txPreview.previewAria': 'Pratinjau {title}',
  'layout.txPreview.closePreview': 'Tutup pratinjau',
  'layout.txPreview.canSendInfo':
    'Periksa detail di bawah, lalu kirim dari wallet kamu. Wallet akan meminta tanda tangan akhir. Gas dibayar wallet kamu.',
  'layout.txPreview.previewOnlyBefore': 'Ini ',
  'layout.txPreview.previewOnlyBold': 'hanya pratinjau',
  'layout.txPreview.previewOnlyAfter':
    ', tidak ada transaksi yang dikirim dari aplikasi ini. Hubungkan wallet untuk mengirim revoke ini, atau eksekusi dari wallet kamu sendiri setelah memeriksa detailnya.',
  'layout.txPreview.chain': 'Jaringan',
  'layout.txPreview.from': 'Dari',
  'layout.txPreview.toContract': 'Ke (kontrak)',
  'layout.txPreview.function': 'Fungsi',
  'layout.txPreview.value': 'Nilai',
  'layout.txPreview.estimatedGas': 'Estimasi gas',
  'layout.txPreview.notEstimated': '- (belum diestimasi)',
  'layout.txPreview.fee': 'Biaya',
  'layout.txPreview.calldata': 'Calldata',
  'layout.txPreview.waitingSignature': 'Menunggu tanda tangan…',
  'layout.txPreview.waitingConfirmation': 'Menunggu konfirmasi…',
  'layout.txPreview.sendRevoke': 'Kirim revoke dari wallet',
  'layout.txPreview.copySummary': 'Salin ringkasan',
  'layout.txPreview.revokeSent': 'Revoke terkirim, ',
  'layout.txPreview.txFailed': 'Transaksi gagal atau dibatalkan.',
  'layout.txPreview.footerNote':
    'Salin ringkasannya dan eksekusi dari wallet kamu. Selalu periksa jaringan, alamat & calldata sebelum menandatangani.',
};
