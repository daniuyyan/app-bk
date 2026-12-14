import React, { useState } from 'react';
import { 
  FileText, 
  Printer, 
  Download, 
  CheckCircle2, 
  AlertCircle, 
  TrendingUp, 
  BarChart, 
  Users, 
  MessageSquare,
  Home,
  ShieldCheck
} from 'lucide-react';
import { 
  Student, 
  IndividualCounseling, 
  GroupCounseling, 
  ClassicalGuidance, 
  CaseRecord, 
  HomeVisit, 
  SchoolProfile 
} from '../../types/bk';
import { ExcelService } from '../../utils/excelExport';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';

interface LapelprogViewProps {
  students: Student[];
  individualCounseling: IndividualCounseling[];
  groupCounseling: GroupCounseling[];
  classicalGuidance: ClassicalGuidance[];
  cases: CaseRecord[];
  homeVisits: HomeVisit[];
  schoolProfile: SchoolProfile;
  activeSubTab?: 'lapelprog' | 'export';
  onSubTabChange?: (tab: 'lapelprog' | 'export') => void;
}

export const LapelprogView: React.FC<LapelprogViewProps> = ({
  students,
  individualCounseling,
  groupCounseling,
  classicalGuidance,
  cases,
  homeVisits,
  schoolProfile,
  activeSubTab: propActiveSubTab,
  onSubTabChange
}) => {
  const [currentSubTab, setCurrentSubTab] = useState<'lapelprog' | 'export'>(
    propActiveSubTab || 'lapelprog'
  );

  React.useEffect(() => {
    if (propActiveSubTab && ['lapelprog', 'export'].includes(propActiveSubTab)) {
      setCurrentSubTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleSubTabSelect = (tab: 'lapelprog' | 'export') => {
    setCurrentSubTab(tab);
    onSubTabChange?.(tab);
  };
  // Quantitative summaries
  const totalStudents = students.length;
  const totalIndiv = individualCounseling.length;
  const totalGroup = groupCounseling.length;
  const totalClassical = classicalGuidance.length;
  const totalHV = homeVisits.length;
  const totalCases = cases.length;
  const completedCases = cases.filter(c => c.status === 'Selesai').length;
  const activeCases = cases.filter(c => c.status === 'Proses').length;

  const resolutionRate = totalCases > 0 ? Math.round((completedCases / totalCases) * 100) : 100;

  // Domain breakdown
  const domainCounts = {
    Pribadi: individualCounseling.filter(c => c.domain === 'Pribadi').length,
    Sosial: individualCounseling.filter(c => c.domain === 'Sosial').length,
    Belajar: individualCounseling.filter(c => c.domain === 'Belajar').length,
    Karir: individualCounseling.filter(c => c.domain === 'Karir').length
  };

  // Export to Excel for LAPELPROG
  const exportLapelprogExcel = () => {
    ExcelService.exportLapelprog(schoolProfile, {
      totalClassical,
      totalIndiv,
      totalGroup,
      totalHV,
      totalCases,
      completedCases,
      resolutionRate,
      domainCounts,
      cases
    });
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Action Header */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <FileText className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Laporan Pelaksanaan Program (LAPELPROG) Bimbingan dan Konseling
            </h3>
            <p className="text-xs text-slate-500">
              Rekapitulasi akuntabilitas kinerja guru BK semester {schoolProfile.currentSemester} Tahun Ajaran {schoolProfile.academicYear}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={exportLapelprogExcel}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors shadow-2xs"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Ekspor LAPELPROG Excel</span>
          </button>

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak PDF Resmi (Kop SMPN 2)</span>
          </button>
        </div>
      </div>

      {/* Sub-Menu Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4 no-print">
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
          <button
            onClick={() => handleSubTabSelect('lapelprog')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              currentSubTab === 'lapelprog' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-600" />
            <span>1. Rekapitulasi & Dokumen Cetak LAPELPROG</span>
          </button>
          <button
            onClick={() => handleSubTabSelect('export')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              currentSubTab === 'export' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Download className="w-4 h-4 text-blue-600" />
            <span>2. Pusat Unduh Excel & Cetak PDF</span>
          </button>
        </div>
      </div>

      {/* Sub-Tab 2: Export & Print Center */}
      {currentSubTab === 'export' && (
        <div className="space-y-4 no-print">
          <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
            <h4 className="text-sm font-bold text-slate-900 mb-2">
              Pusat Ekspor & Pengarsipan Laporan BK
            </h4>
            <p className="text-xs text-slate-500 mb-6">
              Unduh seluruh berkas administrasi dan laporan dalam format Microsoft Excel (.xlsx) atau cetak format PDF resmi siap tandatangan.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/60 hover:bg-white hover:border-emerald-300 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 text-emerald-800 flex items-center justify-center font-bold">
                    XLS
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Buku LAPELPROG Semester Lengkap</h5>
                    <p className="text-[11px] text-slate-500">2 Sheet: Rekapitulasi Layanan & Rekap Kasus</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mb-4">
                  File spreadsheet berisikan statistik rekapitulasi seluruh kegiatan konseling, klasikal, kunjungan rumah, dan penyelesaian kasus semester ini.
                </p>
                <button
                  onClick={exportLapelprogExcel}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  <Download className="w-4 h-4" />
                  <span>Unduh File Excel LAPELPROG</span>
                </button>
              </div>

              <div className="border border-slate-200 rounded-xl p-5 bg-slate-50/60 hover:bg-white hover:border-slate-300 transition-all">
                <div className="flex items-center gap-3 mb-3">
                  <div className="w-10 h-10 rounded-lg bg-slate-900 text-white flex items-center justify-center">
                    <Printer className="w-5 h-5" />
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-900">Cetak Dokumen Resmi PDF</h5>
                    <p className="text-[11px] text-slate-500">Dilengkapi Kop Surat {schoolProfile.schoolName}</p>
                  </div>
                </div>
                <p className="text-xs text-slate-600 mb-4">
                  Cetak langsung ke printer atau simpan sebagai file PDF melalui browser. Dokumen otomatis menyertakan tanda tangan Kepala Sekolah dan Koordinator BK.
                </p>
                <button
                  onClick={handlePrint}
                  className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  <Printer className="w-4 h-4" />
                  <span>Buka Jendela Cetak / Simpan PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Printable Report Canvas */}
      <div className={`bg-white p-8 rounded-xl border border-slate-200 shadow-2xs print-page print:block text-xs leading-relaxed ${currentSubTab === 'export' ? 'hidden sm:block opacity-60 pointer-events-none' : ''}`}>
        {/* Official Kop Surat */}
        <OfficialKopSurat
          profile={schoolProfile}
          subTitle={`LAPORAN PELAKSANAAN PROGRAM (LAPELPROG) BIMBINGAN DAN KONSELING SEMESTER ${schoolProfile.currentSemester.toUpperCase()} T.A ${schoolProfile.academicYear}`}
        />

        {/* Narrative Introductory */}
        <div className="mt-4 space-y-4">
          <div className="p-3 bg-slate-50 border border-slate-200 rounded text-slate-700">
            <p>
              Berdasarkan Program Tahunan (PROTA) dan Program Semester (PROMES) Bimbingan dan Konseling {schoolProfile.schoolName}, berikut disajikan laporan keterlaksanaan program kerja selama Semester {schoolProfile.currentSemester} Tahun Ajaran {schoolProfile.academicYear}.
            </p>
          </div>

          {/* Section 1: Ringkasan Kuantitatif */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-2">
              I. Rekapitulasi Kuantitatif Pelayanan Bimbingan dan Konseling
            </h4>
            <table className="w-full border border-slate-300 border-collapse text-left">
              <thead className="bg-slate-100 text-slate-800 font-bold">
                <tr>
                  <th className="border border-slate-300 px-3 py-2 text-center w-10">No</th>
                  <th className="border border-slate-300 px-3 py-2">Komponen / Jenis Layanan BK</th>
                  <th className="border border-slate-300 px-3 py-2 text-center w-24">Frekuensi</th>
                  <th className="border border-slate-300 px-3 py-2">Sasaran Peserta Didik</th>
                  <th className="border border-slate-300 px-3 py-2">Hasil Capaian / Evaluasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                <tr>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono">1</td>
                  <td className="border border-slate-300 px-3 py-2 font-semibold">Bimbingan Klasikal (Tatap Muka)</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold text-slate-900">{totalClassical} Kali</td>
                  <td className="border border-slate-300 px-3 py-2">Seluruh Peserta Didik</td>
                  <td className="border border-slate-300 px-3 py-2">Pemberian materi anti bullying, disiplin, dan strategi belajar</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono">2</td>
                  <td className="border border-slate-300 px-3 py-2 font-semibold">Konseling Individual</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold text-slate-900">{totalIndiv} Sesi</td>
                  <td className="border border-slate-300 px-3 py-2">Siswa Rujukan & Inisiatif Pribadi</td>
                  <td className="border border-slate-300 px-3 py-2">Pengentasan masalah belajar, emosional, dan penyesuaian sosial</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono">3</td>
                  <td className="border border-slate-300 px-3 py-2 font-semibold">Konseling Kelompok</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold text-slate-900">{totalGroup} Kelompok</td>
                  <td className="border border-slate-300 px-3 py-2">Kelompok Sebaya / Dinamika Kelas</td>
                  <td className="border border-slate-300 px-3 py-2">Resolusi konflik persahabatan dan kekompakan belajar</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono">4</td>
                  <td className="border border-slate-300 px-3 py-2 font-semibold">Kunjungan Rumah (Home Visit)</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold text-slate-900">{totalHV} Siswa</td>
                  <td className="border border-slate-300 px-3 py-2">Siswa dengan Absensi Khusus</td>
                  <td className="border border-slate-300 px-3 py-2">Penelusuran kendala keluarga dan penyaluran advokasi sekolah</td>
                </tr>
                <tr>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono">5</td>
                  <td className="border border-slate-300 px-3 py-2 font-semibold">Penanganan Buku Kasus Ketertiban</td>
                  <td className="border border-slate-300 px-3 py-2 text-center font-mono font-bold text-slate-900">{totalCases} Kasus</td>
                  <td className="border border-slate-300 px-3 py-2">Terlambat, Bolos, Perkelahian</td>
                  <td className="border border-slate-300 px-3 py-2">
                    {completedCases} kasus tuntas ({resolutionRate}%), {activeCases} kasus dalam pendampingan
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Section 2: Rekap Bidang Layanan Konseling */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-2">
              II. Distribusi Permasalahan Berdasarkan 4 Bidang Bimbingan
            </h4>
            <div className="grid grid-cols-4 gap-3 text-center">
              <div className="border border-slate-300 p-2.5 rounded bg-slate-50">
                <span className="font-semibold text-slate-600 block">Bidang Belajar</span>
                <span className="font-mono text-base font-bold text-slate-900 mt-1 block">{domainCounts.Belajar} Sesi</span>
                <span className="text-[10px] text-slate-500">Kebiasaan & Gadget</span>
              </div>
              <div className="border border-slate-300 p-2.5 rounded bg-slate-50">
                <span className="font-semibold text-slate-600 block">Bidang Pribadi</span>
                <span className="font-mono text-base font-bold text-slate-900 mt-1 block">{domainCounts.Pribadi} Sesi</span>
                <span className="text-[10px] text-slate-500">Kecemasan & Emosi</span>
              </div>
              <div className="border border-slate-300 p-2.5 rounded bg-slate-50">
                <span className="font-semibold text-slate-600 block">Bidang Sosial</span>
                <span className="font-mono text-base font-bold text-slate-900 mt-1 block">{domainCounts.Sosial} Sesi</span>
                <span className="text-[10px] text-slate-500">Pertemanan Sebaya</span>
              </div>
              <div className="border border-slate-300 p-2.5 rounded bg-slate-50">
                <span className="font-semibold text-slate-600 block">Bidang Karir</span>
                <span className="font-mono text-base font-bold text-slate-900 mt-1 block">{domainCounts.Karir} Sesi</span>
                <span className="text-[10px] text-slate-500">Minat & Studi Lanjut</span>
              </div>
            </div>
          </div>

          {/* Section 3: Kesimpulan & Tindak Lanjut */}
          <div>
            <h4 className="font-bold text-slate-900 uppercase text-xs tracking-wider mb-2">
              III. Evaluasi Hasil & Rencana Tindak Lanjut Semester Depan
            </h4>
            <div className="p-3 bg-slate-50 border border-slate-200 rounded space-y-1.5 text-slate-800 text-justify">
              <p>
                1. <strong>Tingkat Keberhasilan Penanganan Kasus:</strong> Mencapai {resolutionRate}% dengan respon kolaboratif yang baik dari orang tua siswa dan wali kelas.
              </p>
              <p>
                2. <strong>Fokus Peningkatan Layanan:</strong> Berdasarkan data asesmen instrumen IKMS/AUM, perlu diperbanyak bimbingan kelompok mengenai teknik penataan screen time dan penguatan resiliensi pertemanan di kelas.
              </p>
              <p>
                3. <strong>Dukungan Sarana:</strong> Optimalisasi fungsi ruang konseling kelompok dan digitalisasi administrasi BK melalui sistem aplikasi internal.
              </p>
            </div>
          </div>

          {/* Signature Block */}
          <PrintSignatureBlock profile={schoolProfile} />
        </div>
      </div>
    </div>
  );
};
