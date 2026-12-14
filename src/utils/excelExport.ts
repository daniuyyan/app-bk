import * as XLSX from 'xlsx';
import { Student, CaseRecord, IndividualCounseling, DailyAgenda, SchoolProfile, GradeRoom, Gender, StudentAttendance, AttendanceStatus } from '../types/bk';

export const ExcelService = {
  // 1. Export Students to Excel
  exportStudents: (students: Student[], schoolProfile: SchoolProfile) => {
    const data = students.map((s, idx) => ({
      'No': idx + 1,
      'NIS': s.nis,
      'NISN': s.nisn,
      'Nama Lengkap': s.name,
      'Kelas': s.gradeRoom,
      'Jenis Kelamin': s.gender === 'L' ? 'Laki-laki' : 'Perempuan',
      'Wali Kelas': s.homeroomTeacher,
      'Nama Orang Tua / Wali': s.parentName,
      'No HP Ortu': s.parentPhone,
      'Alamat Rumah': s.address,
      'Catatan Kasus / Perilaku': s.notes || '-'
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');

    const fileName = `Data_Siswa_${schoolProfile.schoolName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // 2. Export Case Records to Excel
  exportCases: (cases: CaseRecord[], schoolProfile: SchoolProfile) => {
    const data = cases.map((c, idx) => ({
      'No': idx + 1,
      'No Kasus': c.caseNumber,
      'Tanggal': c.date,
      'Nama Siswa': c.studentName,
      'Kelas': c.gradeRoom,
      'Kategori Masalah': c.category,
      'Tingkat': c.severity,
      'Uraian Masalah': c.description,
      'Kronologi': c.chronology,
      'Langkah Penanganan': c.handlingSteps,
      'Status': c.status,
      'Tanggal Selesai': c.resolutionDate || '-',
      'Pelapor': c.reportedBy,
      'Konselor': c.counselorName
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Buku Kasus');

    const fileName = `Buku_Kasus_${schoolProfile.schoolName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // 3. Export Counseling Logs to Excel
  exportCounseling: (counselings: IndividualCounseling[], schoolProfile: SchoolProfile) => {
    const data = counselings.map((c, idx) => ({
      'No': idx + 1,
      'Tanggal': c.date,
      'Nama Siswa': c.studentName,
      'Kelas': c.gradeRoom,
      'Bidang Layanan': c.domain,
      'Deskripsi Masalah': c.problemDescription,
      'Pendekatan / Teknik': c.approachTechnique,
      'Hasil Konseling': c.counselOutcome,
      'Rencana Tindak Lanjut': c.followUpPlan,
      'Status': c.status,
      'Guru BK / Konselor': c.counselorName
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Konseling Individu');

    const fileName = `Buku_Konseling_${schoolProfile.schoolName.replace(/\s+/g, '_')}_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // 4. Export Daily Agenda to Excel
  exportDailyAgenda: (agendas: DailyAgenda[], schoolProfile: SchoolProfile) => {
    const data = agendas.map((a, idx) => ({
      'No': idx + 1,
      'Tanggal': a.date,
      'Waktu': a.time,
      'Kategori Layanan': a.category,
      'Nama Kegiatan': a.activityTitle,
      'Sasaran / Partisipan': a.participants,
      'Uraian Kegiatan': a.description,
      'Hasil Capaian': a.outcome,
      'Tindak Lanjut': a.followUp,
      'Guru BK': a.counselorName
    }));

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Agenda Harian BK');

    const fileName = `Agenda_Harian_BK_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // 5. Download Blank Excel Template for Student Import (Dapodik Format)
  downloadStudentTemplate: () => {
    const templateData = [
      {
        'No': 1,
        'Nama': 'Muhammad Rayhan Pratama',
        'NIPD': '123456',
        'JK': 'L',
        'NISN': '0091234567',
        'Tempat Lahir': 'Jakarta',
        'Tanggal Lahir': '2010-05-15',
        'NIK': '3171234567890001',
        'Agama': 'Islam',
        'Alamat': 'Jl. Pendidikan Barat No. 15',
        'RT': '001',
        'RW': '005',
        'Dusun': 'Kebon Jeruk',
        'Kelurahan': 'Sukabumi Utara',
        'Kecamatan': 'Kebon Jeruk',
        'Kode Pos': '11540',
        'Jenis Tinggal': 'Bersama Orang Tua',
        'Alat Transportasi': 'Sepeda Motor',
        'Telepon': '02154321',
        'HP': '081234567890',
        'E-Mail': 'rayhan@email.com',
        'SKHUN': '-',
        'Penerima KPS': 'Tidak',
        'No. KPS': '',
        'Nama Ayah': 'Hendra Pratama',
        'Tahun Lahir Ayah': '1975',
        'Jenjang Pendidikan Ayah': 'S1',
        'Pekerjaan Ayah': 'Karyawan Swasta',
        'Penghasilan Ayah': '5.000.000 - 10.000.000',
        'NIK Ayah': '3171234567890002',
        'Nama Ibu': 'Siti Aminah',
        'Tahun Lahir Ibu': '1980',
        'Jenjang Pendidikan Ibu': 'SMA',
        'Pekerjaan Ibu': 'Ibu Rumah Tangga',
        'Penghasilan Ibu': 'Tidak Berpenghasilan',
        'NIK Ibu': '3171234567890003',
        'Nama Wali': '',
        'Tahun Lahir Wali': '',
        'Jenjang Pendidikan Wali': '',
        'Pekerjaan Wali': '',
        'Penghasilan Wali': '',
        'NIK Wali': '',
        'Rombel Saat Ini': '7-A',
        'No Peserta Ujian Nasional': '',
        'No Seri Ijazah': '',
        'Penerima KIP': 'Tidak',
        'Nomor KIP': '',
        'Nama di KIP': '',
        'Nomor KKS': '',
        'No Registrasi Akta Lahir': '123/REG/2010',
        'Bank': 'BRI',
        'Nomor Rekening Bank': '',
        'Rekening Atas Nama': '',
        'Layak PIP (usulan dari sekolah)': 'Ya',
        'Alasan Layak PIP': 'Pemegang KKS/KPS/KIP',
        'Kebutuhan Khusus': 'Tidak Ada',
        'Sekolah Asal': 'SDN 01 Jakarta',
        'Anak ke-berapa': 1,
        'Lintang': '',
        'Bujur': '',
        'No KK': '3171234567890004',
        'Berat Badan': 45,
        'Tinggi Badan': 155,
        'Lingkar Kepala': 54,
        'Jml. Saudara Kandung': 1,
        'Jarak Rumah ke Sekolah (KM)': 2
      }
    ];

    const worksheet = XLSX.utils.json_to_sheet(templateData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Data Siswa');
    XLSX.writeFile(workbook, 'Template_Dapodik_GuruBK.xlsx');
  },

  // 6. Parse Uploaded Excel File to Students
  parseStudentExcel: async (file: File): Promise<{ students: Partial<Student>[]; errors: string[] }> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      const errors: string[] = [];

      reader.onload = (e) => {
        try {
          const data = new Uint8Array(e.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rows: Record<string, unknown>[] = XLSX.utils.sheet_to_json(worksheet);

          if (!rows || rows.length === 0) {
            resolve({ students: [], errors: ['File Excel kosong atau format tidak dikenali.'] });
            return;
          }

          const parsedStudents: Partial<Student>[] = [];

          const normalizeGrade = (raw: string): string => {
            const clean = String(raw || '').trim().toUpperCase();
            if (!clean) return 'Tanpa Kelas';
            
            // Normalize common formats to standard 7-A style if they match
            const dashMatch = clean.match(/^([789])[- ]?([A-Z])$/);
            if (dashMatch) return `${dashMatch[1]}-${dashMatch[2]}`;
            
            // Roman numeral normalization
            if (clean.startsWith('VII-')) return clean.replace('VII-', '7-');
            if (clean.startsWith('VIII-')) return clean.replace('VIII-', '8-');
            if (clean.startsWith('IX-')) return clean.replace('IX-', '9-');
            if (clean.startsWith('VII')) return clean.replace('VII', '7-');
            if (clean.startsWith('VIII')) return clean.replace('VIII', '8-');
            if (clean.startsWith('IX')) return clean.replace('IX', '9-');

            return clean;
          };

          rows.forEach((row, index) => {
            const rowIndex = index + 2;
            const name = String(row['Nama'] || row['Nama Lengkap'] || row['nama'] || '').trim();
            const nipd = String(row['NIPD'] || row['No Induk'] || '').trim();
            const nisn = String(row['NISN'] || '').trim();
            const genderRaw = String(row['JK'] || row['Jenis Kelamin'] || 'L').trim().toUpperCase();
            const gradeRaw = String(row['Rombel Saat Ini'] || row['Kelas'] || row['Rombel'] || '').trim();
            
            if (!name) {
              errors.push(`Baris ${rowIndex}: Nama wajib diisi.`);
              return;
            }

            const gender: Gender = (genderRaw.startsWith('P') || genderRaw.startsWith('W') || genderRaw === 'PEREMPUAN') ? 'P' : 'L';
            const gradeRoom = normalizeGrade(gradeRaw);

            const student: Partial<Student> = {
              id: `std-${Date.now()}-${index}-${Math.random().toString(36).slice(2, 6)}`,
              nis: nipd || `2425${Math.floor(1000 + Math.random() * 9000)}`,
              nisn: nisn || `009${Math.floor(1000000 + Math.random() * 9000000)}`,
              nipd: nipd,
              name,
              gradeRoom,
              gender,
              homeroomTeacher: 'Wali Kelas ' + gradeRoom,
              parentPhone: String(row['HP'] || row['Telepon'] || row['No HP Ortu'] || '-').trim(),
              parentName: String(row['Nama Ayah'] || row['Nama Ibu'] || row['Nama Wali'] || 'Orang Tua').trim(),
              address: String(row['Alamat'] || '-').trim(),
              createdAt: new Date().toISOString().slice(0, 10),
              personalBook: {
                father: {
                  name: String(row['Nama Ayah'] || '').trim(),
                  birthYear: String(row['Tahun Lahir Ayah'] || '').trim(),
                  education: String(row['Jenjang Pendidikan Ayah'] || '').trim(),
                  job: String(row['Pekerjaan Ayah'] || '').trim(),
                  income: String(row['Penghasilan Ayah'] || '').trim(),
                  nik: String(row['NIK Ayah'] || '').trim()
                },
                mother: {
                  name: String(row['Nama Ibu'] || '').trim(),
                  birthYear: String(row['Tahun Lahir Ibu'] || '').trim(),
                  education: String(row['Jenjang Pendidikan Ibu'] || '').trim(),
                  job: String(row['Pekerjaan Ibu'] || '').trim(),
                  income: String(row['Penghasilan Ibu'] || '').trim(),
                  nik: String(row['NIK Ibu'] || '').trim()
                },
                guardian: {
                  name: String(row['Nama Wali'] || '').trim(),
                  birthYear: String(row['Tahun Lahir Wali'] || '').trim(),
                  education: String(row['Jenjang Pendidikan Wali'] || '').trim(),
                  job: String(row['Pekerjaan Wali'] || '').trim(),
                  income: String(row['Penghasilan Wali'] || '').trim(),
                  nik: String(row['NIK Wali'] || '').trim()
                },
                birthPlace: String(row['Tempat Lahir'] || '').trim(),
                birthDate: String(row['Tanggal Lahir'] || '').trim(),
                nik: String(row['NIK'] || '').trim(),
                religion: String(row['Agama'] || '').trim(),
                rt: String(row['RT'] || '').trim(),
                rw: String(row['RW'] || '').trim(),
                hamlet: String(row['Dusun'] || '').trim(),
                village: String(row['Kelurahan'] || '').trim(),
                district: String(row['Kecamatan'] || '').trim(),
                postalCode: String(row['Kode Pos'] || '').trim(),
                residenceType: String(row['Jenis Tinggal'] || '').trim(),
                transportation: String(row['Alat Transportasi'] || '').trim(),
                email: String(row['E-Mail'] || '').trim(),
                skhun: String(row['SKHUN'] || '').trim(),
                kpsReceiver: String(row['Penerima KPS'] || '').trim().toLowerCase() === 'ya',
                kpsNumber: String(row['No. KPS'] || '').trim(),
                kipReceiver: String(row['Penerima KIP'] || '').trim().toLowerCase() === 'ya',
                kipNumber: String(row['Nomor KIP'] || '').trim(),
                kipName: String(row['Nama di KIP'] || '').trim(),
                kksNumber: String(row['Nomor KKS'] || '').trim(),
                birthCertReg: String(row['No Registrasi Akta Lahir'] || '').trim(),
                bankName: String(row['Bank'] || '').trim(),
                bankAccount: String(row['Nomor Rekening Bank'] || '').trim(),
                bankAccountName: String(row['Rekening Atas Nama'] || '').trim(),
                pipEligible: String(row['Layak PIP (usulan dari sekolah)'] || '').trim().toLowerCase() === 'ya',
                pipReason: String(row['Alasan Layak PIP'] || '').trim(),
                specialNeeds: String(row['Kebutuhan Khusus'] || '').trim(),
                previousSchool: String(row['Sekolah Asal'] || '').trim(),
                childNumber: Number(row['Anak ke-berapa']) || 1,
                latitude: String(row['Lintang'] || '').trim(),
                longitude: String(row['Bujur'] || '').trim(),
                familyCardNumber: String(row['No KK'] || '').trim(),
                weight: Number(row['Berat Badan']) || 0,
                height: Number(row['Tinggi Badan']) || 0,
                headCircumference: Number(row['Lingkar Kepala']) || 0,
                totalSiblings: Number(row['Jml. Saudara Kandung']) || 0,
                distanceToSchool: Number(row['Jarak Rumah ke Sekolah (KM)']) || 0,
                hobbies: '-',
                talents: '-',
                careerGoal: '-',
                healthHistory: 'Sehat',
                personalityTraits: 'Baik',
                academicNotes: '-'
              }
            };

            parsedStudents.push(student);
          });

          resolve({ students: parsedStudents, errors });
        } catch (err) {
          console.error(err);
          resolve({ students: [], errors: ['Gagal membaca file Excel.'] });
        }
      };

      reader.onerror = () => resolve({ students: [], errors: ['Gagal membaca file.'] });
      reader.readAsArrayBuffer(file);
    });
  },
  
  // 7. Export LAPELPROG (Report) to Excel
  exportLapelprog: (
    schoolProfile: SchoolProfile,
    data: {
      totalClassical: number;
      totalIndiv: number;
      totalGroup: number;
      totalHV: number;
      totalCases: number;
      completedCases: number;
      resolutionRate: number;
      domainCounts: { Pribadi: number; Sosial: number; Belajar: number; Karir: number; };
      cases: CaseRecord[];
    }
  ) => {
    const recapSummary = [
      { 'Komponen Layanan BK': 'Bimbingan Klasikal (Tatap Muka Kelas)', 'Jumlah Kegiatan': data.totalClassical, 'Sasaran': 'Seluruh Siswa', 'Keterangan': 'Terlaksana sesuai PROMES' },
      { 'Komponen Layanan BK': 'Konseling Individu', 'Jumlah Kegiatan': data.totalIndiv, 'Sasaran': 'Siswa Berkebutuhan', 'Keterangan': `${data.totalIndiv} Sesi Terdata` },
      { 'Komponen Layanan BK': 'Konseling Kelompok', 'Jumlah Kegiatan': data.totalGroup, 'Sasaran': 'Kelompok Dinamika', 'Keterangan': 'Terlaksana' },
      { 'Komponen Layanan BK': 'Kunjungan Rumah (Home Visit)', 'Jumlah Kegiatan': data.totalHV, 'Sasaran': 'Keluarga Siswa', 'Keterangan': 'Dengan Berita Acara & Foto' },
      { 'Komponen Layanan BK': 'Buku Kasus Siswa', 'Jumlah Kegiatan': data.totalCases, 'Sasaran': 'Ketertiban Sekolah', 'Keterangan': `${data.completedCases} Tuntas (${data.resolutionRate}%)` }
    ];

    const workbook = XLSX.utils.book_new();
    const worksheet1 = XLSX.utils.json_to_sheet(recapSummary);
    XLSX.utils.book_append_sheet(workbook, worksheet1, 'Rekapitulasi Layanan');

    const casesData = data.cases.map((c, i) => ({
      'No': i + 1,
      'No Kasus': c.caseNumber,
      'Tanggal': c.date,
      'Nama Siswa': c.studentName,
      'Kelas': c.gradeRoom,
      'Kategori': c.category,
      'Status': c.status
    }));
    const worksheet2 = XLSX.utils.json_to_sheet(casesData);
    XLSX.utils.book_append_sheet(workbook, worksheet2, 'Rekap Kasus');

    const fileName = `LAPELPROG_${schoolProfile.schoolName.replace(/\s+/g, '_')}_Sem_${schoolProfile.currentSemester}_TA_${schoolProfile.academicYear.replace(/\//g, '-')}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // 8. Export Student Attendance Recap & Logs to Excel
  exportAttendance: (
    records: StudentAttendance[],
    students: Student[],
    schoolProfile: SchoolProfile,
    dateRangeLabel: string
  ) => {
    const recapRows = students.map((s, idx) => {
      const studentRecords = records.filter(r => r.studentId === s.id);
      const hadir = studentRecords.filter(r => r.status === 'Hadir').length;
      const sakit = studentRecords.filter(r => r.status === 'Sakit').length;
      const izin = studentRecords.filter(r => r.status === 'Izin').length;
      const alpa = studentRecords.filter(r => r.status === 'Alpa').length;
      const total = hadir + sakit + izin + alpa;
      const pct = total > 0 ? Math.round((hadir / total) * 100) : 100;

      return {
        'No': idx + 1,
        'NIS': s.nis,
        'Nama Siswa': s.name,
        'Kelas': s.gradeRoom,
        'Hadir (H)': hadir,
        'Sakit (S)': sakit,
        'Izin (I)': izin,
        'Alpa (A)': alpa,
        'Total S+I+A': sakit + izin + alpa,
        'Persentase Hadir': `${pct}%`
      };
    });

    const logRows = [...records]
      .sort((a, b) => b.date.localeCompare(a.date) || a.gradeRoom.localeCompare(b.gradeRoom))
      .map((r, idx) => ({
        'No': idx + 1,
        'Tanggal': r.date,
        'NIS': r.nis,
        'Nama Siswa': r.studentName,
        'Kelas': r.gradeRoom,
        'Status Kehadiran': r.status,
        'Keterangan': r.notes || '-',
        'Dicatat Oleh': r.recordedBy
      }));

    const workbook = XLSX.utils.book_new();
    const wsRecap = XLSX.utils.json_to_sheet(recapRows);
    const wsLogs = XLSX.utils.json_to_sheet(logRows);
    XLSX.utils.book_append_sheet(workbook, wsRecap, 'Rekap Per Siswa');
    XLSX.utils.book_append_sheet(workbook, wsLogs, 'Log Absensi Harian');

    const safeLabel = dateRangeLabel.replace(/[^a-zA-Z0-9_-]/g, '_');
    const fileName = `Absensi_Siswa_${schoolProfile.schoolName.replace(/\s+/g, '_')}_${safeLabel}.xlsx`;
    XLSX.writeFile(workbook, fileName);
  },

  // 9. Export Monthly Attendance Matrix (Day 1..31 + Totals + Class Summary)
  exportMonthlyAttendance: (
    records: StudentAttendance[],
    students: Student[],
    schoolProfile: SchoolProfile,
    monthKey: string, // YYYY-MM
    monthLabel: string
  ) => {
    const [yearStr, monthStr] = monthKey.split('-');
    const year = Number(yearStr);
    const month = Number(monthStr);
    const daysInMonth = new Date(year, month, 0).getDate();

    const recordMap = new Map<string, AttendanceStatus>();
    records.forEach(r => {
      if (r.date.startsWith(monthKey)) {
        recordMap.set(`${r.studentId}_${r.date}`, r.status);
      }
    });

    const sortedStudents = [...students].sort(
      (a, b) => a.gradeRoom.localeCompare(b.gradeRoom, 'id') || a.name.localeCompare(b.name, 'id')
    );

    const matrixRows = sortedStudents.map((s, idx) => {
      const row: Record<string, string | number> = {
        'No': idx + 1,
        'NIS': s.nis,
        'Nama Siswa': s.name,
        'Kelas': s.gradeRoom
      };

      let hadir = 0;
      let sakit = 0;
      let izin = 0;
      let alpa = 0;

      for (let day = 1; day <= daysInMonth; day++) {
        const dayStr = String(day).padStart(2, '0');
        const dateKey = `${monthKey}-${dayStr}`;
        const status = recordMap.get(`${s.id}_${dateKey}`);
        let code = '-';
        if (status === 'Hadir') {
          code = 'H';
          hadir++;
        } else if (status === 'Sakit') {
          code = 'S';
          sakit++;
        } else if (status === 'Izin') {
          code = 'I';
          izin++;
        } else if (status === 'Alpa') {
          code = 'A';
          alpa++;
        }
        row[dayStr] = code;
      }

      const totalRecorded = hadir + sakit + izin + alpa;
      const pct = totalRecorded > 0 ? Math.round((hadir / totalRecorded) * 100) : 100;

      row['H'] = hadir;
      row['S'] = sakit;
      row['I'] = izin;
      row['A'] = alpa;
      row['Total S+I+A'] = sakit + izin + alpa;
      row['% Hadir'] = totalRecorded > 0 ? `${pct}%` : '-';

      return row;
    });

    // Build Per-Class Monthly Recap
    const gradeRooms = Array.from(new Set(sortedStudents.map(s => s.gradeRoom))).sort((a, b) =>
      a.localeCompare(b, 'id')
    );

    const classRows = gradeRooms.map((grade, idx) => {
      const classStudents = sortedStudents.filter(s => s.gradeRoom === grade);
      const classIds = new Set(classStudents.map(s => s.id));
      const classRecs = records.filter(r => r.date.startsWith(monthKey) && classIds.has(r.studentId));
      const hadir = classRecs.filter(r => r.status === 'Hadir').length;
      const sakit = classRecs.filter(r => r.status === 'Sakit').length;
      const izin = classRecs.filter(r => r.status === 'Izin').length;
      const alpa = classRecs.filter(r => r.status === 'Alpa').length;
      const total = hadir + sakit + izin + alpa;
      const pct = total > 0 ? Math.round((hadir / total) * 100) : 100;

      return {
        'No': idx + 1,
        'Kelas': grade,
        'Jumlah Siswa': classStudents.length,
        'Hadir (H)': hadir,
        'Sakit (S)': sakit,
        'Izin (I)': izin,
        'Alpa (A)': alpa,
        'Total S+I+A': sakit + izin + alpa,
        '% Kehadiran': total > 0 ? `${pct}%` : '-'
      };
    });

    const workbook = XLSX.utils.book_new();
    const wsMatrix = XLSX.utils.json_to_sheet(matrixRows);
    const wsClass = XLSX.utils.json_to_sheet(classRows);
    XLSX.utils.book_append_sheet(workbook, wsMatrix, 'Matriks Bulanan');
    XLSX.utils.book_append_sheet(workbook, wsClass, 'Rekap Per Kelas');

    const safeSchool = schoolProfile.schoolName.replace(/\s+/g, '_');
    const safeMonth = monthLabel.replace(/[^a-zA-Z0-9_-]/g, '_');
    XLSX.writeFile(workbook, `Rekap_Bulanan_Absensi_${safeSchool}_${safeMonth}.xlsx`);
  }
};
