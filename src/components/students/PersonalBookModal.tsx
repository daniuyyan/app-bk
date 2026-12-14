import React, { useState } from 'react';
import { Printer, Save, Edit3, User, Heart, Sparkles, BookCheck, Shield } from 'lucide-react';
import { Student, SchoolProfile, IndividualCounseling, PersonalBookData } from '../../types/bk';
import { OfficialKopSurat } from '../common/OfficialKopSurat';
import { PrintSignatureBlock } from '../common/PrintSignatureBlock';

interface PersonalBookModalProps {
  student: Student;
  schoolProfile: SchoolProfile;
  counselings: IndividualCounseling[];
  onSavePersonalBook: (studentId: string, data: PersonalBookData) => void;
  onClose: () => void;
}

export const PersonalBookModal: React.FC<PersonalBookModalProps> = ({
  student,
  schoolProfile,
  counselings,
  onSavePersonalBook,
  onClose
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const emptyParent = { name: '', birthYear: '', education: '', job: '', income: '', nik: '' };

  const [formData, setFormData] = useState<PersonalBookData>(() => {
    if (!student.personalBook) {
      return {
        father: { ...emptyParent, name: student.parentName || '' },
        mother: { ...emptyParent },
        guardian: { ...emptyParent },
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
        hobbies: '',
        talents: '',
        careerGoal: '',
        healthHistory: 'Sehat jasmani dan rohani',
        personalityTraits: 'Baik, kooperatif',
        academicNotes: ''
      };
    }

    // Migration logic for old data structure
    const pb = student.personalBook as any;
    if (pb.fatherName !== undefined && pb.father === undefined) {
      return {
        ...pb,
        father: { ...emptyParent, name: pb.fatherName || '', job: pb.fatherJob || '' },
        mother: { ...emptyParent, name: pb.motherName || '', job: pb.motherJob || '' },
        guardian: { ...emptyParent },
        birthPlace: pb.birthPlace || '',
        birthDate: pb.birthDate || '',
        nik: pb.nik || '',
        religion: pb.religion || '',
        rt: pb.rt || '',
        rw: pb.rw || '',
        hamlet: pb.hamlet || '',
        village: pb.village || '',
        district: pb.district || '',
        postalCode: pb.postalCode || '',
        residenceType: pb.residenceType || '',
        transportation: pb.transportation || '',
        email: pb.email || '',
        skhun: pb.skhun || '',
        kpsReceiver: !!pb.kpsReceiver,
        kpsNumber: pb.kpsNumber || '',
        kipReceiver: !!pb.kipReceiver,
        kipNumber: pb.kipNumber || '',
        kipName: pb.kipName || '',
        kksNumber: pb.kksNumber || '',
        birthCertReg: pb.birthCertReg || '',
        bankName: pb.bankName || '',
        bankAccount: pb.bankAccount || '',
        bankAccountName: pb.bankAccountName || '',
        pipEligible: !!pb.pipEligible,
        pipReason: pb.pipReason || '',
        specialNeeds: pb.specialNeeds || '',
        previousSchool: pb.previousSchool || '',
        latitude: pb.latitude || '',
        longitude: pb.longitude || '',
        familyCardNumber: pb.familyCardNumber || '',
        weight: pb.weight || 0,
        height: pb.height || 0,
        headCircumference: pb.headCircumference || 0,
        distanceToSchool: pb.distanceToSchool || 0
      };
    }

    return student.personalBook;
  });

  const studentCounselings = counselings.filter(c => c.studentId === student.id || c.studentName === student.name);

  const handleSave = () => {
    onSavePersonalBook(student.id, formData);
    setIsEditing(false);
  };

  const handlePrint = () => {
    window.print();
  };

  const ParentEditSection = ({ title, data, field }: { title: string, data: any, field: 'father' | 'mother' | 'guardian' }) => (
    <div className="space-y-3 p-3 rounded-lg bg-slate-50 border border-slate-200">
      <h5 className="text-[11px] font-bold text-slate-700 uppercase">{title}</h5>
      <div className="grid grid-cols-2 gap-3">
        <input placeholder="Nama" value={data.name} onChange={e => setFormData({...formData, [field]: {...data, name: e.target.value}})} className="w-full px-2 py-1.5 border border-slate-300 rounded text-[11px]" />
        <input placeholder="NIK" value={data.nik} onChange={e => setFormData({...formData, [field]: {...data, nik: e.target.value}})} className="w-full px-2 py-1.5 border border-slate-300 rounded text-[11px]" />
        <input placeholder="Tahun Lahir" value={data.birthYear} onChange={e => setFormData({...formData, [field]: {...data, birthYear: e.target.value}})} className="w-full px-2 py-1.5 border border-slate-300 rounded text-[11px]" />
        <input placeholder="Pendidikan" value={data.education} onChange={e => setFormData({...formData, [field]: {...data, education: e.target.value}})} className="w-full px-2 py-1.5 border border-slate-300 rounded text-[11px]" />
        <input placeholder="Pekerjaan" value={data.job} onChange={e => setFormData({...formData, [field]: {...data, job: e.target.value}})} className="w-full px-2 py-1.5 border border-slate-300 rounded text-[11px]" />
        <input placeholder="Penghasilan" value={data.income} onChange={e => setFormData({...formData, [field]: {...data, income: e.target.value}})} className="w-full px-2 py-1.5 border border-slate-300 rounded text-[11px]" />
      </div>
    </div>
  );

  const ParentViewSection = ({ title, data }: { title: string, data: any }) => (
    <div className="space-y-1">
      <h5 className="text-[10px] font-bold text-slate-500 uppercase">{title}</h5>
      <div className="grid grid-cols-2 gap-x-4 text-[11px]">
        <p><span className="text-slate-400">Nama:</span> <span className="font-semibold">{data.name || '-'}</span></p>
        <p><span className="text-slate-400">NIK:</span> <span>{data.nik || '-'}</span></p>
        <p><span className="text-slate-400">Pekerjaan:</span> <span>{data.job || '-'}</span></p>
        <p><span className="text-slate-400">Penghasilan:</span> <span>{data.income || '-'}</span></p>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      {/* Top Action Bar (no print) */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 no-print">
        <div className="flex items-center gap-2">
          <Shield className="w-4 h-4 text-emerald-600" />
          <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
            Dokumen Rahasia Bimbingan Konseling (BK)
          </span>
        </div>
        <div className="flex items-center gap-2">
          {isEditing ? (
            <button
              onClick={handleSave}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Perubahan</span>
            </button>
          ) : (
            <button
              onClick={() => setIsEditing(true)}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-xs font-semibold transition-colors shadow-2xs"
            >
              <Edit3 className="w-4 h-4" />
              <span>Edit Data Lengkap</span>
            </button>
          )}

          <button
            onClick={handlePrint}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-900 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold transition-colors shadow-xs"
          >
            <Printer className="w-4 h-4" />
            <span>Cetak Buku Pribadi</span>
          </button>
        </div>
      </div>

      {/* Printable Paper Canvas */}
      <div className="bg-white p-6 sm:p-8 rounded-lg border border-slate-200 shadow-sm print-page">
        {/* Official Kop Surat */}
        <OfficialKopSurat 
          profile={schoolProfile} 
          subTitle="BUKU PRIBADI SISWA (CUMULATIVE RECORD)" 
        />

        {/* Basic Header Info */}
        <div className="mt-4 flex flex-col sm:flex-row gap-6 items-start">
          <div className="w-32 h-40 border-2 border-slate-300 rounded-md overflow-hidden bg-slate-100 flex flex-col items-center justify-center shrink-0">
            {student.photoUrl ? (
              <img src={student.photoUrl} alt={student.name} className="w-full h-full object-cover" />
            ) : (
              <div className="text-center p-2 text-slate-400">
                <User className="w-12 h-12 mx-auto stroke-1" />
                <span className="text-[10px] block mt-1">Foto 3x4</span>
              </div>
            )}
          </div>

          <div className="flex-1 w-full text-xs">
            <table className="w-full border-collapse">
              <tbody>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 font-semibold text-slate-600 w-36">Nama Lengkap</td>
                  <td className="py-1.5 font-bold text-slate-900">: {student.name}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 font-semibold text-slate-600">NIS / NISN / NIPD</td>
                  <td className="py-1.5 font-mono text-slate-800">: {student.nis} / {student.nisn} / {student.nipd || '-'}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 font-semibold text-slate-600">Kelas / Ruang</td>
                  <td className="py-1.5 font-semibold text-slate-800">: {student.gradeRoom}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 font-semibold text-slate-600">TTL / NIK</td>
                  <td className="py-1.5 text-slate-800">: {formData.birthPlace || '-'}, {formData.birthDate || '-'} / {formData.nik || '-'}</td>
                </tr>
                <tr className="border-b border-slate-200">
                  <td className="py-1.5 font-semibold text-slate-600">Agama / Gender</td>
                  <td className="py-1.5 text-slate-800">: {formData.religion || '-'} / {student.gender === 'L' ? 'Laki-laki' : 'Perempuan'}</td>
                </tr>
                <tr>
                  <td className="py-1.5 font-semibold text-slate-600">Alamat Rumah</td>
                  <td className="py-1.5 text-slate-800">: {student.address} (RT {formData.rt}/RW {formData.rw}, {formData.village})</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Section 1: Identitas & Keluarga */}
        <div className="mt-6 pt-4 border-t-2 border-slate-800">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-1.5 border-b border-slate-200 pb-1">
            <User className="w-3.5 h-3.5" />
            <span>I. DATA KELUARGA & TEMPAT TINGGAL</span>
          </h4>

          {isEditing ? (
            <div className="space-y-6">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-[10px]">
                <div className="col-span-2">
                  <label className="block text-slate-600 font-bold mb-1">Tempat & Tanggal Lahir</label>
                  <div className="flex gap-2">
                    <input value={formData.birthPlace} onChange={e => setFormData({...formData, birthPlace: e.target.value})} className="w-1/2 px-2 py-1.5 border border-slate-300 rounded" placeholder="Tempat" />
                    <input value={formData.birthDate} onChange={e => setFormData({...formData, birthDate: e.target.value})} className="w-1/2 px-2 py-1.5 border border-slate-300 rounded" placeholder="YYYY-MM-DD" />
                  </div>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">NIK Siswa</label>
                  <input value={formData.nik} onChange={e => setFormData({...formData, nik: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Agama</label>
                  <input value={formData.religion} onChange={e => setFormData({...formData, religion: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <ParentEditSection title="Data Ayah Kandung" data={formData.father} field="father" />
                <ParentEditSection title="Data Ibu Kandung" data={formData.mother} field="mother" />
                <ParentEditSection title="Data Wali (Jika Ada)" data={formData.guardian} field="guardian" />
              </div>

              <div className="grid grid-cols-4 gap-3 text-[10px]">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Dusun / Lingkungan</label>
                  <input value={formData.hamlet} onChange={e => setFormData({...formData, hamlet: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Kelurahan</label>
                  <input value={formData.village} onChange={e => setFormData({...formData, village: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Kecamatan</label>
                  <input value={formData.district} onChange={e => setFormData({...formData, district: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">No KK</label>
                  <input value={formData.familyCardNumber} onChange={e => setFormData({...formData, familyCardNumber: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-6">
                <ParentViewSection title="Ayah Kandung" data={formData.father} />
                <ParentViewSection title="Ibu Kandung" data={formData.mother} />
                <ParentViewSection title="Wali Siswa" data={formData.guardian} />
              </div>
              <div className="grid grid-cols-4 gap-x-4 gap-y-1 text-[11px] bg-slate-50 p-3 rounded border border-slate-100">
                <p><span className="text-slate-500">Alamat:</span> <span className="font-medium">{student.address}</span></p>
                <p><span className="text-slate-500">Kelurahan:</span> <span>{formData.village || '-'}</span></p>
                <p><span className="text-slate-500">Kecamatan:</span> <span>{formData.district || '-'}</span></p>
                <p><span className="text-slate-500">No. KK:</span> <span className="font-mono">{formData.familyCardNumber || '-'}</span></p>
                <p><span className="text-slate-500">Anak Ke:</span> <span>{formData.childNumber} dari {formData.totalSiblings} bersaudara</span></p>
                <p><span className="text-slate-500">Transportasi:</span> <span>{formData.transportation || '-'}</span></p>
                <p><span className="text-slate-500">Jenis Tinggal:</span> <span>{formData.residenceType || '-'}</span></p>
                <p><span className="text-slate-500">Email:</span> <span>{formData.email || '-'}</span></p>
              </div>
            </div>
          )}
        </div>

        {/* Section 2: Kesejahteraan & Fisik */}
        <div className="mt-6 pt-4 border-t-2 border-slate-800">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-1.5 border-b border-slate-200 pb-1">
            <Heart className="w-3.5 h-3.5" />
            <span>II. DATA KESEJAHTERAAN, FISIK & KESEHATAN</span>
          </h4>

          {isEditing ? (
            <div className="space-y-4 text-[10px]">
              <div className="grid grid-cols-4 gap-3">
                <div className="flex items-center gap-2 pt-6">
                  <input type="checkbox" checked={formData.kpsReceiver} onChange={e => setFormData({...formData, kpsReceiver: e.target.checked})} id="kps" />
                  <label htmlFor="kps" className="font-bold">Penerima KPS</label>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">No KPS</label>
                  <input value={formData.kpsNumber} onChange={e => setFormData({...formData, kpsNumber: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div className="flex items-center gap-2 pt-6">
                  <input type="checkbox" checked={formData.kipReceiver} onChange={e => setFormData({...formData, kipReceiver: e.target.checked})} id="kip" />
                  <label htmlFor="kip" className="font-bold">Penerima KIP</label>
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">No KIP</label>
                  <input value={formData.kipNumber} onChange={e => setFormData({...formData, kipNumber: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
              </div>

              <div className="grid grid-cols-4 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Tinggi Badan (cm)</label>
                  <input type="number" value={formData.height} onChange={e => setFormData({...formData, height: parseInt(e.target.value) || 0})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Berat Badan (kg)</label>
                  <input type="number" value={formData.weight} onChange={e => setFormData({...formData, weight: parseInt(e.target.value) || 0})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Lingkar Kepala (cm)</label>
                  <input type="number" value={formData.headCircumference} onChange={e => setFormData({...formData, headCircumference: parseInt(e.target.value) || 0})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Jarak Sekolah (km)</label>
                  <input type="number" value={formData.distanceToSchool} onChange={e => setFormData({...formData, distanceToSchool: parseInt(e.target.value) || 0})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Riwayat Kesehatan</label>
                  <input value={formData.healthHistory} onChange={e => setFormData({...formData, healthHistory: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Kebutuhan Khusus</label>
                  <input value={formData.specialNeeds} onChange={e => setFormData({...formData, specialNeeds: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-8 text-[11px]">
              <div className="space-y-2">
                <p><span className="text-slate-500">Penerima KPS/KIP:</span> <span className="font-semibold">{formData.kpsReceiver || formData.kipReceiver ? 'Ya' : 'Tidak'}</span></p>
                <p><span className="text-slate-500">Nomor KIP:</span> <span className="font-mono">{formData.kipNumber || '-'}</span></p>
                <p><span className="text-slate-500">Sekolah Asal:</span> <span>{formData.previousSchool || '-'}</span></p>
                <p><span className="text-slate-500">Kebutuhan Khusus:</span> <span>{formData.specialNeeds || 'Tidak Ada'}</span></p>
              </div>
              <div className="space-y-2">
                <div className="grid grid-cols-2 gap-2 bg-emerald-50 p-3 rounded-lg border border-emerald-100">
                  <p><span className="text-emerald-700 block text-[9px] uppercase font-bold">Tinggi</span> <span className="text-lg font-bold">{formData.height} cm</span></p>
                  <p><span className="text-emerald-700 block text-[9px] uppercase font-bold">Berat</span> <span className="text-lg font-bold">{formData.weight} kg</span></p>
                  <p><span className="text-emerald-700 block text-[9px] uppercase font-bold">Lingkar Kepala</span> <span className="font-bold">{formData.headCircumference} cm</span></p>
                  <p><span className="text-emerald-700 block text-[9px] uppercase font-bold">Jarak Sekolah</span> <span className="font-bold">{formData.distanceToSchool} KM</span></p>
                </div>
                <p className="mt-2"><span className="text-slate-500">Riwayat Kesehatan:</span> <span className="font-medium italic">{formData.healthHistory}</span></p>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Minat & Bakat */}
        <div className="mt-6 pt-4 border-t-2 border-slate-800">
          <h4 className="text-[11px] font-bold uppercase tracking-wider text-slate-900 mb-4 flex items-center gap-1.5 border-b border-slate-200 pb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>III. MINAT, BAKAT & POTENSI PSIKOLOGIS</span>
          </h4>

          {isEditing ? (
            <div className="space-y-4 text-[10px]">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Hobi / Kegemaran</label>
                  <input value={formData.hobbies} onChange={e => setFormData({...formData, hobbies: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
                <div>
                  <label className="block text-slate-600 font-bold mb-1">Bakat Khusus</label>
                  <input value={formData.talents} onChange={e => setFormData({...formData, talents: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
                </div>
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-1">Cita-cita</label>
                <input value={formData.careerGoal} onChange={e => setFormData({...formData, careerGoal: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
              </div>
              <div>
                <label className="block text-slate-600 font-bold mb-1">Catatan Kepribadian & Akademik</label>
                <textarea rows={3} value={formData.personalityTraits} onChange={e => setFormData({...formData, personalityTraits: e.target.value})} className="w-full px-2 py-1.5 border border-slate-300 rounded" />
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 text-[11px]">
              <div className="grid grid-cols-2 gap-4">
                <p><span className="text-slate-500 font-medium">Hobi / Kegemaran:</span> <span className="text-slate-800">{formData.hobbies || '-'}</span></p>
                <p><span className="text-slate-500 font-medium">Bakat / Potensi:</span> <span className="text-slate-800">{formData.talents || '-'}</span></p>
              </div>
              <p><span className="text-slate-500 font-medium">Cita-Cita Karir:</span> <strong className="text-slate-900">{formData.careerGoal || '-'}</strong></p>
              <div className="bg-slate-50 p-3 rounded border border-slate-200">
                <span className="text-slate-500 font-bold text-[9px] uppercase block mb-1">Observasi Kepribadian:</span>
                <p className="text-slate-800 whitespace-pre-wrap">{formData.personalityTraits || 'Tidak ada catatan khusus.'}</p>
              </div>
            </div>
          )}
        </div>

        {/* Section 3: Riwayat Konseling & Layanan BK Terpadu */}
        <div className="mt-6 pt-4 border-t border-slate-200">
          <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-3 flex items-center gap-1.5">
            <BookCheck className="w-3.5 h-3.5" />
            <span>III. Rekam Jejak Layanan Konseling yang Diterima</span>
          </h4>

          {studentCounselings.length === 0 ? (
            <p className="text-xs text-slate-400 italic py-2">
              Belum ada riwayat konseling formal tercatat untuk siswa ini.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-[11px] border border-slate-300 border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-slate-700">
                    <th className="border border-slate-300 px-2 py-1 text-center w-8">No</th>
                    <th className="border border-slate-300 px-2 py-1 text-left w-24">Tanggal</th>
                    <th className="border border-slate-300 px-2 py-1 text-left w-20">Bidang</th>
                    <th className="border border-slate-300 px-2 py-1 text-left">Permasalahan / Keluhan</th>
                    <th className="border border-slate-300 px-2 py-1 text-left">Tindak Lanjut & Hasil</th>
                    <th className="border border-slate-300 px-2 py-1 text-center w-20">Status</th>
                  </tr>
                </thead>
                <tbody>
                  {studentCounselings.map((c, idx) => (
                    <tr key={c.id}>
                      <td className="border border-slate-300 px-2 py-1 text-center font-mono">{idx + 1}</td>
                      <td className="border border-slate-300 px-2 py-1 font-mono">{c.date}</td>
                      <td className="border border-slate-300 px-2 py-1 font-semibold">{c.domain}</td>
                      <td className="border border-slate-300 px-2 py-1">{c.problemDescription}</td>
                      <td className="border border-slate-300 px-2 py-1">{c.counselOutcome}</td>
                      <td className="border border-slate-300 px-2 py-1 text-center font-semibold">
                        {c.status}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Signature */}
        <PrintSignatureBlock profile={schoolProfile} />
      </div>
    </div>
  );
};
