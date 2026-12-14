import React, { useState, useMemo, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, 
  Search, 
  Filter, 
  Plus, 
  FileSpreadsheet, 
  Download, 
  Upload, 
  Eye, 
  Edit, 
  Trash2, 
  HeartHandshake, 
  BookOpen, 
  Camera, 
  GraduationCap,
  UserCheck 
} from 'lucide-react';
import { Student, GradeRoom, Gender, SchoolProfile, IndividualCounseling, SociometryChoice, PersonalBookData } from '../../types/bk';
import { ExcelService } from '../../utils/excelExport';
import { Modal } from '../common/Modal';
import { PersonalBookModal } from './PersonalBookModal';
import { ImportExcelModal } from './ImportExcelModal';
import { BulkHomeroomTeacherModal } from './BulkHomeroomTeacherModal';
import { SociometryView } from './SociometryView';

interface StudentManagementViewProps {
  students: Student[];
  counselings: IndividualCounseling[];
  sociometryChoices: SociometryChoice[];
  schoolProfile: SchoolProfile;
  activeSubTab?: 'roster' | 'sociometry';
  onSubTabChange?: (tab: 'roster' | 'sociometry') => void;
  onAddStudent: (student: Student) => void;
  onAddStudentsBulk?: (students: Student[]) => void;
  onUpdateStudent: (student: Student) => void;
  onUpdateStudentsBulk: (students: Student[]) => void;
  onDeleteStudent: (id: string) => void;
  onClearAllStudents?: () => Promise<void> | void;
  onSavePersonalBook: (studentId: string, data: PersonalBookData) => void;
  onAddSociometryChoice: (choice: SociometryChoice) => void;
  onDeleteSociometryChoice: (id: string) => void;
}

export const StudentManagementView: React.FC<StudentManagementViewProps> = ({
  students,
  counselings,
  sociometryChoices,
  schoolProfile,
  activeSubTab: propActiveSubTab,
  onSubTabChange,
  onAddStudent,
  onAddStudentsBulk,
  onUpdateStudent,
  onUpdateStudentsBulk,
  onDeleteStudent,
  onClearAllStudents,
  onSavePersonalBook,
  onAddSociometryChoice,
  onDeleteSociometryChoice
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'roster' | 'sociometry'>(propActiveSubTab || 'roster');

  useEffect(() => {
    if (propActiveSubTab) {
      setActiveSubTab(propActiveSubTab);
    }
  }, [propActiveSubTab]);

  const handleTabChange = (tab: 'roster' | 'sociometry') => {
    setActiveSubTab(tab);
    onSubTabChange?.(tab);
  };
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedGrade, setSelectedGrade] = useState<string>('all');
  const [selectedGender, setSelectedGender] = useState<string>('all');

  // Modals state
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [editingStudent, setEditingStudent] = useState<Student | null>(null);
  const [selectedStudentForBook, setSelectedStudentForBook] = useState<Student | null>(null);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isBulkHomeroomModalOpen, setIsBulkHomeroomModalOpen] = useState(false);
  const [isClearAllModalOpen, setIsClearAllModalOpen] = useState(false);
  const [isClearingAll, setIsClearingAll] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    nis: '',
    nisn: '',
    nipd: '',
    name: '',
    gradeRoom: '' as GradeRoom,
    gender: 'L' as Gender,
    homeroomTeacher: '',
    homeroomTeacherNip: '',
    parentPhone: '',
    parentName: '',
    address: '',
    photoUrl: '',
    notes: ''
  });

  const openAddModal = () => {
    setEditingStudent(null);
    setFormData({
      nis: `2425${Math.floor(1000 + Math.random() * 9000)}`,
      nisn: `009${Math.floor(1000000 + Math.random() * 9000000)}`,
      nipd: '',
      name: '',
      gradeRoom: '',
      gender: 'L',
      homeroomTeacher: '',
      homeroomTeacherNip: '',
      parentPhone: '',
      parentName: '',
      address: '',
      photoUrl: '',
      notes: ''
    });
    setIsAddEditModalOpen(true);
  };

  const openEditModal = (student: Student) => {
    setEditingStudent(student);
    setFormData({
      nis: student.nis,
      nisn: student.nisn,
      nipd: student.nipd || '',
      name: student.name,
      gradeRoom: student.gradeRoom,
      gender: student.gender,
      homeroomTeacher: student.homeroomTeacher,
      homeroomTeacherNip: student.homeroomTeacherNip || '',
      parentPhone: student.parentPhone,
      parentName: student.parentName,
      address: student.address,
      photoUrl: student.photoUrl || '',
      notes: student.notes || ''
    });
    setIsAddEditModalOpen(true);
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setFormData(prev => ({ ...prev, photoUrl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim() || !formData.nis.trim()) return;

    if (editingStudent) {
      const updated: Student = {
        ...editingStudent,
        ...formData
      };
      onUpdateStudent(updated);
    } else {
      const newStudent: Student = {
        id: 'std-' + Date.now(),
        ...formData,
        createdAt: new Date().toISOString().slice(0, 10),
        personalBook: {
          father: { name: formData.parentName, birthYear: '', education: '', job: '-', income: '', nik: '' },
          mother: { name: '', birthYear: '', education: '', job: '-', income: '', nik: '' },
          guardian: { name: '', birthYear: '', education: '', job: '-', income: '', nik: '' },
          birthPlace: '',
          birthDate: '',
          nik: '',
          religion: '',
          rt: '',
          rw: '',
          hamlet: '',
          village: '',
          district: '',
          postalCode: '',
          residenceType: '',
          transportation: '',
          email: '',
          skhun: '',
          kpsReceiver: false,
          kpsNumber: '',
          kipReceiver: false,
          kipNumber: '',
          kipName: '',
          kksNumber: '',
          birthCertReg: '',
          bankName: '',
          bankAccount: '',
          bankAccountName: '',
          pipEligible: false,
          pipReason: '',
          specialNeeds: '',
          previousSchool: '',
          childNumber: 1,
          latitude: '',
          longitude: '',
          familyCardNumber: '',
          weight: 0,
          height: 0,
          headCircumference: 0,
          totalSiblings: 0,
          distanceToSchool: 0,
          hobbies: '-',
          talents: '-',
          careerGoal: '-',
          healthHistory: 'Sehat',
          personalityTraits: 'Baik',
          academicNotes: formData.notes
        }
      };
      onAddStudent(newStudent);
    }

    setIsAddEditModalOpen(false);
  };

  const handleBulkHomeroomUpdate = (classUpdates: { gradeRoom: string; homeroomTeacher: string; homeroomTeacherNip: string }[]) => {
    const updatedStudentsList: Student[] = [];
    
    classUpdates.forEach(update => {
      students.filter(s => s.gradeRoom === update.gradeRoom).forEach(student => {
        if (student.homeroomTeacher !== update.homeroomTeacher || student.homeroomTeacherNip !== update.homeroomTeacherNip) {
          updatedStudentsList.push({
            ...student,
            homeroomTeacher: update.homeroomTeacher,
            homeroomTeacherNip: update.homeroomTeacherNip
          });
        }
      });
    });

    if (updatedStudentsList.length > 0) {
      onUpdateStudentsBulk(updatedStudentsList);
    }
  };

  // Filtered students
  const filteredStudents = useMemo(() => {
    return students
      .filter(s => {
        const matchSearch = 
          s.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          s.nis.includes(searchQuery) ||
          s.nisn.includes(searchQuery) ||
          s.homeroomTeacher.toLowerCase().includes(searchQuery.toLowerCase());

        const matchGrade = selectedGrade === 'all' || s.gradeRoom === selectedGrade;
        const matchGender = selectedGender === 'all' || s.gender === selectedGender;

        return matchSearch && matchGrade && matchGender;
      })
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  }, [students, searchQuery, selectedGrade, selectedGender]);

  return (
    <div className="space-y-6">
      {/* Sub Tabs: Data Siswa vs Sosiometri */}
      <div className="flex items-center gap-1 p-1 bg-slate-200/80 rounded-xl w-fit">
        <button
          onClick={() => handleTabChange('roster')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'roster'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <GraduationCap className="w-4 h-4 text-emerald-600" />
          <span>Buku Induk Data Siswa ({students.length})</span>
        </button>

        <button
          onClick={() => handleTabChange('sociometry')}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'sociometry'
              ? 'bg-white text-slate-900 shadow-xs'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <HeartHandshake className="w-4 h-4 text-emerald-600" />
          <span>Modul Sosiometri & Jejaring Sosial</span>
        </button>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={activeSubTab}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.2 }}
        >
          {activeSubTab === 'sociometry' ? (
            <SociometryView
              students={students}
              sociometryChoices={sociometryChoices}
              onAddChoice={onAddSociometryChoice}
              onDeleteChoice={onDeleteSociometryChoice}
              schoolProfile={schoolProfile}
            />
          ) : (
            <>
              {/* Action Toolbar & Search */}
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  {/* Search Bar */}
                  <div className="relative flex-1 min-w-[260px]">
                    <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                    <input
                      type="text"
                      placeholder="Cari berdasarkan nama siswa, NIS, atau wali kelas..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="w-full pl-9 pr-4 py-2 text-xs border border-slate-300 rounded-lg focus:outline-emerald-600 focus:border-emerald-600 bg-white"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap items-center gap-2">
                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={ExcelService.downloadStudentTemplate}
                      className="flex items-center gap-1.5 px-3 py-2 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 rounded-lg text-xs font-semibold transition-colors border border-emerald-300 shadow-2xs"
                      title="Unduh format template Excel resmi untuk impor data siswa"
                    >
                      <FileSpreadsheet className="w-4 h-4 text-emerald-700" />
                      <span>Unduh Template Excel</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setIsImportModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors border border-slate-200"
                      title="Impor daftar siswa dari file Excel"
                    >
                      <Upload className="w-4 h-4 text-slate-600" />
                      <span>Impor Excel</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => setIsBulkHomeroomModalOpen(true)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-blue-50 hover:bg-blue-100 text-blue-800 rounded-lg text-xs font-semibold transition-colors border border-blue-300 shadow-2xs"
                      title="Ubah Nama Wali Kelas secara massal per ruangan"
                    >
                      <UserCheck className="w-4 h-4 text-blue-700" />
                      <span>Kelola Wali Kelas</span>
                    </motion.button>

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={() => ExcelService.exportStudents(students, schoolProfile)}
                      className="flex items-center gap-1.5 px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors border border-slate-200"
                      title="Ekspor data siswa ke file Excel"
                    >
                      <Download className="w-4 h-4 text-slate-600" />
                      <span>Ekspor Excel</span>
                    </motion.button>

                    {students.length > 0 && onClearAllStudents && (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => setIsClearAllModalOpen(true)}
                        className="flex items-center gap-1.5 px-3 py-2 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg text-xs font-semibold transition-colors border border-rose-200 cursor-pointer"
                        title="Kosongkan seluruh daftar siswa"
                      >
                        <Trash2 className="w-4 h-4 text-rose-600" />
                        <span>Kosongkan Siswa</span>
                      </motion.button>
                    )}

                    <motion.button
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      onClick={openAddModal}
                      className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
                    >
                      <Plus className="w-4 h-4" />
                      <span>Tambah Siswa</span>
                    </motion.button>
                  </div>
                </div>

                {/* Filters Row */}
                <div className="flex flex-wrap items-center gap-4 pt-2 border-t border-slate-100 text-xs">
                  <div className="flex items-center gap-2">
                    <Filter className="w-3.5 h-3.5 text-slate-400" />
                    <span className="text-slate-500 font-medium">Filter Kelas:</span>
                    <select
                      value={selectedGrade}
                      onChange={(e) => setSelectedGrade(e.target.value)}
                      className="px-2.5 py-1 border border-slate-300 rounded-md text-xs font-medium text-slate-700 bg-white min-w-[140px]"
                    >
                      <option value="all">Semua Ruang / Kelas</option>
                      {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                        <option key={grade} value={grade}>{grade}</option>
                      ))}
                    </select>
                  </div>

                  <div className="flex items-center gap-2">
                    <span className="text-slate-500 font-medium">Jenis Kelamin:</span>
                    <select
                      value={selectedGender}
                      onChange={(e) => setSelectedGender(e.target.value)}
                      className="px-2.5 py-1 border border-slate-300 rounded-md text-xs font-medium text-slate-700 bg-white"
                    >
                      <option value="all">Semua</option>
                      <option value="L">Laki-laki (L)</option>
                      <option value="P">Perempuan (P)</option>
                    </select>
                  </div>

                  <div className="ml-auto text-slate-400 text-[11px] font-mono">
                    Menampilkan {filteredStudents.length} dari {students.length} siswa
                  </div>
                </div>
              </div>

              {/* Students Table */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead className="bg-slate-100/80 text-slate-700 border-b border-slate-200">
                      <tr>
                        <th className="px-4 py-3 font-semibold w-12 text-center">No</th>
                        <th className="px-4 py-3 font-semibold">Profil & Nama Siswa</th>
                        <th className="px-4 py-3 font-semibold">NIS / NISN / NIPD</th>
                        <th className="px-4 py-3 font-semibold">Kelas</th>
                        <th className="px-4 py-3 font-semibold">Wali Kelas</th>
                        <th className="px-4 py-3 font-semibold">Orang Tua / Kontak</th>
                        <th className="px-4 py-3 font-semibold text-center w-36">Aksi & Buku Pribadi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {filteredStudents.length === 0 ? (
                        <tr>
                          <td colSpan={7} className="px-4 py-12 text-center text-slate-400 text-xs">
                            Tidak ada data siswa yang cocok dengan filter atau kata kunci.
                          </td>
                        </tr>
                      ) : (
                        filteredStudents.map((student, idx) => (
                          <tr key={student.id} className="hover:bg-slate-50 transition-colors">
                            <td className="px-4 py-3 text-center font-mono text-slate-400">{idx + 1}</td>
                            <td className="px-4 py-3">
                              <div className="flex items-center gap-3">
                                <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 overflow-hidden flex items-center justify-center shrink-0">
                                  {student.photoUrl ? (
                                    <img src={student.photoUrl} alt={student.name} className="w-full h-full object-cover" />
                                  ) : (
                                    <span className="font-bold text-slate-600 text-[11px]">
                                      {student.name.charAt(0)}
                                    </span>
                                  )}
                                </div>
                                <div>
                                  <div className="font-bold text-slate-900 hover:text-emerald-700 cursor-pointer" onClick={() => setSelectedStudentForBook(student)}>
                                    {student.name}
                                  </div>
                                  <div className="text-[10px] text-slate-400">
                                    {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'} · {student.address || 'Alamat -'}
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-3 font-mono text-slate-600">
                              <div>{student.nis}</div>
                              <div className="text-[10px] text-slate-400">{student.nisn} / {student.nipd || '-'}</div>
                            </td>
                            <td className="px-4 py-3">
                              <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                                {student.gradeRoom}
                              </span>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-slate-900 font-semibold">{student.homeroomTeacher}</div>
                              <div className="text-[10px] text-slate-400 font-mono">NIP: {student.homeroomTeacherNip || '-'}</div>
                            </td>
                            <td className="px-4 py-3">
                              <div className="text-slate-800 font-medium">{student.parentName}</div>
                              <div className="text-[10px] font-mono text-slate-500">{student.parentPhone}</div>
                            </td>
                            <td className="px-4 py-3 text-center">
                              <div className="flex items-center justify-center gap-1.5">
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => setSelectedStudentForBook(student)}
                                  className="p-1.5 rounded-lg text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 transition-colors"
                                  title="Buka Buku Pribadi Siswa"
                                >
                                  <BookOpen className="w-3.5 h-3.5" />
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => openEditModal(student)}
                                  className="p-1.5 rounded-lg text-slate-600 bg-slate-50 hover:bg-slate-200 border border-slate-200 transition-colors"
                                  title="Edit Data Siswa"
                                >
                                  <Edit className="w-3.5 h-3.5" />
                                </motion.button>
                                <motion.button
                                  whileHover={{ scale: 1.1 }}
                                  whileTap={{ scale: 0.9 }}
                                  onClick={() => {
                                    if (confirm(`Hapus data siswa ${student.name}?`)) {
                                      onDeleteStudent(student.id);
                                    }
                                  }}
                                  className="p-1.5 rounded-lg text-rose-600 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors"
                                  title="Hapus Siswa"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </motion.button>
                              </div>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </>
          )}
        </motion.div>
      </AnimatePresence>

      {/* Add / Edit Student Modal */}
      <Modal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        title={editingStudent ? 'Edit Data Siswa' : 'Tambah Data Siswa Baru'}
        subtitle="Masukkan kelengkapan data administratif peserta didik SMP Negeri 2."
        maxWidth="3xl"
      >
        <form onSubmit={handleSubmit} className="space-y-4 text-xs">
          <div className="flex items-center gap-4 pb-3 border-b border-slate-100">
            {/* Photo Preview & Input */}
            <div className="w-20 h-24 border-2 border-dashed border-slate-300 rounded-lg overflow-hidden bg-slate-50 flex flex-col items-center justify-center relative shrink-0">
              {formData.photoUrl ? (
                <img src={formData.photoUrl} alt="Preview" className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-1 text-slate-400">
                  <Camera className="w-6 h-6 mx-auto stroke-1" />
                  <span className="text-[9px] block mt-1">Upload</span>
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handlePhotoUpload}
                className="absolute inset-0 opacity-0 cursor-pointer"
                title="Pilih Foto Siswa"
              />
            </div>
            <div className="flex-1">
              <label className="block text-slate-700 font-bold mb-1">Nama Lengkap Siswa *</label>
              <input
                required
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Contoh: Muhammad Rayhan Pratama"
              />
              <span className="text-[10px] text-slate-400 mt-1 block">
                Format resmi sesuai Akta Kelahiran dan Ijazah SD.
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">NIS *</label>
              <input
                required
                type="text"
                value={formData.nis}
                onChange={(e) => setFormData({ ...formData, nis: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">NISN *</label>
              <input
                required
                type="text"
                value={formData.nisn}
                onChange={(e) => setFormData({ ...formData, nisn: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">NIPD (Dapodik)</label>
              <input
                type="text"
                value={formData.nipd}
                onChange={(e) => setFormData({ ...formData, nipd: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Jenis Kelamin *</label>
              <select
                value={formData.gender}
                onChange={(e) => setFormData({ ...formData, gender: e.target.value as Gender })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              >
                <option value="L">Laki-laki (L)</option>
                <option value="P">Perempuan (P)</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Ruang / Kelas *</label>
              <input
                required
                list="grade-suggestions"
                type="text"
                value={formData.gradeRoom}
                onChange={(e) => setFormData({ ...formData, gradeRoom: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-semibold"
                placeholder="Ketik nama kelas..."
              />
              <datalist id="grade-suggestions">
                {Array.from(new Set(students.map(s => s.gradeRoom))).sort().map(grade => (
                  <option key={grade} value={grade} />
                ))}
              </datalist>
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nama Wali Kelas</label>
              <input
                type="text"
                value={formData.homeroomTeacher}
                onChange={(e) => setFormData({ ...formData, homeroomTeacher: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
                placeholder="Nama Guru Wali Kelas"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">NIP Wali Kelas</label>
              <input
                type="text"
                value={formData.homeroomTeacherNip}
                onChange={(e) => setFormData({ ...formData, homeroomTeacherNip: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                placeholder="19xxxxxxxxxxxxxx"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-slate-700 font-bold mb-1">Nama Orang Tua / Wali</label>
              <input
                type="text"
                value={formData.parentName}
                onChange={(e) => setFormData({ ...formData, parentName: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              />
            </div>
            <div>
              <label className="block text-slate-700 font-bold mb-1">No. HP Orang Tua / WhatsApp *</label>
              <input
                type="text"
                value={formData.parentPhone}
                onChange={(e) => setFormData({ ...formData, parentPhone: e.target.value })}
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs font-mono"
                placeholder="0812-xxxx-xxxx"
              />
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Alamat Tempat Tinggal</label>
            <input
              type="text"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Jalan, RT/RW, Kelurahan, Kecamatan"
            />
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Catatan Khusus BK / Perilaku Awal</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Catatan minat khusus, riwayat kesehatan, atau kebutuhan bimbingan khusus..."
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setIsAddEditModalOpen(false)}
              className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold"
            >
              Batal
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
            >
              {editingStudent ? 'Simpan Perubahan' : 'Tambahkan Siswa'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Personal Book Modal */}
      {selectedStudentForBook && (
        <Modal
          isOpen={!!selectedStudentForBook}
          onClose={() => setSelectedStudentForBook(null)}
          title={`Buku Pribadi Siswa: ${selectedStudentForBook.name}`}
          subtitle={`NIS: ${selectedStudentForBook.nis} · Ruang / Kelas: ${selectedStudentForBook.gradeRoom}`}
          maxWidth="4xl"
        >
          <PersonalBookModal
            student={selectedStudentForBook}
            schoolProfile={schoolProfile}
            counselings={counselings}
            onSavePersonalBook={onSavePersonalBook}
            onClose={() => setSelectedStudentForBook(null)}
          />
        </Modal>
      )}

      {/* Import Excel Modal */}
      <Modal
        isOpen={isImportModalOpen}
        onClose={() => setIsImportModalOpen(false)}
        title="Impor Data Siswa dari File Excel"
        subtitle="Unggah spreadsheet data siswa untuk menambahkan banyak siswa sekaligus secara otomatis."
        maxWidth="3xl"
      >
        <ImportExcelModal
          schoolProfile={schoolProfile}
          onImportSuccess={(newStudents) => {
            if (onAddStudentsBulk) {
              onAddStudentsBulk(newStudents);
            } else {
              newStudents.forEach(s => onAddStudent(s));
            }
          }}
          onClose={() => setIsImportModalOpen(false)}
        />
      </Modal>

      {/* Bulk Homeroom Teacher Modal */}
      <Modal
        isOpen={isBulkHomeroomModalOpen}
        onClose={() => setIsBulkHomeroomModalOpen(false)}
        title="Kelola & Update Massal Wali Kelas"
        subtitle="Ubah nama wali kelas untuk seluruh siswa dalam satu ruangan sekaligus."
        maxWidth="2xl"
      >
        <BulkHomeroomTeacherModal
          students={students}
          onUpdateBulk={handleBulkHomeroomUpdate}
          onClose={() => setIsBulkHomeroomModalOpen(false)}
        />
      </Modal>

      {/* Confirm Clear All Students Modal */}
      <Modal
        isOpen={isClearAllModalOpen}
        onClose={() => !isClearingAll && setIsClearAllModalOpen(false)}
        title="Konfirmasi Kosongkan Semua Data Siswa"
        subtitle="Penghapusan massal daftar siswa, sosiometri, dan absensi siswa."
        maxWidth="md"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 rounded-lg bg-rose-50 border border-rose-200 text-rose-900 leading-relaxed">
            <strong>Perhatian:</strong> Tindakan ini akan menghapus seluruh{' '}
            <strong className="font-mono tabular-nums">{students.length} data siswa</strong> beserta data sosiometri dan riwayat absensi terkait (baik di perangkat ini maupun di Firebase Firestore jika sedang terhubung).
          </div>
          <div className="flex items-center justify-end gap-2.5 pt-2 border-t border-slate-100">
            <button
              type="button"
              disabled={isClearingAll}
              onClick={() => setIsClearAllModalOpen(false)}
              className="px-4 py-2 rounded-lg border border-slate-300 bg-white hover:bg-slate-50 text-slate-700 font-semibold cursor-pointer"
            >
              Batal
            </button>
            <button
              type="button"
              disabled={isClearingAll}
              onClick={async () => {
                if (!onClearAllStudents) return;
                setIsClearingAll(true);
                try {
                  await onClearAllStudents();
                  setIsClearAllModalOpen(false);
                } finally {
                  setIsClearingAll(false);
                }
              }}
              className="px-4 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white font-bold cursor-pointer disabled:opacity-60"
            >
              {isClearingAll ? 'Mengosongkan...' : 'Ya, Kosongkan Semua Siswa'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
