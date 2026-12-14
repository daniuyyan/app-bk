import React, { useState, useMemo } from 'react';
import { Student, GradeRoom } from '../../types/bk';
import { UserCheck, Save, X } from 'lucide-react';

interface BulkHomeroomTeacherModalProps {
  students: Student[];
  onUpdateBulk: (classUpdates: { gradeRoom: string; homeroomTeacher: string; homeroomTeacherNip: string }[]) => void;
  onClose: () => void;
}

export const BulkHomeroomTeacherModal: React.FC<BulkHomeroomTeacherModalProps> = ({
  students,
  onUpdateBulk,
  onClose
}) => {
  // Get unique classes and their current homeroom teacher
  const classData = useMemo(() => {
    const classes = Array.from(new Set(students.map(s => s.gradeRoom))).sort();
    return classes.map(grade => {
      const studentInClass = students.find(s => s.gradeRoom === grade);
      return {
        gradeRoom: grade,
        homeroomTeacher: studentInClass?.homeroomTeacher || '',
        homeroomTeacherNip: studentInClass?.homeroomTeacherNip || ''
      };
    });
  }, [students]);

  const [localUpdates, setLocalUpdates] = useState(classData);

  const handleTeacherChange = (grade: string, field: 'homeroomTeacher' | 'homeroomTeacherNip', name: string) => {
    setLocalUpdates(prev => prev.map(item => 
      item.gradeRoom === grade ? { ...item, [field]: name } : item
    ));
  };

  const handleSave = () => {
    onUpdateBulk(localUpdates);
    onClose();
  };

  return (
    <div className="space-y-4 text-xs">
      <div className="bg-amber-50 border border-amber-200 p-3 rounded-lg text-amber-800 flex items-start gap-2.5">
        <UserCheck className="w-4 h-4 shrink-0 mt-0.5" />
        <p>
          Fitur ini memudahkan Anda mengubah nama <strong>Wali Kelas</strong> dan <strong>NIP</strong> untuk seluruh siswa dalam satu ruangan sekaligus. 
          Cukup ketik data pada kolom di bawah ini dan klik Simpan.
        </p>
      </div>

      <div className="max-h-[400px] overflow-y-auto border border-slate-200 rounded-xl">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-50 sticky top-0 border-b border-slate-200 z-10">
            <tr>
              <th className="px-4 py-3 font-semibold text-slate-700 w-32">Ruang / Kelas</th>
              <th className="px-4 py-3 font-semibold text-slate-700">Nama Wali Kelas</th>
              <th className="px-4 py-3 font-semibold text-slate-700">NIP Wali Kelas</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {localUpdates.length === 0 ? (
              <tr>
                <td colSpan={3} className="px-4 py-8 text-center text-slate-400">
                  Belum ada data kelas terdeteksi. Silakan impor atau tambah siswa terlebih dahulu.
                </td>
              </tr>
            ) : (
              localUpdates.map((item) => (
                <tr key={item.gradeRoom} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <span className="font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                      {item.gradeRoom}
                    </span>
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.homeroomTeacher}
                      onChange={(e) => handleTeacherChange(item.gradeRoom, 'homeroomTeacher', e.target.value)}
                      placeholder="Nama Wali Kelas..."
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-emerald-600 focus:border-emerald-600 bg-white"
                    />
                  </td>
                  <td className="px-4 py-3">
                    <input
                      type="text"
                      value={item.homeroomTeacherNip}
                      onChange={(e) => handleTeacherChange(item.gradeRoom, 'homeroomTeacherNip', e.target.value)}
                      placeholder="NIP Wali Kelas..."
                      className="w-full px-3 py-1.5 border border-slate-300 rounded-lg focus:outline-emerald-600 focus:border-emerald-600 bg-white font-mono"
                    />
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
        <button
          type="button"
          onClick={onClose}
          className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 font-semibold hover:bg-slate-50"
        >
          Batal
        </button>
        <button
          type="button"
          onClick={handleSave}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-semibold shadow-xs"
        >
          <Save className="w-4 h-4" />
          <span>Simpan Perubahan Wali Kelas</span>
        </button>
      </div>
    </div>
  );
};
