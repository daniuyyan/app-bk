import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { NavTab, Sidebar } from './components/layout/Sidebar';
import { Navbar } from './components/layout/Navbar';
import { DashboardView } from './components/dashboard/DashboardView';
import { StudentManagementView } from './components/students/StudentManagementView';
import { ServicesHubView } from './components/services/ServicesHubView';
import { CasesHubView } from './components/cases/CasesHubView';
import { PlanningHubView } from './components/planning/PlanningHubView';
import { AssessmentHubView } from './components/assessment/AssessmentHubView';
import { LapelprogView } from './components/reports/LapelprogView';
import { SettingsView } from './components/settings/SettingsView';
import { AttendanceView } from './components/attendance/AttendanceView';
import { LoginModal } from './components/auth/LoginModal';

import { StorageService } from './utils/storage';
import { FirebaseSyncService } from './utils/firebaseSync';
import { FirebaseUser } from './utils/firebase';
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
  PersonalBookData,
  StudentAttendance 
} from './types/bk';

export default function App() {
  const [activeTab, setActiveTab] = useState<NavTab>('dashboard');
  const [activeSubTab, setActiveSubTab] = useState<string>('overview');
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);

  const getDefaultSubTab = (tab: NavTab): string => {
    switch (tab) {
      case 'dashboard': return 'overview';
      case 'students': return 'roster';
      case 'attendance': return 'daily';
      case 'services': return 'agenda';
      case 'cases': return 'cases';
      case 'planning': return 'rpl';
      case 'assessment': return 'summary';
      case 'reports': return 'lapelprog';
      case 'settings': return 'profile';
      default: return '';
    }
  };

  const handleSelectTab = (tab: NavTab, subTab?: string) => {
    setActiveTab(tab);
    setActiveSubTab(subTab || getDefaultSubTab(tab));
  };

  // Entities State
  const [students, setStudents] = useState<Student[]>(() => StorageService.getStudents());
  const [attendanceRecords, setAttendanceRecords] = useState<StudentAttendance[]>(() => StorageService.getAttendance());
  const [sociometry, setSociometry] = useState<SociometryChoice[]>(() => StorageService.getSociometry());
  const [dailyAgenda, setDailyAgenda] = useState<DailyAgenda[]>(() => StorageService.getDailyAgenda());
  const [individualCounseling, setIndividualCounseling] = useState<IndividualCounseling[]>(() => StorageService.getIndividualCounseling());
  const [groupCounseling, setGroupCounseling] = useState<GroupCounseling[]>(() => StorageService.getGroupCounseling());
  const [classicalGuidance, setClassicalGuidance] = useState<ClassicalGuidance[]>(() => StorageService.getClassicalGuidance());
  const [caseRecords, setCaseRecords] = useState<CaseRecord[]>(() => StorageService.getCaseRecords());
  const [callNotices, setCallNotices] = useState<CallNotice[]>(() => StorageService.getCallNotices());
  const [homeVisits, setHomeVisits] = useState<HomeVisit[]>(() => StorageService.getHomeVisits());
  const [guestConsultations, setGuestConsultations] = useState<GuestConsultation[]>(() => StorageService.getGuestConsultations());
  const [rpls, setRpls] = useState<RPLDocument[]>(() => StorageService.getRPLTemplates());
  const [protaPromes, setProtaPromes] = useState<ProtaPromesItem[]>(() => StorageService.getProtaPromes());
  const [assessments, setAssessments] = useState<AssessmentRecord[]>(() => StorageService.getAssessments());
  const [weeklySchedule, setWeeklySchedule] = useState<WeeklyScheduleItem[]>(() => StorageService.getWeeklySchedule());
  const [schoolProfile, setSchoolProfile] = useState<SchoolProfile>(() => StorageService.getSchoolProfile());
  const [users, setUsers] = useState<UserAccount[]>(() => StorageService.getUsers());
  const [currentUser, setCurrentUser] = useState<UserAccount>(() => StorageService.getCurrentUser());
  const [supabaseConfig, setSupabaseConfig] = useState(() => StorageService.getSupabaseConfig());
  const [firebaseUser, setFirebaseUser] = useState<FirebaseUser | null>(null);

  // Monitor Firebase auth state & real-time synchronization
  useEffect(() => {
    const unsubAuth = FirebaseSyncService.onAuthChange(async (user) => {
      setFirebaseUser(user);
      if (user) {
        // Automatically sync from cloud when authenticated on any device
        try {
          const res = await FirebaseSyncService.pullAllFromFirestore();
          if (res.studentsCount > 0 || res.casesCount > 0) {
            reloadAllData();
          }
        } catch (e) {
          console.warn('Auto-sync from Firestore:', e);
        }
      }
    });
    return () => unsubAuth();
  }, []);

  // Set up real-time Firestore synchronization when online
  useEffect(() => {
    if (!firebaseUser) return;
    const unsubCollections = FirebaseSyncService.subscribeToCollections({
      onStudentsChange: (remotes) => {
        const unique = Array.from(
          new Map(remotes.filter(s => s && s.id).map(s => [s.id, s])).values()
        );
        setStudents(unique);
        StorageService.saveStudents(unique);
      },
      onCasesChange: (remotes) => {
        setCaseRecords(remotes);
        StorageService.saveCaseRecords(remotes);
      },
      onIndividualChange: (remotes) => {
        setIndividualCounseling(remotes);
        StorageService.saveIndividualCounseling(remotes);
      },
      onGroupChange: (remotes) => {
        setGroupCounseling(remotes);
        StorageService.saveGroupCounseling(remotes);
      },
      onDailyAgendaChange: (remotes) => {
        setDailyAgenda(remotes);
        StorageService.saveDailyAgenda(remotes);
      },
      onCallNoticesChange: (remotes) => {
        setCallNotices(remotes);
        StorageService.saveCallNotices(remotes);
      },
      onHomeVisitsChange: (remotes) => {
        setHomeVisits(remotes);
        StorageService.saveHomeVisits(remotes);
      },
      onProfileChange: (profile) => {
        setSchoolProfile(profile);
        StorageService.saveSchoolProfile(profile);
      },
      onAttendanceChange: (remotes) => {
        setAttendanceRecords(remotes);
        StorageService.saveAttendance(remotes);
      }
    });

    return () => unsubCollections();
  }, [firebaseUser]);

  // Firebase auth & sync actions
  const handleGoogleSignIn = async () => {
    const user = await FirebaseSyncService.signInWithGoogle();
    setFirebaseUser(user);
    if (user) {
      try {
        const pullRes = await FirebaseSyncService.pullAllFromFirestore();
        if (pullRes.studentsCount > 0 || pullRes.casesCount > 0) {
          reloadAllData();
        }
      } catch (e) {
        console.warn('Initial pull skipped:', e);
      }
    }
  };

  const handleGoogleSignOut = async () => {
    await FirebaseSyncService.signOutUser();
    setFirebaseUser(null);
  };

  const handlePushToFirestore = async () => {
    return await FirebaseSyncService.pushAllToFirestore();
  };

  const handlePullFromFirestore = async () => {
    const res = await FirebaseSyncService.pullAllFromFirestore();
    reloadAllData();
    return res;
  };

  // Reload all states from storage when restored
  const reloadAllData = () => {
    setStudents(StorageService.getStudents());
    setAttendanceRecords(StorageService.getAttendance());
    setSociometry(StorageService.getSociometry());
    setDailyAgenda(StorageService.getDailyAgenda());
    setIndividualCounseling(StorageService.getIndividualCounseling());
    setGroupCounseling(StorageService.getGroupCounseling());
    setClassicalGuidance(StorageService.getClassicalGuidance());
    setCaseRecords(StorageService.getCaseRecords());
    setCallNotices(StorageService.getCallNotices());
    setHomeVisits(StorageService.getHomeVisits());
    setGuestConsultations(StorageService.getGuestConsultations());
    setRpls(StorageService.getRPLTemplates());
    setProtaPromes(StorageService.getProtaPromes());
    setAssessments(StorageService.getAssessments());
    setWeeklySchedule(StorageService.getWeeklySchedule());
    setSchoolProfile(StorageService.getSchoolProfile());
    setCurrentUser(StorageService.getCurrentUser());
    setSupabaseConfig(StorageService.getSupabaseConfig());
  };

  // Student Handlers
  const handleAddStudent = (s: Student) => {
    StorageService.addStudent(s);
    setStudents(StorageService.getStudents());
    FirebaseSyncService.saveStudent(s).catch(err => console.warn('Cloud sync student pending:', err));
  };

  const handleAddStudentsBulk = (newStudents: Student[]) => {
    const merged = StorageService.addStudentsBulk(newStudents);
    setStudents(merged);
    FirebaseSyncService.saveStudentsBulk(newStudents).catch(err =>
      console.warn('Cloud sync student bulk pending:', err)
    );
  };

  const handleUpdateStudent = (s: Student) => {
    StorageService.updateStudent(s);
    setStudents(StorageService.getStudents());
    FirebaseSyncService.saveStudent(s).catch(err => console.warn('Cloud sync student update pending:', err));
  };

  const handleDeleteStudent = (id: string) => {
    StorageService.deleteStudent(id);
    setStudents(StorageService.getStudents());
    FirebaseSyncService.deleteStudent(id).catch(err => console.warn('Cloud sync student delete pending:', err));
  };

  const handleClearAllStudents = async () => {
    StorageService.clearStudentsOnly();
    setStudents([]);
    setSociometry([]);
    setAttendanceRecords([]);
    if (firebaseUser) {
      await FirebaseSyncService.clearAllStudentsAndAttendance().catch(err =>
        console.warn('Cloud sync clear all students pending:', err)
      );
    }
  };

  const handleUpdateStudentsBulk = (updatedStudents: Student[]) => {
    updatedStudents.forEach(s => {
      StorageService.updateStudent(s);
      FirebaseSyncService.saveStudent(s).catch(err => console.warn('Cloud sync student bulk update pending:', err));
    });
    setStudents(StorageService.getStudents());
  };

  const handleSavePersonalBook = (studentId: string, book: PersonalBookData) => {
    const student = students.find(s => s.id === studentId);
    if (student) {
      const updated = { ...student, personalBook: book };
      handleUpdateStudent(updated);
    }
  };

  // Sociometry Handlers
  const handleAddSociometry = (choice: SociometryChoice) => {
    StorageService.addSociometry(choice);
    setSociometry(StorageService.getSociometry());
  };

  const handleDeleteSociometry = (id: string) => {
    StorageService.deleteSociometry(id);
    setSociometry(StorageService.getSociometry());
  };

  // Attendance Handlers
  const handleUpsertAttendance = (record: StudentAttendance) => {
    StorageService.upsertAttendance(record);
    setAttendanceRecords(StorageService.getAttendance());
    FirebaseSyncService.saveAttendance(record).catch(err => console.warn('Cloud sync attendance pending:', err));
  };

  const handleUpsertAttendanceBulk = (records: StudentAttendance[]) => {
    StorageService.upsertAttendanceBulk(records);
    setAttendanceRecords(StorageService.getAttendance());
    records.forEach(r => {
      FirebaseSyncService.saveAttendance(r).catch(err => console.warn('Cloud sync attendance bulk pending:', err));
    });
  };

  const handleDeleteAttendance = (id: string) => {
    StorageService.deleteAttendance(id);
    setAttendanceRecords(StorageService.getAttendance());
    FirebaseSyncService.deleteAttendance(id).catch(err => console.warn('Cloud sync attendance delete pending:', err));
  };

  // Daily Agenda Handlers
  const handleAddAgenda = (a: DailyAgenda) => {
    StorageService.addDailyAgenda(a);
    setDailyAgenda(StorageService.getDailyAgenda());
    FirebaseSyncService.saveDailyAgenda(a).catch(err => console.warn('Cloud sync agenda pending:', err));
  };

  const handleDeleteAgenda = (id: string) => {
    StorageService.deleteDailyAgenda(id);
    setDailyAgenda(StorageService.getDailyAgenda());
    FirebaseSyncService.deleteDailyAgenda(id).catch(err => console.warn('Cloud sync agenda delete pending:', err));
  };

  // Individual Counseling Handlers
  const handleAddIndividual = (c: IndividualCounseling) => {
    StorageService.addIndividualCounseling(c);
    setIndividualCounseling(StorageService.getIndividualCounseling());
    FirebaseSyncService.saveIndividualCounseling(c).catch(err => console.warn('Cloud sync individual pending:', err));
  };

  const handleUpdateIndividual = (c: IndividualCounseling) => {
    StorageService.updateIndividualCounseling(c);
    setIndividualCounseling(StorageService.getIndividualCounseling());
    FirebaseSyncService.saveIndividualCounseling(c).catch(err => console.warn('Cloud sync individual update pending:', err));
  };

  const handleDeleteIndividual = (id: string) => {
    StorageService.deleteIndividualCounseling(id);
    setIndividualCounseling(StorageService.getIndividualCounseling());
    FirebaseSyncService.deleteIndividualCounseling(id).catch(err => console.warn('Cloud sync individual delete pending:', err));
  };

  // Group Counseling Handlers
  const handleAddGroup = (g: GroupCounseling) => {
    StorageService.addGroupCounseling(g);
    setGroupCounseling(StorageService.getGroupCounseling());
    FirebaseSyncService.saveGroupCounseling(g).catch(err => console.warn('Cloud sync group pending:', err));
  };

  const handleDeleteGroup = (id: string) => {
    StorageService.deleteGroupCounseling(id);
    setGroupCounseling(StorageService.getGroupCounseling());
    FirebaseSyncService.deleteGroupCounseling(id).catch(err => console.warn('Cloud sync group delete pending:', err));
  };

  // Classical Guidance Handlers
  const handleAddClassical = (cg: ClassicalGuidance) => {
    StorageService.addClassicalGuidance(cg);
    setClassicalGuidance(StorageService.getClassicalGuidance());
  };

  const handleDeleteClassical = (id: string) => {
    StorageService.deleteClassicalGuidance(id);
    setClassicalGuidance(StorageService.getClassicalGuidance());
  };

  // Case Records Handlers
  const handleAddCase = (cr: CaseRecord) => {
    StorageService.addCaseRecord(cr);
    setCaseRecords(StorageService.getCaseRecords());
    FirebaseSyncService.saveCaseRecord(cr).catch(err => console.warn('Cloud sync case pending:', err));
  };

  const handleUpdateCase = (cr: CaseRecord) => {
    StorageService.updateCaseRecord(cr);
    setCaseRecords(StorageService.getCaseRecords());
    FirebaseSyncService.saveCaseRecord(cr).catch(err => console.warn('Cloud sync case update pending:', err));
  };

  const handleDeleteCase = (id: string) => {
    StorageService.deleteCaseRecord(id);
    setCaseRecords(StorageService.getCaseRecords());
    FirebaseSyncService.deleteCaseRecord(id).catch(err => console.warn('Cloud sync case delete pending:', err));
  };

  // Call Notices Handlers
  const handleAddCallNotice = (cn: CallNotice) => {
    StorageService.addCallNotice(cn);
    setCallNotices(StorageService.getCallNotices());
    FirebaseSyncService.saveCallNotice(cn).catch(err => console.warn('Cloud sync notice pending:', err));
  };

  const handleUpdateCallNotice = (cn: CallNotice) => {
    StorageService.updateCallNotice(cn);
    setCallNotices(StorageService.getCallNotices());
    FirebaseSyncService.saveCallNotice(cn).catch(err => console.warn('Cloud sync notice update pending:', err));
  };

  const handleDeleteCallNotice = (id: string) => {
    StorageService.deleteCallNotice(id);
    setCallNotices(StorageService.getCallNotices());
    FirebaseSyncService.deleteCallNotice(id).catch(err => console.warn('Cloud sync notice delete pending:', err));
  };

  // Home Visits Handlers
  const handleAddHomeVisit = (hv: HomeVisit) => {
    StorageService.addHomeVisit(hv);
    setHomeVisits(StorageService.getHomeVisits());
    FirebaseSyncService.saveHomeVisit(hv).catch(err => console.warn('Cloud sync home visit pending:', err));
  };

  const handleDeleteHomeVisit = (id: string) => {
    StorageService.deleteHomeVisit(id);
    setHomeVisits(StorageService.getHomeVisits());
    FirebaseSyncService.deleteHomeVisit(id).catch(err => console.warn('Cloud sync home visit delete pending:', err));
  };

  // Guest Consultations Handlers
  const handleAddGuestConsultation = (gc: GuestConsultation) => {
    StorageService.addGuestConsultation(gc);
    setGuestConsultations(StorageService.getGuestConsultations());
  };

  const handleDeleteGuestConsultation = (id: string) => {
    StorageService.deleteGuestConsultation(id);
    setGuestConsultations(StorageService.getGuestConsultations());
  };

  // RPL Handlers
  const handleAddRPL = (rpl: RPLDocument) => {
    StorageService.addRPLTemplate(rpl);
    setRpls(StorageService.getRPLTemplates());
  };

  const handleUpdateRPL = (rpl: RPLDocument) => {
    StorageService.updateRPLTemplate(rpl);
    setRpls(StorageService.getRPLTemplates());
  };

  const handleDeleteRPL = (id: string) => {
    StorageService.deleteRPLTemplate(id);
    setRpls(StorageService.getRPLTemplates());
  };

  // Prota Promes Handlers
  const handleAddProta = (item: ProtaPromesItem) => {
    StorageService.addProtaPromes(item);
    setProtaPromes(StorageService.getProtaPromes());
  };

  const handleDeleteProta = (id: string) => {
    StorageService.deleteProtaPromes(id);
    setProtaPromes(StorageService.getProtaPromes());
  };

  // Weekly Schedule Handlers
  const handleAddWeeklySchedule = (item: WeeklyScheduleItem) => {
    StorageService.addWeeklySchedule(item);
    setWeeklySchedule(StorageService.getWeeklySchedule());
  };

  const handleDeleteWeeklySchedule = (id: string) => {
    StorageService.deleteWeeklySchedule(id);
    setWeeklySchedule(StorageService.getWeeklySchedule());
  };

  // School Profile Handler
  const handleSaveProfile = (profile: SchoolProfile) => {
    StorageService.saveSchoolProfile(profile);
    setSchoolProfile(profile);
    FirebaseSyncService.saveSchoolProfile(profile).catch(err => console.warn('Cloud sync profile pending:', err));
  };

  // Supabase Config Handler
  const handleSaveSupabaseConfig = (cfg: any) => {
    StorageService.saveSupabaseConfig(cfg);
    setSupabaseConfig(cfg);
  };

  // User Switcher Handler
  const handleSwitchUser = (user: UserAccount) => {
    StorageService.setCurrentUser(user);
    setCurrentUser(user);
  };

  const todayStr = new Date().toISOString().slice(0, 10);
  const todayAgendasCount = dailyAgenda.filter(a => a.date === todayStr).length;
  const totalPendingCases = caseRecords.filter(c => c.status === 'Proses').length;
  const todayAbsentCount = attendanceRecords.filter(a => a.date === todayStr && a.status !== 'Hadir').length;

  return (
    <div className="flex h-screen w-screen overflow-hidden bg-slate-100 font-sans text-slate-900">
      {/* Sidebar Navigation with Menus and Sub-Menus */}
      <Sidebar
        activeTab={activeTab}
        activeSubTab={activeSubTab}
        onSelectTab={handleSelectTab}
        schoolProfile={schoolProfile}
        currentUser={currentUser}
        totalPendingCases={totalPendingCases}
        todayAgendasCount={todayAgendasCount}
        todayAbsentCount={todayAbsentCount}
        isMobileOpen={isMobileSidebarOpen}
        onCloseMobile={() => setIsMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Navbar with Active Breadcrumb & Mobile Drawer Toggle */}
        <Navbar
          activeTab={activeTab}
          activeSubTab={activeSubTab}
          schoolProfile={schoolProfile}
          currentUser={currentUser}
          firebaseUser={firebaseUser}
          onOpenSwitchUser={() => setIsLoginModalOpen(true)}
          onQuickPrint={() => window.print()}
          isSupabaseConfigured={supabaseConfig.isConnected}
          onToggleMobileSidebar={() => setIsMobileSidebarOpen(prev => !prev)}
        />

        {/* Viewport Canvas */}
        <main className="flex-1 overflow-hidden relative">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, x: 10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -10 }}
              transition={{ duration: 0.2, ease: "easeOut" }}
              className="h-full overflow-y-auto p-4 md:p-6 lg:p-8"
            >
              {activeTab === 'dashboard' && (
                <DashboardView
                  students={students}
                  cases={caseRecords}
                  counselings={individualCounseling}
                  agendas={dailyAgenda}
                  callNotices={callNotices}
                  attendanceRecords={attendanceRecords}
                  schoolProfile={schoolProfile}
                  onNavigate={(tab) => handleSelectTab(tab)}
                  onNewCounseling={() => handleSelectTab('services', 'individual')}
                  onNewCase={() => handleSelectTab('cases', 'cases')}
                  onNewCallNotice={() => handleSelectTab('cases', 'notices')}
                />
              )}

              {activeTab === 'students' && (
                <StudentManagementView
                  students={students}
                  counselings={individualCounseling}
                  sociometryChoices={sociometry}
                  schoolProfile={schoolProfile}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onAddStudent={handleAddStudent}
                  onAddStudentsBulk={handleAddStudentsBulk}
                  onUpdateStudent={handleUpdateStudent}
                  onUpdateStudentsBulk={handleUpdateStudentsBulk}
                  onDeleteStudent={handleDeleteStudent}
                  onClearAllStudents={handleClearAllStudents}
                  onSavePersonalBook={handleSavePersonalBook}
                  onAddSociometryChoice={handleAddSociometry}
                  onDeleteSociometryChoice={handleDeleteSociometry}
                />
              )}

              {activeTab === 'attendance' && (
                <AttendanceView
                  students={students}
                  attendanceRecords={attendanceRecords}
                  schoolProfile={schoolProfile}
                  currentUser={currentUser}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onUpsertAttendance={handleUpsertAttendance}
                  onUpsertAttendanceBulk={handleUpsertAttendanceBulk}
                  onDeleteAttendance={handleDeleteAttendance}
                  onNavigateToStudents={() => handleSelectTab('students', 'roster')}
                  onNavigateToCases={() => handleSelectTab('cases', 'cases')}
                />
              )}

              {activeTab === 'services' && (
                <ServicesHubView
                  students={students}
                  agendas={dailyAgenda}
                  individualCounseling={individualCounseling}
                  groupCounseling={groupCounseling}
                  classicalGuidance={classicalGuidance}
                  schoolProfile={schoolProfile}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onAddAgenda={handleAddAgenda}
                  onDeleteAgenda={handleDeleteAgenda}
                  onAddIndividual={handleAddIndividual}
                  onUpdateIndividual={handleUpdateIndividual}
                  onDeleteIndividual={handleDeleteIndividual}
                  onAddGroup={handleAddGroup}
                  onDeleteGroup={handleDeleteGroup}
                  onAddClassical={handleAddClassical}
                  onDeleteClassical={handleDeleteClassical}
                />
              )}

              {activeTab === 'cases' && (
                <CasesHubView
                  students={students}
                  cases={caseRecords}
                  callNotices={callNotices}
                  homeVisits={homeVisits}
                  guestConsultations={guestConsultations}
                  schoolProfile={schoolProfile}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onAddCase={handleAddCase}
                  onUpdateCase={handleUpdateCase}
                  onDeleteCase={handleDeleteCase}
                  onAddCallNotice={handleAddCallNotice}
                  onUpdateCallNotice={handleUpdateCallNotice}
                  onDeleteCallNotice={handleDeleteCallNotice}
                  onAddHomeVisit={handleAddHomeVisit}
                  onDeleteHomeVisit={handleDeleteHomeVisit}
                  onAddGuestConsultation={handleAddGuestConsultation}
                  onDeleteGuestConsultation={handleDeleteGuestConsultation}
                />
              )}

              {activeTab === 'planning' && (
                <PlanningHubView
                  rpls={rpls}
                  protaPromes={protaPromes}
                  weeklySchedule={weeklySchedule}
                  schoolProfile={schoolProfile}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onAddRPL={handleAddRPL}
                  onUpdateRPL={handleUpdateRPL}
                  onDeleteRPL={handleDeleteRPL}
                  onAddProtaPromes={handleAddProta}
                  onDeleteProtaPromes={handleDeleteProta}
                  onAddWeeklySchedule={handleAddWeeklySchedule}
                  onDeleteWeeklySchedule={handleDeleteWeeklySchedule}
                />
              )}

              {activeTab === 'assessment' && (
                <AssessmentHubView
                  assessments={assessments}
                  students={students}
                  schoolProfile={schoolProfile}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onAddAssessment={(asm) => {
                    StorageService.addAssessment(asm);
                    setAssessments(StorageService.getAssessments());
                  }}
                  onDeleteAssessment={(id) => {
                    StorageService.deleteAssessment(id);
                    setAssessments(StorageService.getAssessments());
                  }}
                />
              )}

              {activeTab === 'reports' && (
                <LapelprogView
                  students={students}
                  individualCounseling={individualCounseling}
                  groupCounseling={groupCounseling}
                  classicalGuidance={classicalGuidance}
                  cases={caseRecords}
                  homeVisits={homeVisits}
                  schoolProfile={schoolProfile}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                />
              )}

              {activeTab === 'settings' && (
                <SettingsView
                  schoolProfile={schoolProfile}
                  currentUser={currentUser}
                  users={users}
                  supabaseConfig={supabaseConfig}
                  firebaseUser={firebaseUser}
                  onGoogleSignIn={handleGoogleSignIn}
                  onGoogleSignOut={handleGoogleSignOut}
                  onPushToFirestore={handlePushToFirestore}
                  onPullFromFirestore={handlePullFromFirestore}
                  activeSubTab={activeSubTab as any}
                  onSubTabChange={(sub) => setActiveSubTab(sub)}
                  onSaveProfile={handleSaveProfile}
                  onSaveSupabaseConfig={handleSaveSupabaseConfig}
                  onRestoreData={reloadAllData}
                  onClearAllStudents={handleClearAllStudents}
                />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {/* Login & User Switcher Modal */}
      <LoginModal
        isOpen={isLoginModalOpen}
        onClose={() => setIsLoginModalOpen(false)}
        users={users}
        currentUser={currentUser}
        onSwitchUser={handleSwitchUser}
        firebaseUser={firebaseUser}
        onGoogleSignIn={handleGoogleSignIn}
        onGoogleSignOut={handleGoogleSignOut}
      />
    </div>
  );
}
