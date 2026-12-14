import React, { useState, useRef } from 'react';
import { UploadCloud, FileSpreadsheet, Download, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import { Student, SchoolProfile } from '../../types/bk';
import { ExcelService } from '../../utils/excelExport';

interface ImportExcelModalProps {
  schoolProfile: SchoolProfile;
  onImportSuccess: (newStudents: Student[]) => void;
  onClose: () => void;
}

export const ImportExcelModal: React.FC<ImportExcelModalProps> = ({
  onImportSuccess,
  onClose
}) => {
  const [file, setFile] = useState<File | null>(null);
  const [parsedRows, setParsedRows] = useState<Partial<Student>[]>([]);
  const [errors, setErrors] = useState<string[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isCommitting, setIsCommitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setIsProcessing(true);
    setErrors([]);

    const result = await ExcelService.parseStudentExcel(selectedFile);
    setIsProcessing(false);
    setParsedRows(result.students);
    setErrors(result.errors);
  };

  const handleCommitImport = () => {
    if (parsedRows.length === 0 || isCommitting) return;
    setIsCommitting(true);
    onImportSuccess(parsedRows as Student[]);
    onClose();
  };

  return (
    <div className="space-y-5">
      {/* Step 1: Download Template */}
      <div className="p-4 rounded-lg bg-emerald-50/70 border border-emerald-200 flex items-center justify-between gap-4">
        <div>
          <h4 className="text-xs font-bold text-emerald-950">1. Unduh Format Template (Mendukung Format Dapodik)</h4>
          <p className="text-xs text-emerald-800 mt-0.5">
            Gunakan format kolom resmi atau ekspor dari Dapodik agar data identitas, orang tua, dan bantuan (KIP/KPS) terimpor otomatis.
          </p>
        </div>
        <button
          onClick={ExcelService.downloadStudentTemplate}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-emerald-300 text-emerald-800 hover:bg-emerald-100 rounded-lg text-xs font-semibold shrink-0 transition-colors shadow-2xs"
        >
          <Download className="w-4 h-4 text-emerald-600" />
          <span>Unduh Template (.xlsx)</span>
        </button>
      </div>

      {/* Step 2: Upload File Box */}
      <div>
        <label className="block text-xs font-bold text-slate-700 mb-1.5">
          2. Unggah File Excel Yang Telah Diisi
        </label>
        <div 
          onClick={() => fileInputRef.current?.click()}
          className="border-2 border-dashed border-slate-300 hover:border-emerald-500 rounded-xl p-6 text-center cursor-pointer bg-slate-50/50 hover:bg-emerald-50/20 transition-all group"
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".xlsx, .xls, .csv"
            className="hidden"
          />
          <UploadCloud className="w-10 h-10 text-slate-400 group-hover:text-emerald-600 mx-auto transition-colors" />
          <p className="text-xs font-semibold text-slate-700 mt-2">
            {file ? file.name : 'Klik untuk memilih file Excel dari komputer'}
          </p>
          <p className="text-[11px] text-slate-400 mt-0.5">
            Mendukung ekstensi .xlsx, .xls, dan .csv
          </p>
        </div>
      </div>

      {/* Errors alert */}
      {errors.length > 0 && (
        <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 space-y-1">
          <div className="flex items-center gap-1.5 font-bold text-amber-800">
            <AlertCircle className="w-4 h-4 text-amber-600" />
            <span>Pemberitahuan Format:</span>
          </div>
          <ul className="list-disc list-inside text-[11px] text-amber-700 pl-1">
            {errors.map((err, idx) => (
              <li key={idx}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Preview Table */}
      {parsedRows.length > 0 && (
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-800">
              Pratinjau Data Siswa ({parsedRows.length} Baris Siap Dimasukkan)
            </span>
            <span className="text-xs font-semibold text-emerald-700">Valid</span>
          </div>

          <div className="border border-slate-200 rounded-lg overflow-x-auto max-h-56">
            <table className="w-full text-xs text-left">
              <thead className="bg-slate-100 text-slate-600 sticky top-0 border-b border-slate-200">
                <tr>
                  <th className="px-3 py-2 text-center w-8">No</th>
                  <th className="px-3 py-2">Nama Lengkap</th>
                  <th className="px-3 py-2">NIS/NIPD</th>
                  <th className="px-3 py-2">Kelas</th>
                  <th className="px-3 py-2">JK</th>
                  <th className="px-3 py-2">Orang Tua</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {parsedRows.map((s, idx) => (
                  <tr key={idx} className="hover:bg-slate-50">
                    <td className="px-3 py-1.5 text-center font-mono text-slate-400">{idx + 1}</td>
                    <td className="px-3 py-1.5 font-semibold text-slate-900">{s.name}</td>
                    <td className="px-3 py-1.5 font-mono text-slate-600">{s.nis || s.nipd}</td>
                    <td className="px-3 py-1.5 font-medium text-slate-700">{s.gradeRoom}</td>
                    <td className="px-3 py-1.5 text-slate-600">{s.gender}</td>
                    <td className="px-3 py-1.5 text-slate-600">{s.parentName}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200">
        <button
          onClick={onClose}
          className="px-4 py-2 border border-slate-300 rounded-lg text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
        >
          Batal
        </button>
        <button
          type="button"
          disabled={parsedRows.length === 0 || isProcessing || isCommitting}
          onClick={handleCommitImport}
          className="flex items-center gap-1.5 px-4 py-2 bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
        >
          <CheckCircle className="w-4 h-4" />
          <span>Simpan ke Database ({parsedRows.length} Siswa)</span>
        </button>
      </div>
    </div>
  );
};
