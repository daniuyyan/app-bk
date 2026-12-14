import { 
  Student, 
  DailyAgenda, 
  IndividualCounseling, 
  GroupCounseling, 
  ClassicalGuidance, 
  CaseRecord, 
  CallNotice, 
  HomeVisit, 
  GuestConsultation, 
  RPLDocument, 
  ProtaPromesItem, 
  AssessmentRecord, 
  WeeklyScheduleItem, 
  SchoolProfile, 
  UserAccount, 
  SociometryChoice,
  StudentAttendance 
} from '../types/bk';

export const INITIAL_SCHOOL_PROFILE: SchoolProfile = {
  schoolName: 'SMP NEGERI 2 KOTA',
  npsn: '20234567',
  address: 'Jl. Pendidikan No. 24, Kec. Sukamaju, Kota Harapan',
  phone: '(021) 8765-4321',
  email: 'bk.smpn2harapan@sekolah.belajar.id',
  website: 'www.smpn2harapan.sch.id',
  city: 'Kota Harapan',
  province: 'Jawa Barat',
  districtOffice: 'DINAS PENDIDIKAN KOTA HARAPAN',
  principalName: 'Drs. H. Mulyadi, M.Pd.',
  principalNip: '19680512 199403 1 004',
  coordinatorName: 'Dhani Uyyan, S.Pd., Kons.',
  coordinatorNip: '19840815 200902 1 003',
  academicYear: '2024/2025',
  currentSemester: 'Ganjil',
  letterHeaderCode: '421.3 / SMPN2 / BK'
};

export const INITIAL_USERS: UserAccount[] = [
  {
    id: 'usr-1',
    name: 'Dhani Uyyan, S.Pd., Kons.',
    nip: '19840815 200902 1 003',
    role: 'Koordinator BK',
    email: 'dhani.bk@smpn2.sch.id'
  },
  {
    id: 'usr-2',
    name: 'Siti Rahmawati, M.Pd.',
    nip: '19901124 201503 2 006',
    role: 'Guru BK',
    email: 'siti.bk@smpn2.sch.id'
  },
  {
    id: 'usr-3',
    name: 'Drs. H. Mulyadi, M.Pd.',
    nip: '19680512 199403 1 004',
    role: 'Kepala Sekolah',
    email: 'kepsek@smpn2.sch.id'
  }
];

export const INITIAL_STUDENTS: Student[] = [];

export const INITIAL_SOCIOMETRY: SociometryChoice[] = [];

export const INITIAL_DAILY_AGENDA: DailyAgenda[] = [
  {
    id: 'agd-1',
    date: '2026-10-29',
    time: '07.30 - 08.45',
    activityTitle: 'Konseling Individu: Bima Arya Wicaksono (7-A)',
    category: 'Konseling',
    participants: 'Bima Arya Wicaksono (Siswa 7-A)',
    description: 'Pembahasan kasus keterlambatan berturut-turut dan regulasi waktu tidur malam.',
    outcome: 'Siswa menyadari dampak begadang game dan menyepakati target jam tidur maksimal 21.30 WIB.',
    followUp: 'Kontrak perilaku 1 minggu dan koordinasi harian dengan wali kelas 7-A.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'agd-2',
    date: '2026-10-29',
    time: '09.15 - 10.35',
    activityTitle: 'Bimbingan Klasikal Kelas 7-B (Ruang Bimbingan)',
    category: 'Bimbingan',
    participants: 'Seluruh Siswa Kelas 7-B (32 Siswa)',
    description: 'Materi Pencegahan Bullying & Etika Komunikasi Digital di Media Sosial.',
    outcome: 'Siswa aktif berdiskusi kasus studi siberbullying dan menandatangani deklarasi anti-perundungan kelas.',
    followUp: 'Pemberian angket evaluasi hasil layanan bimbingan klasikal melalui Google Form sekolah.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'agd-3',
    date: '2026-10-29',
    time: '11.00 - 12.00',
    activityTitle: 'Konsultasi Orang Tua Siswa: Ibu Nur Hasanah (Ortu Cantika)',
    category: 'Koordinasi',
    participants: 'Ibu Nur Hasanah & Cantika Putri Amanda (7-B)',
    description: 'Konsultasi pembagian waktu antara latihan intensif tari FLS2N dan persiapan asesmen sumatif.',
    outcome: 'Disusun jadwal latihan terstruktur dan izin dispensasi terpadu untuk guru mata pelajaran.',
    followUp: 'Pantau kemajuan nilai tugas harian di buku monitoring BK.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'agd-4',
    date: '2026-10-28',
    time: '13.30 - 15.00',
    activityTitle: 'Home Visit Siswa Farhan Maulana (9-A)',
    category: 'Home Visit',
    participants: 'Ibu Rohayati (Ibu Kandung), Wali Kelas Drs. Agus Salim, Guru BK',
    description: 'Kunjungan rumah mengonfirmasi absensi tanpa keterangan dan asesmen kondisi keluarga.',
    outcome: 'Ditemukan kendala ongkos transportasi. Sekolah menyalurkan bantuan subsidi transpor melalui dana komite.',
    followUp: 'Farhan siap masuk sekolah kembali per tanggal 29 Oktober 2026.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  }
];

export const INITIAL_INDIVIDUAL_COUNSELING: IndividualCounseling[] = [
  {
    id: 'cns-1',
    date: '2026-10-29',
    time: '07.45 WIB',
    studentId: 'std-2',
    studentName: 'Bima Arya Wicaksono',
    gradeRoom: '7-A',
    domain: 'Belajar',
    problemDescription: 'Siswa sering tidur larut malam (pukul 02.00 dini hari) bermain game online, akibatnya bangun kesiangan dan terlambat masuk sekolah lebih dari 3 kali dalam seminggu.',
    approachTechnique: 'Konseling Behavioristik dengan Teknik Self-Management (Pengelolaan Diri) dan Kontrak Perilaku.',
    counselOutcome: 'Siswa menyadari bahaya kecanduan game terhadap prestasi dan kebugaran fisiknya. Membuat jadwal kegiatan harian dengan membatasi layar ponsel hingga pukul 21.00.',
    followUpPlan: 'Evaluasi lembar harian kepatuhan jam tidur setiap hari Senin pagi selama 2 pekan ke depan.',
    status: 'Berjalan',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'cns-2',
    date: '2026-10-24',
    time: '10.15 WIB',
    studentId: 'std-5',
    studentName: 'Elvira Zahra Khairunnisa',
    gradeRoom: '8-B',
    domain: 'Pribadi',
    problemDescription: 'Mengalami ketegangan berlebihan (test anxiety), gemetar, dan perut mual setiap kali menghadapi asesmen sumatif harian karena ekspektasi tinggi orang tua.',
    approachTechnique: 'Konseling Rational Emotive Behavior Therapy (REBT) dipadukan dengan Latihan Relaksasi Pernapasan Diafragma (Mindfulness).',
    counselOutcome: 'Siswa mampu mengidentifikasi pikiran irasional ("Saya harus selalu dapat nilai 100") dan menggantinya dengan pikiran rasional yang sehat ("Saya berusaha sebaik mungkin, nilai adalah proses belajar"). Ketegangan berkurang.',
    followUpPlan: 'Melakukan komunikasi konstruktif dengan kedua orang tua terkait manajemen ekspektasi anak di rumah.',
    status: 'Selesai',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'cns-3',
    date: '2026-10-20',
    time: '13.00 WIB',
    studentId: 'std-7',
    studentName: 'Gita Maharani',
    gradeRoom: '9-B',
    domain: 'Sosial',
    problemDescription: 'Merasa dijauhi oleh teman satu bangku dan kelompok bermainnya di kelas P akibat kesalahpahaman obrolan status WhatsApp.',
    approachTechnique: 'Konseling Realita (WDEP: Wants, Doing, Evaluation, Planning) & Asertif Training.',
    counselOutcome: 'Siswa berlatih menyampaikan uneg-uneg secara langsung dan asertif tanpa menggunakan sindiran media sosial. Dilakukan mediasi damai dengan perwakilan teman sekelas.',
    followUpPlan: 'Memantau iklim pertemanan di kelas P bersama wali kelas Ibu Nurul Hidayati.',
    status: 'Selesai',
    counselorName: 'Siti Rahmawati, M.Pd.'
  }
];

export const INITIAL_GROUP_COUNSELING: GroupCounseling[] = [
  {
    id: 'grp-1',
    date: '2026-10-22',
    targetGrade: '8-A',
    topic: 'Membangun Resiliensi dan Manajemen Konflik Antar Teman Sebaya',
    studentIds: ['std-4', 'std-6'],
    studentNames: ['Daffa Rizky Ramadhan', 'Farhan Maulana'],
    problemOverview: 'Sering terjadi gesekan fisik dan adu argumen saat jam istirahat atau pergantian jam mata pelajaran.',
    groupDynamics: 'Awalnya siswa saling menyalahkan, setelah difasilitasi dengan simulasi "Kacamata Empati", suasana menjadi cair dan masing-masing mampu mengendalikan intonasi bicara.',
    actionPlan: 'Masing-masing anggota kelompok menandatangani nota kesepahaman untuk tidak menggunakan kata makian dan segera lapor ke guru BK jika ada perselisihan.',
    status: 'Selesai',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  }
];

export const INITIAL_CLASSICAL_GUIDANCE: ClassicalGuidance[] = [
  {
    id: 'cls-1',
    date: '2026-10-29',
    targetGrade: '7-B',
    periodNumber: 'Jam ke 3-4 (09.15 - 10.35)',
    topic: 'Bijak Berselancar di Dunia Siber: Stop Cyberbullying dan Menjaga Jejak Digital',
    domain: 'Sosial',
    method: 'Problem Based Learning (PBL) dipadukan dengan Diskusi Kelompok & Analisis Video Kasus',
    media: 'Slide PPT interaktif, LCD Proyektor, Video Edukasi Kemdikbudristek, LKPD Refleksi Diri',
    processEvaluation: 'Keaktifan siswa 92%, dinamika kelompok responsif, semua kelompok menyajikan solusi pencegahan perundungan siber.',
    resultEvaluation: 'Siswa memahami klasifikasi perundungan siber, pasal hukum ITE terkait ujaran kebencian, dan berkomitmen menciptakan atmosfer daring yang santun.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'cls-2',
    date: '2026-10-15',
    targetGrade: '7-A',
    periodNumber: 'Jam ke 1-2 (07.30 - 08.50)',
    topic: 'Kunci Sukses Belajar Efektif Menggunakan Metode Pomodoro & Mind Mapping',
    domain: 'Belajar',
    method: 'Experiential Learning, Praktik Langsung Membuat Jadwal Belajar Pomodoro',
    media: 'Timer Pomodoro, Kertas Plano Warna-warni, Sticky Notes, Spidol Warna',
    processEvaluation: 'Siswa antusias mempraktikkan pembagian interval 25 menit fokus dan 5 menit istirahat.',
    resultEvaluation: 'Sebanyak 88% siswa berhasil mendesain peta belajar mandiri untuk satu pekan ke depan.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  }
];

export const INITIAL_CASE_RECORDS: CaseRecord[] = [
  {
    id: 'cas-1',
    caseNumber: '012/KS/SMPN2/X/2026',
    date: '2026-10-27',
    studentId: 'std-2',
    studentName: 'Bima Arya Wicaksono',
    gradeRoom: '7-A',
    category: 'Terlambat',
    severity: 'Sedang',
    description: 'Terlambat hadir di sekolah lebih dari 4 kali dalam kurun waktu dua pekan terakhir (pukul 07.45 - 08.00 WIB).',
    chronology: 'Wali kelas 7-A menyerahkan rekap daftar presensi harian siswa yang selalu tertinggal apel pagi dan doa bersama.',
    handlingSteps: '1. Pemanggilan siswa ke ruang BK\n2. Konseling individual identifikasi akar masalah\n3. Surat panggilan orang tua pertama\n4. Penyusunan komitmen tertulis',
    status: 'Proses',
    reportedBy: 'Bambang Supriyanto, S.Pd. (Wali Kelas)',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'cas-2',
    caseNumber: '009/KS/SMPN2/X/2026',
    date: '2026-10-18',
    studentId: 'std-4',
    studentName: 'Daffa Rizky Ramadhan',
    gradeRoom: '8-A',
    category: 'Berkelahi',
    severity: 'Berat',
    description: 'Terlibat aksi perkelahian fisik di warung samping sekolah dengan siswa luar saat jam pulang.',
    chronology: 'Bermula dari saling ejek atribut sepak bola di pinggir jalan raya, memicu kontak fisik yang dibubarkan oleh warga sekitar.',
    handlingSteps: '1. Pengamanan siswa oleh Tim Ketertiban Sekolah\n2. Pemeriksaan medis pertama di UKS\n3. Pemanggilan kedua orang tua siswa\n4. Mediasi damai dengan pihak kepolisian sektor setempat\n5. Penandatanganan Surat Perjanjian Khusus bermaterai',
    status: 'Selesai',
    resolutionDate: '2026-10-23',
    reportedBy: 'Satpam Sekolah & Warga Lingkungan',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'cas-3',
    caseNumber: '011/KS/SMPN2/X/2026',
    date: '2026-10-25',
    studentId: 'std-6',
    studentName: 'Farhan Maulana',
    gradeRoom: '9-A',
    category: 'Bolos',
    severity: 'Sedang',
    description: 'Tidak masuk sekolah tanpa kabar surat keterangan selama 4 hari berturut-turut.',
    chronology: 'Wali kelas menghubungi nomor wali murid namun tidak tersambung. Dilakukan penelusuran alamat rumah oleh Tim BK.',
    handlingSteps: '1. Koordinasi dengan Wali Kelas J5\n2. Pelaksanaan Home Visit ke rumah siswa di Kp. Dukuh\n3. Pemberian solusi bantuan seragam dan transportasi\n4. Siswa kembali aktif bersekolah',
    status: 'Selesai',
    resolutionDate: '2026-10-29',
    reportedBy: 'Drs. Agus Salim (Wali Kelas 9-A)',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  }
];

export const INITIAL_CALL_NOTICES: CallNotice[] = [
  {
    id: 'cln-1',
    noticeNumber: '421.3 / 084 / SMPN2 / BK / 2026',
    date: '2026-10-28',
    studentId: 'std-2',
    studentName: 'Bima Arya Wicaksono',
    gradeRoom: '7-A',
    parentName: 'Bapak Arya Seno Wicaksono',
    callRound: 1,
    scheduledDate: '2026-11-02',
    scheduledTime: '08.30 WIB - Selesai',
    location: 'Ruang Bimbingan dan Konseling SMP Negeri 2',
    reason: 'Pembahasan kedisiplinan belajar dan penanganan keterlambatan hadir siswa ke sekolah.',
    status: 'Terkirim',
    notes: 'Surat telah dititipkan ke siswa untuk disampaikan kepada orang tua/wali.'
  },
  {
    id: 'cln-2',
    noticeNumber: '421.3 / 079 / SMPN2 / BK / 2026',
    date: '2026-10-19',
    studentId: 'std-4',
    studentName: 'Daffa Rizky Ramadhan',
    gradeRoom: '8-A',
    parentName: 'Bapak Rahmat Ramadhan',
    callRound: 1,
    scheduledDate: '2026-10-21',
    scheduledTime: '09.00 WIB',
    location: 'Ruang Kepala Sekolah & Ruang BK',
    reason: 'Penyelesaian insiden ketertiban siswa di luar lingkungan sekolah demi pembinaan terarah.',
    status: 'Hadir',
    notes: 'Orang tua telah hadir dan menandatangani surat kesepakatan pembinaan bersama.'
  }
];

export const INITIAL_HOME_VISITS: HomeVisit[] = [
  {
    id: 'hmv-1',
    letterNumber: '421.3 / HV-014 / SMPN2 / 2026',
    date: '2026-10-28',
    studentId: 'std-6',
    studentName: 'Farhan Maulana',
    gradeRoom: '9-A',
    visitedAddress: 'Kp. Dukuh RT 02/01, Desa Sukajadi',
    personsMet: 'Ibu Rohayati (Ibu Kandung Siswa)',
    problemBackground: 'Siswa tidak hadir ke sekolah selama 4 hari tanpa pemberitahuan surat izin/sakit.',
    fieldFindings: 'Keluarga mengalami kendala ekonomi mendadak setelah ayah siswa sakit. Siswa merasa minder karena sepatu sekolahnya rusak parah dan tidak ada ongkos angkutan pedesaan.',
    agreementSolution: 'Pihak sekolah menyalurkan donasi sepatu dari Unit Pengumpul Zakat (UPZ) SMPN 2 dan bantuan transportasi harian dari paguyuban guru.',
    photoProofUrl: '',
    status: 'Selesai',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.',
    homeroomTeacherName: 'Drs. Agus Salim'
  }
];

export const INITIAL_GUEST_CONSULTATIONS: GuestConsultation[] = [
  {
    id: 'gst-1',
    date: '2026-10-29',
    guestName: 'Ibu Nur Hasanah',
    guestRole: 'Orang Tua Siswa',
    phone: '0857-1122-3344',
    studentId: 'std-3',
    studentName: 'Cantika Putri Amanda',
    purpose: 'Konsultasi persiapan kompetisi FLS2N tingkat Provinsi dan pengaturan waktu belajar.',
    consultationResult: 'Telah disepakati modul bimbingan belajar mandiri dan koordinasi dengan guru mapel inti.',
    followUp: 'Guru BK menerbitkan surat dispensasi dan monitoring berkala.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  },
  {
    id: 'gst-2',
    date: '2026-10-26',
    guestName: 'Bambang Supriyanto, S.Pd.',
    guestRole: 'Wali Kelas',
    phone: '0813-2211-4455',
    studentId: 'std-2',
    studentName: 'Bima Arya Wicaksono',
    purpose: 'Koordinasi pemanggilan orang tua Bima terkait absensi terlambat.',
    consultationResult: 'Surat panggilan ke-1 telah dicetak dan diserahkan ke wali kelas untuk diteruskan ke siswa.',
    followUp: 'Jadwal tatap muka diagendakan tanggal 2 November 2026.',
    counselorName: 'Dhani Uyyan, S.Pd., Kons.'
  }
];

export const INITIAL_RPL_TEMPLATES: RPLDocument[] = [
  {
    id: 'rpl-1',
    topic: 'Membangun Karakter Anti-Perundungan (Stop Bullying) di Sekolah',
    academicYear: '2024/2025',
    semester: 'Ganjil',
    targetGrade: 'Kelas 7 & 8',
    timeAllocation: '2 x 40 Menit (1 Kali Pertemuan)',
    serviceComponent: 'Layanan Dasar',
    domain: 'Sosial',
    serviceFunction: 'Pencegahan',
    generalGoal: 'Peserta didik memiliki kesadaran emosional, empati sosial, dan mampu menolak segala bentuk perundungan (fisik, verbal, relasional, maupun cyberbullying) di lingkungan sekolah.',
    specificGoals: [
      'Peserta didik dapat mengidentifikasi 4 jenis perundungan dan dampaknya bagi korban.',
      'Peserta didik mampu menunjukkan sikap empati dan keberanian melapor (upstander) bila melihat ketidakadilan.',
      'Peserta didik mampu mendeklarasikan komitmen kelas ramah anak tanpa perundungan.'
    ],
    materials: [
      'Definisi bullying dan ragam bentuknya menurut Permendikbudristek No. 46 Tahun 2023',
      'Dampak psikologis dan hukum perundungan di lingkungan satuan pendidikan',
      'Peran Bystander vs Upstander dalam mencegah tindakan agresif',
      'Alur pengaduan aman dan pendampingan di Unit Layanan Bimbingan Konseling'
    ],
    methodTechnique: 'Problem-Based Learning (PBL) dipadukan dengan Diskusi Kasus Kelompok & Role Playing',
    mediaTools: 'LCD Proyektor, Video Edukasi Stop Bullying, Lembar Kasus Studi Nyata, Poster Deklarasi Komitmen',
    steps: {
      initialStage: 'Guru BK membuka dengan salam hangat, apersepsi melalui tayangan video cuplikan 2 menit, serta menyampaikan tujuan layanan dan kontrak kenyamanan berdiskusi.',
      coreStage: '1. Guru BK membagi siswa dalam 5 kelompok bedah kasus nyata.\n2. Tiap kelompok menganalisis akar masalah dan solusi sebagai saksi (upstander).\n3. Perwakilan kelompok mempresentasikan hasil diskusi di depan kelas.\n4. Guru BK memberikan klarifikasi dan penguatan materi nilai kebajikan Profil Pelajar Pancasila.',
      closingStage: 'Guru BK mengajak siswa merumuskan simpulan bersama, mengisi lembar refleksi diri (LKPD), menandatangani pohon komitmen anti-bullying, dan menutup dengan doa bersama.'
    },
    evaluation: {
      processEval: 'Mengamati keterlibatan aktif siswa, antusiasme diskusi, dan toleransi menghargai pendapat kawan.',
      resultEval: 'Menganalisis hasil lembar evaluasi (understanding, comfortable, action) setelah proses layanan selesai.'
    },
    counselorName: 'Dhani Uyyan, S.Pd., Kons.',
    counselorNip: '19840815 200902 1 003',
    principalName: 'Drs. H. Mulyadi, M.Pd.',
    principalNip: '19680512 199403 1 004',
    createdAt: '2024-07-20'
  },
  {
    id: 'rpl-2',
    topic: 'Kiat Efektif Manajemen Waktu Belajar dan Penggunaan Gawai (Screen Time)',
    academicYear: '2024/2025',
    semester: 'Ganjil',
    targetGrade: 'Kelas 8',
    timeAllocation: '2 x 40 Menit (1 Kali Pertemuan)',
    serviceComponent: 'Layanan Dasar',
    domain: 'Belajar',
    serviceFunction: 'Pemahaman',
    generalGoal: 'Peserta didik mampu merencanakan, mengelola jadwal belajar harian, dan mengendalikan durasi pemakaian smartphone/game online secara seimbang.',
    specificGoals: [
      'Peserta didik dapat menganalisis kebiasaan waktu luang dan kebocoran waktu harian.',
      'Peserta didik mampu menyusun jadwal harian proporsional antara ibadah, belajar, bermain, dan istirahat.',
      'Peserta didik mampu menerapkan teknik Pomodoro dalam belajar mandiri di rumah.'
    ],
    materials: [
      'Pentingnya manajemen waktu bagi remaja usia SMP',
      'Matriks Prioritas Eisenhower (Penting-Mendesak vs Tidak Penting)',
      'Teknik Pomodoro: 25 menit fokus, 5 menit istirahat',
      'Kiat menghindari godaan notifikasi media sosial saat belajar'
    ],
    methodTechnique: 'Experiential Learning, Workshop Pembuatan Jadwal Harian Interaktif',
    mediaTools: 'Lembar Template Jadwal Mingguan, Sticky Notes warna, Spidol, Slide Presentasi, Audio Instrumental',
    steps: {
      initialStage: 'Guru BK menyapa, memimpin ice breaking "Tepuk Fokus", mengaitkan dengan fenomena begadang main game, dan menyampaikan target capaian.',
      coreStage: '1. Siswa mengisi lembar inventarisasi waktu 24 jam terakhir.\n2. Guru BK menjelaskan teknik Matriks Eisenhower dan metode Pomodoro.\n3. Siswa mendesain jadwal belajar ideal mingguan dan ditempel di buku kerja bimbingan.\n4. Sharing berpasangan untuk saling memberi masukan jadwal kawan.',
      closingStage: 'Refleksi komitmen kepatuhan jadwal, kesepakatan tindak lanjut monitoring bersama orang tua, dan doa penutup.'
    },
    evaluation: {
      processEval: 'Mengamati kesungguhan siswa dalam menyusun target jadwal yang realistis dan terukur.',
      resultEval: 'Mengevaluasi lembar catatan kepatuhan jadwal setelah 1 pekan pelaksanaan.'
    },
    counselorName: 'Dhani Uyyan, S.Pd., Kons.',
    counselorNip: '19840815 200902 1 003',
    principalName: 'Drs. H. Mulyadi, M.Pd.',
    principalNip: '19680512 199403 1 004',
    createdAt: '2024-07-25'
  }
];

export const INITIAL_PROTA_PROMES: ProtaPromesItem[] = [
  {
    id: 'prt-1',
    programType: 'Layanan Dasar',
    topic: 'Orientasi Layanan BK dan Lingkungan Belajar SMPN 2',
    domain: 'Pribadi',
    targetGrade: 'Kelas 7',
    semester: 'Ganjil',
    months: { m1: true, m2: false, m3: false, m4: false, m5: false, m6: false },
    timeEstimate: '2 JP'
  },
  {
    id: 'prt-2',
    programType: 'Layanan Dasar',
    topic: 'Kiat Efektif Manajemen Waktu & Regulasi Gawai',
    domain: 'Belajar',
    targetGrade: 'Kelas 7 & 8',
    semester: 'Ganjil',
    months: { m1: false, m2: true, m3: false, m4: false, m5: false, m6: false },
    timeEstimate: '2 JP'
  },
  {
    id: 'prt-3',
    programType: 'Layanan Dasar',
    topic: 'Deklarasi Satuan Pendidikan Ramah Anak Tanpa Perundungan',
    domain: 'Sosial',
    targetGrade: 'Semua Kelas',
    semester: 'Ganjil',
    months: { m1: false, m2: false, m3: true, m4: false, m5: false, m6: false },
    timeEstimate: '2 JP'
  },
  {
    id: 'prt-4',
    programType: 'Perencanaan Individual',
    topic: 'Eksplorasi Minat, Bakat, dan Cita-Cita Masa Depan',
    domain: 'Karir',
    targetGrade: 'Kelas 8 & 9',
    semester: 'Ganjil',
    months: { m1: false, m2: false, m3: false, m4: true, m5: false, m6: false },
    timeEstimate: '2 JP'
  },
  {
    id: 'prt-5',
    programType: 'Layanan Dasar',
    topic: 'Strategi Menghadapi Asesmen Sumatif Bebas Cemas (Stress Free)',
    domain: 'Belajar',
    targetGrade: 'Semua Kelas',
    semester: 'Ganjil',
    months: { m1: false, m2: false, m3: false, m4: false, m5: true, m6: false },
    timeEstimate: '2 JP'
  },
  {
    id: 'prt-6',
    programType: 'Dukungan Sistem',
    topic: 'Evaluasi Program Semester dan Penyusunan LAPELPROG BK',
    domain: 'Pribadi',
    targetGrade: 'Internal Guru BK',
    semester: 'Ganjil',
    months: { m1: false, m2: false, m3: false, m4: false, m5: false, m6: true },
    timeEstimate: '4 JP'
  }
];

export const INITIAL_ASSESSMENTS: AssessmentRecord[] = [
  {
    id: 'asm-1',
    studentId: 'std-2',
    studentName: 'Bima Arya Wicaksono',
    gradeRoom: '7-A',
    instrumentType: 'IKMS',
    date: '2026-10-15',
    domainScores: {
      jasmani: 35,
      diriPribadi: 55,
      sosial: 40,
      ekonomiKeluarga: 20,
      belajar: 82, // Tinggi
      karir: 45,
      agamaMoral: 30
    },
    topProblems: [
      'Sulit membagi waktu bermain game dan belajar',
      'Sering mengantuk pada jam pelajaran pertama',
      'Kurang memahami materi pelajaran yang dihitung cepat'
    ],
    priorityNeeds: 'Pengelolaan waktu dan keterampilan regulasi belajar mandiri',
    recommendation: 'Diberikan layanan konseling individu bidang belajar dan bimbingan kelompok penataan kebiasaan tidur.'
  },
  {
    id: 'asm-2',
    studentId: 'std-5',
    studentName: 'Elvira Zahra Khairunnisa',
    gradeRoom: '8-B',
    instrumentType: 'AUM',
    date: '2026-10-16',
    domainScores: {
      jasmani: 40,
      diriPribadi: 85, // Sangat Tinggi
      sosial: 30,
      ekonomiKeluarga: 15,
      belajar: 65,
      karir: 50,
      agamaMoral: 25
    },
    topProblems: [
      'Merasa sangat cemas dan takut gagal saat ujian',
      'Sering memaksakan diri belajar hingga larut malam',
      'Khawatir mengecewakan harapan tinggi orang tua'
    ],
    priorityNeeds: 'Relaksasi psikologis dan restrukturisasi kognitif perfeksionisme',
    recommendation: 'Konseling individual dengan teknik REBT dan sesi mediasi ramah dengan orang tua.'
  },
  {
    id: 'asm-3',
    studentId: 'std-6',
    studentName: 'Farhan Maulana',
    gradeRoom: '9-A',
    instrumentType: 'DCM',
    date: '2026-10-17',
    domainScores: {
      jasmani: 25,
      diriPribadi: 60,
      sosial: 50,
      ekonomiKeluarga: 90, // Sangat Tinggi
      belajar: 70,
      karir: 40,
      agamaMoral: 20
    },
    topProblems: [
      'Kendala biaya transportasi dan perlengkapan sekolah',
      'Merasa minder dengan kondisi ekonomi keluarga',
      'Bingung membagi waktu antara membantu orang tua dan sekolah'
    ],
    priorityNeeds: 'Dukungan advokasi ekonomi dan peningkatan kepercayaan diri',
    recommendation: 'Advokasi beasiswa PIP / Baznas sekolah dan bimbingan resiliensi pribadi.'
  }
];

export const INITIAL_WEEKLY_SCHEDULE: WeeklyScheduleItem[] = [
  { id: 'sch-1', day: 'Senin', period: '07.30 - 08.50', activity: 'Apel Pagi & Konseling Siswa Terlambat', gradeRoom: 'Semua Kelas', room: 'Ruang BK', counselorName: 'Dhani Uyyan, S.Pd., Kons.' },
  { id: 'sch-2', day: 'Senin', period: '09.15 - 10.35', activity: 'Bimbingan Klasikal Kelas 7-A', gradeRoom: '7-A', room: 'Kelas 7-A', counselorName: 'Dhani Uyyan, S.Pd., Kons.' },
  { id: 'sch-3', day: 'Selasa', period: '08.00 - 09.20', activity: 'Bimbingan Klasikal Kelas 7-B', gradeRoom: '7-B', room: 'Kelas 7-B', counselorName: 'Dhani Uyyan, S.Pd., Kons.' },
  { id: 'sch-4', day: 'Selasa', period: '10.00 - 11.30', activity: 'Konseling Kelompok / Konferensi Kasus', gradeRoom: '8-A & 8-B', room: 'Ruang Konseling Kelompok', counselorName: 'Siti Rahmawati, M.Pd.' },
  { id: 'sch-5', day: 'Rabu', period: '07.30 - 09.00', activity: 'Bimbingan Klasikal Kelas 8-A', gradeRoom: '8-A', room: 'Kelas 8-A', counselorName: 'Dhani Uyyan, S.Pd., Kons.' },
  { id: 'sch-6', day: 'Rabu', period: '10.00 - 12.00', activity: 'Layanan Konseling Individu Terjadwal', gradeRoom: 'Siswa Rujukan', room: 'Ruang Konseling Pribadi', counselorName: 'Dhani Uyyan, S.Pd., Kons.' },
  { id: 'sch-7', day: 'Kamis', period: '08.00 - 09.20', activity: 'Bimbingan Klasikal Kelas 8-B & 9-A', gradeRoom: '8-B & 9-A', room: 'Kelas 8-B', counselorName: 'Siti Rahmawati, M.Pd.' },
  { id: 'sch-8', day: 'Kamis', period: '13.00 - 15.00', activity: 'Home Visit Siswa & Konsultasi Wali Siswa', gradeRoom: 'Lapangan / Luar', room: 'Rumah Siswa', counselorName: 'Tim BK & Wali Kelas' },
  { id: 'sch-9', day: 'Jumat', period: '07.30 - 08.30', activity: 'Jumat Bersih & Karakter / Konsultasi Guru Mapel', gradeRoom: 'Semua Kelas', room: 'Ruang Guru & BK', counselorName: 'Dhani Uyyan, S.Pd., Kons.' },
  { id: 'sch-10', day: 'Jumat', period: '09.00 - 11.00', activity: 'Rekapitulasi Administrasi & Laporan Mingguan', gradeRoom: 'Internal', room: 'Ruang BK', counselorName: 'Tim BK' }
];

export const INITIAL_ATTENDANCE: StudentAttendance[] = [];

