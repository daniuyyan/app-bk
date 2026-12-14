import React, { useState, useMemo } from 'react';
import { 
  AlertTriangle, 
  Mail, 
  Home, 
  BookOpen, 
  Plus, 
  Search, 
  Filter, 
  Printer, 
  Download, 
  CheckCircle2, 
  Camera, 
  Clock, 
  UserCheck, 
  Trash2,
  Eye,
  FileText
} from 'lucide-react';
import { 
  CaseRecord, 
  CallNotice, 
  HomeVisit, 
  GuestConsultation, 
  Student, 
  SchoolProfile, 
  CaseCategory, 
  CaseSeverity, 
  CaseStatus,
  GradeRoom 
} from '../../types/bk';
import { ExcelService } from '../../utils/excelExport';
import { Modal } from '../common/Modal';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';

interface CasesHubViewProps {
  students: Student[];
  cases: CaseRecord[];
  callNotices: CallNotice[];
  homeVisits: HomeVisit[];
  guestConsultations: GuestConsultation[];
  schoolProfile: SchoolProfile;
  activeSubTab?: 'cases' | 'notices' | 'homevisit' | 'guestbook';
  onSubTabChange?: (tab: 'cases' | 'notices' | 'homevisit' | 'guestbook') => void;
  onAddCase: (c: CaseRecord) => void;
  onUpdateCase: (c: CaseRecord) => void;
  onDeleteCase: (id: string) => void;
  onAddCallNotice: (n: CallNotice) => void;
  onUpdateCallNotice: (n: CallNotice) => void;
  onDeleteCallNotice: (id: string) => void;
  onAddHomeVisit: (hv: HomeVisit) => void;
  onDeleteHomeVisit: (id: string) => void;
  onAddGuestConsultation: (g: GuestConsultation) => void;
  onDeleteGuestConsultation: (id: string) => void;
}

export const CasesHubView: React.FC<CasesHubViewProps> = ({
  students,
  cases,
  callNotices,
  homeVisits,
  guestConsultations,
  schoolProfile,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onAddCase,
  onUpdateCase,
  onDeleteCase,
  onAddCallNotice,
  onUpdateCallNotice,
  onDeleteCallNotice,
  onAddHomeVisit,
  onDeleteHomeVisit,
  onAddGuestConsultation,
  onDeleteGuestConsultation
}) => {
  const [activeTab, setActiveTab] = useState<'cases' | 'notices' | 'homevisit' | 'guestbook'>(
    propActiveSubTab || 'cases'
  );

  React.useEffect(() => {
    if (propActiveSubTab) {
      setActiveTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleTabChange = (tab: 'cases' | 'notices' | 'homevisit' | 'guestbook') => {
    setActiveTab(tab);
    onSubTabChange?.(tab);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');

  // Modals
  const [isAddCaseModal, setIsAddCaseModal] = useState(false);
  const [caseClassFilter, setCaseClassFilter] = useState<string>('all');
  const [isAddNoticeModal, setIsAddNoticeModal] = useState(false);
  const [isAddHomeVisitModal, setIsAddHomeVisitModal] = useState(false);
  const [isAddGuestModal, setIsAddGuestModal] = useState(false);

  // Selected for Print
  const [selectedPrintNotice, setSelectedPrintNotice] = useState<CallNotice | null>(null);
  const [selectedPrintHomeVisit, setSelectedPrintHomeVisit] = useState<HomeVisit | null>(null);

  // Form State: Case
  const [caseForm, setCaseForm] = useState({
    caseNumber: `0${cases.length + 1}/KS/SMPN2/X/${new Date().getFullYear()}`,
    date: new Date().toISOString().slice(0, 10),
    studentId: '',
    category: 'Bolos' as CaseCategory,
    severity: 'Sedang' as CaseSeverity,
    description: '',
    chronology: '',
    handlingSteps: '1. Pemanggilan siswa\n2. Konseling individual\n3. Koordinasi wali kelas',
    status: 'Proses' as CaseStatus,
    reportedBy: 'Wali Kelas',
    counselorName: schoolProfile.coordinatorName
  });

  // Form State: Call Notice
  const [noticeForm, setNoticeForm] = useState({
    noticeNumber: `421.3 / 0${callNotices.length + 80} / SMPN2 / BK / ${new Date().getFullYear()}`,
    date: new Date().toISOString().slice(0, 10),
    studentId: '',
    callRound: 1 as 1 | 2 | 3,
    scheduledDate: new Date(Date.now() + 86400000 * 2).toISOString().slice(0, 10),
    scheduledTime: '08.30 WIB - Selesai',
    location: 'Ruang Bimbingan dan Konseling SMP Negeri 2',
    reason: 'Pembinaan kedisiplinan dan evaluasi perkembangan belajar putra/putri di sekolah.'
  });

  // Form State: Home Visit
  const [homeVisitForm, setHomeVisitForm] = useState({
    letterNumber: `421.3 / HV-0${homeVisits.length + 15} / SMPN2 / ${new Date().getFullYear()}`,
    date: new Date().toISOString().slice(0, 10),
    studentId: '',
    visitedAddress: '',
    personsMet: 'Ibu Kandung Siswa',
    problemBackground: '',
    fieldFindings: '',
    agreementSolution: '',
    photoProofUrl: '',
    status: 'Selesai' as 'Selesai' | 'Tindak Lanjut',
    counselorName: schoolProfile.coordinatorName,
    homeroomTeacherName: ''
  });

  // Form State: Guest Consultation
  const [guestForm, setGuestForm] = useState({
    date: new Date().toISOString().slice(0, 10),
    guestName: '',
    guestRole: 'Orang Tua Siswa' as GuestConsultation['guestRole'],
    phone: '',
    studentId: '',
    purpose: '',
    consultationResult: '',
    followUp: '',
    counselorName: schoolProfile.coordinatorName
  });

  // Handlers
  const handleCaseSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === caseForm.studentId);
    if (!st || !caseForm.description) return;

    onAddCase({
      id: 'cas-' + Date.now(),
      caseNumber: caseForm.caseNumber,
      date: caseForm.date,
      studentId: st.id,
      studentName: st.name,
      gradeRoom: st.gradeRoom,
      category: caseForm.category,
      severity: caseForm.severity,
      description: caseForm.description,
      chronology: caseForm.chronology,
      handlingSteps: caseForm.handlingSteps,
      status: caseForm.status,
      reportedBy: caseForm.reportedBy,
      counselorName: caseForm.counselorName
    });
    setIsAddCaseModal(false);
  };

  const handleNoticeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === noticeForm.studentId);
    if (!st) return;

    const newNotice: CallNotice = {
      id: 'cln-' + Date.now(),
      noticeNumber: noticeForm.noticeNumber,
      date: noticeForm.date,
      studentId: st.id,
      studentName: st.name,
      gradeRoom: st.gradeRoom,
      parentName: st.parentName || 'Orang Tua / Wali Siswa',
      callRound: noticeForm.callRound,
      scheduledDate: noticeForm.scheduledDate,
      scheduledTime: noticeForm.scheduledTime,
      location: noticeForm.location,
      reason: noticeForm.reason,
      status: 'Terkirim',
      homeroomTeacherNip: st.homeroomTeacherNip
    };

    onAddCallNotice(newNotice);
    setIsAddNoticeModal(false);
    setSelectedPrintNotice(newNotice); // immediately prompt print preview
  };

  const handleHomeVisitPhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setHomeVisitForm(prev => ({ ...prev, photoProofUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleHomeVisitSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === homeVisitForm.studentId);
    if (!st) return;

    const newHV: HomeVisit = {
      id: 'hmv-' + Date.now(),
      letterNumber: homeVisitForm.letterNumber,
      date: homeVisitForm.date,
      studentId: st.id,
      studentName: st.name,
      gradeRoom: st.gradeRoom,
      visitedAddress: homeVisitForm.visitedAddress || st.address,
      personsMet: homeVisitForm.personsMet,
      problemBackground: homeVisitForm.problemBackground,
      fieldFindings: homeVisitForm.fieldFindings,
      agreementSolution: homeVisitForm.agreementSolution,
      photoProofUrl: homeVisitForm.photoProofUrl,
      status: homeVisitForm.status,
      counselorName: homeVisitForm.counselorName,
      homeroomTeacherName: homeVisitForm.homeroomTeacherName || st.homeroomTeacher,
      homeroomTeacherNip: st.homeroomTeacherNip
    };

    onAddHomeVisit(newHV);
    setIsAddHomeVisitModal(false);
    setSelectedPrintHomeVisit(newHV);
  };

  const handleGuestSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!guestForm.guestName || !guestForm.purpose) return;
    const st = students.find(s => s.id === guestForm.studentId);

    onAddGuestConsultation({
      id: 'gst-' + Date.now(),
      date: guestForm.date,
      guestName: guestForm.guestName,
      guestRole: guestForm.guestRole,
      phone: guestForm.phone,
      studentId: st?.id,
      studentName: st?.name,
      purpose: guestForm.purpose,
      consultationResult: guestForm.consultationResult,
      followUp: guestForm.followUp,
      counselorName: guestForm.counselorName
    });
    setIsAddGuestModal(false);
  };

  // Filtered cases
  const filteredCases = useMemo(() => {
    return cases
      .filter(c => {
        const matchSearch = 
          c.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.caseNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
          c.gradeRoom.toLowerCase().includes(searchQuery.toLowerCase());
        const matchCategory = selectedCategory === 'all' || c.category === selectedCategory;
        const matchStatus = selectedStatus === 'all' || c.status === selectedStatus;
        return matchSearch && matchCategory && matchStatus;
      })
      .sort((a, b) => a.studentName.localeCompare(b.studentName, 'id'));
  }, [cases, searchQuery, selectedCategory, selectedStatus]);

  return (
    <div className="space-y-6">
      {/* Sub Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl">
          <button
            onClick={() => handleTabChange('cases')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'cases' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <AlertTriangle className="w-4 h-4 text-amber-600" />
            <span>Buku Kasus Siswa ({cases.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('notices')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'notices' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mail className="w-4 h-4 text-emerald-600" />
            <span>Surat Panggilan Ortu ({callNotices.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('homevisit')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'homevisit' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Home className="w-4 h-4 text-blue-600" />
            <span>Kunjungan Rumah / Home Visit ({homeVisits.length})</span>
          </button>
          <button
            onClick={() => handleTabChange('guestbook')}
            className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-semibold transition-all ${
              activeTab === 'guestbook' ? 'bg-white text-slate-900 shadow-xs' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4 text-purple-600" />
            <span>Buku Tamu / Konsultasi ({guestConsultations.length})</span>
          </button>
        </div>

        {/* Global Export Cases */}
        <button
          onClick={() => ExcelService.exportCases(cases, schoolProfile)}
          className="flex items-center gap-1.5 px-3 py-2 bg-white hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold border border-slate-300 transition-colors shadow-2xs"
        >
          <Download className="w-4 h-4 text-emerald-600" />
          <span>Ekspor Buku Kasus Excel</span>
        </button>
      </div>

      {/* 1. Tab: Buku Kasus */}
      {activeTab === 'cases' && (
        <div className="space-y-4">
          <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="relative flex-1 min-w-[240px]">
                <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Cari nomor kasus, nama siswa, kronologi, kelas..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg bg-white"
                />
              </div>

              <button
                onClick={() => setIsAddCaseModal(true)}
                className="flex items-center gap-1.5 px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg text-xs font-semibold shadow-xs"
              >
                <Plus className="w-4 h-4" />
                <span>Catat Kasus Baru</span>
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs">
              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Kategori Kasus:</span>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-2.5 py-1 border border-slate-300 rounded-md text-xs font-medium text-slate-700 bg-white"
                >
                  <option value="all">Semua Kategori</option>
                  <option value="Bolos">Bolos</option>
                  <option value="Terlambat">Terlambat</option>
                  <option value="Merokok/Vape">Merokok / Vape</option>
                  <option value="Perundungan/Bullying">Perundungan / Bullying</option>
                  <option value="Berkelahi">Berkelahi</option>
                  <option value="Handphone/Game">Handphone / Game</option>
                  <option value="Penurunan Nilai">Penurunan Nilai</option>
                  <option value="Kedisiplinan">Kedisiplinan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-slate-500 font-medium">Status Penanganan:</span>
                <select
                  value={selectedStatus}
                  onChange={(e) => setSelectedStatus(e.target.value)}
                  className="px-2.5 py-1 border border-slate-300 rounded-md text-xs font-medium text-slate-700 bg-white"
                >
                  <option value="all">Semua Status</option>
                  <option value="Proses">Dalam Proses</option>
                  <option value="Selesai">Tuntas / Selesai</option>
                  <option value="Alih Tangan Kasus">Alih Tangan Kasus (Referral)</option>
                </select>
              </div>
            </div>
          </div>

          {/* Cases Table */}
          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                    <th className="px-4 py-3 font-semibold">No Kasus / Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Nama Siswa / Kelas</th>
                    <th className="px-4 py-3 font-semibold">Kategori & Tingkat</th>
                    <th className="px-4 py-3 font-semibold">Uraian & Kronologi</th>
                    <th className="px-4 py-3 font-semibold">Langkah Penanganan</th>
                    <th className="px-4 py-3 font-semibold text-center">Status</th>
                    <th className="px-4 py-3 font-semibold text-center w-28">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredCases.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                        Tidak ada catatan kasus yang sesuai filter.
                      </td>
                    </tr>
                  ) : (
                    filteredCases.map((c, idx) => (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                          <div className="font-bold text-slate-900">{c.caseNumber}</div>
                          <div className="text-[10px] text-slate-400">{c.date}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{c.studentName}</div>
                          <div className="text-[10px] text-slate-500 font-semibold">Ruang {c.gradeRoom}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800">{c.category}</div>
                          <span className={`text-[10px] font-semibold px-1.5 py-0.2 rounded inline-block mt-0.5 ${
                            c.severity === 'Berat' ? 'bg-rose-50 text-rose-700' :
                            c.severity === 'Sedang' ? 'bg-amber-50 text-amber-700' :
                            'bg-slate-100 text-slate-600'
                          }`}>
                            Tingkat: {c.severity}
                          </span>
                        </td>
                        <td className="px-4 py-3 max-w-xs">
                          <div className="font-medium text-slate-900 line-clamp-2">{c.description}</div>
                          <div className="text-[10px] text-slate-400 mt-0.5 line-clamp-1 italic">
                            Pelapor: {c.reportedBy}
                          </div>
                        </td>
                        <td className="px-4 py-3 max-w-xs whitespace-pre-line text-slate-600 line-clamp-2">
                          {c.handlingSteps}
                        </td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => {
                              const newStatus: CaseStatus = c.status === 'Proses' ? 'Selesai' : 'Proses';
                              onUpdateCase({ ...c, status: newStatus, resolutionDate: newStatus === 'Selesai' ? new Date().toISOString().slice(0, 10) : undefined });
                            }}
                            className={`px-2.5 py-1 rounded text-[11px] font-semibold border transition-all ${
                              c.status === 'Selesai'
                                ? 'bg-emerald-50 text-emerald-800 border-emerald-200 hover:bg-emerald-100'
                                : 'bg-amber-50 text-amber-800 border-amber-200 hover:bg-amber-100'
                            }`}
                            title="Klik untuk ubah status Proses / Selesai"
                          >
                            {c.status}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => {
                                // Fast create call notice for this student
                                setNoticeForm(prev => ({ ...prev, studentId: c.studentId, reason: `Tindak lanjut penanganan kasus ${c.category} (${c.caseNumber}).` }));
                                setIsAddNoticeModal(true);
                              }}
                              className="p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100"
                              title="Terbitkan Surat Panggilan Orang Tua"
                            >
                              <Mail className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => {
                                if (confirm(`Hapus kasus ${c.caseNumber}?`)) {
                                  onDeleteCase(c.id);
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

      {/* 2. Tab: Buku Panggilan Siswa & Orang Tua */}
      {activeTab === 'notices' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Buku Register Surat Panggilan Orang Tua / Wali</h3>
              <p className="text-xs text-slate-500">
                Penerbitan surat pemanggilan resmi ber-KOP SMP Negeri 2 dengan generator cetak PDF otomatis.
              </p>
            </div>
            <button
              onClick={() => setIsAddNoticeModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Buat Surat Panggilan Baru</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                    <th className="px-4 py-3 font-semibold">Nomor Surat / Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Siswa & Kelas</th>
                    <th className="px-4 py-3 font-semibold">Nama Orang Tua</th>
                    <th className="px-4 py-3 font-semibold text-center">Panggilan Ke-</th>
                    <th className="px-4 py-3 font-semibold">Jadwal Kehadiran</th>
                    <th className="px-4 py-3 font-semibold">Alasan Pemanggilan</th>
                    <th className="px-4 py-3 font-semibold text-center">Status</th>
                    <th className="px-4 py-3 font-semibold text-center w-28">Cetak PDF</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {callNotices.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="px-4 py-10 text-center text-slate-400">
                        Belum ada surat pemanggilan orang tua diterbitkan.
                      </td>
                    </tr>
                  ) : (
                    callNotices.map((n, idx) => (
                      <tr key={n.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-slate-700 whitespace-nowrap">
                          <div className="font-semibold text-slate-900">{n.noticeNumber}</div>
                          <div className="text-[10px] text-slate-400">{n.date}</div>
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{n.studentName}</div>
                          <div className="text-[10px] text-slate-500 font-semibold">Ruang {n.gradeRoom}</div>
                        </td>
                        <td className="px-4 py-3 text-slate-800 font-medium">{n.parentName}</td>
                        <td className="px-4 py-3 text-center">
                          <span className="font-mono font-bold text-amber-800 bg-amber-50 border border-amber-200 px-2 py-0.5 rounded">
                            #{n.callRound}
                          </span>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-700">
                          <div>{n.scheduledDate}</div>
                          <div className="text-[10px] text-slate-400">{n.scheduledTime}</div>
                        </td>
                        <td className="px-4 py-3 max-w-xs text-slate-700 line-clamp-2">{n.reason}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => {
                              const nextStatus = n.status === 'Terkirim' ? 'Hadir' : 'Terkirim';
                              onUpdateCallNotice({ ...n, status: nextStatus });
                            }}
                            className={`px-2 py-0.5 rounded text-[11px] font-semibold border ${
                              n.status === 'Hadir'
                                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                            title="Klik untuk tandai Hadir"
                          >
                            {n.status}
                          </button>
                        </td>
                        <td className="px-4 py-3 text-center">
                          <div className="flex items-center justify-center gap-1.5">
                            <button
                              onClick={() => setSelectedPrintNotice(n)}
                              className="flex items-center gap-1 px-2.5 py-1 bg-slate-900 hover:bg-slate-800 text-white rounded text-[11px] font-semibold"
                              title="Cetak Surat Panggilan Lengkap Kop SMPN 2"
                            >
                              <Printer className="w-3.5 h-3.5" />
                              <span>Cetak</span>
                            </button>
                            <button
                              onClick={() => onDeleteCallNotice(n.id)}
                              className="p-1 text-rose-600 hover:bg-rose-50 rounded"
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

      {/* 3. Tab: Buku Kunjungan Rumah (Home Visit) */}
      {activeTab === 'homevisit' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Buku Kunjungan Rumah (Home Visit)</h3>
              <p className="text-xs text-slate-500">
                Dokumentasi lapangan, berita acara kunjungan ke tempat tinggal peserta didik, dan unggah foto bukti.
              </p>
            </div>
            <button
              onClick={() => setIsAddHomeVisitModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Input Hasil Home Visit</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {homeVisits.length === 0 ? (
              <div className="col-span-2 bg-white p-12 text-center text-xs text-slate-400 rounded-xl border border-slate-200">
                Belum ada data kunjungan rumah tercatat.
              </div>
            ) : (
              homeVisits.map((hv) => (
                <div key={hv.id} className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-mono text-slate-400">{hv.letterNumber} · {hv.date}</span>
                      <h4 className="text-sm font-bold text-slate-900 mt-0.5">
                        {hv.studentName} (Ruang {hv.gradeRoom})
                      </h4>
                    </div>
                    <span className="text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {hv.status}
                    </span>
                  </div>

                  {/* Photo Proof Preview if available */}
                  {hv.photoProofUrl && (
                    <div className="w-full h-36 rounded-lg overflow-hidden border border-slate-200 bg-slate-50">
                      <img src={hv.photoProofUrl} alt="Dokumentasi Home Visit" className="w-full h-full object-cover" />
                    </div>
                  )}

                  <div className="text-xs space-y-1.5">
                    <p><strong className="text-slate-700">Alamat Dikunjungi:</strong> <span className="text-slate-600">{hv.visitedAddress}</span></p>
                    <p><strong className="text-slate-700">Ditemui Oleh:</strong> <span className="text-slate-600">{hv.personsMet}</span></p>
                    <p><strong className="text-slate-700">Temuan Lapangan:</strong> <span className="text-slate-600">{hv.fieldFindings}</span></p>
                    <p><strong className="text-slate-700">Solusi / Kesepakatan:</strong> <span className="text-slate-600">{hv.agreementSolution}</span></p>
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                    <span>Petugas: {hv.counselorName}</span>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => setSelectedPrintHomeVisit(hv)}
                        className="flex items-center gap-1 text-slate-800 hover:text-emerald-700 font-semibold"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Cetak Berita Acara</span>
                      </button>
                      <button
                        onClick={() => onDeleteHomeVisit(hv.id)}
                        className="text-rose-600 hover:text-rose-800 text-[11px]"
                      >
                        Hapus
                      </button>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* 4. Tab: Buku Tamu / Konsultasi */}
      {activeTab === 'guestbook' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Buku Tamu & Konsultasi Ruang BK</h3>
              <p className="text-xs text-slate-500">Catatan kunjungan tamu, orang tua siswa, guru mapel, dan pihak eksternal.</p>
            </div>
            <button
              onClick={() => setIsAddGuestModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg text-xs font-semibold shadow-xs"
            >
              <Plus className="w-4 h-4" />
              <span>Input Tamu Konsultasi</span>
            </button>
          </div>

          <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead className="bg-slate-100 text-slate-700 border-b border-slate-200">
                  <tr>
                    <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                    <th className="px-4 py-3 font-semibold">Tanggal</th>
                    <th className="px-4 py-3 font-semibold">Nama Tamu & Peran</th>
                    <th className="px-4 py-3 font-semibold">No HP / Kontak</th>
                    <th className="px-4 py-3 font-semibold">Siswa Terkait</th>
                    <th className="px-4 py-3 font-semibold">Maksud / Keperluan</th>
                    <th className="px-4 py-3 font-semibold">Hasil Konsultasi</th>
                    <th className="px-4 py-3 font-semibold text-center w-20">Aksi</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {guestConsultations.length === 0 ? (
                    <tr>
                      <td colSpan={8} className="px-4 py-10 text-center text-slate-400">
                        Belum ada tamu atau konsultasi tercatat.
                      </td>
                    </tr>
                  ) : (
                    guestConsultations.map((g, idx) => (
                      <tr key={g.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                        <td className="px-4 py-3 font-mono text-slate-700">{g.date}</td>
                        <td className="px-4 py-3">
                          <div className="font-bold text-slate-900">{g.guestName}</div>
                          <div className="text-[10px] text-slate-500 font-medium">{g.guestRole}</div>
                        </td>
                        <td className="px-4 py-3 font-mono text-slate-600">{g.phone || '-'}</td>
                        <td className="px-4 py-3 font-semibold text-slate-800">{g.studentName || '-'}</td>
                        <td className="px-4 py-3 max-w-xs text-slate-700">{g.purpose}</td>
                        <td className="px-4 py-3 max-w-xs text-slate-700">{g.consultationResult}</td>
                        <td className="px-4 py-3 text-center">
                          <button
                            onClick={() => onDeleteGuestConsultation(g.id)}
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

      {/* Modal: Add Case */}
      <Modal
        isOpen={isAddCaseModal}
        onClose={() => setIsAddCaseModal(false)}
        title="Catat Kasus Siswa Baru"
        subtitle="Entri buku register kasus ketertiban dan permasalahan peserta didik."
        maxWidth="3xl"
      >
        <form onSubmit={handleCaseSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nomor Registrasi Kasus *</label>
              <input
                type="text"
                required
                value={caseForm.caseNumber}
                onChange={(e) => setCaseForm({ ...caseForm, caseNumber: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal Kejadian *</label>
              <input
                type="date"
                required
                value={caseForm.date}
                onChange={(e) => setCaseForm({ ...caseForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Filter Kelas</label>
              <select
                value={caseClassFilter}
                onChange={(e) => setCaseClassFilter(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="all">Semua Kelas</option>
                {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                  <option key={grade} value={grade}>Kelas {grade}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Pilih Siswa Terlibat *</label>
              <select
                required
                value={caseForm.studentId}
                onChange={(e) => setCaseForm({ ...caseForm, studentId: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="">-- Pilih Siswa --</option>
                {students
                  .filter(s => caseClassFilter === 'all' || s.gradeRoom === caseClassFilter)
                  .sort((a, b) => a.name.localeCompare(b.name, 'id'))
                  .map(s => (
                    <option key={s.id} value={s.id}>{s.name} ({s.gradeRoom})</option>
                  ))}
              </select>
            </div>
          </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Kategori Masalah *</label>
              <select
                value={caseForm.category}
                onChange={(e) => setCaseForm({ ...caseForm, category: e.target.value as CaseCategory })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="Bolos">Bolos</option>
                <option value="Terlambat">Terlambat</option>
                <option value="Merokok/Vape">Merokok / Vape</option>
                <option value="Perundungan/Bullying">Perundungan / Bullying</option>
                <option value="Berkelahi">Berkelahi</option>
                <option value="Handphone/Game">Handphone / Game</option>
                <option value="Penurunan Nilai">Penurunan Nilai</option>
                <option value="Kedisiplinan">Kedisiplinan</option>
                <option value="Lainnya">Lainnya</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tingkat Kasus</label>
              <select
                value={caseForm.severity}
                onChange={(e) => setCaseForm({ ...caseForm, severity: e.target.value as CaseSeverity })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Ringan">Ringan (Teguran Lisan)</option>
                <option value="Sedang">Sedang (Panggilan Ortu / Kontrak)</option>
                <option value="Berat">Berat (Konferensi Kasus / Skorsing)</option>
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Pelapor / Sumber Info</label>
              <input
                type="text"
                value={caseForm.reportedBy}
                onChange={(e) => setCaseForm({ ...caseForm, reportedBy: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Wali Kelas / Satpam / Guru Piket"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Uraian Pokok Masalah *</label>
            <textarea
              required
              rows={2}
              value={caseForm.description}
              onChange={(e) => setCaseForm({ ...caseForm, description: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Deskripsi singkat jenis pelanggaran atau peristiwa..."
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Kronologi Kejadian Lengkap</label>
            <textarea
              rows={3}
              value={caseForm.chronology}
              onChange={(e) => setCaseForm({ ...caseForm, chronology: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Kronologi waktu, tempat kejadian, saksi, dan kondisi..."
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Langkah Penanganan Guru BK</label>
            <textarea
              rows={2}
              value={caseForm.handlingSteps}
              onChange={(e) => setCaseForm({ ...caseForm, handlingSteps: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddCaseModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Buku Kasus
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Call Notice */}
      <Modal
        isOpen={isAddNoticeModal}
        onClose={() => setIsAddNoticeModal(false)}
        title="Terbitkan Surat Panggilan Orang Tua / Wali"
        subtitle="Surat dinas resmi pemanggilan orang tua ke ruang BK SMP Negeri 2."
        maxWidth="3xl"
      >
        <form onSubmit={handleNoticeSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nomor Surat Dinas *</label>
              <input
                type="text"
                required
                value={noticeForm.noticeNumber}
                onChange={(e) => setNoticeForm({ ...noticeForm, noticeNumber: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal Surat *</label>
              <input
                type="date"
                required
                value={noticeForm.date}
                onChange={(e) => setNoticeForm({ ...noticeForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Panggilan Ke- *</label>
              <select
                value={noticeForm.callRound}
                onChange={(e) => setNoticeForm({ ...noticeForm, callRound: parseInt(e.target.value) as 1 | 2 | 3 })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-bold"
              >
                <option value={1}>Surat Panggilan Ke-1 (Pertama)</option>
                <option value={2}>Surat Panggilan Ke-2 (Kedua)</option>
                <option value={3}>Surat Panggilan Ke-3 (Terakhir)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Pilih Siswa Yang Bersangkutan *</label>
            <select
              required
              value={noticeForm.studentId}
              onChange={(e) => setNoticeForm({ ...noticeForm, studentId: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
            >
              <option value="">-- Pilih Siswa --</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>
                  {s.name} ({s.gradeRoom}) - Orang Tua: {s.parentName || 'Wali'}
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Hari & Tanggal Dimohon Hadir *</label>
              <input
                type="date"
                required
                value={noticeForm.scheduledDate}
                onChange={(e) => setNoticeForm({ ...noticeForm, scheduledDate: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Waktu / Pukul Kehadiran *</label>
              <input
                type="text"
                required
                value={noticeForm.scheduledTime}
                onChange={(e) => setNoticeForm({ ...noticeForm, scheduledTime: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Tempat Menghadap</label>
            <input
              type="text"
              value={noticeForm.location}
              onChange={(e) => setNoticeForm({ ...noticeForm, location: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Alasan / Maksud Pemanggilan *</label>
            <textarea
              required
              rows={3}
              value={noticeForm.reason}
              onChange={(e) => setNoticeForm({ ...noticeForm, reason: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Jelaskan secara formal keperluan konsultasi..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddNoticeModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Buat & Cetak Surat Panggilan
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Home Visit with Photo Upload */}
      <Modal
        isOpen={isAddHomeVisitModal}
        onClose={() => setIsAddHomeVisitModal(false)}
        title="Input Berita Acara Kunjungan Rumah (Home Visit)"
        subtitle="Sertakan temuan lapangan dan bukti dokumentasi foto kunjungan."
        maxWidth="3xl"
      >
        <form onSubmit={handleHomeVisitSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Siswa Yang Dikunjungi *</label>
              <select
                required
                value={homeVisitForm.studentId}
                onChange={(e) => {
                  const sId = e.target.value;
                  const st = students.find(s => s.id === sId);
                  setHomeVisitForm(prev => ({
                    ...prev,
                    studentId: sId,
                    visitedAddress: st?.address || '',
                    homeroomTeacherName: st?.homeroomTeacher || ''
                  }));
                }}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
              >
                <option value="">-- Pilih Siswa --</option>
                {students.map(s => (
                  <option key={s.id} value={s.id}>{s.name} ({s.gradeRoom})</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal Kunjungan *</label>
              <input
                type="date"
                required
                value={homeVisitForm.date}
                onChange={(e) => setHomeVisitForm({ ...homeVisitForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Alamat Tempat Tinggal</label>
              <input
                type="text"
                value={homeVisitForm.visitedAddress}
                onChange={(e) => setHomeVisitForm({ ...homeVisitForm, visitedAddress: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Pihak Yang Ditemui</label>
              <input
                type="text"
                value={homeVisitForm.personsMet}
                onChange={(e) => setHomeVisitForm({ ...homeVisitForm, personsMet: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Ibu Kandung / Ayah / Nenek"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Latar Belakang Kunjungan</label>
            <input
              type="text"
              value={homeVisitForm.problemBackground}
              onChange={(e) => setHomeVisitForm({ ...homeVisitForm, problemBackground: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Contoh: Siswa tidak masuk tanpa kabar selama 4 hari berturut-turut..."
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Temuan Lapangan / Kondisi Keluarga</label>
            <textarea
              rows={2}
              value={homeVisitForm.fieldFindings}
              onChange={(e) => setHomeVisitForm({ ...homeVisitForm, fieldFindings: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Observasi lingkungan keluarga, kondisi ekonomi, dan keterangan orang tua..."
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Kesepakatan Solusi & Tindak Lanjut</label>
            <textarea
              rows={2}
              value={homeVisitForm.agreementSolution}
              onChange={(e) => setHomeVisitForm({ ...homeVisitForm, agreementSolution: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Komitmen bersama antara orang tua dan pihak sekolah..."
            />
          </div>

          {/* Photo Proof Upload */}
          <div>
            <label className="block text-slate-700 font-bold mb-1">Foto Bukti Home Visit (JPG / PNG)</label>
            <div className="flex items-center gap-4">
              <input
                type="file"
                accept="image/*"
                onChange={handleHomeVisitPhotoUpload}
                className="text-xs text-slate-600 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 cursor-pointer"
              />
              {homeVisitForm.photoProofUrl && (
                <div className="w-16 h-16 rounded border border-slate-300 overflow-hidden shrink-0">
                  <img src={homeVisitForm.photoProofUrl} alt="Preview" className="w-full h-full object-cover" />
                </div>
              )}
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddHomeVisitModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan & Cetak Berita Acara
            </button>
          </div>
        </form>
      </Modal>

      {/* Modal: Add Guest Consultation */}
      <Modal
        isOpen={isAddGuestModal}
        onClose={() => setIsAddGuestModal(false)}
        title="Catat Buku Tamu & Konsultasi"
        subtitle="Dokumentasi kehadiran orang tua, wali kelas, guru mapel, atau pihak eksternal."
      >
        <form onSubmit={handleGuestSubmit} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Tanggal *</label>
              <input
                type="date"
                required
                value={guestForm.date}
                onChange={(e) => setGuestForm({ ...guestForm, date: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Peran Tamu *</label>
              <select
                value={guestForm.guestRole}
                onChange={(e) => setGuestForm({ ...guestForm, guestRole: e.target.value as GuestConsultation['guestRole'] })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="Orang Tua Siswa">Orang Tua / Wali Siswa</option>
                <option value="Guru Mata Pelajaran">Guru Mata Pelajaran</option>
                <option value="Wali Kelas">Wali Kelas</option>
                <option value="Komite Sekolah">Komite Sekolah</option>
                <option value="Instansi Luar">Instansi Luar / Dinas Terkait</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nama Lengkap Tamu *</label>
              <input
                type="text"
                required
                value={guestForm.guestName}
                onChange={(e) => setGuestForm({ ...guestForm, guestName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">No. Kontak / HP</label>
              <input
                type="text"
                value={guestForm.phone}
                onChange={(e) => setGuestForm({ ...guestForm, phone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Siswa Terkait (Bila Ada)</label>
            <select
              value={guestForm.studentId}
              onChange={(e) => setGuestForm({ ...guestForm, studentId: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            >
              <option value="">-- Tidak Terkait Siswa Khusus --</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.gradeRoom})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Maksud & Keperluan Konsultasi *</label>
            <textarea
              required
              rows={2}
              value={guestForm.purpose}
              onChange={(e) => setGuestForm({ ...guestForm, purpose: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Hasil Konsultasi / Saran Masukan</label>
            <textarea
              rows={2}
              value={guestForm.consultationResult}
              onChange={(e) => setGuestForm({ ...guestForm, consultationResult: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddGuestModal(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-semibold shadow-xs"
            >
              Simpan Buku Tamu
            </button>
          </div>
        </form>
      </Modal>

      {/* PRINT MODAL: Official Surat Panggilan Orang Tua SMPN 2 */}
      {selectedPrintNotice && (
        <Modal
          isOpen={!!selectedPrintNotice}
          onClose={() => setSelectedPrintNotice(null)}
          title="Format Cetak Surat Panggilan Orang Tua Resmi"
          maxWidth="4xl"
        >
          <div className="space-y-4">
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Surat ke PDF / Printer</span>
              </button>
            </div>

            <div className="bg-white p-8 rounded border border-slate-200 print-page text-xs leading-relaxed">
              <OfficialKopSurat profile={schoolProfile} />

              <div className="mt-4 space-y-4">
                {/* Letter Meta info */}
                <div className="flex justify-between items-start">
                  <div>
                    <table>
                      <tbody>
                        <tr>
                          <td className="w-20 font-semibold">Nomor</td>
                          <td>: {selectedPrintNotice.noticeNumber}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold">Lampiran</td>
                          <td>: -</td>
                        </tr>
                        <tr>
                          <td className="font-semibold">Perihal</td>
                          <td>: <strong>Panggilan Orang Tua / Wali Siswa ({selectedPrintNotice.callRound === 1 ? 'Pertama' : selectedPrintNotice.callRound === 2 ? 'Kedua' : 'Khusus'})</strong></td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <div className="text-right">
                    <p>{schoolProfile.city}, {new Date(selectedPrintNotice.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                  </div>
                </div>

                {/* Recipient */}
                <div className="pt-2">
                  <p>Kepada Yth.</p>
                  <p className="font-bold">Bapak / Ibu Orang Tua / Wali dari {selectedPrintNotice.studentName}</p>
                  <p>Kelas / Ruang: {selectedPrintNotice.gradeRoom}</p>
                  <p>di Tempat</p>
                </div>

                {/* Letter Body */}
                <div className="space-y-3 text-justify">
                  <p>Dengan hormat,</p>
                  <p>
                    Sehubungan dengan perlunya koordinasi dan konsultasi bersama demi kelancaran proses pendidikan dan pembinaan kedisiplinan putra/putri Bapak/Ibu di sekolah, maka melalui surat ini kami mengharapkan kehadiran Bapak/Ibu pada:
                  </p>

                  <div className="pl-6 space-y-1">
                    <table>
                      <tbody>
                        <tr>
                          <td className="w-32 font-semibold">Hari / Tanggal</td>
                          <td>: <strong>{new Date(selectedPrintNotice.scheduledDate).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong></td>
                        </tr>
                        <tr>
                          <td className="font-semibold">Waktu / Pukul</td>
                          <td>: {selectedPrintNotice.scheduledTime}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold">Tempat</td>
                          <td>: {selectedPrintNotice.location}</td>
                        </tr>
                        <tr>
                          <td className="font-semibold">Menghadap</td>
                          <td>: Guru Bimbingan dan Konseling / Koordinator BK</td>
                        </tr>
                        <tr>
                          <td className="font-semibold align-top">Keperluan</td>
                          <td className="align-top">: {selectedPrintNotice.reason}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>

                  <p>
                    Mengingat pentingnya hal tersebut di atas, kami sangat mengharapkan kehadiran Bapak/Ibu tepat pada waktu yang telah ditentukan. Apabila berhalangan hadir, mohon memberitahukan kepada pihak sekolah melalui nomor kontak BK yang tertera.
                  </p>
                  <p>
                    Demikian surat panggilan ini kami sampaikan. Atas perhatian, kerjasama, dan kehadiran Bapak/Ibu, kami ucapkan terima kasih.
                  </p>
                </div>

                {/* Signatures */}
                <PrintSignatureBlock
                  profile={schoolProfile}
                  includeHomeroom={true}
                  homeroomName={students.find(s => s.id === selectedPrintNotice.studentId)?.homeroomTeacher}
                  homeroomNip={students.find(s => s.id === selectedPrintNotice.studentId)?.homeroomTeacherNip}
                />
              </div>
            </div>
          </div>
        </Modal>
      )}

      {/* PRINT MODAL: Berita Acara Home Visit */}
      {selectedPrintHomeVisit && (
        <Modal
          isOpen={!!selectedPrintHomeVisit}
          onClose={() => setSelectedPrintHomeVisit(null)}
          title="Berita Acara Kunjungan Rumah (Home Visit)"
          maxWidth="4xl"
        >
          <div className="space-y-4">
            <div className="flex justify-end no-print">
              <button
                onClick={() => window.print()}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
              >
                <Printer className="w-4 h-4" />
                <span>Cetak Berita Acara</span>
              </button>
            </div>

            <div className="bg-white p-8 rounded border border-slate-200 print-page text-xs leading-relaxed">
              <OfficialKopSurat
                profile={schoolProfile}
                subTitle="BERITA ACARA KUNJUNGAN RUMAH (HOME VISIT)"
              />

              <div className="mt-4 space-y-4">
                <p>
                  Pada hari ini, <strong>{new Date(selectedPrintHomeVisit.date).toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</strong>, telah dilaksanakan kegiatan kunjungan rumah (Home Visit) oleh Tim Bimbingan dan Konseling {schoolProfile.schoolName} terhadap:
                </p>

                <table className="w-full border-collapse">
                  <tbody>
                    <tr className="border-b border-slate-200">
                      <td className="py-1 font-semibold text-slate-600 w-36">Nama Siswa</td>
                      <td className="py-1 font-bold text-slate-900">: {selectedPrintHomeVisit.studentName}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-1 font-semibold text-slate-600">Kelas / Ruang</td>
                      <td className="py-1 text-slate-900">: Ruang {selectedPrintHomeVisit.gradeRoom}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-1 font-semibold text-slate-600">Alamat Rumah</td>
                      <td className="py-1 text-slate-900">: {selectedPrintHomeVisit.visitedAddress}</td>
                    </tr>
                    <tr className="border-b border-slate-200">
                      <td className="py-1 font-semibold text-slate-600">Pihak Ditemui</td>
                      <td className="py-1 text-slate-900">: {selectedPrintHomeVisit.personsMet}</td>
                    </tr>
                  </tbody>
                </table>

                <div className="space-y-2 pt-2">
                  <h5 className="font-bold text-slate-900 uppercase">1. Latar Belakang Masalah</h5>
                  <p className="p-2.5 bg-slate-50 border border-slate-200 rounded">{selectedPrintHomeVisit.problemBackground}</p>

                  <h5 className="font-bold text-slate-900 uppercase mt-2">2. Hasil Temuan Lapangan & Kondisi Rumah</h5>
                  <p className="p-2.5 bg-slate-50 border border-slate-200 rounded">{selectedPrintHomeVisit.fieldFindings}</p>

                  <h5 className="font-bold text-slate-900 uppercase mt-2">3. Kesepakatan Bersama & Solusi</h5>
                  <p className="p-2.5 bg-slate-50 border border-slate-200 rounded">{selectedPrintHomeVisit.agreementSolution}</p>
                </div>

                {/* Photo Evidence in Document */}
                {selectedPrintHomeVisit.photoProofUrl && (
                  <div className="pt-2">
                    <h5 className="font-bold text-slate-900 uppercase mb-2">4. Foto Dokumentasi Kunjungan</h5>
                    <div className="w-56 h-40 border border-slate-300 rounded overflow-hidden">
                      <img src={selectedPrintHomeVisit.photoProofUrl} alt="Dokumentasi Home Visit" className="w-full h-full object-cover" />
                    </div>
                  </div>
                )}

                <PrintSignatureBlock
                  profile={schoolProfile}
                  includeHomeroom={true}
                  homeroomName={selectedPrintHomeVisit.homeroomTeacherName}
                  homeroomNip={selectedPrintHomeVisit.homeroomTeacherNip}
                  parentName={selectedPrintHomeVisit.personsMet}
                />
              </div>
            </div>
          </div>
        </Modal>
      )}
    </div>
  );
};
