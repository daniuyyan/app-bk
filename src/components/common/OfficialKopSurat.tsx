import React from 'react';
import { SchoolProfile } from '../../types/bk';
import { StorageService } from '../../utils/storage';

interface OfficialKopSuratProps {
  profile: SchoolProfile;
  subTitle?: string;
}

export const OfficialKopSurat: React.FC<OfficialKopSuratProps> = ({ profile, subTitle }) => {
  // Retrieve effective logo with fallback to storage for 100% guarantee across print views
  const storedProfile = typeof window !== 'undefined' ? StorageService.getSchoolProfile() : null;
  const effectiveProfile = profile || storedProfile;
  const effectiveLogo = effectiveProfile?.logoUrl || storedProfile?.logoUrl;

  return (
    <div className="w-full text-black bg-white select-none">
      <div className="flex items-center justify-between pb-2">
        {/* Left Emblem / Logo */}
        <div className="w-20 h-20 flex-shrink-0 flex items-center justify-center p-1">
          {effectiveLogo ? (
            <img 
              src={effectiveLogo} 
              alt="Logo Instansi / Sekolah" 
              className="max-w-[76px] max-h-[76px] w-auto h-auto object-contain block" 
              style={{
                maxWidth: '76px',
                maxHeight: '76px',
                printColorAdjust: 'exact',
                WebkitPrintColorAdjust: 'exact'
              }}
            />
          ) : (
            <svg viewBox="0 0 100 100" className="w-18 h-18 text-slate-800" fill="currentColor">
              {/* Tut Wuri Handayani / Pendidikan style emblem */}
              <path d="M50 5 L85 25 L85 70 L50 95 L15 70 L15 25 Z" fill="#047857" opacity="0.1" />
              <path d="M50 8 L82 27 L82 68 L50 92 L18 68 L18 27 Z" fill="none" stroke="#047857" strokeWidth="2.5" />
              <circle cx="50" cy="38" r="12" fill="none" stroke="#1e293b" strokeWidth="2.5" />
              <path d="M50 26 L50 48 M38 38 L62 38" stroke="#1e293b" strokeWidth="2" />
              <path d="M30 65 Q50 52 70 65 L70 72 Q50 60 30 72 Z" fill="#047857" />
              <path d="M50 50 L50 68" stroke="#047857" strokeWidth="3" />
              <circle cx="50" cy="22" r="3" fill="#b45309" />
            </svg>
          )}
        </div>

        {/* School Header Text */}
        <div className="flex-1 text-center px-4">
          <p className="text-xs font-semibold tracking-wider uppercase text-slate-700">
            {profile.districtOffice || 'DINAS PENDIDIKAN KOTA HARAPAN'}
          </p>
          <h1 className="text-xl font-extrabold uppercase tracking-wide text-slate-900 mt-0.5">
            {profile.schoolName}
          </h1>
          <p className="text-xs font-medium text-slate-700">
            NPSN: <span className="font-mono">{profile.npsn}</span> · Akreditasi A (Unggul)
          </p>
          <p className="text-[11px] text-slate-600 mt-0.5 leading-tight">
            {profile.address} · Telp. {profile.phone}
          </p>
          <p className="text-[10px] text-slate-500">
            Laman: {profile.website} · Pos-el: {profile.email}
          </p>
        </div>

        {/* Right side spacer to keep text centered without any logo/seal */}
        <div className="w-20 h-20 flex-shrink-0 hidden sm:block" aria-hidden="true" />
      </div>

      {/* Official Indonesian Double Divider Bar */}
      <div className="relative my-1">
        <div className="border-t-2 border-black"></div>
        <div className="border-t-[1px] border-black mt-[2px]"></div>
      </div>

      {subTitle && (
        <div className="text-center mt-3 mb-4">
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-900 underline underline-offset-4">
            {subTitle}
          </h2>
        </div>
      )}
    </div>
  );
};
