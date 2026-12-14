import React, { useState, useMemo } from 'react';
import { 
  Users, 
  Plus, 
  Trash2, 
  Award, 
  UserX, 
  HeartHandshake, 
  Info, 
  Printer, 
  Compass,
  FileCheck2
} from 'lucide-react';
import { Student, SociometryChoice, GradeRoom, SchoolProfile } from '../../types/bk';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';
import { Modal } from '../common/Modal';

interface SociometryViewProps {
  students: Student[];
  sociometryChoices: SociometryChoice[];
  onAddChoice: (choice: SociometryChoice) => void;
  onDeleteChoice: (id: string) => void;
  schoolProfile: SchoolProfile;
}

export const SociometryView: React.FC<SociometryViewProps> = ({
  students,
  sociometryChoices,
  onAddChoice,
  onDeleteChoice,
  schoolProfile
}) => {
  const availableGrades = useMemo(() => {
    return Array.from(new Set(students.map(s => s.gradeRoom))).sort();
  }, [students]);

  const [selectedGrade, setSelectedGrade] = useState<string>(availableGrades[0] || '');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState(false);

  // Filter students in selected grade
  const classStudents = useMemo(() => {
    return students
      .filter(s => s.gradeRoom === selectedGrade)
      .sort((a, b) => a.name.localeCompare(b.name, 'id'));
  }, [students, selectedGrade]);

  // Filter sociometry in selected grade
  const classChoices = useMemo(() => {
    return sociometryChoices.filter(sc => sc.gradeRoom === selectedGrade);
  }, [sociometryChoices, selectedGrade]);

  // Calculation Matrix
  const matrixData = useMemo(() => {
    // map studentId -> choice summary
    const scoreMap: Record<string, { choice1: number; choice2: number; choice3: number; totalWeight: number; totalCount: number }> = {};
    
    classStudents.forEach(s => {
      scoreMap[s.id] = { choice1: 0, choice2: 0, choice3: 0, totalWeight: 0, totalCount: 0 };
    });

    classChoices.forEach(c => {
      if (scoreMap[c.choice1StudentId]) {
        scoreMap[c.choice1StudentId].choice1++;
        scoreMap[c.choice1StudentId].totalWeight += 3;
        scoreMap[c.choice1StudentId].totalCount++;
      }
      if (scoreMap[c.choice2StudentId]) {
        scoreMap[c.choice2StudentId].choice2++;
        scoreMap[c.choice2StudentId].totalWeight += 2;
        scoreMap[c.choice2StudentId].totalCount++;
      }
      if (scoreMap[c.choice3StudentId]) {
        scoreMap[c.choice3StudentId].choice3++;
        scoreMap[c.choice3StudentId].totalWeight += 1;
        scoreMap[c.choice3StudentId].totalCount++;
      }
    });

    return scoreMap;
  }, [classStudents, classChoices]);

  // Identify status
  const { starStudents, isolatedStudents, neglectedStudents } = useMemo(() => {
    const stars: Student[] = [];
    const isolated: Student[] = [];
    const neglected: Student[] = [];

    classStudents.forEach(s => {
      const stats = matrixData[s.id];
      if (!stats) return;
      if (stats.totalCount >= 2) {
        stars.push(s);
      } else if (stats.totalCount === 0) {
        isolated.push(s);
      } else if (stats.totalCount === 1) {
        neglected.push(s);
      }
    });

    return { starStudents: stars, isolatedStudents: isolated, neglectedStudents: neglected };
  }, [classStudents, matrixData]);

  // Form State for new choice
  const [formData, setFormData] = useState({
    studentId: '',
    choice1StudentId: '',
    choice2StudentId: '',
    choice3StudentId: '',
    questionCriteria: 'Teman belajar kelompok dan sahabat curhat paling nyaman',
    notes: ''
  });

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const st = students.find(s => s.id === formData.studentId);
    if (!st || !formData.choice1StudentId) return;

    const newChoice: SociometryChoice = {
      id: 'soc-' + Date.now(),
      studentId: st.id,
      studentName: st.name,
      gradeRoom: selectedGrade,
      academicYear: schoolProfile.academicYear,
      semester: schoolProfile.currentSemester,
      questionCriteria: formData.questionCriteria,
      choice1StudentId: formData.choice1StudentId,
      choice2StudentId: formData.choice2StudentId,
      choice3StudentId: formData.choice3StudentId,
      notes: formData.notes
    };

    onAddChoice(newChoice);
    setIsAddModalOpen(false);
    setFormData({
      studentId: '',
      choice1StudentId: '',
      choice2StudentId: '',
      choice3StudentId: '',
      questionCriteria: 'Teman belajar kelompok dan sahabat curhat paling nyaman',
      notes: ''
    });
  };

  return (
    <div className="space-y-6">
      {/* Top Filter and Controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <HeartHandshake className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-900 tracking-tight">
              Sosiometri & Dinamika Hubungan Sosial Siswa
            </h3>
            <p className="text-xs text-slate-500">
              Instrumen pengukur pola interaksi, pertemanan, dan status sosial di ruang kelas.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Class Filter */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-medium">Pilih Kelas:</span>
            <select
              value={selectedGrade}
              onChange={(e) => setSelectedGrade(e.target.value)}
              className="px-3 py-1.5 border border-slate-300 rounded-lg text-xs font-semibold text-slate-800 bg-white min-w-[120px]"
            >
              {availableGrades.length === 0 ? (
                <option value="">(Belum Ada Data)</option>
              ) : (
                availableGrades.map(grade => (
                  <option key={grade} value={grade}>{grade}</option>
                ))
              )}
            </select>
          </div>

          <button
            onClick={() => setIsAddModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            <span>Input Pilihan Sosiometri</span>
          </button>

          <button
            onClick={() => setIsPrintModalOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Sosiogram / Laporan</span>
          </button>
        </div>
      </div>

      {/* 3 Status Summaries */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Bintang / Populer */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Award className="w-4 h-4 text-emerald-600" />
              Siswa Bintang (Star / Populer)
            </span>
            <span className="text-xs font-mono font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">
              {starStudents.length}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Peserta didik yang paling sering dipilih sebagai teman belajar dan sahabat.
          </p>
          <div className="mt-2 space-y-1">
            {starStudents.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Belum ada siswa dengan frekuensi tinggi.</p>
            ) : (
              starStudents.map(s => (
                <div key={s.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                  <span className="font-semibold text-slate-800">{s.name}</span>
                  <span className="font-mono text-emerald-700 font-semibold">
                    {matrixData[s.id]?.totalCount} Pilihan ({matrixData[s.id]?.totalWeight} Poin)
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Siswa Terisolir (0 Pilihan) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <UserX className="w-4 h-4 text-rose-600" />
              Siswa Terisolir (Isolated - 0 Pilihan)
            </span>
            <span className="text-xs font-mono font-bold text-rose-700 bg-rose-50 px-2 py-0.5 rounded">
              {isolatedStudents.length}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Perlu intervensi khusus Guru BK: tidak ada kawan yang memilihnya di angket.
          </p>
          <div className="mt-2 space-y-1">
            {isolatedStudents.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Tidak ada siswa yang terisolir penuh.</p>
            ) : (
              isolatedStudents.map(s => (
                <div key={s.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                  <span className="font-semibold text-rose-900">{s.name}</span>
                  <span className="text-[11px] text-rose-600 font-medium">Prioritas Bimbingan</span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Siswa Terabaikan (1 Pilihan) */}
        <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-2xs">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
              <Users className="w-4 h-4 text-amber-600" />
              Siswa Terabaikan (Neglected)
            </span>
            <span className="text-xs font-mono font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">
              {neglectedStudents.length}
            </span>
          </div>
          <p className="text-[11px] text-slate-500 mt-2">
            Siswa dengan interaksi sangat terbatas di kelas (hanya 1 kawan yang memilih).
          </p>
          <div className="mt-2 space-y-1">
            {neglectedStudents.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Tidak ada siswa terabaikan.</p>
            ) : (
              neglectedStudents.map(s => (
                <div key={s.id} className="flex items-center justify-between text-xs py-1 border-b border-slate-50">
                  <span className="font-semibold text-slate-800">{s.name}</span>
                  <span className="font-mono text-amber-700 text-xs">1 Pilihan</span>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* Matriks Sosiometri Grid */}
      <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-2xs">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100 mb-4">
          <div>
            <h4 className="text-sm font-bold text-slate-900">
              Tabel Matriks Pilihan Sosiometri Kelas {selectedGrade}
            </h4>
            <p className="text-xs text-slate-500">
              Keterangan: Bobot Pilihan I = 3 Poin, Pilihan II = 2 Poin, Pilihan III = 1 Poin.
            </p>
          </div>
          <span className="text-xs font-medium text-slate-500">
            {classStudents.length} Siswa Terdaftar
          </span>
        </div>

        {classStudents.length === 0 ? (
          <div className="text-center py-10 text-xs text-slate-400">
            Belum ada data siswa di kelas {selectedGrade}. Silakan tambahkan siswa di tab Data Siswa.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-xs border border-slate-200 border-collapse">
              <thead>
                <tr className="bg-slate-100 text-slate-700 text-center">
                  <th className="border border-slate-200 px-3 py-2 text-left w-36">Pemilih \ Dipilih</th>
                  {classStudents.map((s, idx) => (
                    <th key={s.id} className="border border-slate-200 px-2 py-2 w-10 font-mono" title={s.name}>
                      S{idx + 1}
                    </th>
                  ))}
                  <th className="border border-slate-200 px-2 py-2 bg-emerald-50 text-emerald-900 font-bold w-16">
                    Pilihan 1, 2, 3
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {classStudents.map((rowStudent, rIdx) => {
                  const choice = classChoices.find(c => c.studentId === rowStudent.id);
                  return (
                    <tr key={rowStudent.id} className="hover:bg-slate-50">
                      <td className="border border-slate-200 px-3 py-1.5 font-semibold text-slate-900">
                        <span className="font-mono text-slate-400 mr-1.5">S{rIdx + 1}</span>
                        {rowStudent.name}
                      </td>
                      {classStudents.map((colStudent) => {
                        const isSelf = colStudent.id === rowStudent.id;
                        let choiceText = '-';
                        let badgeClass = 'text-slate-300';

                        if (choice) {
                          if (choice.choice1StudentId === colStudent.id) {
                            choiceText = '1';
                            badgeClass = 'bg-emerald-600 text-white font-bold rounded-xs px-1';
                          } else if (choice.choice2StudentId === colStudent.id) {
                            choiceText = '2';
                            badgeClass = 'bg-blue-600 text-white font-semibold rounded-xs px-1';
                          } else if (choice.choice3StudentId === colStudent.id) {
                            choiceText = '3';
                            badgeClass = 'bg-amber-600 text-white font-medium rounded-xs px-1';
                          }
                        }

                        return (
                          <td 
                            key={colStudent.id} 
                            className={`border border-slate-200 px-2 py-1.5 text-center ${
                              isSelf ? 'bg-slate-200/60 text-slate-400' : ''
                            }`}
                          >
                            {isSelf ? 'X' : (
                              <span className={badgeClass}>{choiceText}</span>
                            )}
                          </td>
                        );
                      })}
                      <td className="border border-slate-200 px-2 py-1.5 text-center text-slate-500 font-mono text-[11px]">
                        {choice ? `${students.find(s => s.id === choice.choice1StudentId)?.name.split(' ')[0] || '-'}, ...` : 'Belum isi'}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
              {/* Summary Row */}
              <tfoot className="bg-slate-100 font-bold text-slate-900 text-center">
                <tr>
                  <td className="border border-slate-200 px-3 py-2 text-left">Total Skor Keterpilihan</td>
                  {classStudents.map((colStudent) => {
                    const stats = matrixData[colStudent.id];
                    return (
                      <td key={colStudent.id} className="border border-slate-200 px-2 py-2 font-mono text-emerald-800">
                        {stats ? stats.totalWeight : 0}
                      </td>
                    );
                  })}
                  <td className="border border-slate-200 px-2 py-2 font-mono text-slate-600">-</td>
                </tr>
              </tfoot>
            </table>
          </div>
        )}
      </div>

      {/* Input Choice Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title={`Input Pilihan Sosiometri - Kelas ${selectedGrade}`}
        subtitle="Masukkan nama siswa pemilih dan 3 kawan yang paling ia sukai untuk bekerjasama."
      >
        <form onSubmit={handleAddSubmit} className="space-y-4 text-xs">
          <div>
            <label className="block text-slate-700 font-bold mb-1">Nama Siswa Pemilih *</label>
            <select
              required
              value={formData.studentId}
              onChange={(e) => setFormData({ ...formData, studentId: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            >
              <option value="">-- Pilih Siswa --</option>
              {classStudents.map(s => (
                <option key={s.id} value={s.id}>{s.name} ({s.nis})</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-slate-700 font-bold mb-1">Kriteria Pertanyaan</label>
            <input
              type="text"
              value={formData.questionCriteria}
              onChange={(e) => setFormData({ ...formData, questionCriteria: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-emerald-800 font-bold mb-1">Pilihan 1 (Bobot 3) *</label>
              <select
                required
                value={formData.choice1StudentId}
                onChange={(e) => setFormData({ ...formData, choice1StudentId: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
              >
                <option value="">-- Siswa Pilihan 1 --</option>
                {classStudents.filter(s => s.id !== formData.studentId).map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-blue-800 font-bold mb-1">Pilihan 2 (Bobot 2)</label>
              <select
                value={formData.choice2StudentId}
                onChange={(e) => setFormData({ ...formData, choice2StudentId: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
              >
                <option value="">-- Siswa Pilihan 2 --</option>
                {classStudents.filter(s => s.id !== formData.studentId && s.id !== formData.choice1StudentId).map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-amber-800 font-bold mb-1">Pilihan 3 (Bobot 1)</label>
              <select
                value={formData.choice3StudentId}
                onChange={(e) => setFormData({ ...formData, choice3StudentId: e.target.value })}
                className="w-full px-2.5 py-1.5 border border-slate-300 rounded text-xs"
              >
                <option value="">-- Siswa Pilihan 3 --</option>
                {classStudents.filter(s => s.id !== formData.studentId && s.id !== formData.choice1StudentId && s.id !== formData.choice2StudentId).map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-slate-700 font-medium mb-1">Catatan Tambahan / Alasan Pilihan</label>
            <textarea
              rows={2}
              value={formData.notes}
              onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
              className="w-full px-3 py-2 border border-slate-300 rounded-lg text-xs"
              placeholder="Contoh: Karena selalu kompak saat tugas prakarya..."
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
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold"
            >
              Simpan Pilihan Sosiometri
            </button>
          </div>
        </form>
      </Modal>

      {/* Official Sosiometri Print Modal */}
      <Modal
        isOpen={isPrintModalOpen}
        onClose={() => setIsPrintModalOpen(false)}
        title="Laporan Hasil Analisis Sosiometri Resmi"
        maxWidth="4xl"
      >
        <div className="space-y-4">
          <div className="flex justify-end no-print">
            <button
              onClick={() => window.print()}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold"
            >
              <Printer className="w-4 h-4" />
              <span>Cetak / Print PDF Resmi</span>
            </button>
          </div>

          <div className="bg-white p-6 rounded border border-slate-200 print-page text-xs">
            <OfficialKopSurat
              profile={schoolProfile}
              subTitle={`LAPORAN ANALISIS SOSIOMETRI & POLA PERTEMANAN KELAS ${selectedGrade}`}
            />

            <div className="mt-4 space-y-4">
              <div className="grid grid-cols-2 gap-2 pb-3 border-b border-slate-200">
                <p><strong>Kelas / Ruang:</strong> {selectedGrade}</p>
                <p><strong>Tahun Ajaran:</strong> {schoolProfile.academicYear} (Semester {schoolProfile.currentSemester})</p>
                <p><strong>Jumlah Siswa Dianalisis:</strong> {classStudents.length} Siswa</p>
                <p><strong>Instrumen:</strong> Angket Pilihan Teman Sebaya (Sosiometri)</p>
              </div>

              <div>
                <h5 className="font-bold text-slate-900 mb-2 uppercase">1. Rekapitulasi Status Keterpilihan</h5>
                <table className="w-full border border-slate-300 border-collapse text-[11px]">
                  <thead>
                    <tr className="bg-slate-100">
                      <th className="border border-slate-300 p-1 text-center w-8">No</th>
                      <th className="border border-slate-300 p-1 text-left">Nama Siswa</th>
                      <th className="border border-slate-300 p-1 text-center w-16">Pilihan I</th>
                      <th className="border border-slate-300 p-1 text-center w-16">Pilihan II</th>
                      <th className="border border-slate-300 p-1 text-center w-16">Pilihan III</th>
                      <th className="border border-slate-300 p-1 text-center w-20">Total Bobot</th>
                      <th className="border border-slate-300 p-1 text-center w-28">Status Sosiometri</th>
                    </tr>
                  </thead>
                  <tbody>
                    {classStudents.map((s, idx) => {
                      const stats = matrixData[s.id] || { choice1: 0, choice2: 0, choice3: 0, totalWeight: 0, totalCount: 0 };
                      let statusLabel = 'Rata-rata';
                      if (stats.totalCount >= 2) statusLabel = 'Bintang (Populer)';
                      else if (stats.totalCount === 0) statusLabel = 'Terisolir (0 Pilihan)';
                      else if (stats.totalCount === 1) statusLabel = 'Terabaikan';

                      return (
                        <tr key={s.id}>
                          <td className="border border-slate-300 p-1 text-center font-mono">{idx + 1}</td>
                          <td className="border border-slate-300 p-1 font-semibold">{s.name}</td>
                          <td className="border border-slate-300 p-1 text-center font-mono">{stats.choice1}</td>
                          <td className="border border-slate-300 p-1 text-center font-mono">{stats.choice2}</td>
                          <td className="border border-slate-300 p-1 text-center font-mono">{stats.choice3}</td>
                          <td className="border border-slate-300 p-1 text-center font-mono font-bold">{stats.totalWeight}</td>
                          <td className="border border-slate-300 p-1 text-center font-medium">{statusLabel}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <div>
                <h5 className="font-bold text-slate-900 mb-1 uppercase">2. Rekomendasi & Tindak Lanjut Guru BK</h5>
                <div className="bg-slate-50 p-3 rounded border border-slate-200 space-y-1.5 text-slate-700">
                  <p>
                    • <strong>Bagi Siswa Bintang:</strong> Dilibatkan sebagai tutor sebaya (peer tutor) dan ketua kelompok kerja untuk menstimulasi inklusivitas kawan sekelas.
                  </p>
                  <p>
                    • <strong>Bagi Siswa Terisolir ({isolatedStudents.map(s => s.name).join(', ') || 'Nihil'}):</strong> Segera diagendakan konseling individual bimbingan sosial dan dipasangkan secara terencana dengan siswa berkarakter pengayom dalam dinamika kelompok.
                  </p>
                  <p>
                    • <strong>Bimbingan Klasikal:</strong> Pelaksanaan materi pembentukan tim, empati sosial, dan stop pengelompokan eksklusif (klik negatif).
                  </p>
                </div>
              </div>

              <PrintSignatureBlock profile={schoolProfile} />
            </div>
          </div>
        </div>
      </Modal>
    </div>
  );
};
