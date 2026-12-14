import React, { useState } from 'react';
import { 
  CalendarRange, 
  FileText, 
  Calendar, 
  Sparkles, 
  Plus, 
  Printer, 
  Download, 
  Trash2, 
  Edit, 
  Eye, 
  Copy,
  BookOpen
} from 'lucide-react';
import { 
  RPLDocument, 
  ProtaPromesItem, 
  WeeklyScheduleItem, 
  SchoolProfile, 
  CounselingDomain,
  GradeRoom 
} from '../../types/bk';
import { Modal } from '../common/Modal';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';

interface PlanningHubViewProps {
  rpls: RPLDocument[];
  protaPromes: ProtaPromesItem[];
  weeklySchedule: WeeklyScheduleItem[];
  schoolProfile: SchoolProfile;
  activeSubTab?: 'rpl' | 'protapromes' | 'weekly';
  onSubTabChange?: (tab: 'rpl' | 'protapromes' | 'weekly') => void;
  onAddRPL: (rpl: RPLDocument) => void;
  onUpdateRPL: (rpl: RPLDocument) => void;
  onDeleteRPL: (id: string) => void;
  onAddProtaPromes: (item: ProtaPromesItem) => void;
  onDeleteProtaPromes: (id: string) => void;
  onAddWeeklySchedule: (item: WeeklyScheduleItem) => void;
  onDeleteWeeklySchedule: (id: string) => void;
}

export const PlanningHubView: React.FC<PlanningHubViewProps> = ({
  rpls,
  protaPromes,
  weeklySchedule,
  schoolProfile,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onAddRPL,
  onUpdateRPL,
  onDeleteRPL,
  onAddProtaPromes,
  onDeleteProtaPromes,
  onAddWeeklySchedule,
  onDeleteWeeklySchedule
}) => {
  const [activeTab, setActiveTab] = useState<'rpl' | 'protapromes' | 'weekly'>(
    propActiveSubTab || 'rpl'
  );

  React.useEffect(() => {
    if (propActiveSubTab) {
      setActiveTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleTabChange = (tab: 'rpl' | 'protapromes' | 'weekly') => {
    setActiveTab(tab);
    onSubTabChange?.(tab);
  };

  // RPL Modals
  const [isRPLModalOpen, setIsRPLModalOpen] = useState(false);
  const [selectedPrintRPL, setSelectedPrintRPL] = useState<RPLDocument | null>(null);

  // Prota Promes Modal
  const [isProtaModalOpen, setIsProtaModalOpen] = useState(false);

  // Weekly Schedule Modal
  const [isScheduleModalOpen, setIsScheduleModalOpen] = useState(false);

  // RPL Form State
  const [rplForm, setRplForm] = useState<RPLDocument>({
    id: '',
    topic: '',
    academicYear: schoolProfile.academicYear,
    semester: schoolProfile.currentSemester,
    targetGrade: 'Seluruh Siswa',
    timeAllocation: '2 x 40 Menit (1 Kali Pertemuan)',
    serviceComponent: 'Layanan Dasar',
    domain: 'Sosial',
    serviceFunction: 'Pencegahan',
    generalGoal: '',
    specificGoals: ['Peserta didik dapat memahami materi dengan baik', 'Peserta didik mampu menerapkan nilai kebajikan dalam kehidupan'],
    materials: ['Pengertian dan konsep dasar topik', 'Faktor penyebab dan dampak dalam pergaulan remaja', 'Langkah konkret penerapan perilaku adaptif'],
    methodTechnique: 'Problem-Based Learning (PBL), Curah Pendapat, Diskusi Kasus',
    mediaTools: 'Slide Presentasi, Video Edukasi, Lembar Refleksi Diri (LKPD)',
    steps: {
      initialStage: 'Guru BK mengucap salam, membina hubungan baik melalui ice breaking, dan menyampaikan tujuan bimbingan.',
      coreStage: '1. Guru BK menyajikan video kasus pemantik.\n2. Siswa dibagi ke dalam 4 kelompok diskusi untuk membedah solusi.\n3. Perwakilan kelompok mempresentasikan hasil pemikiran kelompok di depan kelas.\n4. Guru BK memberikan penguatan komitmen positif.',
      closingStage: 'Merumuskan simpulan materi bersama peserta didik, mengisi angket refleksi hasil, dan doa penutup.'
    },
    evaluation: {
      processEval: 'Mengamati antusiasme, keaktifan partisipasi, dan keterbukaan siswa selama diskusi berlangsung.',
      resultEval: 'Menganalisis lembar pemahaman diri, perasaan nyaman, dan rencana aksi nyata (UCA).'
    },
    counselorName: schoolProfile.coordinatorName,
    counselorNip: schoolProfile.coordinatorNip,
    principalName: schoolProfile.principalName,
    principalNip: schoolProfile.principalNip,
    createdAt: new Date().toISOString().slice(0, 10)
  });

  // Prota Form
  const [protaForm, setProtaForm] = useState<ProtaPromesItem>({
    id: '',
    programType: 'Layanan Dasar',
    topic: '',
    domain: 'Belajar',
    targetGrade: 'Semua Kelas',
    semester: schoolProfile.currentSemester,
    months: { m1: true, m2: false, m3: false, m4: false, m5: false, m6: false },
    timeEstimate: '2 JP'
  });

  // Schedule Form
  const [scheduleForm, setScheduleForm] = useState<WeeklyScheduleItem>({
    id: '',
    day: 'Senin',
    period: '07.30 - 08.50',
    activity: '',
    gradeRoom: '',
    room: 'Ruang Kelas',
    counselorName: schoolProfile.coordinatorName
  });

  // Load preset template into RPL form
  const loadPresetTemplate = (type: 'bullying' | 'time_mgmt' | 'career' | 'gadget') => {
    if (type === 'bullying') {
      setRplForm(prev => ({
        ...prev,
        topic: 'Membangun Satuan Pendidikan Aman & Stop Bullying di Sekolah',
        domain: 'Sosial',
        serviceComponent: 'Layanan Dasar',
        serviceFunction: 'Pencegahan',
        generalGoal: 'Peserta didik memiliki kesadaran emosional, empati sosial, dan mampu menolak segala bentuk perundungan (verbal, fisik, maupun cyberbullying) di lingkungan sekolah.',
        specificGoals: [
          'Peserta didik dapat mengidentifikasi 4 bentuk perundungan di lingkungan sekolah',
          'Peserta didik memiliki keberanian bertindak sebagai Upstander saat melihat perundungan',
          'Peserta didik mendeklarasikan komitmen kelas ramah anak'
        ],
        materials: [
          'Definisi bullying berdasarkan Permendikbudristek No. 46 Tahun 2023',
          'Dampak psikologis bagi korban perundungan',
          'Peran Upstander vs Bystander dalam memutus rantai kekerasan',
          'Alur pelaporan aman ke Unit Bimbingan Konseling'
        ],
        methodTechnique: 'Problem-Based Learning, Role Playing & Deklarasi Bersama'
      }));
    } else if (type === 'time_mgmt') {
      setRplForm(prev => ({
        ...prev,
        topic: 'Strategi Manajemen Waktu Belajar Efektif dengan Metode Pomodoro',
        domain: 'Belajar',
        serviceComponent: 'Layanan Dasar',
        serviceFunction: 'Pemahaman',
        generalGoal: 'Peserta didik mampu merencanakan jadwal belajar mandiri dan mengelola waktu luang secara seimbang antara ibadah, belajar, dan hiburan.',
        specificGoals: [
          'Peserta didik mampu menganalisis kebocoran waktu harian',
          'Peserta didik memahami konsep Matriks Prioritas Eisenhower',
          'Peserta didik mampu menerapkan teknik Pomodoro dalam belajar di rumah'
        ],
        materials: [
          'Pentingnya manajemen waktu di usia remaja SMP',
          'Matriks Prioritas: Mendesak vs Penting',
          'Teknik Pomodoro: 25 menit fokus, 5 menit relaksasi'
        ],
        methodTechnique: 'Experiential Learning, Workshop Pembuatan Jadwal Harian'
      }));
    } else if (type === 'career') {
      setRplForm(prev => ({
        ...prev,
        topic: 'Mengenal Bakat, Minat, dan Pemetaan Studi Lanjutan (SMA / SMK / MA)',
        domain: 'Karir',
        serviceComponent: 'Peminatan & Perencanaan Individual',
        serviceFunction: 'Pemahaman',
        generalGoal: 'Peserta didik memahami potensi diri, nilai rapor, dan karakteristik peminatan sekolah lanjutan menengah atas.',
        specificGoals: [
          'Peserta didik dapat membedakan rumpun jurusan SMA, SMK, dan Madrasah Aliyah',
          'Peserta didik mampu menginventarisasi 3 keunggulan minat bakat pribadinya',
          'Peserta didik mampu merancang roadmap cita-cita masa depan'
        ],
        materials: [
          'Perbedaan kurikulum dan orientasi lulusan SMA vs SMK',
          'Kiat mencocokkan hobi dengan prospek profesi masa depan',
          'Pentingnya diskusi terbuka dengan orang tua mengenai pilihan karir'
        ],
        methodTechnique: 'Discovery Learning, Penugasan Pohon Karir'
      }));
    } else if (type === 'gadget') {
      setRplForm(prev => ({
        ...prev,
        topic: 'Bijak Menggunakan Media Sosial dan Menjaga Jejak Digital Positif',
        domain: 'Pribadi',
        serviceComponent: 'Layanan Dasar',
        serviceFunction: 'Pemeliharaan & Pengembangan',
        generalGoal: 'Peserta didik memiliki literasi digital, menjaga etika berkomunikasi di internet, dan mampu membatasi durasi pemakaian gawai (screen time).',
        specificGoals: [
          'Peserta didik memahami konsekuensi jejak digital (digital footprint)',
          'Peserta didik mampu memilah konten bermanfaat dan menjauhi hoax',
          'Peserta didik menyepakati aturan screen time keluarga di rumah'
        ],
        materials: [
          'Bahaya kecanduan gawai dan dampaknya bagi kualitas tidur dan konsentrasi',
          'Etika bertutur kata di media sosial menurut UU ITE',
          'Kiat detoks digital saat menjelang waktu istirahat malam'
        ],
        methodTechnique: 'Studi Kasus Digital, Diskusi Reflektif'
      }));
    }
  };

  const handleSaveRPL = (e: React.FormEvent) => {
    e.preventDefault();
    if (!rplForm.topic) return;

    const newRpl: RPLDocument = {
      ...rplForm,
      id: rplForm.id || 'rpl-' + Date.now(),
      createdAt: new Date().toISOString().slice(0, 10)
    };

    if (rplForm.id) {
      onUpdateRPL(newRpl);
    } else {
      onAddRPL(newRpl);
    }

    setIsRPLModalOpen(false);
    setSelectedPrintRPL(newRpl);
  };

  const handleSaveProta = (e: React.FormEvent) => {
    e.preventDefault();
    if (!protaForm.topic) return;

    onAddProtaPromes({
      ...protaForm,
      id: 'prt-' + Date.now()
    });
    setIsProtaModalOpen(false);
  };

  const handleSaveSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleForm.activity) return;

    onAddWeeklySchedule({
      ...scheduleForm,
      id: 'sch-' + Date.now()
    });
    setIsScheduleModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
          <button
            onClick={() => handleTabChange('rpl')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'rpl' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <FileText className="w-4 h-4 text-emerald-600" />
            <span>Generator RPL / RPBK ({rpls.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('protapromes')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'protapromes' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <CalendarRange className="w-4 h-4 text-blue-600" />
            <span>Tabel PROTA & PROMES ({protaPromes.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('weekly')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'weekly' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-purple-600" />
            <span>Jadwal Mingguan BK ({weeklySchedule.length})</span>
          </button>
        </div>
      </div>

      {/* 1. Tab: Generator RPL / RPBK */}
      {activeTab === 'rpl' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Generator Rencana Pelaksanaan Layanan (RPL / RPBK)
              </h3>
              <p className="text-xs text-slate-500">
                Buat dokumen RPL resmi sesuai Panduan Operasional BK Kemendikbudristek (Kurikulum Merdeka). Siap cetak ke PDF ber-KOP resmi.
              </p>
            </div>
            <button
              onClick={() => {
                setRplForm({
                  id: '',
                  topic: '',
                  academicYear: schoolProfile.academicYear,
                  semester: schoolProfile.currentSemester,
                  targetGrade: 'Kelas 8 (J1-J5, P)',
                  timeAllocation: '2 x 40 Menit (1 Pertemuan)',
                  serviceComponent: 'Layanan Dasar',
                  domain: 'Sosial',
                  serviceFunction: 'Pencegahan',
                  generalGoal: '',
                  specificGoals: ['Peserta didik memahami materi', 'Peserta didik mampu mengimplementasikan dalam kehidupan'],
                  materials: ['Materi pokok bahasan'],
                  methodTechnique: 'Problem-Based Learning, Diskusi Kelompok',
                  mediaTools: 'LCD Proyektor, Video Edukasi, LKPD',
                  steps: {
                    initialStage: 'Guru BK mengucap salam dan apersepsi.',
                    coreStage: 'Diskusi kelompok dan pemaparan hasil.',
                    closingStage: 'Refleksi komitmen dan doa penutup.'
                  },
                  evaluation: {
                    processEval: 'Mengamati keaktifan siswa.',
                    resultEval: 'Mengevaluasi lembar refleksi diri.'
                  },
                  counselorName: schoolProfile.coordinatorName,
                  counselorNip: schoolProfile.coordinatorNip,
                  principalName: schoolProfile.principalName,
                  principalNip: schoolProfile.principalNip,
                  createdAt: new Date().toISOString().slice(0, 10)
                });
                setIsRPLModalOpen(true);
              }}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Buat RPL Baru (Generator)</span>
            </button>
          </div>

          {/* RPL List Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {rpls.map((rpl) => (
              <div key={rpl.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pb-2 border-b border-slate-100">
                    <span className="font-semibold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                      {rpl.serviceComponent} · {rpl.domain}
                    </span>
                    <span className="font-mono">{rpl.targetGrade}</span>
                  </div>

                  <h4 className="text-sm font-bold text-slate-900 mt-2">
                    {rpl.topic}
                  </h4>
                  <p className="text-xs text-slate-600 mt-1 line-clamp-2">
                    {rpl.generalGoal}
                  </p>

                  <div className="mt-3 text-[11px] text-slate-500 space-y-1 bg-slate-50 p-2.5 rounded border border-slate-200">
                    <p><strong>Alokasi Waktu:</strong> {rpl.timeAllocation}</p>
                    <p><strong>Metode:</strong> {rpl.methodTechnique}</p>
                    <p><strong>Media:</strong> {rpl.mediaTools}</p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-[10px] text-slate-400">
                    T.A {rpl.academicYear} (Sem. {rpl.semester})
                  </span>
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => setSelectedPrintRPL(rpl)}
                      className="flex items-center gap-1 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors"
                      title="Cetak Dokumen RPL Resmi"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>Cetak RPL</span>
                    </button>
                    <button
                      onClick={() => {
                        setRplForm(rpl);
                        setIsRPLModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg text-slate-600 hover:bg-slate-100 border border-slate-200"
                      title="Edit RPL"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => {
                        if (confirm(`Hapus dokumen RPL ${rpl.topic}?`)) {
                          onDeleteRPL(rpl.id);
                        }
                      }}
                      className="p-1.5 rounded-lg text-rose-600 hover:bg-rose-50 border border-rose-200"
                      title="Hapus"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Tab: PROTA & PROMES */}
      {activeTab === 'protapromes' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">
                Program Tahunan (PROTA) & Program Semester (PROMES) BK
              </h3>
              <p className="text-xs text-slate-500">
                Distribusi alokasi materi dan komponen layanan BK per bulan dalam kurun waktu semester berjalan.
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak PROTA / PROMES</span>
              </button>
              <button
                onClick={() => setIsProtaModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Butir Program</span>
              </button>
            </div>
          </div>

          {/* Table PROTA PROMES */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden print-page">
            <div className="p-4 border-b border-slate-200 print-only">
              <OfficialKopSurat
                profile={schoolProfile}
                subTitle={`PROGRAM SEMESTER (PROMES) BIMBINGAN DAN KONSELING SEMESTER ${schoolProfile.currentSemester.toUpperCase()}`}
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200 text-center">
                  <tr>
                    <th rowSpan={2} className="border border-slate-200 px-3 py-2 w-10">No</th>
                    <th rowSpan={2} className="border border-slate-200 px-3 py-2 text-left">Komponen & Topik Layanan BK</th>
                    <th rowSpan={2} className="border border-slate-200 px-3 py-2 w-24">Bidang</th>
                    <th rowSpan={2} className="border border-slate-200 px-3 py-2 w-28">Sasaran Kelas</th>
                    <th rowSpan={2} className="border border-slate-200 px-3 py-2 w-16">Waktu</th>
                    <th colSpan={6} className="border border-slate-200 px-2 py-1 bg-emerald-50 text-emerald-900 font-bold">
                      Bulan Pelaksanaan Semester {schoolProfile.currentSemester} (M1 s.d M6)
                    </th>
                    <th rowSpan={2} className="border border-slate-200 px-2 py-2 w-16 no-print">Aksi</th>
                  </tr>
                  <tr className="bg-slate-50 text-slate-600 text-[11px]">
                    <th className="border border-slate-200 px-2 py-1 w-10">Bln 1</th>
                    <th className="border border-slate-200 px-2 py-1 w-10">Bln 2</th>
                    <th className="border border-slate-200 px-2 py-1 w-10">Bln 3</th>
                    <th className="border border-slate-200 px-2 py-1 w-10">Bln 4</th>
                    <th className="border border-slate-200 px-2 py-1 w-10">Bln 5</th>
                    <th className="border border-slate-200 px-2 py-1 w-10">Bln 6</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {protaPromes.map((p, idx) => (
                    <tr key={p.id} className="hover:bg-slate-50">
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-slate-400">{idx + 1}</td>
                      <td className="border border-slate-200 px-3 py-2">
                        <div className="font-bold text-slate-900">{p.topic}</div>
                        <div className="text-[10px] text-slate-500 font-medium">{p.programType}</div>
                      </td>
                      <td className="border border-slate-200 px-3 py-2 text-slate-700 font-semibold">{p.domain}</td>
                      <td className="border border-slate-200 px-3 py-2 text-slate-700">{p.targetGrade}</td>
                      <td className="border border-slate-200 px-3 py-2 text-center font-mono text-slate-600">{p.timeEstimate}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center font-bold text-emerald-700">{p.months.m1 ? '✓' : ''}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center font-bold text-emerald-700">{p.months.m2 ? '✓' : ''}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center font-bold text-emerald-700">{p.months.m3 ? '✓' : ''}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center font-bold text-emerald-700">{p.months.m4 ? '✓' : ''}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center font-bold text-emerald-700">{p.months.m5 ? '✓' : ''}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center font-bold text-emerald-700">{p.months.m6 ? '✓' : ''}</td>
                      <td className="border border-slate-200 px-2 py-2 text-center no-print">
                        <button
                          onClick={() => onDeleteProtaPromes(p.id)}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 print-only">
              <PrintSignatureBlock profile={schoolProfile} />
            </div>
          </div>
        </div>
      )}

      {/* 3. Tab: Jadwal Mingguan BK */}
      {activeTab === 'weekly' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Jadwal Pelayanan Mingguan Guru BK</h3>
              <p className="text-xs text-slate-500">Struktur rotasi jam bimbingan kelas, sesi konseling, dan koordinasi harian.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Jadwal Mingguan</span>
              </button>
              <button
                onClick={() => setIsScheduleModalOpen(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Jadwal</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden print-page">
            <div className="p-4 border-b border-slate-200 print-only">
              <OfficialKopSurat
                profile={schoolProfile}
                subTitle="JADWAL MINGGUAN PELAYANAN BIMBINGAN DAN KONSELING"
              />
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-24">Hari</th>
                    <th className="px-4 py-3 font-semibold w-28">Waktu / Jam</th>
                    <th className="px-4 py-3 font-semibold">Uraian Aktivitas Pelayanan</th>
                    <th className="px-4 py-3 font-semibold w-28">Sasaran Kelas</th>
                    <th className="px-4 py-3 font-semibold w-36">Ruangan</th>
                    <th className="px-4 py-3 font-semibold w-40">Guru BK Pelaksana</th>
                    <th className="px-4 py-3 font-semibold text-center w-16 no-print">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {weeklySchedule.map((sch) => (
                    <tr key={sch.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-bold text-slate-900">{sch.day}</td>
                      <td className="px-4 py-3 font-mono text-slate-700">{sch.period}</td>
                      <td className="px-4 py-3 font-semibold text-slate-800">{sch.activity}</td>
                      <td className="px-4 py-3 text-slate-700">{sch.gradeRoom}</td>
                      <td className="px-4 py-3 text-slate-600">{sch.room}</td>
                      <td className="px-4 py-3 text-slate-700">{sch.counselorName}</td>
                      <td className="px-4 py-3 text-center no-print">
                        <button
                          onClick={() => onDeleteWeeklySchedule(sch.id)}
                          className="p-1 text-rose-600 hover:bg-rose-50 rounded"
                          title="Hapus"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="p-6 print-only">
              <PrintSignatureBlock profile={schoolProfile} />
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Generator RPL Form */}
      <Modal
        isOpen={isRPLModalOpen}
        onClose={() => setIsRPLModalOpen(false)}
        title="Formulir Generator RPL / RPBK Kurikulum Merdeka"
        subtitle="Otomatis menjadi dokumen resmi cetak PDF ber-KOP SMP Negeri 2."
        maxWidth="4xl"
      >
        <form onSubmit={handleSaveRPL} className="space-y-4 text-xs">
          {/* Quick Preset Buttons */}
          <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-lg">
            <span className="text-xs font-bold text-emerald-950 block mb-1.5 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-600" />
              <span>Muat Cepat Template RPL Pilihan:</span>
            </span>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => loadPresetTemplate('bullying')}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded font-semibold transition-colors"
              >
                Anti Bullying / Ramah Anak
              </button>
              <button
                type="button"
                onClick={() => loadPresetTemplate('time_mgmt')}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded font-semibold transition-colors"
              >
                Manajemen Waktu Pomodoro
              </button>
              <button
                type="button"
                onClick={() => loadPresetTemplate('career')}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded font-semibold transition-colors"
              >
                Peminatan Karir (SMA/SMK)
              </button>
              <button
                type="button"
                onClick={() => loadPresetTemplate('gadget')}
                className="px-2.5 py-1 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded font-semibold transition-colors"
              >
                Bijak Medsos & Gawai
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Sasaran Kelas *</label>
              <input
                type="text"
                required
                value={rplForm.targetGrade}
                onChange={(e) => setRplForm({ ...rplForm, targetGrade: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Bidang Bimbingan *</label>
              <select
                value={rplForm.domain}
                onChange={(e) => setRplForm({ ...rplForm, domain: e.target.value as CounselingDomain })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="Pribadi">Pribadi</option>
                <option value="Sosial">Sosial</option>
                <option value="Belajar">Belajar</option>
                <option value="Karir">Karir</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Komponen Layanan *</label>
              <select
                value={rplForm.serviceComponent}
                onChange={(e) => setRplForm({ ...rplForm, serviceComponent: e.target.value as RPLDocument['serviceComponent'] })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Layanan Dasar">Layanan Dasar</option>
                <option value="Layanan Responsif">Layanan Responsif</option>
                <option value="Peminatan & Perencanaan Individual">Peminatan & Perencanaan Individual</option>
                <option value="Dukungan Sistem">Dukungan Sistem</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Tema / Topik Layanan *</label>
            <input
              type="text"
              required
              value={rplForm.topic}
              onChange={(e) => setRplForm({ ...rplForm, topic: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold text-slate-900"
              placeholder="Contoh: Membangun Karakter Anti Perundungan di Satuan Pendidikan"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Fungsi Layanan</label>
              <select
                value={rplForm.serviceFunction}
                onChange={(e) => setRplForm({ ...rplForm, serviceFunction: e.target.value as RPLDocument['serviceFunction'] })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Pemahaman">Pemahaman</option>
                <option value="Pencegahan">Pencegahan</option>
                <option value="Pengentasan">Pengentasan</option>
                <option value="Pemeliharaan & Pengembangan">Pemeliharaan & Pengembangan</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Alokasi Waktu</label>
              <input
                type="text"
                value={rplForm.timeAllocation}
                onChange={(e) => setRplForm({ ...rplForm, timeAllocation: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Tujuan Umum Layanan</label>
            <textarea
              rows={2}
              value={rplForm.generalGoal}
              onChange={(e) => setRplForm({ ...rplForm, generalGoal: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Metode & Teknik</label>
              <input
                type="text"
                value={rplForm.methodTechnique}
                onChange={(e) => setRplForm({ ...rplForm, methodTechnique: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Media & Alat Bantu</label>
              <input
                type="text"
                value={rplForm.mediaTools}
                onChange={(e) => setRplForm({ ...rplForm, mediaTools: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          {/* 3 Tahapan Kegiatan */}
          <div className="space-y-2 pt-2 border-t border-slate-200">
            <span className="font-bold text-slate-800 uppercase block">Langkah-Langkah Kegiatan Layanan:</span>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">1. Tahap Awal / Pendahuluan</label>
              <textarea
                rows={2}
                value={rplForm.steps.initialStage}
                onChange={(e) => setRplForm({ ...rplForm, steps: { ...rplForm.steps, initialStage: e.target.value } })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">2. Tahap Inti (Aktivitas Siswa & Guru)</label>
              <textarea
                rows={3}
                value={rplForm.steps.coreStage}
                onChange={(e) => setRplForm({ ...rplForm, steps: { ...rplForm.steps, coreStage: e.target.value } })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-600 font-semibold mb-0.5">3. Tahap Penutupan & Refleksi</label>
              <textarea
                rows={2}
                value={rplForm.steps.closingStage}
                onChange={(e) => setRplForm({ ...rplForm, steps: { ...rplForm.steps, closingStage: e.target.value } })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>

          {/* Evaluasi */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-200">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Evaluasi Proses</label>
              <textarea
                rows={2}
                value={rplForm.evaluation.processEval}
                onChange={(e) => setRplForm({ ...rplForm, evaluation: { ...rplForm.evaluation, processEval: e.target.value } })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Evaluasi Hasil</label>
              <textarea
                rows={2}
                value={rplForm.evaluation.resultEval}
                onChange={(e) => setRplForm({ ...rplForm, evaluation: { ...rplForm.evaluation, resultEval: e.target.value } })}
                className="w-full px-3 py-1.5 border border-slate-300 rounded text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsRPLModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan & Buka Dokumen RPL
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINT MODAL: Dokumen RPL Resmi */}
      {selectedPrintRPL && (
        <Modal
          isOpen={!!selectedPrintRPL}
          onClose={() => setSelectedPrintRPL(null)}
          title="Dokumen Resmi Rencana Pelaksanaan Layanan (RPL BK)"
          maxWidth="4xl"
        >
          <div className="space-y-4">
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak RPL ke PDF / Printer</span>
              </button>
            </div>

            <div className="bg-white p-8 rounded border border-slate-200 print-page text-xs leading-relaxed">
              <OfficialKopSurat
                profile={schoolProfile}
                subTitle="RENCANA PELAKSANAAN LAYANAN BIMBINGAN DAN KONSELING (RPL BK)"
              />

              <div className="mt-4 space-y-4">
                <table className="w-full border border-slate-300 border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-bold w-44 bg-slate-50 border-r border-slate-300">Komponen Layanan</td>
                      <td className="p-2 border-r border-slate-300">{selectedPrintRPL.serviceComponent}</td>
                      <td className="p-2 font-bold w-36 bg-slate-50 border-r border-slate-300">Tahun Ajaran</td>
                      <td className="p-2 font-mono">{selectedPrintRPL.academicYear} (Sem. {selectedPrintRPL.semester})</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">Bidang Bimbingan</td>
                      <td className="p-2 border-r border-slate-300 font-semibold">{selectedPrintRPL.domain}</td>
                      <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">Sasaran / Kelas</td>
                      <td className="p-2 font-semibold">{selectedPrintRPL.targetGrade}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">Fungsi Layanan</td>
                      <td className="p-2 border-r border-slate-300">{selectedPrintRPL.serviceFunction}</td>
                      <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">Alokasi Waktu</td>
                      <td className="p-2">{selectedPrintRPL.timeAllocation}</td>
                    </tr>
                    <tr className="border-b border-slate-300">
                      <td className="p-2 font-bold bg-slate-50 border-r border-slate-300">Topik / Tema Layanan</td>
                      <td colSpan={3} className="p-2 font-extrabold text-sm text-slate-900">{selectedPrintRPL.topic}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="space-y-3 pt-1">
                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">A. Tujuan Layanan</h5>
                    <div className="pl-3 mt-1 space-y-1">
                      <p><strong>1. Tujuan Umum:</strong> {selectedPrintRPL.generalGoal}</p>
                      <p><strong>2. Tujuan Khusus:</strong></p>
                      <ul className="list-disc list-inside pl-4 space-y-0.5 text-slate-700">
                        {selectedPrintRPL.specificGoals.map((g, i) => (
                          <li key={i}>{g}</li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">B. Materi Layanan</h5>
                    <ul className="list-disc list-inside pl-7 mt-1 space-y-0.5 text-slate-700">
                      {selectedPrintRPL.materials.map((m, i) => (
                        <li key={i}>{m}</li>
                      ))}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">C. Metode, Media & Alat Bantu</h5>
                    <div className="pl-3 mt-1">
                      <p><strong>Metode & Teknik:</strong> {selectedPrintRPL.methodTechnique}</p>
                      <p><strong>Media / Alat:</strong> {selectedPrintRPL.mediaTools}</p>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">D. Langkah-Langkah Kegiatan</h5>
                    <div className="border border-slate-300 rounded mt-1 overflow-hidden">
                      <table className="w-full border-collapse">
                        <tbody>
                          <tr className="border-b border-slate-300">
                            <td className="p-2 font-bold w-40 bg-slate-50 border-r border-slate-300 align-top">
                              1. Tahap Pendahuluan (Awal)
                            </td>
                            <td className="p-2 text-slate-800 whitespace-pre-line">
                              {selectedPrintRPL.steps.initialStage}
                            </td>
                          </tr>
                          <tr className="border-b border-slate-300">
                            <td className="p-2 font-bold bg-slate-50 border-r border-slate-300 align-top">
                              2. Tahap Inti
                            </td>
                            <td className="p-2 text-slate-800 whitespace-pre-line">
                              {selectedPrintRPL.steps.coreStage}
                            </td>
                          </tr>
                          <tr>
                            <td className="p-2 font-bold bg-slate-50 border-r border-slate-300 align-top">
                              3. Tahap Penutupan
                            </td>
                            <td className="p-2 text-slate-800 whitespace-pre-line">
                              {selectedPrintRPL.steps.closingStage}
                            </td>
                          </tr>
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">E. Evaluasi Layanan</h5>
                    <div className="pl-3 mt-1">
                      <p><strong>1. Evaluasi Proses:</strong> {selectedPrintRPL.evaluation.processEval}</p>
                      <p><strong>2. Evaluasi Hasil:</strong> {selectedPrintRPL.evaluation.resultEval}</p>
                    </div>
                  </div>
                </div>

                <PrintSignatureBlock
                  profile={schoolProfile}
                  counselorName={selectedPrintRPL.counselorName}
                  counselorNip={selectedPrintRPL.counselorNip}
                />
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* MODAL: Add Prota Promes Item */}
      <Modal
        isOpen={isProtaModalOpen}
        onClose={() => setIsProtaModalOpen(false)}
        title="Tambah Butir Program Tahunan / Semester"
        subtitle="Alokasi rencana kegiatan BK per bulan."
      >
        <form onSubmit={handleSaveProta} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Topik / Rencana Kegiatan *</label>
            <input
              type="text"
              required
              value={protaForm.topic}
              onChange={(e) => setProtaForm({ ...protaForm, topic: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Komponen Layanan</label>
              <select
                value={protaForm.programType}
                onChange={(e) => setProtaForm({ ...protaForm, programType: e.target.value as ProtaPromesItem['programType'] })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Layanan Dasar">Layanan Dasar</option>
                <option value="Layanan Responsif">Layanan Responsif</option>
                <option value="Perencanaan Individual">Perencanaan Individual</option>
                <option value="Dukungan Sistem">Dukungan Sistem</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Bidang Bimbingan</label>
              <select
                value={protaForm.domain}
                onChange={(e) => setProtaForm({ ...protaForm, domain: e.target.value as CounselingDomain })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Belajar">Belajar</option>
                <option value="Pribadi">Pribadi</option>
                <option value="Sosial">Sosial</option>
                <option value="Karir">Karir</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Sasaran Kelas</label>
              <input
                type="text"
                value={protaForm.targetGrade}
                onChange={(e) => setProtaForm({ ...protaForm, targetGrade: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Estimasi Jam (JP)</label>
              <input
                type="text"
                value={protaForm.timeEstimate}
                onChange={(e) => setProtaForm({ ...protaForm, timeEstimate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          {/* Month Checkboxes */}
          <div>
            <label className="block text-slate-700 font-bold mb-1.5">Bulan Pelaksanaan di Semester:</label>
            <div className="grid grid-cols-6 gap-2 text-center">
              {[1, 2, 3, 4, 5, 6].map((m) => {
                const key = `m${m}` as keyof typeof protaForm.months;
                return (
                  <label key={m} className={`p-2 rounded border cursor-pointer ${
                    protaForm.months[key] ? 'bg-emerald-50 border-emerald-400 text-emerald-900 font-bold' : 'bg-slate-50 border-slate-200 text-slate-600'
                  }`}>
                    <input
                      type="checkbox"
                      className="hidden"
                      checked={protaForm.months[key]}
                      onChange={(e) => {
                        setProtaForm(prev => ({
                          ...prev,
                          months: { ...prev.months, [key]: e.target.checked }
                        }));
                      }}
                    />
                    <span>Bln {m}</span>
                  </label>
                );
              })}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsProtaModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan ke PROTA/PROMES
            </button>
          </div>
        </form>
      </Modal>

      {/* MODAL: Add Weekly Schedule */}
      <Modal
        isOpen={isScheduleModalOpen}
        onClose={() => setIsScheduleModalOpen(false)}
        title="Tambah Jadwal Mingguan BK"
        subtitle="Entri pembagian jam kerja bimbingan konseling."
      >
        <form onSubmit={handleSaveSchedule} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Hari Pelaksanaan *</label>
              <select
                value={scheduleForm.day}
                onChange={(e) => setScheduleForm({ ...scheduleForm, day: e.target.value as WeeklyScheduleItem['day'] })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold"
              >
                <option value="Senin">Senin</option>
                <option value="Selasa">Selasa</option>
                <option value="Rabu">Rabu</option>
                <option value="Kamis">Kamis</option>
                <option value="Jumat">Jumat</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Waktu / Pukul *</label>
              <input
                type="text"
                required
                value={scheduleForm.period}
                onChange={(e) => setScheduleForm({ ...scheduleForm, period: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="07.30 - 08.50"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Uraian Aktivitas Pelayanan *</label>
            <input
              type="text"
              required
              value={scheduleForm.activity}
              onChange={(e) => setScheduleForm({ ...scheduleForm, activity: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Contoh: Bimbingan Klasikal Kelas 7-A"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Sasaran Kelas</label>
              <input
                type="text"
                value={scheduleForm.gradeRoom}
                onChange={(e) => setScheduleForm({ ...scheduleForm, gradeRoom: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Contoh: Kelas 7-A atau Semua Kelas"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Ruangan</label>
              <input
                type="text"
                value={scheduleForm.room}
                onChange={(e) => setScheduleForm({ ...scheduleForm, room: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Ruang BK / Kelas 7-A"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsScheduleModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Jadwal
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
