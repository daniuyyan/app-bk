import React, { useState, useMemo } from 'react';
import { 
  ClipboardCheck, 
  Plus, 
  BarChart3, 
  Printer, 
  Trash2, 
  Sparkles, 
  AlertCircle,
  TrendingUp,
  Brain,
  CheckCircle2
} from 'lucide-react';
import { AssessmentRecord, Student, SchoolProfile, GradeRoom } from '../../types/bk';
import { Modal } from '../common/Modal';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';

interface AssessmentHubViewProps {
  assessments: AssessmentRecord[];
  students: Student[];
  schoolProfile: SchoolProfile;
  activeSubTab?: 'summary' | 'input';
  onSubTabChange?: (tab: 'summary' | 'input') => void;
  onAddAssessment: (asm: AssessmentRecord) => void;
  onDeleteAssessment: (id: string) => void;
}

export const AssessmentHubView: React.FC<AssessmentHubViewProps> = ({
  assessments,
  students,
  schoolProfile,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onAddAssessment,
  onDeleteAssessment
}) => {
  const [currentSubTab, setCurrentSubTab] = useState<'summary' | 'input'>(propActiveSubTab || 'summary');
  const [selectedGradeFilter, setSelectedGradeFilter] = useState<string>('all');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [assessmentClassFilter, setAssessmentClassFilter] = useState<string>('all');
  const [selectedPrintAsm, setSelectedPrintAsm] = useState<AssessmentRecord | null>(null);

  React.useEffect(() => {
    if (propActiveSubTab && ['summary', 'input'].includes(propActiveSubTab)) {
      setCurrentSubTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleSubTabSelect = (tab: 'summary' | 'input') => {
    setCurrentSubTab(tab);
    onSubTabChange?.(tab);
  };

  // Form State
  const [formData, setFormData] = useState({
    studentId: '',
    instrumentType: 'IKMS' as 'AUM' | 'IKMS' | 'DCM',
    date: new Date().toISOString().slice(0, 10),
    domainScores: {
      jasmani: 30,
      diriPribadi: 45,
      sosial: 40,
      ekonomiKeluarga: 25,
      belajar: 75,
      karir: 35,
      agamaMoral: 20
    },
    topProblemsStr: 'Sulit fokus belajar mandiri\nSering begadang bermain gawai\nKhawatir nilai ujian',
    priorityNeeds: '',
    recommendation: ''
  });

  // Calculate Auto Recommendations based on highest domain
  const calculateNeeds = (scores: typeof formData.domainScores) => {
    const entries = Object.entries(scores) as [keyof typeof scores, number][];
    entries.sort((a, b) => b[1] - a[1]);
    const topDomain = entries[0][0];

    const labels: Record<keyof typeof scores, { need: string; rec: string }> = {
      belajar: {
        need: 'Keterampilan belajar mandiri, regulasi waktu belajar dan penataan screen time gawai.',
        rec: 'Diberikan bimbingan klasikal metode Pomodoro dan konseling individual pembinaan kebiasaan belajar.'
      },
      diriPribadi: {
        need: 'Pengelolaan stres emosional, peningkatan konsep diri positif dan relaksasi kecemasan.',
        rec: 'Konseling individual dengan teknik REBT dan bimbingan mindfulness untuk meredakan ketegangan.'
      },
      sosial: {
        need: 'Keterampilan komunikasi asertif, empati sosial dan resolusi konflik teman sebaya.',
        rec: 'Bimbingan kelompok interaksi sosial dan workshop pencegahan perundungan (bullying).'
      },
      ekonomiKeluarga: {
        need: 'Dukungan advokasi perlengkapan sekolah dan penguatan resiliensi keluarga.',
        rec: 'Koordinasi dengan tim bansos/PIP sekolah dan home visit untuk pemetaan bantuan.'
      },
      karir: {
        need: 'Eksplorasi bakat minat dan pemahaman jalur sekolah lanjutan (SMA/SMK).',
        rec: 'Bimbingan klasikal pemetaan karir dan asesmen minat kejuruan.'
      },
      jasmani: {
        need: 'Pola hidup sehat, kebugaran fisik dan kecukupan waktu istirahat malam.',
        rec: 'Konsultasi bersama petugas UKS dan penataan pola tidur.'
      },
      agamaMoral: {
        need: 'Penguatan karakter kebajikan, integritas kejujuran dan pembiasaan ibadah.',
        rec: 'Kolaborasi pembinaan bersama guru Pendidikan Agama dan Budi Pekerti.'
      }
    };

    return labels[topDomain];
  };

  const handleScoreChange = (field: keyof typeof formData.domainScores, val: number) => {
    const updated = { ...formData.domainScores, [field]: val };
    const auto = calculateNeeds(updated);
    setFormData(prev => ({
      ...prev,
      domainScores: updated,
      priorityNeeds: auto.need,
      recommendation: auto.rec
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === formData.studentId);
    if (!st) return;

    const auto = calculateNeeds(formData.domainScores);
    const topProblems = formData.topProblemsStr.split('\n').filter(s => s.trim().length > 0);

    const newRecord: AssessmentRecord = {
      id: 'asm-' + Date.now(),
      studentId: st.id,
      studentName: st.name,
      gradeRoom: st.gradeRoom,
      instrumentType: formData.instrumentType,
      date: formData.date,
      domainScores: formData.domainScores,
      topProblems: topProblems.length > 0 ? topProblems : ['Kendala fokus belajar'],
      priorityNeeds: formData.priorityNeeds || auto.need,
      recommendation: formData.recommendation || auto.rec
    };

    onAddAssessment(newRecord);
    setIsAddModalOpen(false);
  };

  // Filtered Assessments
  const filtered = useMemo(() => {
    return assessments
      .filter(a => {
        return selectedGradeFilter === 'all' || a.gradeRoom === selectedGradeFilter;
      })
      .sort((a, b) => a.studentName.localeCompare(b.studentName, 'id'));
  }, [assessments, selectedGradeFilter]);

  // Aggregate Needs Statistics for Current Class/School
  const aggregateNeeds = useMemo(() => {
    if (filtered.length === 0) return null;

    const totals = {
      jasmani: 0,
      diriPribadi: 0,
      sosial: 0,
      ekonomiKeluarga: 0,
      belajar: 0,
      karir: 0,
      agamaMoral: 0
    };

    filtered.forEach(a => {
      totals.jasmani += a.domainScores.jasmani;
      totals.diriPribadi += a.domainScores.diriPribadi;
      totals.sosial += a.domainScores.sosial;
      totals.ekonomiKeluarga += a.domainScores.ekonomiKeluarga;
      totals.belajar += a.domainScores.belajar;
      totals.karir += a.domainScores.karir;
      totals.agamaMoral += a.domainScores.agamaMoral;
    });

    const count = filtered.length;
    return {
      jasmani: Math.round(totals.jasmani / count),
      diriPribadi: Math.round(totals.diriPribadi / count),
      sosial: Math.round(totals.sosial / count),
      ekonomiKeluarga: Math.round(totals.ekonomiKeluarga / count),
      belajar: Math.round(totals.belajar / count),
      karir: Math.round(totals.karir / count),
      agamaMoral: Math.round(totals.agamaMoral / count)
    };
  }, [filtered]);

  return (
    <div className="space-y-6">
      {/* Top Header & Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <ClipboardCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Asesmen Diagnostik Kebutuhan & Masalah Siswa (AUM / IKMS / DCM)
            </h3>
            <p className="text-xs text-slate-500">
              Pengolahan instrumen non-tes untuk memetakan prioritas bimbingan konseling peserta didik.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Filter Kelas:</span>
            <select
              value={selectedGradeFilter}
              onChange={(e) => setSelectedGradeFilter(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 bg-white"
            >
              <option value="all">Semua Ruang / Kelas</option>
              {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                <option key={grade} value={grade}>{grade}</option>
              ))}
            </select>
          </div>

          <button
            onClick={() => {
              const auto = calculateNeeds(formData.domainScores);
              setFormData(prev => ({
                ...prev,
                priorityNeeds: auto.need,
                recommendation: auto.rec
              }));
              setIsAddModalOpen(true);
            }}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Input Hasil Asesmen</span>
          </button>
        </div>
      </div>

      {/* Sub-Menu Tab Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
          <button
            onClick={() => handleSubTabSelect('summary')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              currentSubTab === 'summary' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            <span>1. Hasil Analisis Kebutuhan ({filtered.length} Sampel)</span>
          </button>
          <button
            onClick={() => handleSubTabSelect('input')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              currentSubTab === 'input' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <ClipboardCheck className="w-4 h-4 text-sky-600" />
            <span>2. Input & Daftar Rekam Instrumen ({assessments.length})</span>
          </button>
        </div>
      </div>

      {/* 1. Sub-Tab: Hasil Analisis Kebutuhan */}
      {currentSubTab === 'summary' && aggregateNeeds && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <Brain className="w-4 h-4 text-emerald-700" />
              <h4 className="text-sm font-bold text-slate-900">
                Auto Analisis Profil Kebutuhan Siswa ({filtered.length} Sampel Asesmen Terdata)
              </h4>
            </div>
            <span className="text-[11px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded border border-emerald-200">
              Rekomendasi Program Otomatis Aktif
            </span>
          </div>

          {/* 7 Domain Bar Distribution */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-3 text-xs">
            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Bidang Belajar / Keterampilan Akademik</span>
                <span className="font-mono text-emerald-700">{aggregateNeeds.belajar}% Masalah</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${aggregateNeeds.belajar}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Bidang Diri Pribadi & Regulasi Emosi</span>
                <span className="font-mono text-emerald-700">{aggregateNeeds.diriPribadi}% Masalah</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${aggregateNeeds.diriPribadi}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Bidang Sosial & Hubungan Sebaya</span>
                <span className="font-mono text-emerald-700">{aggregateNeeds.sosial}% Masalah</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${aggregateNeeds.sosial}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Bidang Ekonomi / Kondisi Keluarga</span>
                <span className="font-mono text-emerald-700">{aggregateNeeds.ekonomiKeluarga}% Masalah</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${aggregateNeeds.ekonomiKeluarga}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Bidang Karir & Minat Studi Lanjutan</span>
                <span className="font-mono text-emerald-700">{aggregateNeeds.karir}% Masalah</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${aggregateNeeds.karir}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between font-semibold mb-1">
                <span>Bidang Jasmani, Fisik & Kesehatan</span>
                <span className="font-mono text-emerald-700">{aggregateNeeds.jasmani}% Masalah</span>
              </div>
              <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                <div className="bg-emerald-600 h-full rounded-full transition-all duration-500" style={{ width: `${aggregateNeeds.jasmani}%` }}></div>
              </div>
            </div>
          </div>

          {/* Actionable Summary Banner */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg text-xs flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-slate-900 block">
                Kesimpulan Prioritas Program Berdasarkan Data Asesmen:
              </strong>
              <p className="text-slate-700 mt-0.5">
                Sebagian besar siswa memiliki persentase kebutuhan tinggi pada bidang <strong>Belajar</strong> dan <strong>Diri Pribadi</strong>. Disarankan memperbanyak frekuensi bimbingan klasikal mengenai teknik konsentrasi belajar, regulasi waktu tidur, serta konseling individu untuk kecemasan ujian.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 2. Sub-Tab: Input & Tabel Rekam Asesmen */}
      {(currentSubTab === 'input' || currentSubTab === 'summary') && (
      <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
        <div className="p-4 border-b border-slate-100 flex items-center justify-between">
          <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wider">
            Daftar Rekam Asesmen Siswa Terverifikasi
          </h4>
          <span className="text-xs font-mono text-slate-500">{filtered.length} Rekam Data</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                <th className="px-4 py-3 font-semibold">Nama Siswa / Kelas</th>
                <th className="px-4 py-3 font-semibold">Instrumen & Tanggal</th>
                <th className="px-4 py-3 font-semibold">Skor Kebutuhan Tertinggi</th>
                <th className="px-4 py-3 font-semibold">Masalah Utama Teridentifikasi</th>
                <th className="px-4 py-3 font-semibold">Rekomendasi Program BK</th>
                <th className="px-4 py-3 font-semibold text-center w-28">Cetak PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                    Belum ada hasil asesmen terinput untuk kelas ini.
                  </td>
                </tr>
              ) : (
                filtered.map((asm, idx) => {
                  // Find top 2 domain scores
                  const sorted = Object.entries(asm.domainScores).sort((a, b) => b[1] - a[1]);
                  const top1 = sorted[0];
                  const top2 = sorted[1];

                  return (
                    <tr key={asm.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="px-4 py-3">
                        <div className="font-bold text-slate-900">{asm.studentName}</div>
                        <div className="text-[10px] text-slate-500 font-semibold">Ruang {asm.gradeRoom}</div>
                      </td>
                      <td className="px-4 py-3">
                        <span className="font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                          {asm.instrumentType}
                        </span>
                        <div className="text-[10px] text-slate-400 font-mono mt-0.5">{asm.date}</div>
                      </td>
                      <td className="px-4 py-3">
                        <div className="font-semibold text-slate-800 capitalize">
                          {top1[0]}: <span className="font-mono text-emerald-700">{top1[1]}%</span>
                        </div>
                        <div className="text-[10px] text-slate-500 capitalize">
                          {top2[0]}: {top2[1]}%
                        </div>
                      </td>
                      <td className="px-4 py-3 max-w-xs">
                        <ul className="list-disc list-inside text-slate-700 text-[11px] space-y-0.5">
                          {asm.topProblems.slice(0, 2).map((p, i) => (
                            <li key={i} className="line-clamp-1">{p}</li>
                          ))}
                        </ul>
                      </td>
                      <td className="px-4 py-3 text-slate-700 max-w-xs line-clamp-2">
                        {asm.recommendation}
                      </td>
                      <td className="px-4 py-3 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => setSelectedPrintAsm(asm)}
                            className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-semibold"
                            title="Cetak Hasil Asesmen Resmi"
                          >
                            <Printer className="w-3.5 h-3.5" />
                            <span>Cetak</span>
                          </button>
                          <button
                            onClick={() => onDeleteAssessment(asm.id)}
                            className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
      )}

      {/* MODAL: Input Hasil Asesmen */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Input Lembar Hasil Asesmen Kebutuhan Siswa"
        subtitle="Alat Ungkap Masalah (AUM), Identifikasi Kebutuhan Masalah Siswa (IKMS), atau Daftar Cek Masalah (DCM)."
        maxWidth="3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Instrumen *</label>
              <select
                value={formData.instrumentType}
                onChange={(e) => setFormData({ ...formData, instrumentType: e.target.value as any })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold"
              >
                <option value="IKMS">IKMS (Kebutuhan & Masalah Siswa)</option>
                <option value="AUM">AUM (Alat Ungkap Masalah Umum/Siswa)</option>
                <option value="DCM">DCM (Daftar Cek Masalah)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal Asesmen *</label>
              <input
                type="date"
                required
                value={formData.date}
                onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Filter Kelas</label>
              <select
                value={assessmentClassFilter}
                onChange={(e) => setAssessmentClassFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="all">Semua Kelas</option>
                {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                  <option key={grade} value={grade}>Kelas {grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Pilih Siswa *</label>
              <select
                required
                value={formData.studentId}
                onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="">-- Pilih Siswa --</option>
                {students
                  .filter(s => assessmentClassFilter === 'all' || s.gradeRoom === assessmentClassFilter)
                  .sort((a, b) => a.name.localeCompare(b.name, 'id'))
                  .map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.gradeRoom})</option>
                  ))}
              </select>
            </div>
          </div>
          </div>

          {/* Domain Score Sliders (0-100%) */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-3">
            <span className="font-bold text-slate-800 block">
              Persentase Kebutuhan / Masalah Per Bidang (0 - 100%):
            </span>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-2.5">
              <div>
                <div className="flex justify-between mb-0.5 font-medium">
                  <span>Belajar / Akademik</span>
                  <span className="font-mono font-bold text-emerald-800">{formData.domainScores.belajar}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.domainScores.belajar}
                  onChange={(e) => handleScoreChange('belajar', parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5 font-medium">
                  <span>Diri Pribadi / Emosi</span>
                  <span className="font-mono font-bold text-emerald-800">{formData.domainScores.diriPribadi}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.domainScores.diriPribadi}
                  onChange={(e) => handleScoreChange('diriPribadi', parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5 font-medium">
                  <span>Sosial / Teman Sebaya</span>
                  <span className="font-mono font-bold text-emerald-800">{formData.domainScores.sosial}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.domainScores.sosial}
                  onChange={(e) => handleScoreChange('sosial', parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5 font-medium">
                  <span>Ekonomi & Keluarga</span>
                  <span className="font-mono font-bold text-emerald-800">{formData.domainScores.ekonomiKeluarga}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.domainScores.ekonomiKeluarga}
                  onChange={(e) => handleScoreChange('ekonomiKeluarga', parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5 font-medium">
                  <span>Karir & Cita-Cita</span>
                  <span className="font-mono font-bold text-emerald-800">{formData.domainScores.karir}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.domainScores.karir}
                  onChange={(e) => handleScoreChange('karir', parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>

              <div>
                <div className="flex justify-between mb-0.5 font-medium">
                  <span>Jasmani & Kesehatan</span>
                  <span className="font-mono font-bold text-emerald-800">{formData.domainScores.jasmani}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={formData.domainScores.jasmani}
                  onChange={(e) => handleScoreChange('jasmani', parseInt(e.target.value))}
                  className="w-full accent-emerald-600 cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Daftar Butir Masalah Menonjol (1 Baris = 1 Masalah)</label>
            <textarea
              rows={3}
              value={formData.topProblemsStr}
              onChange={(e) => setFormData({ ...formData, topProblemsStr: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Contoh:\nSulit membagi waktu belajar di rumah\nSering mengantuk pada jam pertama"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Auto Rekomendasi Program Layanan BK</label>
            <textarea
              rows={2}
              value={formData.recommendation}
              onChange={(e) => setFormData({ ...formData, recommendation: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs bg-emerald-50/40 text-emerald-950 font-medium"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Hasil Asesmen
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINT MODAL: Lembar Hasil Asesmen Resmi */}
      {selectedPrintAsm && (
        <Modal
          isOpen={!!selectedPrintAsm}
          onClose={() => setSelectedPrintAsm(null)}
          title="Lembar Hasil Asesmen Kebutuhan Siswa Resmi"
          maxWidth="4xl"
        >
          <div className="space-y-4">
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Hasil Asesmen</span>
              </button>
            </div>

            <div className="bg-white p-8 rounded border border-slate-200 print-page text-xs leading-relaxed">
              <OfficialKopSurat
                profile={schoolProfile}
                subTitle={`LAPORAN INDIVIDUAL HASIL ASESMEN ${selectedPrintAsm.instrumentType}`}
              />

              <div className="mt-4 space-y-4">
                <table className="w-full border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="py-1.5 font-semibold text-slate-600 w-36">Nama Siswa</td>
                      <td className="py-1.5 font-bold text-slate-900">: {selectedPrintAsm.studentName}</td>
                      <td className="py-1.5 font-semibold text-slate-600 w-36">Instrumen Dipakai</td>
                      <td className="py-1.5 font-semibold text-slate-900">: {selectedPrintAsm.instrumentType}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-1.5 font-semibold text-slate-600">Kelas / Ruang</td>
                      <td className="py-1.5 font-semibold text-slate-900">: Ruang {selectedPrintAsm.gradeRoom}</td>
                      <td className="py-1.5 font-semibold text-slate-600">Tanggal Asesmen</td>
                      <td className="py-1.5 text-slate-900">: {selectedPrintAsm.date}</td>
                    </tr>
                  </tbody>
                </table>

                {/* Scores Matrix Table */}
                <div>
                  <h5 className="font-bold text-slate-900 uppercase mb-2">1. Profil Persentase Masalah Per Bidang</h5>
                  <table className="w-full border border-slate-300 border-collapse text-center">
                    <thead>
                      <tr className="bg-slate-100 font-bold">
                        <th className="border border-slate-300 p-2">Belajar</th>
                        <th className="border border-slate-300 p-2">Diri Pribadi</th>
                        <th className="border border-slate-300 p-2">Sosial</th>
                        <th className="border border-slate-300 p-2">Ekonomi</th>
                        <th className="border border-slate-300 p-2">Karir</th>
                        <th className="border border-slate-300 p-2">Jasmani</th>
                        <th className="border border-slate-300 p-2">Agama</th>
                      </tr>
                    </thead>
                    <tbody>
                      <tr className="font-mono text-sm font-bold text-slate-900">
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.belajar}%</td>
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.diriPribadi}%</td>
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.sosial}%</td>
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.ekonomiKeluarga}%</td>
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.karir}%</td>
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.jasmani}%</td>
                        <td className="border border-slate-300 p-2">{selectedPrintAsm.domainScores.agamaMoral}%</td>
                      </tr>
                    </tbody>
                  </table>
                </div>

                <div>
                  <h5 className="font-bold text-slate-900 uppercase">2. Masalah Utama yang Dialami Siswa</h5>
                  <ul className="list-disc list-inside pl-4 mt-1 space-y-1 text-slate-800">
                    {selectedPrintAsm.topProblems.map((prob, i) => (
                      <li key={i}>{prob}</li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h5 className="font-bold text-slate-900 uppercase">3. Kebutuhan Prioritas & Rekomendasi Program BK</h5>
                  <div className="p-3 bg-slate-50 border border-slate-200 rounded mt-1 space-y-1">
                    <p><strong>Fokus Kebutuhan:</strong> {selectedPrintAsm.priorityNeeds}</p>
                    <p><strong>Tindakan Layanan:</strong> {selectedPrintAsm.recommendation}</p>
                  </div>
                </div>

                <PrintSignatureBlock
                  profile={schoolProfile}
                  includeHomeroom={true}
                  homeroomName={selectedPrintAsm.gradeRoom ? students.find(s => s.id === selectedPrintAsm.studentId)?.homeroomTeacher : undefined}
                  homeroomNip={selectedPrintAsm.gradeRoom ? students.find(s => s.id === selectedPrintAsm.studentId)?.homeroomTeacherNip : undefined}
                />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
