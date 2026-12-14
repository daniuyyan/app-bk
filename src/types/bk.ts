export type Gender = 'L' | 'P';

export type GradeRoom = string;

export interface ParentData {
  name: string;
  birthYear: string;
  education: string;
  job: string;
  income: string;
  nik: string;
}

export interface PersonalBookData {
  father: ParentData;
  mother: ParentData;
  guardian: ParentData;
  birthPlace: string;
  birthDate: string;
  nik: string;
  religion: string;
  rt: string;
  rw: string;
  hamlet: string; // Dusun
  village: string; // Kelurahan
  district: string; // Kecamatan
  postalCode: string;
  residenceType: string;
  transportation: string;
  email: string;
  skhun: string;
  kpsReceiver: boolean;
  kpsNumber: string;
  kipReceiver: boolean;
  kipNumber: string;
  kipName: string;
  kksNumber: string;
  birthCertReg: string;
  bankName: string;
  bankAccount: string;
  bankAccountName: string;
  pipEligible: boolean;
  pipReason: string;
  specialNeeds: string;
  previousSchool: string;
  childNumber: number;
  latitude: string;
  longitude: string;
  familyCardNumber: string;
  weight: number;
  height: number;
  headCircumference: number;
  totalSiblings: number;
  distanceToSchool: number; // KM
  
  // Existing fields from previous implementation
  hobbies: string;
  talents: string;
  careerGoal: string;
  healthHistory: string;
  personalityTraits: string;
  academicNotes: string;
}

export interface Student {
  id: string;
  nis: string;
  nisn: string;
  nipd?: string;
  name: string;
  gradeRoom: GradeRoom;
  gender: Gender;
  homeroomTeacher: string;
  homeroomTeacherNip?: string;
  parentPhone: string;
  parentName: string;
  address: string;
  photoUrl?: string;
  notes?: string;
  personalBook?: PersonalBookData;
  createdAt: string;
}

export interface SociometryChoice {
  id: string;
  studentId: string;
  studentName: string;
  gradeRoom: GradeRoom;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  questionCriteria: string; // e.g. "Teman belajar kelompok yang paling disukai"
  choice1StudentId: string;
  choice2StudentId: string;
  choice3StudentId: string;
  notes?: string;
}

export interface DailyAgenda {
  id: string;
  date: string;
  time: string;
  activityTitle: string;
  category: 'Konseling' | 'Bimbingan' | 'Home Visit' | 'Koordinasi' | 'Konferensi Kasus' | 'Administrasi';
  participants: string;
  description: string;
  outcome: string;
  followUp: string;
  counselorName: string;
}

export type CounselingDomain = 'Pribadi' | 'Sosial' | 'Belajar' | 'Karir';
export type CounselingStatus = 'Berjalan' | 'Selesai';

export interface IndividualCounseling {
  id: string;
  date: string;
  time?: string;
  studentId: string;
  studentName: string;
  gradeRoom: GradeRoom;
  domain: CounselingDomain;
  problemDescription: string;
  approachTechnique: string; // e.g. "Konseling Realita / CBT / Behavioristik"
  counselOutcome: string;
  followUpPlan: string;
  status: CounselingStatus;
  counselorName: string;
}

export interface GroupCounseling {
  id: string;
  date: string;
  targetGrade: GradeRoom;
  topic: string;
  studentIds: string[];
  studentNames: string[];
  problemOverview: string;
  groupDynamics: string;
  actionPlan: string;
  status: CounselingStatus;
  counselorName: string;
}

export interface ClassicalGuidance {
  id: string;
  date: string;
  targetGrade: GradeRoom;
  periodNumber: string; // Jam ke-
  topic: string;
  domain: CounselingDomain;
  method: string;
  media: string;
  processEvaluation: string;
  resultEvaluation: string;
  counselorName: string;
}

export type CaseCategory = 
  | 'Bolos' 
  | 'Terlambat' 
  | 'Merokok/Vape' 
  | 'Perundungan/Bullying' 
  | 'Berkelahi' 
  | 'Handphone/Game' 
  | 'Penurunan Nilai' 
  | 'Kedisiplinan' 
  | 'Lainnya';

export type CaseSeverity = 'Ringan' | 'Sedang' | 'Berat';
export type CaseStatus = 'Proses' | 'Selesai' | 'Alih Tangan Kasus';

export interface CaseRecord {
  id: string;
  caseNumber: string;
  date: string;
  studentId: string;
  studentName: string;
  gradeRoom: GradeRoom;
  category: CaseCategory;
  severity: CaseSeverity;
  description: string;
  chronology: string;
  handlingSteps: string;
  status: CaseStatus;
  resolutionDate?: string;
  reportedBy: string;
  counselorName: string;
}

export interface CallNotice {
  id: string;
  noticeNumber: string;
  date: string;
  studentId: string;
  studentName: string;
  gradeRoom: GradeRoom;
  parentName: string;
  callRound: 1 | 2 | 3;
  scheduledDate: string;
  scheduledTime: string;
  location: string;
  reason: string;
  status: 'Terkirim' | 'Hadir' | 'Jadwal Ulang' | 'Tidak Hadir';
  homeroomTeacherNip?: string;
  notes?: string;
}

export interface HomeVisit {
  id: string;
  letterNumber: string;
  date: string;
  studentId: string;
  studentName: string;
  gradeRoom: GradeRoom;
  visitedAddress: string;
  personsMet: string; // Hubungan: Ibu kandung / Wali
  problemBackground: string;
  fieldFindings: string;
  agreementSolution: string;
  photoProofUrl?: string;
  status: 'Selesai' | 'Tindak Lanjut';
  counselorName: string;
  homeroomTeacherName?: string;
  homeroomTeacherNip?: string;
}

export interface GuestConsultation {
  id: string;
  date: string;
  guestName: string;
  guestRole: 'Orang Tua Siswa' | 'Guru Mata Pelajaran' | 'Wali Kelas' | 'Komite Sekolah' | 'Instansi Luar';
  phone: string;
  studentId?: string;
  studentName?: string;
  purpose: string;
  consultationResult: string;
  followUp: string;
  counselorName: string;
}

export interface RPLDocument {
  id: string;
  topic: string;
  academicYear: string;
  semester: 'Ganjil' | 'Genap';
  targetGrade: string; // e.g. "Kelas 8 (J1-J5, P)"
  timeAllocation: string; // e.g. "2 x 40 Menit (1 Pertemuan)"
  serviceComponent: 'Layanan Dasar' | 'Layanan Responsif' | 'Peminatan & Perencanaan Individual' | 'Dukungan Sistem';
  domain: CounselingDomain;
  serviceFunction: 'Pemahaman' | 'Pencegahan' | 'Pengentasan' | 'Pemeliharaan & Pengembangan';
  generalGoal: string;
  specificGoals: string[];
  materials: string[];
  methodTechnique: string;
  mediaTools: string;
  steps: {
    initialStage: string;
    coreStage: string;
    closingStage: string;
  };
  evaluation: {
    processEval: string;
    resultEval: string;
  };
  counselorName: string;
  counselorNip: string;
  principalName: string;
  principalNip: string;
  createdAt: string;
}

export interface ProtaPromesItem {
  id: string;
  programType: 'Layanan Dasar' | 'Layanan Responsif' | 'Perencanaan Individual' | 'Dukungan Sistem';
  topic: string;
  domain: CounselingDomain;
  targetGrade: string;
  semester: 'Ganjil' | 'Genap';
  months: {
    m1: boolean;
    m2: boolean;
    m3: boolean;
    m4: boolean;
    m5: boolean;
    m6: boolean;
  };
  timeEstimate: string;
}

export interface AssessmentRecord {
  id: string;
  studentId: string;
  studentName: string;
  gradeRoom: GradeRoom;
  instrumentType: 'AUM' | 'IKMS' | 'DCM';
  date: string;
  domainScores: {
    jasmani: number; // 0-100%
    diriPribadi: number;
    sosial: number;
    ekonomiKeluarga: number;
    belajar: number;
    karir: number;
    agamaMoral: number;
  };
  topProblems: string[];
  priorityNeeds: string;
  recommendation: string;
}

export interface WeeklyScheduleItem {
  id: string;
  day: 'Senin' | 'Selasa' | 'Rabu' | 'Kamis' | 'Jumat';
  period: string; // "07.30 - 08.50"
  activity: string;
  gradeRoom: string;
  room: string;
  counselorName: string;
}

export interface SchoolProfile {
  schoolName: string;
  npsn: string;
  address: string;
  phone: string;
  email: string;
  website: string;
  city: string;
  province: string;
  districtOffice: string;
  principalName: string;
  principalNip: string;
  coordinatorName: string;
  coordinatorNip: string;
  academicYear: string;
  currentSemester: 'Ganjil' | 'Genap';
  letterHeaderCode: string; // e.g. "421.3 / SMPN2 / BK"
  logoUrl?: string; // Logo Kiri: Logo Dinas Pendidikan / Pemda / Tut Wuri Handayani
  secondaryLogoUrl?: string; // Logo Kanan: Logo Sekolah / Lambang Unit BK
}

export interface UserAccount {
  id: string;
  name: string;
  nip: string;
  role: 'Koordinator BK' | 'Guru BK' | 'Kepala Sekolah';
  email: string;
  avatarUrl?: string;
}

export type AttendanceStatus = 'Hadir' | 'Sakit' | 'Izin' | 'Alpa';

export interface StudentAttendance {
  id: string;
  date: string; // YYYY-MM-DD
  studentId: string;
  studentName: string;
  nis: string;
  gradeRoom: GradeRoom;
  status: AttendanceStatus;
  notes?: string;
  recordedBy: string;
  updatedAt?: string;
}

