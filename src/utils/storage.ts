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
import { 
  INITIAL_STUDENTS, 
  INITIAL_SOCIOMETRY, 
  INITIAL_DAILY_AGENDA, 
  INITIAL_INDIVIDUAL_COUNSELING, 
  INITIAL_GROUP_COUNSELING, 
  INITIAL_CLASSICAL_GUIDANCE, 
  INITIAL_CASE_RECORDS, 
  INITIAL_CALL_NOTICES, 
  INITIAL_HOME_VISITS, 
  INITIAL_GUEST_CONSULTATIONS, 
  INITIAL_RPL_TEMPLATES, 
  INITIAL_PROTA_PROMES, 
  INITIAL_ASSESSMENTS, 
  INITIAL_WEEKLY_SCHEDULE, 
  INITIAL_SCHOOL_PROFILE, 
  INITIAL_USERS,
  INITIAL_ATTENDANCE 
} from './mockData';

const KEYS = {
  STUDENTS: 'gurubk2_students',
  SOCIOMETRY: 'gurubk2_sociometry',
  DAILY_AGENDA: 'gurubk2_daily_agenda',
  INDIVIDUAL_COUNSELING: 'gurubk2_individual_counseling',
  GROUP_COUNSELING: 'gurubk2_group_counseling',
  CLASSICAL_GUIDANCE: 'gurubk2_classical_guidance',
  CASE_RECORDS: 'gurubk2_case_records',
  CALL_NOTICES: 'gurubk2_call_notices',
  HOME_VISITS: 'gurubk2_home_visits',
  GUEST_CONSULTATIONS: 'gurubk2_guest_consultations',
  RPL_TEMPLATES: 'gurubk2_rpl_templates',
  PROTA_PROMES: 'gurubk2_prota_promes',
  ASSESSMENTS: 'gurubk2_assessments',
  WEEKLY_SCHEDULE: 'gurubk2_weekly_schedule',
  SCHOOL_PROFILE: 'gurubk2_school_profile',
  CURRENT_USER: 'gurubk2_current_user',
  USERS: 'gurubk2_users',
  SUPABASE_CONFIG: 'gurubk2_supabase_config',
  SHEETS_CONFIG: 'gurubk2_sheets_config',
  ATTENDANCE: 'gurubk2_attendance',
  IS_INITIALIZED: 'gurubk2_initialized',
  STUDENTS_PURGED_V1: 'gurubk2_students_purged_v1'
};

export interface SupabaseConfig {
  url: string;
  anonKey: string;
  isConnected: boolean;
  lastSyncedAt?: string;
}

export interface SpreadsheetConfig {
  spreadsheetId: string;
  spreadsheetUrl?: string;
  spreadsheetTitle?: string;
  lastPushedAt?: string;
  lastPulledAt?: string;
  connectionMode?: 'oauth' | 'appscript';
  appsScriptUrl?: string;
  appsScriptLastPushedAt?: string;
  appsScriptLastPulledAt?: string;
}

function getItem<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) {
      const isInit = localStorage.getItem(KEYS.IS_INITIALIZED);
      // If system has already been initialized and key is missing,
      // fallback to empty array for collections, rather than resurrecting mock data
      if (isInit === 'true' && Array.isArray(fallback)) {
        localStorage.setItem(key, JSON.stringify([]));
        return ([] as unknown) as T;
      }
      localStorage.setItem(key, JSON.stringify(fallback));
      return fallback;
    }
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

function setItem<T>(key: string, data: T): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch (err) {
    console.error('LocalStorage write error:', err);
  }
}

function purgeLegacySampleStudentsOnce(): void {
  try {
    if (localStorage.getItem(KEYS.STUDENTS_PURGED_V1) === 'true') return;
    localStorage.setItem(KEYS.STUDENTS_PURGED_V1, 'true');

    const legacyIds = new Set(['std-1', 'std-2', 'std-3', 'std-4', 'std-5', 'std-6', 'std-7', 'std-8']);
    const rawStudents = localStorage.getItem(KEYS.STUDENTS);
    if (rawStudents) {
      const parsed = JSON.parse(rawStudents) as Student[];
      if (Array.isArray(parsed) && parsed.length > 0 && parsed.every(s => legacyIds.has(s.id))) {
        localStorage.setItem(KEYS.STUDENTS, JSON.stringify([]));
        localStorage.setItem(KEYS.SOCIOMETRY, JSON.stringify([]));
        localStorage.setItem(KEYS.ATTENDANCE, JSON.stringify([]));
      }
    }
  } catch {
    // ignore storage errors
  }
}

function dedupeById<T extends { id: string }>(items: T[]): T[] {
  const seen = new Set<string>();
  const result: T[] = [];
  for (const item of items) {
    if (item && item.id && !seen.has(item.id)) {
      seen.add(item.id);
      result.push(item);
    }
  }
  return result;
}

export const StorageService = {
  // Students
  getStudents: (): Student[] => {
    purgeLegacySampleStudentsOnce();
    const list = getItem(KEYS.STUDENTS, INITIAL_STUDENTS);
    const deduped = dedupeById(Array.isArray(list) ? list : []);
    if (Array.isArray(list) && deduped.length !== list.length) {
      setItem(KEYS.STUDENTS, deduped);
    }
    return deduped;
  },
  saveStudents: (students: Student[]): void => setItem(KEYS.STUDENTS, dedupeById(students)),
  addStudent: (student: Student): Student => {
    const all = StorageService.getStudents().filter(s => s.id !== student.id);
    const updated = [student, ...all];
    StorageService.saveStudents(updated);
    return student;
  },
  addStudentsBulk: (newStudents: Student[]): Student[] => {
    const existing = StorageService.getStudents();
    const incomingIds = new Set(newStudents.map(s => s.id));
    const merged = dedupeById([...newStudents, ...existing.filter(s => !incomingIds.has(s.id))]);
    StorageService.saveStudents(merged);
    return merged;
  },
  updateStudent: (student: Student): void => {
    const all = StorageService.getStudents();
    const updated = all.map(s => s.id === student.id ? student : s);
    StorageService.saveStudents(updated);
  },
  deleteStudent: (id: string): void => {
    const all = StorageService.getStudents();
    StorageService.saveStudents(all.filter(s => s.id !== id));
  },

  // Sociometry
  getSociometry: (): SociometryChoice[] => getItem(KEYS.SOCIOMETRY, INITIAL_SOCIOMETRY),
  saveSociometry: (items: SociometryChoice[]): void => setItem(KEYS.SOCIOMETRY, items),
  addSociometry: (item: SociometryChoice): void => {
    const all = StorageService.getSociometry();
    StorageService.saveSociometry([item, ...all]);
  },
  deleteSociometry: (id: string): void => {
    const all = StorageService.getSociometry();
    StorageService.saveSociometry(all.filter(item => item.id !== id));
  },

  // Student Attendance
  getAttendance: (): StudentAttendance[] => dedupeById(getItem(KEYS.ATTENDANCE, INITIAL_ATTENDANCE)),
  saveAttendance: (items: StudentAttendance[]): void => setItem(KEYS.ATTENDANCE, dedupeById(items)),
  upsertAttendance: (item: StudentAttendance): void => {
    const all = StorageService.getAttendance();
    const exists = all.some(a => a.id === item.id);
    const updated = exists ? all.map(a => a.id === item.id ? item : a) : [item, ...all];
    StorageService.saveAttendance(updated);
  },
  upsertAttendanceBulk: (items: StudentAttendance[]): void => {
    const all = StorageService.getAttendance();
    const map = new Map<string, StudentAttendance>();
    all.forEach(a => map.set(a.id, a));
    items.forEach(a => map.set(a.id, a));
    StorageService.saveAttendance(Array.from(map.values()));
  },
  deleteAttendance: (id: string): void => {
    const all = StorageService.getAttendance();
    StorageService.saveAttendance(all.filter(a => a.id !== id));
  },

  // Daily Agenda
  getDailyAgenda: (): DailyAgenda[] => getItem(KEYS.DAILY_AGENDA, INITIAL_DAILY_AGENDA),
  saveDailyAgenda: (items: DailyAgenda[]): void => setItem(KEYS.DAILY_AGENDA, items),
  addDailyAgenda: (item: DailyAgenda): void => {
    const all = StorageService.getDailyAgenda();
    StorageService.saveDailyAgenda([item, ...all]);
  },
  deleteDailyAgenda: (id: string): void => {
    const all = StorageService.getDailyAgenda();
    StorageService.saveDailyAgenda(all.filter(i => i.id !== id));
  },

  // Individual Counseling
  getIndividualCounseling: (): IndividualCounseling[] => getItem(KEYS.INDIVIDUAL_COUNSELING, INITIAL_INDIVIDUAL_COUNSELING),
  saveIndividualCounseling: (items: IndividualCounseling[]): void => setItem(KEYS.INDIVIDUAL_COUNSELING, items),
  addIndividualCounseling: (item: IndividualCounseling): void => {
    const all = StorageService.getIndividualCounseling();
    StorageService.saveIndividualCounseling([item, ...all]);
  },
  updateIndividualCounseling: (item: IndividualCounseling): void => {
    const all = StorageService.getIndividualCounseling();
    StorageService.saveIndividualCounseling(all.map(i => i.id === item.id ? item : i));
  },
  deleteIndividualCounseling: (id: string): void => {
    const all = StorageService.getIndividualCounseling();
    StorageService.saveIndividualCounseling(all.filter(i => i.id !== id));
  },

  // Group Counseling
  getGroupCounseling: (): GroupCounseling[] => getItem(KEYS.GROUP_COUNSELING, INITIAL_GROUP_COUNSELING),
  saveGroupCounseling: (items: GroupCounseling[]): void => setItem(KEYS.GROUP_COUNSELING, items),
  addGroupCounseling: (item: GroupCounseling): void => {
    const all = StorageService.getGroupCounseling();
    StorageService.saveGroupCounseling([item, ...all]);
  },
  deleteGroupCounseling: (id: string): void => {
    const all = StorageService.getGroupCounseling();
    StorageService.saveGroupCounseling(all.filter(i => i.id !== id));
  },

  // Classical Guidance
  getClassicalGuidance: (): ClassicalGuidance[] => getItem(KEYS.CLASSICAL_GUIDANCE, INITIAL_CLASSICAL_GUIDANCE),
  saveClassicalGuidance: (items: ClassicalGuidance[]): void => setItem(KEYS.CLASSICAL_GUIDANCE, items),
  addClassicalGuidance: (item: ClassicalGuidance): void => {
    const all = StorageService.getClassicalGuidance();
    StorageService.saveClassicalGuidance([item, ...all]);
  },
  deleteClassicalGuidance: (id: string): void => {
    const all = StorageService.getClassicalGuidance();
    StorageService.saveClassicalGuidance(all.filter(i => i.id !== id));
  },

  // Case Records
  getCaseRecords: (): CaseRecord[] => getItem(KEYS.CASE_RECORDS, INITIAL_CASE_RECORDS),
  saveCaseRecords: (items: CaseRecord[]): void => setItem(KEYS.CASE_RECORDS, items),
  addCaseRecord: (item: CaseRecord): void => {
    const all = StorageService.getCaseRecords();
    StorageService.saveCaseRecords([item, ...all]);
  },
  updateCaseRecord: (item: CaseRecord): void => {
    const all = StorageService.getCaseRecords();
    StorageService.saveCaseRecords(all.map(i => i.id === item.id ? item : i));
  },
  deleteCaseRecord: (id: string): void => {
    const all = StorageService.getCaseRecords();
    StorageService.saveCaseRecords(all.filter(i => i.id !== id));
  },

  // Call Notices
  getCallNotices: (): CallNotice[] => getItem(KEYS.CALL_NOTICES, INITIAL_CALL_NOTICES),
  saveCallNotices: (items: CallNotice[]): void => setItem(KEYS.CALL_NOTICES, items),
  addCallNotice: (item: CallNotice): void => {
    const all = StorageService.getCallNotices();
    StorageService.saveCallNotices([item, ...all]);
  },
  updateCallNotice: (item: CallNotice): void => {
    const all = StorageService.getCallNotices();
    StorageService.saveCallNotices(all.map(i => i.id === item.id ? item : i));
  },
  deleteCallNotice: (id: string): void => {
    const all = StorageService.getCallNotices();
    StorageService.saveCallNotices(all.filter(i => i.id !== id));
  },

  // Home Visits
  getHomeVisits: (): HomeVisit[] => getItem(KEYS.HOME_VISITS, INITIAL_HOME_VISITS),
  saveHomeVisits: (items: HomeVisit[]): void => setItem(KEYS.HOME_VISITS, items),
  addHomeVisit: (item: HomeVisit): void => {
    const all = StorageService.getHomeVisits();
    StorageService.saveHomeVisits([item, ...all]);
  },
  updateHomeVisit: (item: HomeVisit): void => {
    const all = StorageService.getHomeVisits();
    StorageService.saveHomeVisits(all.map(i => i.id === item.id ? item : i));
  },
  deleteHomeVisit: (id: string): void => {
    const all = StorageService.getHomeVisits();
    StorageService.saveHomeVisits(all.filter(i => i.id !== id));
  },

  // Guest Consultations
  getGuestConsultations: (): GuestConsultation[] => getItem(KEYS.GUEST_CONSULTATIONS, INITIAL_GUEST_CONSULTATIONS),
  saveGuestConsultations: (items: GuestConsultation[]): void => setItem(KEYS.GUEST_CONSULTATIONS, items),
  addGuestConsultation: (item: GuestConsultation): void => {
    const all = StorageService.getGuestConsultations();
    StorageService.saveGuestConsultations([item, ...all]);
  },
  deleteGuestConsultation: (id: string): void => {
    const all = StorageService.getGuestConsultations();
    StorageService.saveGuestConsultations(all.filter(i => i.id !== id));
  },

  // RPL Documents
  getRPLTemplates: (): RPLDocument[] => getItem(KEYS.RPL_TEMPLATES, INITIAL_RPL_TEMPLATES),
  saveRPLTemplates: (items: RPLDocument[]): void => setItem(KEYS.RPL_TEMPLATES, items),
  addRPLTemplate: (item: RPLDocument): void => {
    const all = StorageService.getRPLTemplates();
    StorageService.saveRPLTemplates([item, ...all]);
  },
  updateRPLTemplate: (item: RPLDocument): void => {
    const all = StorageService.getRPLTemplates();
    StorageService.saveRPLTemplates(all.map(i => i.id === item.id ? item : i));
  },
  deleteRPLTemplate: (id: string): void => {
    const all = StorageService.getRPLTemplates();
    StorageService.saveRPLTemplates(all.filter(i => i.id !== id));
  },

  // Prota Promes
  getProtaPromes: (): ProtaPromesItem[] => getItem(KEYS.PROTA_PROMES, INITIAL_PROTA_PROMES),
  saveProtaPromes: (items: ProtaPromesItem[]): void => setItem(KEYS.PROTA_PROMES, items),
  addProtaPromes: (item: ProtaPromesItem): void => {
    const all = StorageService.getProtaPromes();
    StorageService.saveProtaPromes([item, ...all]);
  },
  deleteProtaPromes: (id: string): void => {
    const all = StorageService.getProtaPromes();
    StorageService.saveProtaPromes(all.filter(i => i.id !== id));
  },

  // Assessments
  getAssessments: (): AssessmentRecord[] => getItem(KEYS.ASSESSMENTS, INITIAL_ASSESSMENTS),
  saveAssessments: (items: AssessmentRecord[]): void => setItem(KEYS.ASSESSMENTS, items),
  addAssessment: (item: AssessmentRecord): void => {
    const all = StorageService.getAssessments();
    StorageService.saveAssessments([item, ...all]);
  },
  deleteAssessment: (id: string): void => {
    const all = StorageService.getAssessments();
    StorageService.saveAssessments(all.filter(i => i.id !== id));
  },

  // Weekly Schedule
  getWeeklySchedule: (): WeeklyScheduleItem[] => getItem(KEYS.WEEKLY_SCHEDULE, INITIAL_WEEKLY_SCHEDULE),
  saveWeeklySchedule: (items: WeeklyScheduleItem[]): void => setItem(KEYS.WEEKLY_SCHEDULE, items),
  addWeeklySchedule: (item: WeeklyScheduleItem): void => {
    const all = StorageService.getWeeklySchedule();
    StorageService.saveWeeklySchedule([...all, item]);
  },
  deleteWeeklySchedule: (id: string): void => {
    const all = StorageService.getWeeklySchedule();
    StorageService.saveWeeklySchedule(all.filter(i => i.id !== id));
  },

  // School Profile
  getSchoolProfile: (): SchoolProfile => getItem(KEYS.SCHOOL_PROFILE, INITIAL_SCHOOL_PROFILE),
  saveSchoolProfile: (profile: SchoolProfile): void => setItem(KEYS.SCHOOL_PROFILE, profile),

  // Users & Current User
  getUsers: (): UserAccount[] => getItem(KEYS.USERS, INITIAL_USERS),
  getCurrentUser: (): UserAccount => getItem(KEYS.CURRENT_USER, INITIAL_USERS[0]),
  setCurrentUser: (user: UserAccount): void => setItem(KEYS.CURRENT_USER, user),

  // Supabase Config
  getSupabaseConfig: (): SupabaseConfig => getItem(KEYS.SUPABASE_CONFIG, {
    url: '',
    anonKey: '',
    isConnected: false
  }),
  saveSupabaseConfig: (config: SupabaseConfig): void => setItem(KEYS.SUPABASE_CONFIG, config),

  // Google Spreadsheet Config (never stores tokens)
  getSpreadsheetConfig: (): SpreadsheetConfig => getItem(KEYS.SHEETS_CONFIG, {
    spreadsheetId: '',
    spreadsheetUrl: '',
    spreadsheetTitle: ''
  }),
  saveSpreadsheetConfig: (config: SpreadsheetConfig): void => setItem(KEYS.SHEETS_CONFIG, config),

  // Database Backup & Reset
  exportDatabaseJSON: (): string => {
    const dump = {
      exportedAt: new Date().toISOString(),
      schoolProfile: StorageService.getSchoolProfile(),
      students: StorageService.getStudents(),
      sociometry: StorageService.getSociometry(),
      dailyAgenda: StorageService.getDailyAgenda(),
      individualCounseling: StorageService.getIndividualCounseling(),
      groupCounseling: StorageService.getGroupCounseling(),
      classicalGuidance: StorageService.getClassicalGuidance(),
      caseRecords: StorageService.getCaseRecords(),
      callNotices: StorageService.getCallNotices(),
      homeVisits: StorageService.getHomeVisits(),
      guestConsultations: StorageService.getGuestConsultations(),
      rplTemplates: StorageService.getRPLTemplates(),
      protaPromes: StorageService.getProtaPromes(),
      assessments: StorageService.getAssessments(),
      weeklySchedule: StorageService.getWeeklySchedule(),
      studentAttendance: StorageService.getAttendance()
    };
    return JSON.stringify(dump, null, 2);
  },

  importDatabaseJSON: (jsonStr: string): boolean => {
    try {
      const data = JSON.parse(jsonStr);
      if (data.students) StorageService.saveStudents(data.students);
      if (data.sociometry) StorageService.saveSociometry(data.sociometry);
      if (data.dailyAgenda) StorageService.saveDailyAgenda(data.dailyAgenda);
      if (data.individualCounseling) StorageService.saveIndividualCounseling(data.individualCounseling);
      if (data.groupCounseling) StorageService.saveGroupCounseling(data.groupCounseling);
      if (data.classicalGuidance) StorageService.saveClassicalGuidance(data.classicalGuidance);
      if (data.caseRecords) StorageService.saveCaseRecords(data.caseRecords);
      if (data.callNotices) StorageService.saveCallNotices(data.callNotices);
      if (data.homeVisits) StorageService.saveHomeVisits(data.homeVisits);
      if (data.guestConsultations) StorageService.saveGuestConsultations(data.guestConsultations);
      if (data.rplTemplates) StorageService.saveRPLTemplates(data.rplTemplates);
      if (data.protaPromes) StorageService.saveProtaPromes(data.protaPromes);
      if (data.assessments) StorageService.saveAssessments(data.assessments);
      if (data.weeklySchedule) StorageService.saveWeeklySchedule(data.weeklySchedule);
      if (data.studentAttendance) StorageService.saveAttendance(data.studentAttendance);
      if (data.schoolProfile) StorageService.saveSchoolProfile(data.schoolProfile);
      return true;
    } catch (e) {
      console.error('Import error:', e);
      return false;
    }
  },

  resetToDefault: (): void => {
    localStorage.clear();
    localStorage.setItem(KEYS.IS_INITIALIZED, 'true');
    StorageService.saveStudents(INITIAL_STUDENTS);
    StorageService.saveSociometry(INITIAL_SOCIOMETRY);
    StorageService.saveDailyAgenda(INITIAL_DAILY_AGENDA);
    StorageService.saveIndividualCounseling(INITIAL_INDIVIDUAL_COUNSELING);
    StorageService.saveGroupCounseling(INITIAL_GROUP_COUNSELING);
    StorageService.saveClassicalGuidance(INITIAL_CLASSICAL_GUIDANCE);
    StorageService.saveCaseRecords(INITIAL_CASE_RECORDS);
    StorageService.saveCallNotices(INITIAL_CALL_NOTICES);
    StorageService.saveHomeVisits(INITIAL_HOME_VISITS);
    StorageService.saveGuestConsultations(INITIAL_GUEST_CONSULTATIONS);
    StorageService.saveRPLTemplates(INITIAL_RPL_TEMPLATES);
    StorageService.saveProtaPromes(INITIAL_PROTA_PROMES);
    StorageService.saveAssessments(INITIAL_ASSESSMENTS);
    StorageService.saveWeeklySchedule(INITIAL_WEEKLY_SCHEDULE);
    StorageService.saveAttendance(INITIAL_ATTENDANCE);
    StorageService.saveSchoolProfile(INITIAL_SCHOOL_PROFILE);
    StorageService.setCurrentUser(INITIAL_USERS[0]);
  },

  // Clear all default/mock sample data (Students, Sociometry, Counselings, Cases, Notices, Visits, Agendas, Assessments)
  // Keeps School Profile, Kop Surat, and Counselor Users intact so system is ready for real school data
  clearAllMockData: (): void => {
    localStorage.setItem(KEYS.IS_INITIALIZED, 'true');
    StorageService.saveStudents([]);
    StorageService.saveSociometry([]);
    StorageService.saveDailyAgenda([]);
    StorageService.saveIndividualCounseling([]);
    StorageService.saveGroupCounseling([]);
    StorageService.saveClassicalGuidance([]);
    StorageService.saveCaseRecords([]);
    StorageService.saveCallNotices([]);
    StorageService.saveHomeVisits([]);
    StorageService.saveGuestConsultations([]);
    StorageService.saveAssessments([]);
    StorageService.saveProtaPromes([]);
    StorageService.saveWeeklySchedule([]);
    StorageService.saveAttendance([]);
  },

  // Clear student roster only (leaving school profile and other logs)
  clearStudentsOnly: (): void => {
    localStorage.setItem(KEYS.IS_INITIALIZED, 'true');
    StorageService.saveStudents([]);
    StorageService.saveSociometry([]);
    StorageService.saveAttendance([]);
  },

  // Clear counseling logs, case records, notices, and visits only
  clearServicesAndCasesOnly: (): void => {
    localStorage.setItem(KEYS.IS_INITIALIZED, 'true');
    StorageService.saveDailyAgenda([]);
    StorageService.saveIndividualCounseling([]);
    StorageService.saveGroupCounseling([]);
    StorageService.saveClassicalGuidance([]);
    StorageService.saveCaseRecords([]);
    StorageService.saveCallNotices([]);
    StorageService.saveHomeVisits([]);
    StorageService.saveGuestConsultations([]);
    StorageService.saveAssessments([]);
    StorageService.saveAttendance([]);
  }
};
