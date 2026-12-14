import React, { useState } from 'react';
import {
  FileSpreadsheet,
  UploadCloud,
  DownloadCloud,
  Link2,
  ExternalLink,
  PlusCircle,
  CheckCircle2,
  AlertCircle,
  RefreshCw,
  AlertTriangle,
  ShieldCheck,
  Table2,
  Code2,
  Copy,
  KeyRound,
  ChevronDown,
  ChevronUp
} from 'lucide-react';
import { Modal } from '../common/Modal';
import { SchoolProfile } from '../../types/bk';
import { StorageService, SpreadsheetConfig } from '../../utils/storage';
import {
  authorizeGoogleSheets,
  getWorkspaceAccessToken,
  setWorkspaceAccessToken,
  FirebaseUser
} from '../../utils/firebase';
import {
  ALL_SYNC_SCOPES,
  SheetSyncScope,
  SHEETS_TABS,
  extractSpreadsheetId,
  isValidAppsScriptUrl,
  getSpreadsheetMetadata,
  createNewBKSpreadsheet,
  pushDataToSpreadsheet,
  pullDataFromSpreadsheet,
  testAppsScriptConnection,
  pushDataViaAppsScript,
  pullDataViaAppsScript,
  GOOGLE_APPS_SCRIPT_TEMPLATE
} from '../../utils/sheetsSync';

interface SpreadsheetCloudPanelProps {
  schoolProfile: SchoolProfile;
  firebaseUser?: FirebaseUser | null;
  onRestoreData: () => void;
}

const SCOPE_ITEMS: {
  key: SheetSyncScope;
  label: string;
  tabName: string;
  getCount: () => number;
}[] = [
  { key: 'students', label: 'Data Induk Siswa', tabName: SHEETS_TABS.STUDENTS, getCount: () => StorageService.getStudents().length },
  { key: 'attendance', label: 'Absensi Harian Siswa', tabName: SHEETS_TABS.ATTENDANCE, getCount: () => StorageService.getAttendance().length },
  { key: 'cases', label: 'Buku Catatan Kasus', tabName: SHEETS_TABS.CASES, getCount: () => StorageService.getCaseRecords().length },
  { key: 'counseling', label: 'Konseling Individu', tabName: SHEETS_TABS.COUNSELING, getCount: () => StorageService.getIndividualCounseling().length },
  { key: 'agenda', label: 'Agenda Harian BK', tabName: SHEETS_TABS.AGENDA, getCount: () => StorageService.getDailyAgenda().length },
  { key: 'notices', label: 'Surat Panggilan Ortu', tabName: SHEETS_TABS.NOTICES, getCount: () => StorageService.getCallNotices().length },
  { key: 'homeVisits', label: 'Kunjungan Rumah', tabName: SHEETS_TABS.HOME_VISITS, getCount: () => StorageService.getHomeVisits().length },
  { key: 'profile', label: 'Profil & Kop Sekolah', tabName: SHEETS_TABS.PROFILE, getCount: () => 1 }
];

const formatDateTime = (iso?: string) => {
  if (!iso) return 'Belum pernah';
  try {
    return new Date(iso).toLocaleString('id-ID', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return iso;
  }
};

export const SpreadsheetCloudPanel: React.FC<SpreadsheetCloudPanelProps> = ({
  schoolProfile,
  firebaseUser,
  onRestoreData
}) => {
  const [config, setConfig] = useState<SpreadsheetConfig>(() => StorageService.getSpreadsheetConfig());
  const [connectionMode, setConnectionMode] = useState<'oauth' | 'appscript'>(
    () => StorageService.getSpreadsheetConfig().connectionMode || 'oauth'
  );

  // Mode 1 (OAuth) state
  const [spreadsheetInput, setSpreadsheetInput] = useState<string>(
    () => StorageService.getSpreadsheetConfig().spreadsheetUrl || StorageService.getSpreadsheetConfig().spreadsheetId || ''
  );
  const [hasToken, setHasToken] = useState<boolean>(() => !!getWorkspaceAccessToken());
  const [authorizedEmail, setAuthorizedEmail] = useState<string>(firebaseUser?.email || '');
  const [isAuthorizing, setIsAuthorizing] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isCreating, setIsCreating] = useState(false);

  // Mode 2 (Apps Script) state
  const [appsScriptUrl, setAppsScriptUrl] = useState<string>(
    () => StorageService.getSpreadsheetConfig().appsScriptUrl || ''
  );
  const [appsScriptToken, setAppsScriptToken] = useState<string>('');
  const [isTestingScript, setIsTestingScript] = useState(false);
  const [showScriptCode, setShowScriptCode] = useState<boolean>(true);
  const [isScriptCopied, setIsScriptCopied] = useState<boolean>(false);

  // Shared state
  const [detectedTabs, setDetectedTabs] = useState<string[]>([]);
  const [selectedScopes, setSelectedScopes] = useState<SheetSyncScope[]>(ALL_SYNC_SCOPES);
  const [isSyncing, setIsSyncing] = useState(false);
  const [confirmAction, setConfirmAction] = useState<'push' | 'pull' | null>(null);
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const persistConfig = (next: SpreadsheetConfig) => {
    setConfig(next);
    StorageService.saveSpreadsheetConfig(next);
  };

  const handleModeSwitch = (mode: 'oauth' | 'appscript') => {
    setConnectionMode(mode);
    setFeedback(null);
    persistConfig({ ...config, connectionMode: mode });
  };

  const handleError = (err: unknown) => {
    const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menghubungi Google Spreadsheet.';
    if (
      connectionMode === 'oauth' &&
      (msg.toLowerCase().includes('berakhir') || msg.toLowerCase().includes('401') || msg.toLowerCase().includes('belum terhubung'))
    ) {
      setWorkspaceAccessToken(null);
      setHasToken(false);
    }
    setFeedback({ type: 'error', message: msg });
  };

  // --- MODE 1 HANDLERS ---
  const handleAuthorizeGoogleSheets = async () => {
    setFeedback(null);
    setIsAuthorizing(true);
    try {
      const res = await authorizeGoogleSheets();
      setHasToken(!!res.accessToken);
      setAuthorizedEmail(res.user.email || firebaseUser?.email || '');
      setFeedback({
        type: 'success',
        message: `Izin akses Google Sheets berhasil diaktifkan untuk akun ${res.user.email || 'Google Anda'}.`
      });
    } catch (err) {
      handleError(err);
    } finally {
      setIsAuthorizing(false);
    }
  };

  const handleCheckSpreadsheet = async () => {
    setFeedback(null);
    const id = extractSpreadsheetId(spreadsheetInput);
    if (!id) {
      setFeedback({ type: 'error', message: 'Masukkan URL atau ID Google Spreadsheet yang valid terlebih dahulu.' });
      return;
    }

    setIsChecking(true);
    try {
      const meta = await getSpreadsheetMetadata(id);
      setDetectedTabs(meta.sheetNames);
      setSpreadsheetInput(meta.spreadsheetUrl);
      persistConfig({
        ...config,
        connectionMode: 'oauth',
        spreadsheetId: meta.spreadsheetId,
        spreadsheetUrl: meta.spreadsheetUrl,
        spreadsheetTitle: meta.title
      });
      setFeedback({
        type: 'success',
        message: `Terhubung ke "${meta.title}" (${meta.sheetNames.length} tab terdeteksi).`
      });
    } catch (err) {
      handleError(err);
    } finally {
      setIsChecking(false);
    }
  };

  const handleCreateSpreadsheet = async () => {
    setFeedback(null);
    setIsCreating(true);
    try {
      const meta = await createNewBKSpreadsheet(schoolProfile.schoolName);
      setDetectedTabs(meta.sheetNames);
      setSpreadsheetInput(meta.spreadsheetUrl);
      persistConfig({
        ...config,
        connectionMode: 'oauth',
        spreadsheetId: meta.spreadsheetId,
        spreadsheetUrl: meta.spreadsheetUrl,
        spreadsheetTitle: meta.title
      });
      setFeedback({
        type: 'success',
        message: `Spreadsheet baru "${meta.title}" berhasil dibuat lengkap dengan 8 tab BK. Anda dapat langsung menekan Simpan ke Spreadsheet.`
      });
    } catch (err) {
      handleError(err);
    } finally {
      setIsCreating(false);
    }
  };

  // --- MODE 2 HANDLERS (APPS SCRIPT) ---
  const handleAppsScriptUrlChange = (val: string) => {
    setAppsScriptUrl(val);
    persistConfig({
      ...config,
      connectionMode: 'appscript',
      appsScriptUrl: val.trim()
    });
  };

  const handleTestAppsScript = async () => {
    setFeedback(null);
    const trimmed = appsScriptUrl.trim();
    if (!isValidAppsScriptUrl(trimmed)) {
      setFeedback({
        type: 'error',
        message: 'Masukkan URL Web App Google Apps Script yang valid (berawalan https://script.google.com/macros/s/...).'
      });
      return;
    }

    setIsTestingScript(true);
    try {
      const res = await testAppsScriptConnection(trimmed, appsScriptToken);
      setDetectedTabs(res.sheetNames);
      persistConfig({
        ...config,
        connectionMode: 'appscript',
        appsScriptUrl: trimmed,
        spreadsheetId: res.spreadsheetId || config.spreadsheetId,
        spreadsheetUrl: res.spreadsheetUrl || config.spreadsheetUrl,
        spreadsheetTitle: res.title || config.spreadsheetTitle
      });
      setFeedback({
        type: 'success',
        message: `Apps Script terhubung ke spreadsheet "${res.title}" (${res.sheetNames.length} tab terdeteksi).`
      });
    } catch (err) {
      handleError(err);
    } finally {
      setIsTestingScript(false);
    }
  };

  const handleCopyScriptCode = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(GOOGLE_APPS_SCRIPT_TEMPLATE);
      setIsScriptCopied(true);
      setTimeout(() => setIsScriptCopied(false), 2500);
    }
  };

  const toggleScope = (scope: SheetSyncScope) => {
    setSelectedScopes(prev =>
      prev.includes(scope) ? prev.filter(s => s !== scope) : [...prev, scope]
    );
  };

  const resolvedSpreadsheetId = extractSpreadsheetId(spreadsheetInput) || config.spreadsheetId;
  const isOAuthReady = hasToken && !!resolvedSpreadsheetId;
  const isAppsScriptReady = isValidAppsScriptUrl(appsScriptUrl);
  const canSync =
    selectedScopes.length > 0 &&
    !isSyncing &&
    (connectionMode === 'oauth' ? isOAuthReady : isAppsScriptReady);

  const executeConfirmedAction = async () => {
    const action = confirmAction;
    if (!action) return;
    setConfirmAction(null);
    setFeedback(null);
    setIsSyncing(true);

    try {
      if (connectionMode === 'oauth') {
        if (action === 'push') {
          const res = await pushDataToSpreadsheet(resolvedSpreadsheetId, selectedScopes);
          const now = new Date().toISOString();
          const updatedMeta = await getSpreadsheetMetadata(res.spreadsheetId);
          setDetectedTabs(updatedMeta.sheetNames);
          setSpreadsheetInput(res.spreadsheetUrl);
          persistConfig({
            ...config,
            connectionMode: 'oauth',
            spreadsheetId: res.spreadsheetId,
            spreadsheetUrl: res.spreadsheetUrl,
            spreadsheetTitle: res.title,
            lastPushedAt: now
          });

          const totalRows = Object.values(res.counts).reduce((a, b) => a + b, 0);
          setFeedback({
            type: 'success',
            message: `Berhasil menyimpan ${totalRows} baris data dari ${selectedScopes.length} modul ke Google Spreadsheet "${res.title}".`
          });
        } else {
          const res = await pullDataFromSpreadsheet(resolvedSpreadsheetId, selectedScopes);
          const now = new Date().toISOString();
          onRestoreData();
          setDetectedTabs(res.foundSheets);
          persistConfig({
            ...config,
            connectionMode: 'oauth',
            spreadsheetId: res.spreadsheetId,
            spreadsheetUrl: config.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${res.spreadsheetId}/edit`,
            spreadsheetTitle: res.title,
            lastPulledAt: now
          });

          const totalPulled = Object.values(res.counts).reduce((a, b) => a + b, 0);
          setFeedback({
            type: 'success',
            message: `Berhasil menarik ${totalPulled} data dari Google Spreadsheet "${res.title}" ke aplikasi.`
          });
        }
      } else {
        // Mode Apps Script
        const targetUrl = appsScriptUrl.trim();
        if (action === 'push') {
          const res = await pushDataViaAppsScript(targetUrl, selectedScopes, appsScriptToken);
          const now = new Date().toISOString();
          persistConfig({
            ...config,
            connectionMode: 'appscript',
            appsScriptUrl: targetUrl,
            spreadsheetId: res.spreadsheetId || config.spreadsheetId,
            spreadsheetUrl: res.spreadsheetUrl || config.spreadsheetUrl,
            spreadsheetTitle: res.title || config.spreadsheetTitle,
            appsScriptLastPushedAt: now
          });

          const totalRows = Object.values(res.counts).reduce((a, b) => a + b, 0);
          setFeedback({
            type: 'success',
            message: `Berhasil menyimpan ${totalRows} baris data via Apps Script ke "${res.title}".`
          });
        } else {
          const res = await pullDataViaAppsScript(targetUrl, selectedScopes, appsScriptToken);
          const now = new Date().toISOString();
          onRestoreData();
          setDetectedTabs(res.foundSheets);
          persistConfig({
            ...config,
            connectionMode: 'appscript',
            appsScriptUrl: targetUrl,
            spreadsheetId: res.spreadsheetId || config.spreadsheetId,
            spreadsheetTitle: res.title || config.spreadsheetTitle,
            appsScriptLastPulledAt: now
          });

          const totalPulled = Object.values(res.counts).reduce((a, b) => a + b, 0);
          setFeedback({
            type: 'success',
            message: `Berhasil menarik ${totalPulled} data via Apps Script dari "${res.title}" ke aplikasi.`
          });
        }
      }
    } catch (err) {
      handleError(err);
    } finally {
      setIsSyncing(false);
    }
  };

  const activeScopeDetails = SCOPE_ITEMS.filter(item => selectedScopes.includes(item.key));

  return (
    <div className="space-y-5">
      {/* Main Header & Connection Mode Selector */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-700 flex items-center justify-center shrink-0">
              <FileSpreadsheet className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Cloud Data Google Spreadsheet (Simpan & Tarik Data Dua Arah)
              </h3>
              <p className="text-xs text-slate-500 mt-0.5 leading-relaxed">
                Pilih metode koneksi: langsung via izin akun Google Sheets (OAuth) atau lewat URL Web App Google Apps Script tanpa login ulang.
              </p>
            </div>
          </div>

          {/* Mode Switcher */}
          <div className="inline-flex p-1 bg-slate-100 border border-slate-200 rounded-lg shrink-0 self-start">
            <button
              type="button"
              onClick={() => handleModeSwitch('oauth')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                connectionMode === 'oauth'
                  ? 'bg-white text-emerald-800 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Link2 className="w-3.5 h-3.5" />
              <span>Google OAuth (Langsung)</span>
            </button>
            <button
              type="button"
              onClick={() => handleModeSwitch('appscript')}
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                connectionMode === 'appscript'
                  ? 'bg-white text-emerald-800 border border-slate-200'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Code2 className="w-3.5 h-3.5" />
              <span>Google Apps Script (Web App)</span>
            </button>
          </div>
        </div>

        {/* Feedback Banner */}
        {feedback && (
          <div
            className={`p-3.5 rounded-lg border text-xs flex items-start gap-2.5 ${
              feedback.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                : 'bg-rose-50 border-rose-200 text-rose-900'
            }`}
          >
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            ) : (
              <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
            )}
            <span className="leading-relaxed font-medium">{feedback.message}</span>
          </div>
        )}

        {/* ============================================================
            MODE 1: GOOGLE OAUTH (LANGSUNG)
            ============================================================ */}
        {connectionMode === 'oauth' && (
          <div className="space-y-4">
            {/* Auth Session Status Row + Sign in with Google Button */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <ShieldCheck className={`w-4 h-4 shrink-0 ${hasToken ? 'text-emerald-600' : 'text-amber-600'}`} />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">
                    {hasToken
                      ? `Sesi Google Sheets Aktif${authorizedEmail ? ` (${authorizedEmail})` : ''}`
                      : 'Izin Akses Google Sheets Belum Diaktifkan di Sesi Ini'}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                    Push: {formatDateTime(config.lastPushedAt)} · Pull: {formatDateTime(config.lastPulledAt)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAuthorizeGoogleSheets}
                disabled={isAuthorizing}
                className="inline-flex items-center gap-2.5 px-4 py-2 bg-white hover:bg-slate-50 text-slate-800 border border-slate-300 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                </svg>
                <span>
                  {isAuthorizing
                    ? 'Meminta Izin Google Sheets...'
                    : hasToken
                    ? 'Perbarui Izin Google Sheets'
                    : 'Sign in with Google · Izin Sheets'}
                </span>
              </button>
            </div>

            {/* Target Spreadsheet Selection */}
            <div className="space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                  <Link2 className="w-4 h-4 text-emerald-700" />
                  <span>1. Tentukan Target Google Spreadsheet</span>
                </label>
                <button
                  type="button"
                  onClick={handleCreateSpreadsheet}
                  disabled={!hasToken || isCreating || isSyncing}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-300 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isCreating ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <PlusCircle className="w-3.5 h-3.5" />
                  )}
                  <span>{isCreating ? 'Membuat Spreadsheet...' : 'Buat Spreadsheet Baru Otomatis'}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="text"
                  value={spreadsheetInput}
                  onChange={(e) => setSpreadsheetInput(e.target.value)}
                  placeholder="Tempel Link URL Google Spreadsheet atau Spreadsheet ID"
                  className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                />
                <button
                  type="button"
                  onClick={handleCheckSpreadsheet}
                  disabled={!hasToken || !extractSpreadsheetId(spreadsheetInput) || isChecking || isSyncing}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isChecking ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isChecking ? 'Memeriksa...' : 'Cek & Hubungkan'}</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ============================================================
            MODE 2: GOOGLE APPS SCRIPT (WEB APP URL)
            ============================================================ */}
        {connectionMode === 'appscript' && (
          <div className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 p-3.5 rounded-lg border border-slate-200 bg-slate-50/70 text-xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <Code2 className={`w-4 h-4 shrink-0 ${isAppsScriptReady ? 'text-emerald-600' : 'text-amber-600'}`} />
                <div className="min-w-0">
                  <p className="font-semibold text-slate-800 truncate">
                    {isAppsScriptReady
                      ? 'URL Web App Apps Script Terisi & Siap Dihubungkan'
                      : 'Tempel URL Deployment Web App dari Google Apps Script'}
                  </p>
                  <p className="text-[11px] text-slate-500 font-mono tabular-nums">
                    Push: {formatDateTime(config.appsScriptLastPushedAt)} · Pull: {formatDateTime(config.appsScriptLastPulledAt)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowScriptCode(prev => !prev)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {showScriptCode ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                <span>{showScriptCode ? 'Sembunyikan Kode Script' : 'Lihat Kode Apps Script'}</span>
              </button>
            </div>

            {/* Apps Script URL + Optional Token Input */}
            <div className="space-y-3">
              <label className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
                <Link2 className="w-4 h-4 text-emerald-700" />
                <span>1. URL Web App Google Apps Script</span>
              </label>

              <div className="flex flex-col sm:flex-row gap-2.5">
                <input
                  type="url"
                  value={appsScriptUrl}
                  onChange={(e) => handleAppsScriptUrlChange(e.target.value)}
                  placeholder="https://script.google.com/macros/s/AKfycb.../exec"
                  className="flex-1 px-3.5 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                />
                <button
                  type="button"
                  onClick={handleTestAppsScript}
                  disabled={!isAppsScriptReady || isTestingScript || isSyncing}
                  className="inline-flex items-center justify-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {isTestingScript ? (
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Link2 className="w-3.5 h-3.5" />
                  )}
                  <span>{isTestingScript ? 'Menguji...' : 'Tes & Hubungkan'}</span>
                </button>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
                <div className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 shrink-0">
                  <KeyRound className="w-3.5 h-3.5 text-slate-500" />
                  <span>Token Keamanan (Opsional):</span>
                </div>
                <input
                  type="password"
                  value={appsScriptToken}
                  onChange={(e) => setAppsScriptToken(e.target.value)}
                  placeholder="Kosongkan jika SECRET_TOKEN di Apps Script tidak diisi"
                  className="flex-1 px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-mono bg-white focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-600 outline-none"
                />
              </div>
            </div>

            {/* Copyable Apps Script Setup & Code Box */}
            {showScriptCode && (
              <div className="rounded-lg border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">
                      Panduan Pasang Kode Google Apps Script
                    </h4>
                    <p className="text-[11px] text-slate-600 mt-0.5">
                      Salin kode di bawah ini ke Google Spreadsheet Anda agar tombol Simpan (Push) dan Tarik (Pull) bekerja tanpa login OAuth.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyScriptCode}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isScriptCopied ? <CheckCircle2 className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{isScriptCopied ? 'Kode Tersalin!' : 'Salin Kode Apps Script'}</span>
                  </button>
                </div>

                <ol className="text-[11px] text-slate-700 space-y-1 list-decimal pl-4 leading-relaxed">
                  <li>Buka file Google Spreadsheet Anda, lalu klik menu <strong>Ekstensi &gt; Apps Script</strong>.</li>
                  <li>Hapus semua isi file <code className="font-mono bg-slate-200/70 px-1 rounded">Code.gs</code>, lalu tempel kode di bawah ini dan klik ikon <strong>Simpan (Save)</strong>.</li>
                  <li>Klik tombol biru <strong>Deploy &gt; New deployment</strong> &rarr; pilih jenis <strong>Web app</strong>.</li>
                  <li>Pada bagian <strong>Execute as</strong> pilih <strong>Me</strong>, dan pada <strong>Who has access</strong> wajib pilih <strong>Anyone (Siapa saja)</strong> &rarr; klik <strong>Deploy</strong>, izinkan akses, lalu salin URL <code className="font-mono bg-slate-200/70 px-1 rounded">/exec</code> ke kolom di atas.</li>
                </ol>

                <pre className="max-h-56 overflow-auto p-3 rounded-lg bg-slate-900 text-slate-100 text-[11px] font-mono leading-relaxed border border-slate-800 select-all">
                  {GOOGLE_APPS_SCRIPT_TEMPLATE}
                </pre>
              </div>
            )}
          </div>
        )}

        {/* Connected Spreadsheet Info (Shown for whichever mode succeeded) */}
        {(config.spreadsheetId || config.spreadsheetTitle) && (
          <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
            <div className="space-y-1 min-w-0">
              <div className="font-bold text-slate-900 truncate">
                {config.spreadsheetTitle || 'Google Spreadsheet Terhubung'}
              </div>
              {config.spreadsheetId && (
                <div className="text-[11px] text-slate-500 font-mono truncate">
                  ID: {config.spreadsheetId}
                </div>
              )}
              {detectedTabs.length > 0 && (
                <div className="text-[11px] text-slate-600">
                  Tab terdeteksi: <span className="font-medium text-slate-800">{detectedTabs.join(' · ')}</span>
                </div>
              )}
            </div>

            {(config.spreadsheetUrl || config.spreadsheetId) && (
              <a
                href={config.spreadsheetUrl || `https://docs.google.com/spreadsheets/d/${config.spreadsheetId}/edit`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-700 border border-slate-300 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0"
              >
                <ExternalLink className="w-3.5 h-3.5 text-emerald-700" />
                <span>Buka Spreadsheet</span>
              </a>
            )}
          </div>
        )}

        {/* Step 2: Module Scope Selection */}
        <div className="space-y-3 pt-2 border-t border-slate-100">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
              <Table2 className="w-4 h-4 text-emerald-700" />
              <span>2. Pilih Modul Data & Nama Tab Spreadsheet</span>
            </span>
            <div className="flex items-center gap-3 text-[11px]">
              <button
                type="button"
                onClick={() => setSelectedScopes(ALL_SYNC_SCOPES)}
                className="font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
              >
                Pilih Semua
              </button>
              <span className="text-slate-300">|</span>
              <button
                type="button"
                onClick={() => setSelectedScopes([])}
                className="font-semibold text-slate-500 hover:text-slate-700 cursor-pointer"
              >
                Kosongkan
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {SCOPE_ITEMS.map((item) => {
              const checked = selectedScopes.includes(item.key);
              const localCount = item.getCount();
              return (
                <label
                  key={item.key}
                  className={`flex items-start gap-2.5 p-3 rounded-lg border text-xs cursor-pointer transition-colors ${
                    checked
                      ? 'bg-emerald-50/60 border-emerald-300 text-slate-900'
                      : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleScope(item.key)}
                    className="mt-0.5 rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-900 truncate">{item.label}</div>
                    <div className="flex items-center justify-between gap-2 mt-1 text-[11px] text-slate-500">
                      <span className="font-mono truncate">Tab: {item.tabName}</span>
                      <span className="font-mono tabular-nums font-semibold text-slate-700 shrink-0">
                        {localCount}
                      </span>
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {/* Step 3: Push & Pull Actions */}
        <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row gap-3">
          <button
            type="button"
            onClick={() => setConfirmAction('push')}
            disabled={!canSync}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSyncing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <UploadCloud className="w-4 h-4" />
            )}
            <span>Simpan Data ke Google Spreadsheet (Push)</span>
          </button>

          <button
            type="button"
            onClick={() => setConfirmAction('pull')}
            disabled={!canSync}
            className="flex-1 flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold transition-colors whitespace-nowrap cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSyncing ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <DownloadCloud className="w-4 h-4" />
            )}
            <span>Tarik Data dari Google Spreadsheet (Pull)</span>
          </button>
        </div>
      </div>

      {/* Structure Guide Table */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-3">
        <h4 className="text-xs font-bold text-slate-900">
          Daftar Tab Standar Google Spreadsheet Aplikasi BK
        </h4>
        <p className="text-[11px] text-slate-500 leading-relaxed">
          Baik melalui mode <strong>Google OAuth</strong> maupun <strong>Google Apps Script</strong>, aplikasi menggunakan struktur tab dan kolom yang sama persis. Anda dapat mengedit isi baris di Google Spreadsheet lalu menariknya kembali ke aplikasi menggunakan tombol <strong>Tarik Data (Pull)</strong>.
        </p>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 text-[11px]">
                <th className="py-2 pr-4 font-semibold">Modul Aplikasi</th>
                <th className="py-2 pr-4 font-semibold">Nama Tab Spreadsheet</th>
                <th className="py-2 font-semibold text-right">Jumlah Data Lokal</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {SCOPE_ITEMS.map(item => (
                <tr key={item.key} className="text-slate-700">
                  <td className="py-2 pr-4 font-medium">{item.label}</td>
                  <td className="py-2 pr-4 font-mono text-[11px] text-emerald-800">{item.tabName}</td>
                  <td className="py-2 text-right font-mono tabular-nums font-semibold text-slate-900">
                    {item.getCount()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Explicit Confirmation Modal before Push or Pull */}
      <Modal
        isOpen={confirmAction !== null}
        onClose={() => setConfirmAction(null)}
        title={
          confirmAction === 'push'
            ? 'Konfirmasi Simpan ke Google Spreadsheet'
            : 'Konfirmasi Tarik Data dari Google Spreadsheet'
        }
        subtitle={
          confirmAction === 'push'
            ? 'Verifikasi target spreadsheet dan tab sebelum menimpa data.'
            : 'Verifikasi modul lokal yang akan diperbarui dari spreadsheet.'
        }
        maxWidth="lg"
      >
        <div className="space-y-4 text-xs">
          <div
            className={`p-3.5 rounded-lg border flex items-start gap-2.5 ${
              confirmAction === 'push'
                ? 'bg-amber-50 border-amber-200 text-amber-900'
                : 'bg-sky-50 border-sky-200 text-sky-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              {confirmAction === 'push' ? (
                <>
                  <strong>Perhatian:</strong> Data pada tab yang dipilih di Google Spreadsheet akan <strong>ditimpa sepenuhnya</strong> dengan data aplikasi saat ini.
                </>
              ) : (
                <>
                  <strong>Perhatian:</strong> Data lokal aplikasi pada modul yang dipilih akan <strong>digantikan</strong> dengan data terbaru yang dibaca dari Google Spreadsheet.
                </>
              )}
            </p>
          </div>

          <div className="p-3.5 rounded-lg border border-slate-200 bg-slate-50 space-y-1.5">
            <div className="text-[11px] text-slate-500">
              Target Koneksi ({connectionMode === 'appscript' ? 'Google Apps Script Web App' : 'Google Sheets OAuth'})
            </div>
            <div className="font-bold text-slate-900">
              {config.spreadsheetTitle || 'Spreadsheet Target'}
            </div>
            <div className="font-mono text-[11px] text-slate-600 break-all">
              {connectionMode === 'appscript' ? appsScriptUrl.trim() : `ID: ${resolvedSpreadsheetId}`}
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="font-semibold text-slate-800">
              Modul & Tab yang Akan Diproses ({activeScopeDetails.length}):
            </div>
            <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg divide-y divide-slate-100">
              {activeScopeDetails.map(item => (
                <div key={item.key} className="px-3 py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-medium text-slate-800">{item.label}</span>
                    <span className="ml-2 font-mono text-[11px] text-slate-500">({item.tabName})</span>
                  </div>
                  <span className="font-mono tabular-nums text-[11px] font-semibold text-slate-700">
                    {confirmAction === 'push' ? `${item.getCount()} baris lokal` : 'Baca dari tab'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              onClick={() => setConfirmAction(null)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              onClick={executeConfirmedAction}
              className={`px-4 py-2 rounded-lg text-white font-bold cursor-pointer ${
                confirmAction === 'push'
                  ? 'bg-emerald-700 hover:bg-emerald-800'
                  : 'bg-slate-900 hover:bg-slate-800'
              }`}
            >
              {confirmAction === 'push'
                ? 'Ya, Simpan ke Spreadsheet'
                : 'Ya, Tarik Data Sekarang'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
