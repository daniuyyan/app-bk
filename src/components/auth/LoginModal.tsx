import React, { useState } from 'react';
import { ShieldCheck, UserCheck, KeyRound, Check, GraduationCap, LogIn, LogOut, Globe, Sparkles } from 'lucide-react';
import { UserAccount } from '../../types/bk';
import { Modal } from '../common/Modal';
import { FirebaseUser } from '../../utils/firebase';

interface LoginModalProps {
  isOpen: boolean;
  onClose: () => void;
  users: UserAccount[];
  currentUser: UserAccount;
  onSwitchUser: (user: UserAccount) => void;
  firebaseUser?: FirebaseUser | null;
  onGoogleSignIn?: () => Promise<void>;
  onGoogleSignOut?: () => Promise<void>;
}

export const LoginModal: React.FC<LoginModalProps> = ({
  isOpen,
  onClose,
  users,
  currentUser,
  onSwitchUser,
  firebaseUser,
  onGoogleSignIn,
  onGoogleSignOut
}) => {
  const [selectedUserId, setSelectedUserId] = useState(currentUser.id);
  const [isAuthLoading, setIsAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const handleSelect = (user: UserAccount) => {
    setSelectedUserId(user.id);
    onSwitchUser(user);
    onClose();
  };

  const handleGoogleAuth = async () => {
    if (!onGoogleSignIn) return;
    setIsAuthLoading(true);
    setAuthError(null);
    try {
      await onGoogleSignIn();
    } catch (err: any) {
      console.error(err);
      setAuthError(err?.message || 'Gagal masuk dengan Google.');
    } finally {
      setIsAuthLoading(false);
    }
  };

  const handleGoogleLogout = async () => {
    if (!onGoogleSignOut) return;
    setIsAuthLoading(true);
    try {
      await onGoogleSignOut();
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsAuthLoading(false);
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Autentikasi & Masuk Akun Guru BK / Kepala Sekolah"
      subtitle="Pilih profil akun konselor aktif untuk menandatangani dokumen dan mencatat bimbingan."
      maxWidth="md"
    >
      <div className="space-y-4 text-xs">
        {/* Firebase Cloud Online Auth Box */}
        <div className="p-4 rounded-xl border border-emerald-200 bg-emerald-50/50 space-y-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className={`w-2.5 h-2.5 rounded-full ${firebaseUser ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'}`}></span>
              <span className="font-bold text-slate-800 text-xs">
                Koneksi Firebase Cloud: {firebaseUser ? 'Online & Terautentikasi' : 'Siap Terhubung'}
              </span>
            </div>
            <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-2 py-0.5 rounded-full border border-emerald-200">
              Firestore Cloud DB
            </span>
          </div>

          {firebaseUser ? (
            <div className="flex items-center justify-between bg-white p-3 rounded-lg border border-emerald-200">
              <div className="flex items-center gap-2.5 min-w-0">
                {firebaseUser.photoURL ? (
                  <img src={firebaseUser.photoURL} alt="Avatar" className="w-8 h-8 rounded-full border border-emerald-300 shrink-0" />
                ) : (
                  <div className="w-8 h-8 rounded-full bg-emerald-600 text-white font-bold flex items-center justify-center shrink-0">
                    {firebaseUser.displayName?.charAt(0) || 'G'}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="font-bold text-slate-900 truncate text-xs">{firebaseUser.displayName || 'Akun Google Terhubung'}</p>
                  <p className="text-[11px] text-slate-500 truncate">{firebaseUser.email}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={handleGoogleLogout}
                disabled={isAuthLoading}
                className="flex items-center gap-1 px-2.5 py-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 rounded-lg text-xs font-semibold shrink-0 transition-colors"
                title="Keluar dari sesi Firebase"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>Keluar</span>
              </button>
            </div>
          ) : (
            <div>
              <p className="text-[11px] text-slate-600 mb-2.5 leading-relaxed">
                Masuk dengan akun Google untuk menyinkronkan data siswa, buku kasus, dan konseling ke Firebase Cloud Firestore secara online real-time.
              </p>
              <button
                type="button"
                onClick={handleGoogleAuth}
                disabled={isAuthLoading}
                className="w-full flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-bold shadow-xs transition-colors"
              >
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                  <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                  <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"/>
                  <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"/>
                </svg>
                <span>{isAuthLoading ? 'Menghubungkan...' : 'Masuk dengan Akun Google (Firebase)'}</span>
              </button>
            </div>
          )}

          {authError && (
            <div className="p-2 bg-rose-50 border border-rose-200 text-rose-700 rounded text-[11px]">
              {authError}
            </div>
          )}
        </div>

        <div className="pt-2 border-t border-slate-100">
          <span className="text-[11px] font-bold text-slate-700 block mb-2">
            Pilih Profil Penandatangan Dokumen BK:
          </span>
        </div>

        <div className="space-y-2">
          {users.map((user) => {
            const isSelected = user.id === selectedUserId;
            return (
              <div
                key={user.id}
                onClick={() => handleSelect(user)}
                className={`p-3.5 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                  isSelected
                    ? 'border-emerald-600 bg-emerald-50/60 shadow-xs'
                    : 'border-slate-200 bg-white hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 ${
                    isSelected ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'
                  }`}>
                    {user.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900">{user.name}</h4>
                    <p className="text-[11px] text-slate-500 font-mono">NIP: {user.nip}</p>
                    <span className="text-[10px] font-semibold text-emerald-800 bg-emerald-100/60 px-1.5 py-0.2 rounded mt-0.5 inline-block">
                      {user.role}
                    </span>
                  </div>
                </div>

                {isSelected && (
                  <div className="w-6 h-6 rounded-full bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <Check className="w-3.5 h-3.5" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-500 flex items-center justify-between">
          <span>Aplikasi Guru BK 2 · SMP Negeri</span>
          <button
            onClick={onClose}
            className="text-xs font-semibold text-slate-700 hover:text-slate-900"
          >
            Tutup
          </button>
        </div>
      </div>
    </Modal>
  );
};
