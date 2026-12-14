import React from 'react';
import { SchoolProfile } from '../../types/bk';

interface PrintSignatureBlockProps {
  profile: SchoolProfile;
  counselorName?: string;
  counselorNip?: string;
  includeHomeroom?: boolean;
  homeroomName?: string;
  homeroomNip?: string;
  parentName?: string;
  currentDate?: string;
}

export const PrintSignatureBlock: React.FC<PrintSignatureBlockProps> = ({
  profile,
  counselorName,
  counselorNip,
  includeHomeroom,
  homeroomName,
  homeroomNip,
  parentName,
  currentDate
}) => {
  const dateFormatted = currentDate || new Date().toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });

  const counselor = counselorName || profile.coordinatorName;
  const cNip = counselorNip || profile.coordinatorNip;

  return (
    <div className="w-full mt-8 text-xs text-slate-900 print-avoid-break">
      <div className="flex justify-between items-start">
        {/* Left Side: Kepala Sekolah */}
        <div className="text-center w-64">
          <p className="text-slate-600">Mengetahui,</p>
          <p className="font-semibold text-slate-800">Kepala {profile.schoolName}</p>
          <div className="h-20 flex items-center justify-center">
            {/* Stamp placeholder in print preview */}
            <span className="text-[10px] text-slate-300 italic border border-dashed border-slate-200 rounded px-2 py-0.5 no-print">
              [Tanda Tangan & Cap Sekolah]
            </span>
          </div>
          <p className="font-bold underline text-slate-900">{profile.principalName}</p>
          <p className="text-[11px] font-mono text-slate-700">NIP. {profile.principalNip}</p>
        </div>

        {/* Optional Middle: Wali Kelas or Orang Tua */}
        {includeHomeroom && (
          <div className="text-center w-56">
            <p className="text-slate-600">&nbsp;</p>
            <p className="font-semibold text-slate-800">Wali Kelas</p>
            <div className="h-20"></div>
            <p className="font-bold underline text-slate-900">{homeroomName || '.....................................'}</p>
            <p className="text-[11px] font-mono text-slate-700">NIP. {homeroomNip || '.....................................'}</p>
          </div>
        )}

        {parentName && (
          <div className="text-center w-56">
            <p className="text-slate-600">&nbsp;</p>
            <p className="font-semibold text-slate-800">Orang Tua / Wali Siswa</p>
            <div className="h-20"></div>
            <p className="font-bold underline text-slate-900">{parentName}</p>
            <p className="text-[11px] text-slate-600">(...........................................)</p>
          </div>
        )}

        {/* Right Side: Guru Bimbingan Konseling */}
        <div className="text-center w-64">
          <p className="text-slate-600">{profile.city}, {dateFormatted}</p>
          <p className="font-semibold text-slate-800">Guru Bimbingan dan Konseling</p>
          <div className="h-20 flex items-center justify-center">
            <span className="text-[10px] text-slate-300 italic border border-dashed border-slate-200 rounded px-2 py-0.5 no-print">
              [Tanda Tangan Guru BK]
            </span>
          </div>
          <p className="font-bold underline text-slate-900">{counselor}</p>
          <p className="text-[11px] font-mono text-slate-700">NIP. {cNip}</p>
        </div>
      </div>
    </div>
  );
};
