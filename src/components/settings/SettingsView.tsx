import React, { useState, useEffect } from 'react';
import { 
  Building2, 
  UserCheck, 
  Database, 
  Cloud, 
  Save, 
  RotateCcw, 
  Download, 
  Upload, 
  CheckCircle2, 
  AlertCircle,
  ShieldAlert,
  Server,
  Image as ImageIcon,
  Trash2,
  Eye,
  UploadCloud,
  FileCheck,
  Link2,
  Users,
  FileText,
  AlertTriangle,
  Sparkles,
  RefreshCw,
  LogOut,
  Globe,
  Copy,
  Smartphone,
  Laptop,
  FileSpreadsheet
} from 'lucide-react';
import { SchoolProfile, UserAccount } from '../../types/bk';
import { StorageService, SupabaseConfig } from '../../utils/storage';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';
import { FirebaseUser } from '../../utils/firebase';
import { SpreadsheetCloudPanel } from './SpreadsheetCloudPanel';

interface SettingsViewProps {
  schoolProfile: SchoolProfile;
  currentUser: UserAccount;
  users: UserAccount[];
  supabaseConfig: SupabaseConfig;
  firebaseUser?: FirebaseUser | null;
  onGoogleSignIn?: () => Promise<void>;
  onGoogleSignOut?: () => Promise<void>;
  onPushToFirestore?: () => Promise<{ count: number }>;
  onPullFromFirestore?: () => Promise<{ studentsCount: number; casesCount: number }>;
  activeSubTab?: 'profile' | 'officials' | 'backup' | 'cloud' | 'sheets';
  onSubTabChange?: (tab: 'profile' | 'officials' | 'backup' | 'cloud' | 'sheets') => void;
  onSaveProfile: (profile: SchoolProfile) => void;
  onSaveSupabaseConfig: (config: SupabaseConfig) => void;
  onRestoreData: () => void;
  onClearAllStudents?: () => Promise<void> | void;
}

export const SettingsView: React.FC<SettingsViewProps> = ({
  schoolProfile,
  currentUser,
  users,
  supabaseConfig,
  firebaseUser,
  onGoogleSignIn,
  onGoogleSignOut,
  onPushToFirestore,
  onPullFromFirestore,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onSaveProfile,
  onSaveSupabaseConfig,
  onRestoreData,
  onClearAllStudents
}) => {
  const [currentSubTab, setCurrentSubTab] = useState<'profile' | 'officials' | 'backup' | 'cloud' | 'sheets'>(
    propActiveSubTab || 'profile'
  );
  const [profileForm, setProfileForm] = useState<SchoolProfile>(schoolProfile);
  const [supabaseForm, setSupabaseForm] = useState<SupabaseConfig>(supabaseConfig);
  const [isSyncingFirebase, setIsSyncingFirebase] = useState(false);
  const [firebaseSyncMsg, setFirebaseSyncMsg] = useState<string | null>(null);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [backupMessage, setBackupMessage] = useState('');
  const [urlLogoInput, setUrlLogoInput] = useState('');
  const [isLinkCopied, setIsLinkCopied] = useState(false);

  // Keep in sync with parent updates
  useEffect(() => {
    setProfileForm(schoolProfile);
  }, [schoolProfile]);

  useEffect(() => {
    if (propActiveSubTab && ['profile', 'officials', 'backup', 'cloud', 'sheets'].includes(propActiveSubTab)) {
      setCurrentSubTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleSubTabSelect = (tab: 'profile' | 'officials' | 'backup' | 'cloud' | 'sheets') => {
    setCurrentSubTab(tab);
    onSubTabChange?.(tab);
  };

  const compressAndReadImage = (file: File, callback: (dataUrl: string) => void) => {
    if (!file.type.startsWith('image/')) {
      alert('Silakan pilih file gambar yang valid (PNG, JPG, SVG, atau WebP).');
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      alert('Ukuran file terlalu besar (maksimal 5MB). Harap pilih file gambar yang lebih kecil.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      const rawData = event.target?.result as string;
      if (!rawData) return;
      if (file.type === 'image/svg+xml') {
        callback(rawData);
        return;
      }
      try {
        const img = new Image();
        img.onload = () => {
          try {
            const maxDim = 360;
            let w = img.width;
            let h = img.height;
            if (w > maxDim || h > maxDim) {
              if (w > h) {
                h = Math.round((h * maxDim) / w);
                w = maxDim;
              } else {
                w = Math.round((w * maxDim) / h);
                h = maxDim;
              }
            }
            const canvas = document.createElement('canvas');
            canvas.width = w;
            canvas.height = h;
            const ctx = canvas.getContext('2d');
            if (ctx) {
              ctx.drawImage(img, 0, 0, w, h);
              const compressed = canvas.toDataURL('image/png');
              callback(compressed);
            } else {
              callback(rawData);
            }
          } catch {
            callback(rawData);
          }
        };
        img.onerror = () => callback(rawData);
        img.src = rawData;
      } catch {
        callback(rawData);
      }
    };
    reader.onerror = () => alert('Gagal membaca berkas gambar.');
    reader.readAsDataURL(file);
  };

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    compressAndReadImage(file, (dataUrl) => {
      const updated: SchoolProfile = { ...profileForm, logoUrl: dataUrl };
      setProfileForm(updated);
      // Auto-save immediately to database and global application state
      StorageService.saveSchoolProfile(updated);
      onSaveProfile(updated);
      setSavedSuccess(true);
      setBackupMessage('Logo sekolah berhasil diunggah & langsung aktif di seluruh cetak PDF!');
      setTimeout(() => {
        setSavedSuccess(false);
        setBackupMessage('');
      }, 4000);
    });
  };

  const handleApplyUrlLogo = () => {
    const url = urlLogoInput.trim();
    if (!url) return;
    const updated: SchoolProfile = { ...profileForm, logoUrl: url };
    setProfileForm(updated);
    StorageService.saveSchoolProfile(updated);
    onSaveProfile(updated);
    setUrlLogoInput('');
    setSavedSuccess(true);
    setBackupMessage('Logo dari tautan URL berhasil dipasang & langsung aktif di seluruh cetak PDF!');
    setTimeout(() => {
      setSavedSuccess(false);
      setBackupMessage('');
    }, 4000);
  };

  const handleRemoveLogo = () => {
    const updated: SchoolProfile = { ...profileForm };
    delete updated.logoUrl;
    setProfileForm(updated);
    StorageService.saveSchoolProfile(updated);
    onSaveProfile(updated);
    setBackupMessage('Logo kustom dihapus. Kop surat kembali menggunakan lambang standar Tut Wuri Handayani.');
    setTimeout(() => setBackupMessage(''), 4000);
  };

  const handleProfileSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    StorageService.saveSchoolProfile(profileForm);
    onSaveProfile(profileForm);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleSupabaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const isReady = !!(supabaseForm.url.trim() && supabaseForm.anonKey.trim());
    const updated = {
      ...supabaseForm,
      isConnected: isReady,
      lastSyncedAt: isReady ? new Date().toISOString() : undefined
    };
    onSaveSupabaseConfig(updated);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleDownloadBackup = () => {
    const jsonStr = StorageService.exportDatabaseJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `Backup_Database_GuruBK2_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setBackupMessage('File cadangan database JSON berhasil diunduh.');
    setTimeout(() => setBackupMessage(''), 4000);
  };

  const handleRestoreFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const content = event.target?.result as string;
        const ok = StorageService.importDatabaseJSON(content);
        if (ok) {
          onRestoreData();
          setBackupMessage('Database berhasil dipulihkan dari cadangan!');
        } else {
          alert('Gagal memulihkan database: format file cadangan tidak valid.');
        }
      } catch (err) {
        alert('Format file JSON tidak sesuai.');
      }
    };
    reader.readAsText(file);
  };

  const handleClearAllMockData = () => {
    const isConfirmed = confirm(
      '⚠️ KONFIRMASI HAPUS SEMUA DATA BAWAAN / SIMULASI:\n\n' +
      'Apakah Anda yakin ingin MENGHAPUS SEMUA DATA BAWAAN?\n\n' +
      '• Seluruh data siswa dummy, sosiometri, catatan konseling, buku kasus, surat panggilan, home visit, agenda harian, dan asesmen akan DIHAPUS TOTAL (menjadi 0 data).\n' +
      '• Identitas Sekolah, Logo Kop Surat Resmi, dan Akun Guru BK TETAP AMAN tersimpan.\n\n' +
      'Setelah ini database Anda bersih 100%, sehingga data baru Anda tidak akan tercampur data simulasi.\n\n' +
      'Lanjutkan proses penghapusan?'
    );

    if (isConfirmed) {
      StorageService.clearAllMockData();
      onRestoreData();
      setBackupMessage('✅ Berhasil! Semua data bawaan telah dihapus. Database kini bersih (0 data) dan siap diisi data siswa & layanan baru.');
      setTimeout(() => setBackupMessage(''), 7000);
    }
  };

  const handleClearStudentsOnly = async () => {
    const isConfirmed = confirm(
      '⚠️ KONFIRMASI KOSONGKAN DATA SISWA:\n\n' +
      'Apakah Anda yakin ingin menghapus SELURUH DATA SISWA?\n\n' +
      '• Daftar siswa, sosiometri, dan absensi siswa akan dikosongkan (0 siswa) di perangkat ini dan di Firebase Cloud jika terhubung.\n' +
      '• Anda bisa langsung mengimpor file Excel data siswa asli tanpa tercampur data contoh.\n\n' +
      'Lanjutkan pengosongan siswa?'
    );

    if (isConfirmed) {
      if (onClearAllStudents) {
        await onClearAllStudents();
      } else {
        StorageService.clearStudentsOnly();
        onRestoreData();
      }
      setBackupMessage('✅ Semua data siswa berhasil dikosongkan (0 siswa)! Silakan impor data siswa asli Anda.');
      setTimeout(() => setBackupMessage(''), 7000);
    }
  };

  const handleClearServicesAndCasesOnly = () => {
    const isConfirmed = confirm(
      '⚠️ KONFIRMASI KOSONGKAN CATATAN LAYANAN & KASUS:\n\n' +
      'Apakah Anda yakin ingin menghapus seluruh log konseling, catatan kasus, surat panggilan, home visit, dan agenda harian bawaan?\n\n' +
      '• Data siswa dan profil sekolah tetap utuh.\n\n' +
      'Lanjutkan pengosongan riwayat?'
    );

    if (isConfirmed) {
      StorageService.clearServicesAndCasesOnly();
      onRestoreData();
      setBackupMessage('✅ Riwayat layanan konseling, kasus, panggilan, dan agenda harian telah dikosongkan.');
      setTimeout(() => setBackupMessage(''), 7000);
    }
  };

  const handleResetToDefault = () => {
    if (confirm('PERINGATAN: Apakah Anda yakin ingin memuat kembali seluruh data simulasi awal SMPN 2? Data yang baru diinput akan ditimpa.')) {
      StorageService.resetToDefault();
      onRestoreData();
      setBackupMessage('Data demo bawaan SMPN 2 berhasil dimuat kembali.');
      setTimeout(() => setBackupMessage(''), 7000);
    }
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-xl flex items-center gap-3 text-xs text-emerald-900 font-semibold shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
          <span>Pengaturan berhasil disimpan dan langsung diterapkan ke seluruh dokumen aplikasi!</span>
        </div>
      )}

      {backupMessage && (
        <div className="p-4 bg-blue-50 border border-blue-300 rounded-xl flex items-center gap-3 text-xs text-blue-900 font-semibold shadow-xs">
          <CheckCircle2 className="w-5 h-5 text-blue-600 shrink-0" />
          <span>{backupMessage}</span>
        </div>
      )}

      {/* Sub-Menu Tabs Navigation */}
      <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-200/80 rounded-xl w-fit">
        <button
          type="button"
          onClick={() => handleSubTabSelect('profile')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
            currentSubTab === 'profile'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Building2 className="w-4 h-4 text-emerald-600" />
          <span>1. Identitas & Logo Kop Surat</span>
        </button>

        <button
          type="button"
          onClick={() => handleSubTabSelect('officials')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
            currentSubTab === 'officials'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-blue-600" />
          <span>2. Pejabat Penandatangan</span>
        </button>

        <button
          type="button"
          onClick={() => handleSubTabSelect('backup')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
            currentSubTab === 'backup'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Database className="w-4 h-4 text-purple-600" />
          <span>3. Cadangan & Hapus Data Bawaan</span>
        </button>

        <button
          type="button"
          onClick={() => handleSubTabSelect('cloud')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
            currentSubTab === 'cloud'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <Cloud className="w-4 h-4 text-sky-600" />
          <span>4. Cloud Firebase Firestore</span>
        </button>

        <button
          type="button"
          onClick={() => handleSubTabSelect('sheets')}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-bold transition-all ${
            currentSubTab === 'sheets'
              ? 'bg-white text-emerald-800 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
          <span>5. Cloud Google Spreadsheet</span>
        </button>
      </div>

      {/* 1. Sub-Tab: Identitas Sekolah & Logo Kop Surat */}
      {currentSubTab === 'profile' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
              <Building2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pengaturan Identitas Sekolah & Kop Surat Resmi
              </h3>
              <p className="text-xs text-slate-500">
                Data dan logo ini otomatis digunakan pada Kop Surat Cetak PDF (Surat Panggilan, Berita Acara Home Visit, RPL, LAPELPROG).
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5 text-xs">
            {/* Logo Kop Surat & Lambang Sekolah */}
            <div className="p-4 bg-slate-50/80 border border-slate-200 rounded-xl space-y-3">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <ImageIcon className="w-3.5 h-3.5" />
                  </div>
                  <h4 className="font-bold text-slate-900 text-xs uppercase tracking-wide">
                    Unggah Logo Kop Surat & Lambang Sekolah
                  </h4>
                </div>
                <span className="text-[11px] text-slate-500 font-medium">
                  Format: PNG (transparan disarankan), JPG, SVG · Otomatis disesuaikan
                </span>
              </div>

              <div className="pt-1">
                {/* Single Official Logo (Kop Surat & Sekolah) */}
                <div className="p-4 bg-white border border-slate-200 rounded-lg flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-2xs">
                  <div className="w-20 h-20 rounded-lg border border-slate-200 bg-slate-50 flex items-center justify-center shrink-0 overflow-hidden p-1.5">
                    {profileForm.logoUrl ? (
                      <img 
                        src={profileForm.logoUrl} 
                        alt="Logo Sekolah / Dinas" 
                        className="w-full h-full object-contain" 
                      />
                    ) : (
                      <div className="text-center select-none">
                        <svg viewBox="0 0 100 100" className="w-12 h-12 mx-auto text-emerald-700/60" fill="currentColor">
                          <path d="M50 5 L85 25 L85 70 L50 95 L15 70 L15 25 Z" fill="#047857" opacity="0.1" />
                          <path d="M50 8 L82 27 L82 68 L50 92 L18 68 L18 27 Z" fill="none" stroke="#047857" strokeWidth="3" />
                          <circle cx="50" cy="38" r="12" fill="none" stroke="#1e293b" strokeWidth="3" />
                        </svg>
                        <span className="text-[9px] font-semibold text-slate-400 block mt-0.5">Tut Wuri / Pemda</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0 space-y-1.5">
                    <div className="flex items-center gap-2">
                      <strong className="text-xs text-slate-900 font-bold block truncate">
                        Logo Resmi Sekolah / Dinas (Kop Surat Tunggal Kiri)
                      </strong>
                      {profileForm.logoUrl ? (
                        <span className="text-[10px] text-emerald-700 bg-emerald-50 border border-emerald-200 px-1.5 py-0.2 rounded font-semibold">
                          Kustom Terpasang
                        </span>
                      ) : (
                        <span className="text-[10px] text-slate-500 bg-slate-100 px-1.5 py-0.2 rounded font-medium">
                          Standar (Tut Wuri)
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-slate-500 leading-tight">
                      Logo resmi ini ditampilkan di sudut kiri kepala surat dinas resmi (Surat Panggilan, Home Visit, RPL, LAPELPROG) serta ikon identitas pada bilah navigasi aplikasi. Sesuai standar tata naskah dinas, sisi kanan kop surat bersih tanpa logo kedua.
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-1">
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold cursor-pointer transition-colors shadow-2xs">
                        <UploadCloud className="w-3.5 h-3.5" />
                        <span>{profileForm.logoUrl ? 'Ganti Berkas Logo' : 'Unggah File Logo'}</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp,image/svg+xml"
                          onChange={handleUploadLogo}
                          className="hidden"
                        />
                      </label>

                      {profileForm.logoUrl && (
                        <button
                          type="button"
                          onClick={handleRemoveLogo}
                          className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-lg font-medium transition-colors"
                          title="Hapus logo khusus dan kembali ke lambang bawaan"
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-600" />
                          <span>Hapus Logo</span>
                        </button>
                      )}
                    </div>

                    {/* Alternative: URL Paste */}
                    <div className="pt-2 border-t border-slate-100 flex items-center gap-2">
                      <div className="relative flex-1">
                        <Link2 className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-2" />
                        <input
                          type="url"
                          placeholder="Atau tempel link / URL logo (https://...)"
                          value={urlLogoInput}
                          onChange={(e) => setUrlLogoInput(e.target.value)}
                          className="w-full pl-8 pr-2 py-1.5 border border-slate-300 rounded text-[11px]"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={handleApplyUrlLogo}
                        disabled={!urlLogoInput.trim()}
                        className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-900 disabled:opacity-40 text-white rounded text-[11px] font-semibold transition-colors shrink-0"
                      >
                        Pasang URL
                      </button>
                    </div>

                    {profileForm.logoUrl && (
                      <div className="flex items-center gap-1.5 text-[11px] text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-md border border-emerald-200 font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
                        <span>Logo tersimpan & otomatis aktif di seluruh dokumen cetak PDF!</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Live Preview of Kop Surat */}
              <div className="mt-3 pt-3 border-t border-slate-200">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-1.5 text-slate-700">
                    <Eye className="w-3.5 h-3.5 text-emerald-600" />
                    <span className="text-[11px] font-bold uppercase tracking-wider text-slate-700">
                      Pratinjau Langsung Kepala Surat (Live Kop Surat Preview):
                    </span>
                  </div>
                  <span className="text-[10px] text-slate-500 italic">
                    Sesuai format cetak PDF dokumen resmi
                  </span>
                </div>
                <div className="bg-white p-4 rounded-xl border border-slate-300 shadow-2xs overflow-x-auto">
                  <OfficialKopSurat 
                    profile={profileForm} 
                    subTitle="CONTOH TAMPILAN RESMI (SURAT PANGGILAN / HOME VISIT / RPL / LAPELPROG)" 
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nama Instansi / Dinas Pendidikan *</label>
                <input
                  type="text"
                  required
                  value={profileForm.districtOffice}
                  onChange={(e) => setProfileForm({ ...profileForm, districtOffice: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nama Sekolah *</label>
                <input
                  type="text"
                  required
                  value={profileForm.schoolName}
                  onChange={(e) => setProfileForm({ ...profileForm, schoolName: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">NPSN Sekolah *</label>
                <input
                  type="text"
                  required
                  value={profileForm.npsn}
                  onChange={(e) => setProfileForm({ ...profileForm, npsn: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Tahun Ajaran Aktif *</label>
                <input
                  type="text"
                  required
                  value={profileForm.academicYear}
                  onChange={(e) => setProfileForm({ ...profileForm, academicYear: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Semester Aktif *</label>
                <select
                  value={profileForm.currentSemester}
                  onChange={(e) => setProfileForm({ ...profileForm, currentSemester: e.target.value as 'Ganjil' | 'Genap' })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
                >
                  <option value="Ganjil">Semester Ganjil</option>
                  <option value="Genap">Semester Genap</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Alamat Lengkap Sekolah</label>
                <input
                  type="text"
                  value={profileForm.address}
                  onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Kota / Kabupaten & Tanggal TTD</label>
                <input
                  type="text"
                  value={profileForm.city}
                  onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-slate-700 font-bold mb-1">Nomor Telepon</label>
                <input
                  type="text"
                  value={profileForm.phone}
                  onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Pos-el / Email Resmi</label>
                <input
                  type="text"
                  value={profileForm.email}
                  onChange={(e) => setProfileForm({ ...profileForm, email: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
              <div>
                <label className="block text-slate-700 font-bold mb-1">Website Sekolah</label>
                <input
                  type="text"
                  value={profileForm.website}
                  onChange={(e) => setProfileForm({ ...profileForm, website: e.target.value })}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Profil & Kop Surat</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 2. Sub-Tab: Pejabat Penandatangan Dokumen BK */}
      {currentSubTab === 'officials' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
            <div className="w-9 h-9 rounded-lg bg-blue-50 text-blue-700 flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Pejabat Penandatangan Dokumen Resmi BK
              </h3>
              <p className="text-xs text-slate-500">
                Data pejabat yang bertanda tangan pada Surat Panggilan, Berita Acara Home Visit, Konseling, RPL, dan LAPELPROG.
              </p>
            </div>
          </div>

          <form onSubmit={handleProfileSubmit} className="space-y-5 text-xs">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
              {/* Kepala Sekolah */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <span className="text-xs font-bold text-slate-900 uppercase block tracking-wider">
                  1. Kepala Sekolah
                </span>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nama Lengkap & Gelar *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.principalName}
                    onChange={(e) => setProfileForm({ ...profileForm, principalName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">NIP Kepala Sekolah</label>
                  <input
                    type="text"
                    value={profileForm.principalNip}
                    onChange={(e) => setProfileForm({ ...profileForm, principalNip: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-white"
                  />
                </div>
              </div>

              {/* Koordinator / Guru BK */}
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3">
                <span className="text-xs font-bold text-slate-900 uppercase block tracking-wider">
                  2. Koordinator / Guru BK
                </span>
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nama Lengkap & Gelar *</label>
                  <input
                    type="text"
                    required
                    value={profileForm.coordinatorName}
                    onChange={(e) => setProfileForm({ ...profileForm, coordinatorName: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold bg-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-600 font-medium mb-1">NIP Guru BK</label>
                  <input
                    type="text"
                    value={profileForm.coordinatorNip}
                    onChange={(e) => setProfileForm({ ...profileForm, coordinatorNip: e.target.value })}
                    className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono bg-white"
                  />
                </div>
              </div>
            </div>

            {/* Live Signature Preview */}
            <div className="p-4 bg-white border border-slate-200 rounded-xl space-y-2">
              <span className="text-[11px] font-bold text-slate-700 uppercase tracking-wider block">
                Pratinjau Format Tanda Tangan Resmi Dokumen:
              </span>
              <div className="p-4 bg-slate-50/60 rounded-lg border border-slate-200">
                <PrintSignatureBlock
                  profile={profileForm}
                  counselorName={profileForm.coordinatorName}
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <button
                type="submit"
                className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Save className="w-4 h-4" />
                <span>Simpan Pejabat Penandatangan</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 3. Sub-Tab: Cadangan & Pemulihan Database (Backup / Restore / Reset) */}
      {currentSubTab === 'backup' && (
        <div className="space-y-6">
          {/* Bagian A: Cadangan & Pemulihan JSON */}
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-4">
            <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
              <div className="w-9 h-9 rounded-lg bg-purple-50 text-purple-700 flex items-center justify-center shrink-0">
                <Database className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-slate-900">
                  1. Cadangan & Pemulihan Database (Backup & Restore)
                </h3>
                <p className="text-xs text-slate-500">
                  Simpan cadangan seluruh data sistem ke dalam file JSON di komputer Anda atau pulihkan dari file sebelumnya.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              {/* Download JSON Backup */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between space-y-3">
                <div>
                  <strong className="text-slate-900 block font-bold">Unduh Cadangan Penuh</strong>
                  <p className="text-slate-500 mt-1 text-[11px]">
                    Ekspor seluruh data siswa, konseling, kasus, agenda, dan profil ke 1 file .json.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadBackup}
                  className="flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-semibold transition-colors shadow-2xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh Cadangan (.json)</span>
                </button>
              </div>

              {/* Restore JSON Backup */}
              <div className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 flex flex-col justify-between space-y-3">
                <div>
                  <strong className="text-slate-900 block font-bold">Pulihkan Dari Cadangan</strong>
                  <p className="text-slate-500 mt-1 text-[11px]">
                    Pilih file cadangan JSON yang pernah Anda simpan sebelumnya.
                  </p>
                </div>
                <label className="flex items-center justify-center gap-1.5 px-3 py-2 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-semibold transition-colors cursor-pointer shadow-2xs">
                  <Upload className="w-4 h-4" />
                  <span>Unggah File Cadangan (.json)</span>
                  <input
                    type="file"
                    accept=".json"
                    onChange={handleRestoreFile}
                    className="hidden"
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Bagian B: Pembersihan Data Bawaan / Mock Data (Fresh Start untuk Data Baru) */}
          <div className="bg-white p-6 rounded-xl border border-rose-200 shadow-2xs space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-rose-100 flex-wrap gap-2">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-rose-100 text-rose-700 flex items-center justify-center shrink-0">
                  <Trash2 className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                      2. Hapus Data Bawaan & Mulai Data Riil (Fresh Start)
                    </h3>
                    <span className="text-[10px] bg-rose-100 text-rose-800 font-bold px-2 py-0.5 rounded-full border border-rose-200">
                      Pembersihan Data
                    </span>
                  </div>
                  <p className="text-xs text-slate-500">
                    Kosongkan data contoh/bawaan agar ketika Anda mengimpor atau menginput data siswa dan catatan kasus baru, data tidak tercampur dengan data simulasi.
                  </p>
                </div>
              </div>
            </div>

            {/* Banner Information */}
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg flex items-start gap-2.5 text-xs text-amber-900">
              <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-0.5">
                <p className="font-bold">Profil Sekolah & Akun Guru Tetap Aman:</p>
                <p className="text-[11px] text-amber-800 leading-relaxed">
                  Menghapus data bawaan tidak akan menghapus Identitas Sekolah, Logo Kop Surat yang sudah Anda atur, maupun Akun Pengguna Guru BK. Modul kesiswaan dan konseling akan menjadi 0 data dan bersih total.
                </p>
              </div>
            </div>

            {/* Cleaning Actions Grid */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs pt-1">
              {/* Opsi 1: Hapus Semua Data Bawaan (Kosongkan Database) */}
              <div className="p-4 rounded-xl border-2 border-rose-300 bg-rose-50/60 flex flex-col justify-between space-y-3 relative overflow-hidden">
                <div className="absolute top-2 right-2">
                  <span className="text-[9px] font-bold bg-rose-600 text-white px-2 py-0.5 rounded-full">
                    Rekomendasi
                  </span>
                </div>
                <div>
                  <div className="flex items-center gap-1.5 text-rose-900 font-bold mb-1">
                    <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                    <span>Kosongkan Total Semua Data Bawaan</span>
                  </div>
                  <p className="text-rose-800 text-[11px] leading-relaxed">
                    Hapus semua data siswa dummy, sosiometri, konseling individu/kelompok, buku kasus, surat panggilan, home visit, agenda harian, dan asesmen menjadi <strong>0 data</strong>.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearAllMockData}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  <Trash2 className="w-4 h-4" />
                  <span>Hapus Semua Data Bawaan</span>
                </button>
              </div>

              {/* Opsi 2: Kosongkan Data Siswa Saja */}
              <div className="p-4 rounded-xl border border-amber-300 bg-amber-50/50 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-amber-950 font-bold mb-1">
                    <Users className="w-4 h-4 text-amber-600 shrink-0" />
                    <span>Kosongkan Data Siswa Saja</span>
                  </div>
                  <p className="text-amber-800 text-[11px] leading-relaxed">
                    Hanya menghapus data siswa dan sosiometri menjadi <strong>0 siswa</strong>. Sangat pas sebelum Anda mengimpor data siswa asli dari Excel.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearStudentsOnly}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  <Users className="w-4 h-4" />
                  <span>Kosongkan Siswa Saja</span>
                </button>
              </div>

              {/* Opsi 3: Kosongkan Catatan Layanan & Kasus Saja */}
              <div className="p-4 rounded-xl border border-slate-300 bg-slate-50 flex flex-col justify-between space-y-3">
                <div>
                  <div className="flex items-center gap-1.5 text-slate-900 font-bold mb-1">
                    <FileText className="w-4 h-4 text-slate-600 shrink-0" />
                    <span>Kosongkan Layanan & Kasus</span>
                  </div>
                  <p className="text-slate-600 text-[11px] leading-relaxed">
                    Hanya menghapus catatan konseling, kasus siswa, panggilan, dan agenda harian tanpa menghapus data siswa.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleClearServicesAndCasesOnly}
                  className="w-full flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-700 hover:bg-slate-800 text-white rounded-lg font-bold shadow-xs transition-colors"
                >
                  <FileText className="w-4 h-4" />
                  <span>Kosongkan Catatan Layanan</span>
                </button>
              </div>
            </div>

            {/* Bagian Bawah: Reset ke Data Contoh Demo Bawaan */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-slate-50 p-3.5 rounded-lg">
              <div className="space-y-0.5">
                <span className="font-bold text-slate-700 flex items-center gap-1.5">
                  <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                  Ingin melihat data contoh simulasi lagi?
                </span>
                <p className="text-[11px] text-slate-500">
                  Gunakan tombol ini untuk memulihkan seluruh data contoh simulasi SMPN 2 bawaan awal (untuk keperluan latihan atau demo).
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetToDefault}
                className="flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 rounded-lg text-xs font-semibold shrink-0 transition-colors shadow-2xs"
              >
                <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
                <span>Reset ke Data Demo Bawaan</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 4. Sub-Tab: Integrasi Cloud Firebase Firestore */}
      {currentSubTab === 'cloud' && (
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs space-y-6">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100 flex-wrap gap-3">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                <Cloud className="w-5 h-5" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold text-slate-900">
                    Koneksi Cloud Firebase Firestore (Online Database)
                  </h3>
                  <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
                    Aktif & Terhubung
                  </span>
                </div>
                <p className="text-xs text-slate-500">
                  Database online real-time Google Cloud Firestore terhubung untuk sinkronisasi data siswa, konseling, dan kasus antar-perangkat.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full ${firebaseUser ? 'bg-emerald-600 animate-pulse' : 'bg-amber-500'}`}></span>
              <span className="text-xs font-bold text-slate-700">
                {firebaseUser ? 'Online (Terautentikasi)' : 'Siap Terhubung'}
              </span>
            </div>
          </div>

          {/* Firebase Server Configuration Details */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                Google Cloud Project ID
              </span>
              <span className="font-mono font-bold text-slate-900 text-xs select-all">
                skilled-decoder-90z9n
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                Firestore Database ID
              </span>
              <span className="font-mono font-bold text-slate-900 text-xs truncate block select-all" title="ai-studio-aplikasigurubk2s-c6b9c367-e452-4f18-8c36-7944cea9ca40">
                ai-studio-aplikasigurubk2s...
              </span>
            </div>

            <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1">
              <span className="text-[11px] font-semibold text-slate-500 block uppercase tracking-wider">
                Sistem Keamanan
              </span>
              <span className="font-bold text-emerald-700 text-xs block">
                Security Rules ABAC Terpasang
              </span>
            </div>
          </div>

          {/* Autentikasi Pengguna Google */}
          <div className="p-5 rounded-xl border border-slate-200 bg-slate-50/70 space-y-3 text-xs">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div>
                <strong className="text-slate-900 font-bold block">Autentikasi Akun Google Guru BK</strong>
                <p className="text-slate-500 text-[11px]">
                  Gunakan akun Google untuk menandai riwayat perubahan dan membuka akses tulis online berkeamanan tinggi.
                </p>
              </div>

              {firebaseUser ? (
                <div className="flex items-center gap-3 bg-white px-3 py-2 rounded-lg border border-emerald-200">
                  {firebaseUser.photoURL ? (
                    <img src={firebaseUser.photoURL} alt="Avatar" className="w-8 h-8 rounded-full border border-emerald-300" />
                  ) : (
                    <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center text-xs">
                      {firebaseUser.displayName?.charAt(0) || 'G'}
                    </div>
                  )}
                  <div>
                    <p className="font-bold text-slate-900 text-xs">{firebaseUser.displayName || 'Pengguna Google'}</p>
                    <p className="text-[11px] text-slate-500">{firebaseUser.email}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      if (onGoogleSignOut) await onGoogleSignOut();
                    }}
                    className="ml-2 flex items-center gap-1 px-2.5 py-1 text-rose-700 hover:bg-rose-50 border border-rose-200 rounded-md text-xs font-semibold"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Keluar</span>
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={async () => {
                    if (onGoogleSignIn) await onGoogleSignIn();
                  }}
                  className="flex items-center gap-2 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg font-bold text-xs shadow-xs transition-colors"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                  </svg>
                  <span>Masuk dengan Google (Firebase)</span>
                </button>
              )}
            </div>
          </div>

          {/* Sinkronisasi Data Firestore */}
          <div className="space-y-3 text-xs">
            <h4 className="font-bold text-slate-900 text-xs">
              Alat Sinkronisasi Data Manual & Cadangan Cloud
            </h4>

            {firebaseSyncMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-lg flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>{firebaseSyncMsg}</span>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Push Local Data to Firestore */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between space-y-3 shadow-2xs">
                <div>
                  <strong className="text-slate-900 block font-bold">
                    1. Unggah Data Lokal ke Firebase (Push to Cloud)
                  </strong>
                  <p className="text-slate-500 mt-1 text-[11px] leading-relaxed">
                    Kirimkan seluruh data siswa, buku kasus, konseling, dan profil sekolah yang ada di komputer ini ke database online Firebase Firestore.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSyncingFirebase}
                  onClick={async () => {
                    if (!onPushToFirestore) return;
                    setIsSyncingFirebase(true);
                    setFirebaseSyncMsg(null);
                    try {
                      const res = await onPushToFirestore();
                      setFirebaseSyncMsg(`Berhasil mengunggah ${res.count} dokumen ke Cloud Firestore.`);
                    } catch (err: any) {
                      setFirebaseSyncMsg(`Gagal unggah: ${err?.message || 'Pastikan telah login akun Google'}`);
                    } finally {
                      setIsSyncingFirebase(false);
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-emerald-700 hover:bg-emerald-800 disabled:opacity-50 text-white rounded-lg font-semibold transition-colors shadow-2xs"
                >
                  <UploadCloud className="w-4 h-4" />
                  <span>{isSyncingFirebase ? 'Sedang Mengunggah...' : 'Unggah Semua Data ke Firestore'}</span>
                </button>
              </div>

              {/* Pull Cloud Data to Local */}
              <div className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between space-y-3 shadow-2xs">
                <div>
                  <strong className="text-slate-900 block font-bold">
                    2. Tarik Data Cloud ke Lokal (Pull from Cloud)
                  </strong>
                  <p className="text-slate-500 mt-1 text-[11px] leading-relaxed">
                    Ambil data terbaru dari Cloud Firestore yang mungkin telah diinput oleh guru BK lain dari perangkat berbeda.
                  </p>
                </div>
                <button
                  type="button"
                  disabled={isSyncingFirebase}
                  onClick={async () => {
                    if (!onPullFromFirestore) return;
                    setIsSyncingFirebase(true);
                    setFirebaseSyncMsg(null);
                    try {
                      const res = await onPullFromFirestore();
                      setFirebaseSyncMsg(`Berhasil menarik data dari Cloud Firestore (${res.studentsCount} siswa, ${res.casesCount} kasus).`);
                      onRestoreData();
                    } catch (err: any) {
                      setFirebaseSyncMsg(`Gagal menarik data: ${err?.message || 'Periksa koneksi internet'}`);
                    } finally {
                      setIsSyncingFirebase(false);
                    }
                  }}
                  className="flex items-center justify-center gap-1.5 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 disabled:opacity-50 text-white rounded-lg font-semibold transition-colors shadow-2xs"
                >
                  <RefreshCw className={`w-4 h-4 ${isSyncingFirebase ? 'animate-spin' : ''}`} />
                  <span>{isSyncingFirebase ? 'Sedang Menyelaraskan...' : 'Tarik & Sinkronkan Data Cloud'}</span>
                </button>
              </div>
            </div>
          </div>

          {/* Arsitektur Hybrid Note */}
          <div className="p-3.5 bg-blue-50 border border-blue-200 rounded-lg flex items-start gap-2.5 text-xs text-blue-900">
            <Globe className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
            <div className="space-y-0.5">
              <span className="font-bold">Arsitektur Hybrid Cerdas (Online & Offline):</span>
              <p className="text-[11px] text-blue-800 leading-relaxed">
                Aplikasi Guru BK menggunakan arsitektur hybrid. Anda tetap bisa bekerja dan mencetak dokumen saat internet mati (data tersimpan di peramban). Begitu internet tersambung dan Anda masuk dengan Google, seluruh data otomatis tersinkronisasi ke Firebase Firestore secara aman dan real-time.
              </p>
            </div>
          </div>

          {/* Panduan Multi-Device & Multi-Akun Google */}
          <div className="p-5 bg-gradient-to-br from-emerald-50/70 to-teal-50/50 border border-emerald-200 rounded-xl space-y-4 text-xs">
            <div className="flex items-center gap-2.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
                <Smartphone className="w-4 h-4" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-xs">
                  Akses Multi-Device (Beda Komputer / HP / Tablet) & Beda Akun Google
                </h4>
                <p className="text-[11px] text-slate-600">
                  Aplikasi dapat dibuka bersamaan di berbagai perangkat oleh guru BK yang berbeda.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Cara Buka di Device Lain */}
              <div className="p-3.5 bg-white border border-emerald-200/80 rounded-lg space-y-2">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Laptop className="w-4 h-4 text-emerald-700" />
                  1. Buka di Perangkat Lain (HP / Laptop Guru Lain)
                </span>
                <p className="text-[11px] text-slate-600 leading-relaxed">
                  Salin tautan web aplikasi ini dan buka di peramban Chrome pada HP atau laptop rekan guru BK:
                </p>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={typeof window !== 'undefined' ? window.location.origin : ''}
                    className="flex-1 px-2.5 py-1.5 bg-slate-50 border border-slate-300 rounded text-[11px] font-mono text-slate-700 select-all"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (typeof window !== 'undefined') {
                        navigator.clipboard.writeText(window.location.origin);
                        setIsLinkCopied(true);
                        setTimeout(() => setIsLinkCopied(false), 2500);
                      }
                    }}
                    className="flex items-center gap-1 px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white rounded font-bold text-xs shrink-0 transition-colors"
                  >
                    {isLinkCopied ? (
                      <>
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Tersalin!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Link</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Beda Akun Google */}
              <div className="p-3.5 bg-white border border-emerald-200/80 rounded-lg space-y-2">
                <span className="font-bold text-slate-800 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-emerald-700" />
                  2. Menggunakan Beda Akun Google
                </span>
                <ul className="text-[11px] text-slate-600 space-y-1 list-disc pl-4 leading-relaxed">
                  <li>Semua guru BK di sekolah dapat masuk dengan akun Google masing-masing (misal: <em>guru1@gmail.com</em>, <em>guru2@gmail.com</em>).</li>
                  <li>Semua akun yang masuk akan terhubung ke database cloud sekolah yang sama.</li>
                  <li>Setiap perubahan data siswa atau catatan kasus langsung terupdate secara <strong>real-time</strong> di semua layar guru BK lainnya.</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. Sub-Tab: Cloud Google Spreadsheet (Push & Pull) */}
      {currentSubTab === 'sheets' && (
        <SpreadsheetCloudPanel
          schoolProfile={schoolProfile}
          firebaseUser={firebaseUser}
          onRestoreData={onRestoreData}
        />
      )}
    </div>
  );
};
