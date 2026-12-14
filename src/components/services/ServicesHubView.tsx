import React, { useState, useMemo } from 'react';
import { 
  Calendar, 
  UserCheck, 
  Users, 
  GraduationCap, 
  Plus, 
  Search, 
  Filter, 
  Printer, 
  Download, 
  Edit, 
  Trash2, 
  FileText,
  Clock,
  Sparkles,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import { 
  DailyAgenda, 
  IndividualCounseling, 
  GroupCounseling, 
  ClassicalGuidance, 
  Student, 
  SchoolProfile, 
  CounselingDomain,
  CounselingStatus,
  GradeRoom
} from '../../types/bk';
import { ExcelService } from '../../utils/excelExport';
import { Modal } from '../common/Modal';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';

interface ServicesHubViewProps {
  students: Student[];
  agendas: DailyAgenda[];
  individualCounseling: IndividualCounseling[];
  groupCounseling: GroupCounseling[];
  classicalGuidance: ClassicalGuidance[];
  schoolProfile: SchoolProfile;
  activeSubTab?: 'agenda' | 'individual' | 'group' | 'classical';
  onSubTabChange?: (tab: 'agenda' | 'individual' | 'group' | 'classical') => void;
  onAddAgenda: (agenda: DailyAgenda) => void;
  onDeleteAgenda: (id: string) => void;
  onAddIndividual: (counseling: IndividualCounseling) => void;
  onUpdateIndividual: (counseling: IndividualCounseling) => void;
  onDeleteIndividual: (id: string) => void;
  onAddGroup: (counseling: GroupCounseling) => void;
  onDeleteGroup: (id: string) => void;
  onAddClassical: (guidance: ClassicalGuidance) => void;
  onDeleteClassical: (id: string) => void;
}

export const ServicesHubView: React.FC<ServicesHubViewProps> = ({
  students,
  agendas,
  individualCounseling,
  groupCounseling,
  classicalGuidance,
  schoolProfile,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onAddAgenda,
  onDeleteAgenda,
  onAddIndividual,
  onUpdateIndividual,
  onDeleteIndividual,
  onAddGroup,
  onDeleteGroup,
  onAddClassical,
  onDeleteClassical
}) => {
  const [activeTab, setActiveTab] = useState<'agenda' | 'individual' | 'group' | 'classical'>(
    propActiveSubTab || 'individual'
  );

  React.useEffect(() => {
    if (propActiveSubTab) {
      setActiveTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleTabChange = (tab: 'agenda' | 'individual' | 'group' | 'classical') => {
    setActiveTab(tab);
    onSubTabChange?.(tab);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedDomain, setSelectedDomain] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Modals
  const [isAddAgendaModal, setIsAddAgendaModal] = useState(false);
  const [isAddIndividualModal, setIsAddIndividualModal] = useState(false);
  const [indivClassFilter, setIndivClassFilter] = useState<string>('all');
  const [isAddGroupModal, setIsAddGroupModal] = useState(false);
  const [isAddClassicalModal, setIsAddClassicalModal] = useState(false);
  const [selectedPrintIndividual, setSelectedPrintIndividual] = useState<IndividualCounseling | null>(null);

  // Agenda Form
  const [agendaForm, setAgendaForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: '08.00 - 09.30 WIB',
    activityTitle: '',
    category: 'Konseling' as DailyAgenda['category'],
    participants: '',
    description: '',
    outcome: '',
    followUp: '',
    counselorName: schoolProfile.coordinatorName
  });

  // Individual Form
  const [indivForm, setIndivForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    time: '08.30 WIB',
    studentId: '',
    domain: 'Belajar' as CounselingDomain,
    problemDescription: '',
    approachTechnique: 'Konseling Realita (WDEP) & Kontrak Perilaku',
    counselOutcome: '',
    followUpPlan: '',
    status: 'Berjalan' as CounselingStatus,
    counselorName: schoolProfile.coordinatorName
  });

  // Group Form
  const [groupForm, setGroupForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    targetGrade: '' as GradeRoom,
    topic: '',
    studentIds: [] as string[],
    problemOverview: '',
    groupDynamics: '',
    actionPlan: '',
    status: 'Berjalan' as CounselingStatus,
    counselorName: schoolProfile.coordinatorName
  });

  // Classical Form
  const [classicalForm, setClassicalForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    targetGrade: '' as GradeRoom,
    periodNumber: 'Jam ke-1 s.d 2',
    topic: '',
    domain: 'Sosial' as CounselingDomain,
    method: 'Diskusi Kelompok, Problem Based Learning',
    media: 'LCD Proyektor, Video Pembelajaran, Lembar Refleksi',
    processEvaluation: 'Siswa berpartisipasi aktif dan kooperatif dalam kelompok',
    resultEvaluation: 'Siswa memahami materi dan mengimplementasikan dalam kehidupan',
    counselorName: schoolProfile.coordinatorName
  });

  // Filtered Individual Counselings
  const filteredIndividual = useMemo(() => {
    return individualCounseling
      .filter(c => {
        const matchSearch = 
          c.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.problemDescription.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.gradeRoom.toLowerCase().includes(searchQuery.toLowerCase());
        const matchDomain = selectedDomain === 'all' || c.domain === selectedDomain;
        const matchStatus = selectedStatus === 'all' || c.status === selectedStatus;
        return matchSearch && matchDomain && matchStatus;
      })
      .sort((a, b) => a.studentName.localeCompare(b.studentName, 'id'));
  }, [individualCounseling, searchQuery, selectedDomain, selectedStatus]);

  // Submit Handlers
  const handleAgendaSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agendaForm.activityTitle) return;
    onAddAgenda({
      id: 'agd-' + Date.now(),
      ...agendaForm
    });
    setIsAddAgendaModal(false);
  };

  const handleIndivSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === indivForm.studentId);
    if (!st || !indivForm.problemDescription) return;

    onAddIndividual({
      id: 'cns-' + Date.now(),
      date: indivForm.date,
      time: indivForm.time,
      studentId: st.id,
      studentName: st.name,
      gradeRoom: st.gradeRoom,
      domain: indivForm.domain,
      problemDescription: indivForm.problemDescription,
      approachTechnique: indivForm.approachTechnique,
      counselOutcome: indivForm.counselOutcome,
      followUpPlan: indivForm.followUpPlan,
      status: indivForm.status,
      counselorName: indivForm.counselorName
    });
    setIsAddIndividualModal(false);
  };

  const handleGroupSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (groupForm.studentIds.length === 0 || !groupForm.topic) return;
    const selectedNames = students
      .filter(s => groupForm.studentIds.includes(s.id))
      .map(s => s.name);

    onAddGroup({
      id: 'grp-' + Date.now(),
      date: groupForm.date,
      targetGrade: groupForm.targetGrade,
      topic: groupForm.topic,
      studentIds: groupForm.studentIds,
      studentNames: selectedNames,
      problemOverview: groupForm.problemOverview,
      groupDynamics: groupForm.groupDynamics,
      actionPlan: groupForm.actionPlan,
      status: groupForm.status,
      counselorName: groupForm.counselorName
    });
    setIsAddGroupModal(false);
  };

  const handleClassicalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!classicalForm.topic) return;

    onAddClassical({
      id: 'cls-' + Date.now(),
      ...classicalForm
    });
    setIsAddClassicalModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
          <button
            onClick={() => handleTabChange('individual')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'individual' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-4 h-4 text-emerald-600" />
            <span>Konseling Individu ({individualCounseling.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('group')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'group' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Users className="w-4 h-4 text-blue-600" />
            <span>Konseling Kelompok ({groupCounseling.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('classical')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'classical' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <GraduationCap className="w-4 h-4 text-purple-600" />
            <span>Bimbingan Klasikal ({classicalGuidance.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('agenda')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'agenda' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Calendar className="w-4 h-4 text-amber-600" />
            <span>Agenda Harian Guru BK ({agendas.length})</span>
          </button>
        </div>

        {/* Global Export for Services */}
        <div className="flex items-center gap-2">
          <button
            onClick={() => ExcelService.exportCounseling(individualCounseling, schoolProfile)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors shadow-2xs"
          >
            <Download className="w-4 h-4 text-emerald-600" />
            <span>Ekspor Excel Konseling</span>
          </button>
        </div>
      </div>

      {/* 1. Tab: Konseling Individu */}
      {activeTab === 'individual' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari siswa konseling, masalah, kelas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setIsAddIndividualModal(true)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
                >
                  <Plus className="w-4 h-4" />
                  <span>Catat Konseling Baru</span>
                </button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Bidang Layanan:</span>
                <select
                  value={selectedDomain}
                  onChange={(e) => setSelectedDomain(e.target.value)}
                  className="px-2.5 py-1 border border-slate-300 rounded-md text-xs font-medium text-slate-700 bg-white"
                >
                  <option value="all">Semua Bidang</option>
                  <option value="Pribadi">Pribadi</option>
                  <option value="Sosial">Sosial</option>
                  <option value="Belajar">Belajar</option>
                  <option value="Karir">Karir</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Status:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-2.5 py-1 border border-slate-300 rounded-md text-xs font-medium text-slate-700 bg-white"
                >
                  <option value="all">Semua Status</option>
                  <option value="Berjalan">Berjalan (Proses)</option>
                  <option value="Selesai">Selesai (Tuntas)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Individual Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                    <th className="px-4 py-3 font-semibold">Tanggal & Waktu</th>
                    <th className="px-4 py-3 font-semibold">Nama Siswa / Kelas</th>
                    <th className="px-4 py-3 font-semibold">Bidang</th>
                    <th className="px-4 py-3 font-semibold">Uraian Masalah & Solusi</th>
                    <th className="px-4 py-3 font-semibold">Tindak Lanjut</th>
                    <th className="px-4 py-3 font-semibold text-center">Status</th>
                    <th className="px-4 py-3 font-semibold text-center w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredIndividual.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                        Belum ada data konseling individu yang sesuai.
                      </td>
                    </tr>
                  ) : (
                    filteredIndividual.map((c, idx) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                          <div>{c.date}</div>
                          <div className="text-[10px] text-slate-400">{c.time || '-'}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{c.studentName}</div>
                          <div className="text-[10px] text-slate-500 font-semibold">Ruang {c.gradeRoom}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {c.domain}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <div className="font-medium text-slate-900 line-clamp-2">{c.problemDescription}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5 line-clamp-1 italic">
                            Teknik: {c.approachTechnique}
                          </div>
                        </td>
                        <td className="px-4 py-3 text-slate-700 max-w-xs line-clamp-2">{c.followUpPlan}</td>
                        <td className="px-4 py-3 text-center">
                          <span className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                            c.status === 'Selesai' 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}>
                            {c.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedPrintIndividual(c)}
                              className="p-1.5 rounded-lg text-slate-700 bg-slate-100 hover:bg-slate-200"
                              title="Cetak Lembar Konseling Resmi"
                            >
                              <Printer className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Hapus catatan konseling ${c.studentName}?`)) {
                                  onDeleteIndividual(c.id);
                                }
                              }}
                              className="p-1.5 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100"
                              title="Hapus"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. Tab: Konseling Kelompok */}
      {activeTab === 'group' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Buku Konseling Kelompok</h3>
              <p className="text-xs text-slate-500">Catatan dinamika bimbingan dan pemecahan masalah bersama antar peserta didik.</p>
            </div>
            <button
              onClick={() => setIsAddGroupModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Catat Konseling Kelompok</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {groupCounseling.length === 0 ? (
              <div className="col-span-2 bg-white p-12 text-center text-xs text-slate-400 rounded-xl border border-slate-200">
                Belum ada data konseling kelompok tercatat.
              </div>
            ) : (
              groupCounseling.map((grp) => (
                <div key={grp.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400">{grp.date} · Kelas {grp.targetGrade}</span>
                      <h4 className="text-sm font-bold text-slate-900 mt-0.5">{grp.topic}</h4>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200">
                      {grp.status}
                    </span>
                  </div>

                  <div>
                    <span className="text-xs font-semibold text-slate-700 block mb-1">Anggota Kelompok ({grp.studentNames.length} Siswa):</span>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.studentNames.map((name, i) => (
                        <span key={i} className="text-[11px] font-medium bg-slate-100 text-slate-800 px-2 py-0.5 rounded">
                          {name}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-1 text-xs">
                    <p><strong className="text-slate-700">Dinamika Kelompok:</strong> <span className="text-slate-600">{grp.groupDynamics}</span></p>
                    <p><strong className="text-slate-700">Rencana Aksi:</strong> <span className="text-slate-600">{grp.actionPlan}</span></p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Konselor: {grp.counselorName}</span>
                    <button
                      onClick={() => onDeleteGroup(grp.id)}
                      className="text-rose-600 hover:text-rose-800 text-[11px] font-medium"
                    >
                      Hapus
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 3. Tab: Bimbingan Klasikal */}
      {activeTab === 'classical' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Buku Pelaksanaan Bimbingan Klasikal</h3>
              <p className="text-xs text-slate-500">Log pemberian materi bimbingan di depan seluruh siswa ruang kelas.</p>
            </div>
            <button
              onClick={() => setIsAddClassicalModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Input Bimbingan Klasikal</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                    <th className="px-4 py-3 font-semibold">Tanggal & Jam</th>
                    <th className="px-4 py-3 font-semibold">Kelas Sasaran</th>
                    <th className="px-4 py-3 font-semibold">Materi / Topik Bimbingan</th>
                    <th className="px-4 py-3 font-semibold">Bidang</th>
                    <th className="px-4 py-3 font-semibold">Metode & Media</th>
                    <th className="px-4 py-3 font-semibold">Evaluasi Proses & Hasil</th>
                    <th className="px-4 py-3 font-semibold text-center w-20">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {classicalGuidance.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                        Belum ada pelaksanaan bimbingan klasikal tercatat.
                      </td>
                    </tr>
                  ) : (
                    classicalGuidance.map((cls, idx) => (
                      <tr key={cls.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-slate-700">
                          <div>{cls.date}</div>
                          <div className="text-[10px] text-slate-400">{cls.periodNumber}</div>
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900">Ruang {cls.targetGrade}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800 max-w-xs">{cls.topic}</td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                            {cls.domain}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-slate-600 max-w-xs">{cls.method}</td>
                        <td className="px-4 py-3 text-slate-600 max-w-xs">
                          <div><strong className="text-slate-700">Hasil:</strong> {cls.resultEvaluation}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => onDeleteClassical(cls.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. Tab: Agenda Harian Guru BK */}
      {activeTab === 'agenda' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Buku Agenda Harian Guru Bimbingan Konseling</h3>
              <p className="text-xs text-slate-500">Log terperinci seluruh aktivitas guru BK setiap hari kerja sekolah.</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => ExcelService.exportDailyAgenda(agendas, schoolProfile)}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
              >
                <Download className="w-4 h-4 text-emerald-600" />
                <span>Ekspor Agenda Excel</span>
              </button>
              <button
                onClick={() => setIsAddAgendaModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Tambah Catatan Agenda</span>
              </button>
            </div>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                    <th className="px-4 py-3 font-semibold">Tanggal & Waktu</th>
                    <th className="px-4 py-3 font-semibold">Jenis Kegiatan</th>
                    <th className="px-4 py-3 font-semibold">Nama Kegiatan / Agenda</th>
                    <th className="px-4 py-3 font-semibold">Sasaran / Partisipan</th>
                    <th className="px-4 py-3 font-semibold">Hasil & Tindak Lanjut</th>
                    <th className="px-4 py-3 font-semibold text-center w-20">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {agendas.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="px-4 py-10 text-center text-slate-400">
                        Belum ada catatan agenda harian.
                      </td>
                    </tr>
                  ) : (
                    agendas.map((a, idx) => (
                      <tr key={a.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                          <div>{a.date}</div>
                          <div className="text-[10px] text-slate-400">{a.time}</div>
                        </td>
                        <td className="px-4 py-3">
                          <span className="font-semibold text-slate-800 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                            {a.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-bold text-slate-900 max-w-xs">{a.activityTitle}</td>
                        <td className="px-4 py-3 text-slate-700">{a.participants}</td>
                        <td className="px-4 py-3 text-slate-600 max-w-xs">
                          <div><strong className="text-slate-800">Capaian:</strong> {a.outcome}</div>
                          <div className="text-[10px] text-slate-500 mt-0.5"><strong>TL:</strong> {a.followUp}</div>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => onDeleteAgenda(a.id)}
                            className="p-1.5 text-rose-600 hover:bg-rose-50 rounded"
                            title="Hapus"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Modal: Input Individual Counseling */}
      <Modal
        isOpen={isAddIndividualModal}
        onClose={() => setIsAddIndividualModal(false)}
        title="Catat Konseling Individu Baru"
        subtitle="Dokumentasi resmi sesi wawancara konseling antara guru BK dan peserta didik."
        maxWidth="3xl"
      >
        <form onSubmit={handleIndivSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal Konseling *</label>
              <input
                type="date"
                required
                value={indivForm.date}
                onChange={(e) => setIndivForm({ ...indivForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Waktu / Pukul</label>
              <input
                type="text"
                value={indivForm.time}
                onChange={(e) => setIndivForm({ ...indivForm, time: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="08.30 WIB"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Bidang Layanan *</label>
              <select
                value={indivForm.domain}
                onChange={(e) => setIndivForm({ ...indivForm, domain: e.target.value as CounselingDomain })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="Pribadi">Pribadi</option>
                <option value="Sosial">Sosial</option>
                <option value="Belajar">Belajar</option>
                <option value="Karir">Karir</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Filter Kelas</label>
              <select
                value={indivClassFilter}
                onChange={(e) => setIndivClassFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="all">Semua Kelas</option>
                {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                  <option key={grade} value={grade}>Kelas {grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nama Siswa Konseli *</label>
              <select
                required
                value={indivForm.studentId}
                onChange={(e) => setIndivForm({ ...indivForm, studentId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="">-- Pilih Siswa Konseli --</option>
                {students
                  .filter(s => indivClassFilter === 'all' || s.gradeRoom === indivClassFilter)
                  .sort((a, b) => a.name.localeCompare(b.name, 'id'))
                  .map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.gradeRoom}) - NIS: {s.nis}</option>
                  ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Uraian Permasalahan / Keluhan *</label>
            <textarea
              required
              rows={3}
              value={indivForm.problemDescription}
              onChange={(e) => setIndivForm({ ...indivForm, problemDescription: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Jelaskan secara objektif latar belakang dan keluhan yang dialami siswa..."
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Pendekatan & Teknik Konseling</label>
            <input
              type="text"
              value={indivForm.approachTechnique}
              onChange={(e) => setIndivForm({ ...indivForm, approachTechnique: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Contoh: Rational Emotive Behavior Therapy (REBT), Kontrak Perilaku, Desensitisasi"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Hasil Konseling / Solusi Disepakati</label>
              <textarea
                rows={2}
                value={indivForm.counselOutcome}
                onChange={(e) => setIndivForm({ ...indivForm, counselOutcome: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Rangkuman komitmen perubahan diri yang disepakati siswa..."
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Rencana Tindak Lanjut (Follow-Up)</label>
              <textarea
                rows={2}
                value={indivForm.followUpPlan}
                onChange={(e) => setIndivForm({ ...indivForm, followUpPlan: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Monitoring kepatuhan, koordinasi wali kelas/orang tua..."
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Status Penanganan</label>
              <select
                value={indivForm.status}
                onChange={(e) => setIndivForm({ ...indivForm, status: e.target.value as CounselingStatus })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="Berjalan">Berjalan (Perlu Sesi Lanjutan)</option>
                <option value="Selesai">Selesai (Kasus Tuntas)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nama Guru BK / Konselor</label>
              <input
                type="text"
                value={indivForm.counselorName}
                onChange={(e) => setIndivForm({ ...indivForm, counselorName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddIndividualModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Konseling Individu
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Input Agenda Harian */}
      <Modal
        isOpen={isAddAgendaModal}
        onClose={() => setIsAddAgendaModal(false)}
        title="Tambah Catatan Agenda Harian Guru BK"
        subtitle="Log operasional bimbingan konseling harian."
      >
        <form onSubmit={handleAgendaSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal *</label>
              <input
                type="date"
                required
                value={agendaForm.date}
                onChange={(e) => setAgendaForm({ ...agendaForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Waktu Pelaksanaan</label>
              <input
                type="text"
                value={agendaForm.time}
                onChange={(e) => setAgendaForm({ ...agendaForm, time: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Kategori Kegiatan *</label>
            <select
              value={agendaForm.category}
              onChange={(e) => setAgendaForm({ ...agendaForm, category: e.target.value as DailyAgenda['category'] })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            >
              <option value="Konseling">Konseling Individu / Kelompok</option>
              <option value="Bimbingan">Bimbingan Klasikal</option>
              <option value="Home Visit">Home Visit / Kunjungan Rumah</option>
              <option value="Koordinasi">Koordinasi Orang Tua / Wali Kelas</option>
              <option value="Konferensi Kasus">Konferensi Kasus Terpadu</option>
              <option value="Administrasi">Administrasi & Rekapitulasi</option>
            </select>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Nama Kegiatan / Agenda *</label>
            <input
              type="text"
              required
              value={agendaForm.activityTitle}
              onChange={(e) => setAgendaForm({ ...agendaForm, activityTitle: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              placeholder="Contoh: Bimbingan Karir Kelas 9 atau Mediasi Siswa"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Sasaran / Partisipan</label>
            <input
              type="text"
              value={agendaForm.participants}
              onChange={(e) => setAgendaForm({ ...agendaForm, participants: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Contoh: Siswa Kelas 7-A atau Orang Tua Bima"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Deskripsi Singkat Kegiatan</label>
            <textarea
              rows={2}
              value={agendaForm.description}
              onChange={(e) => setAgendaForm({ ...agendaForm, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Hasil / Capaian</label>
              <input
                type="text"
                value={agendaForm.outcome}
                onChange={(e) => setAgendaForm({ ...agendaForm, outcome: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Rencana Tindak Lanjut</label>
              <input
                type="text"
                value={agendaForm.followUp}
                onChange={(e) => setAgendaForm({ ...agendaForm, followUp: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddAgendaModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan ke Buku Agenda
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Input Konseling Kelompok */}
      <Modal
        isOpen={isAddGroupModal}
        onClose={() => setIsAddGroupModal(false)}
        title="Catat Konseling Kelompok Baru"
        subtitle="Layanan konseling dengan beberapa siswa yang menghadapi topik/dinamika serumpun."
      >
        <form onSubmit={handleGroupSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal *</label>
              <input
                type="date"
                required
                value={groupForm.date}
                onChange={(e) => setGroupForm({ ...groupForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Ruang / Kelas Target *</label>
              <select
                value={groupForm.targetGrade}
                onChange={(e) => setGroupForm({ ...groupForm, targetGrade: e.target.value as GradeRoom })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Topik / Tema Diskusi Kelompok *</label>
            <input
              type="text"
              required
              value={groupForm.topic}
              onChange={(e) => setGroupForm({ ...groupForm, topic: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              placeholder="Contoh: Resolusi Konflik Pergaulan Sebaya dan Disiplin Masuk Kelas"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Pilih Anggota Siswa (Multi-Pilih) *</label>
            <div className="border border-slate-300 rounded-lg p-2 max-h-36 overflow-y-auto space-y-1 bg-slate-50">
              {students.map(s => {
                const isChecked = groupForm.studentIds.includes(s.id);
                return (
                  <label key={s.id} className="flex items-center gap-2 p-1 hover:bg-white rounded cursor-pointer">
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={(e) => {
                        if (e.target.checked) {
                          setGroupForm(prev => ({ ...prev, studentIds: [...prev.studentIds, s.id] }));
                        } else {
                          setGroupForm(prev => ({ ...prev, studentIds: prev.studentIds.filter(id => id !== s.id) }));
                        }
                      }}
                      className="rounded text-blue-600"
                    />
                    <span className="font-medium text-slate-800">{s.name} ({s.gradeRoom})</span>
                  </label>
                );
              })}
            </div>
            <span className="text-[10px] text-slate-400 mt-1 block">
              {groupForm.studentIds.length} siswa dipilih sebagai peserta konseling kelompok.
            </span>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Uraian Dinamika Kelompok</label>
            <textarea
              rows={2}
              value={groupForm.groupDynamics}
              onChange={(e) => setGroupForm({ ...groupForm, groupDynamics: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Bagaimana interaksi antar anggota selama proses konseling..."
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Rencana Aksi / Kesepakatan Bersama</label>
            <textarea
              rows={2}
              value={groupForm.actionPlan}
              onChange={(e) => setGroupForm({ ...groupForm, actionPlan: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Komitmen yang dibuat oleh kelompok..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddGroupModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Konseling Kelompok
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Input Bimbingan Klasikal */}
      <Modal
        isOpen={isAddClassicalModal}
        onClose={() => setIsAddClassicalModal(false)}
        title="Input Catatan Bimbingan Klasikal"
        subtitle="Layanan bimbingan tatap muka di ruang kelas."
      >
        <form onSubmit={handleClassicalSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal *</label>
              <input
                type="date"
                required
                value={classicalForm.date}
                onChange={(e) => setClassicalForm({ ...classicalForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Kelas Sasaran *</label>
              <select
                value={classicalForm.targetGrade}
                onChange={(e) => setClassicalForm({ ...classicalForm, targetGrade: e.target.value as GradeRoom })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Bidang Bimbingan</label>
              <select
                value={classicalForm.domain}
                onChange={(e) => setClassicalForm({ ...classicalForm, domain: e.target.value as CounselingDomain })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Sosial">Sosial</option>
                <option value="Belajar">Belajar</option>
                <option value="Pribadi">Pribadi</option>
                <option value="Karir">Karir</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Materi / Topik Bimbingan *</label>
            <input
              type="text"
              required
              value={classicalForm.topic}
              onChange={(e) => setClassicalForm({ ...classicalForm, topic: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              placeholder="Contoh: Etika Bermedia Sosial dan Pencegahan Cyberbullying"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Metode Bimbingan</label>
              <input
                type="text"
                value={classicalForm.method}
                onChange={(e) => setClassicalForm({ ...classicalForm, method: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Media / Alat Bantu</label>
              <input
                type="text"
                value={classicalForm.media}
                onChange={(e) => setClassicalForm({ ...classicalForm, media: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Evaluasi Hasil Bimbingan</label>
            <textarea
              rows={2}
              value={classicalForm.resultEvaluation}
              onChange={(e) => setClassicalForm({ ...classicalForm, resultEvaluation: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Pemahaman siswa dan komitmen tindakan yang dihasilkan..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddClassicalModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Bimbingan Klasikal
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal Print: Lembar Konseling Individu Resmi */}
      {selectedPrintIndividual && (
        <Modal
          isOpen={!!selectedPrintIndividual}
          onClose={() => setSelectedPrintIndividual(null)}
          title="Lembar Konseling Individu Resmi"
          maxWidth="4xl"
        >
          <div className="space-y-4">
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak / Cetak PDF</span>
              </button>
            </div>

            <div className="bg-white p-8 rounded border border-slate-200 print-page text-xs">
              <OfficialKopSurat
                profile={schoolProfile}
                subTitle="LEMBAR DOKUMENTASI KONSELING INDIVIDU"
              />

              <div className="mt-4 space-y-4">
                <table className="w-full border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="py-1.5 font-semibold text-slate-600 w-36">Nama Siswa</td>
                      <td className="py-1.5 font-bold text-slate-900">: {selectedPrintIndividual.studentName}</td>
                      <td className="py-1.5 font-semibold text-slate-600 w-36">Hari / Tanggal</td>
                      <td className="py-1.5 text-slate-900">: {selectedPrintIndividual.date}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-1.5 font-semibold text-slate-600">Kelas / Ruang</td>
                      <td className="py-1.5 font-semibold text-slate-900">: Ruang {selectedPrintIndividual.gradeRoom}</td>
                      <td className="py-1.5 font-semibold text-slate-600">Waktu Pelaksanaan</td>
                      <td className="py-1.5 text-slate-900">: {selectedPrintIndividual.time || '-'}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-1.5 font-semibold text-slate-600">Bidang Masalah</td>
                      <td className="py-1.5 text-slate-900">: {selectedPrintIndividual.domain}</td>
                      <td className="py-1.5 font-semibold text-slate-600">Status Konseling</td>
                      <td className="py-1.5 font-bold text-slate-900">: {selectedPrintIndividual.status}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="space-y-3 pt-2">
                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">1. Deskripsi Permasalahan Siswa</h5>
                    <p className="mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded leading-relaxed text-slate-800">
                      {selectedPrintIndividual.problemDescription}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">2. Pendekatan / Teknik Konseling yang Diterapkan</h5>
                    <p className="mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded leading-relaxed text-slate-800">
                      {selectedPrintIndividual.approachTechnique}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">3. Hasil Konseling & Komitmen Siswa</h5>
                    <p className="mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded leading-relaxed text-slate-800">
                      {selectedPrintIndividual.counselOutcome}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 uppercase">4. Rencana Tindak Lanjut (Follow-Up)</h5>
                    <p className="mt-1 p-2.5 bg-slate-50 border border-slate-200 rounded leading-relaxed text-slate-800">
                      {selectedPrintIndividual.followUpPlan}
                    </p>
                  </div>
                </div>

                <PrintSignatureBlock
                  profile={schoolProfile}
                  counselorName={selectedPrintIndividual.counselorName}
                  includeHomeroom={true}
                  homeroomName={students.find(s => s.id === selectedPrintIndividual.studentId)?.homeroomTeacher}
                  homeroomNip={students.find(s => s.id === selectedPrintIndividual.studentId)?.homeroomTeacherNip}
                />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
