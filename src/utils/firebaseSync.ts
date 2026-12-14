import { 
  db, 
  auth, 
  googleProvider, 
  signInWithPopup, 
  signOut, 
  onAuthStateChanged,
  doc, 
  setDoc, 
  deleteDoc, 
  collection, 
  getDocs, 
  onSnapshot,
  handleFirestoreError,
  OperationType,
  FirebaseUser,
  setWorkspaceAccessToken
} from './firebase';
import { GoogleAuthProvider } from 'firebase/auth';
import { writeBatch } from 'firebase/firestore';
import { 
  Student, 
  CaseRecord, 
  IndividualCounseling, 
  GroupCounseling, 
  DailyAgenda, 
  CallNotice, 
  HomeVisit, 
  SchoolProfile,
  StudentAttendance 
} from '../types/bk';
import { StorageService } from './storage';

export interface FirebaseSyncStatus {
  isConfigured: boolean;
  isOnline: boolean;
  currentUser: FirebaseUser | null;
  lastSyncedAt?: string;
  isSyncing: boolean;
  error?: string | null;
}

export const FirebaseSyncService = {
  // Sign In with Google via Firebase Auth
  signInWithGoogle: async (): Promise<FirebaseUser | null> => {
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const credential = GoogleAuthProvider.credentialFromResult(result);
      if (credential?.accessToken) {
        setWorkspaceAccessToken(credential.accessToken);
      }
      return result.user;
    } catch (error) {
      console.error('Firebase Google Sign-in error:', error);
      throw error;
    }
  },

  // Sign out
  signOutUser: async (): Promise<void> => {
    try {
      await signOut(auth);
      setWorkspaceAccessToken(null);
    } catch (error) {
      console.error('Firebase Sign-out error:', error);
      throw error;
    }
  },

  // Listen to auth state
  onAuthChange: (callback: (user: FirebaseUser | null) => void) => {
    return onAuthStateChanged(auth, callback);
  },

  // Save student to Firestore
  saveStudent: async (student: Student): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `students/${student.id}`;
    try {
      await setDoc(doc(db, 'students', student.id), {
        ...student,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // Save students in batches to Firestore
  saveStudentsBulk: async (students: Student[]): Promise<void> => {
    if (!auth.currentUser || students.length === 0) return;
    const uniqueStudents = Array.from(
      new Map(students.filter(s => s && s.id).map(s => [s.id, s])).values()
    );
    const now = new Date().toISOString();
    try {
      for (let i = 0; i < uniqueStudents.length; i += 450) {
        const batch = writeBatch(db);
        uniqueStudents.slice(i, i + 450).forEach(student => {
          const safeId = String(student.id).replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
          batch.set(
            doc(db, 'students', safeId),
            {
              ...student,
              id: safeId,
              nis: String(student.nis || '-').slice(0, 30),
              name: String(student.name || '-').slice(0, 150),
              gradeRoom: String(student.gradeRoom || '-').slice(0, 20),
              gender: student.gender === 'P' ? 'P' : 'L',
              parentPhone: String(student.parentPhone || '').slice(0, 30),
              address: String(student.address || '').slice(0, 500),
              updatedAt: now
            },
            { merge: true }
          );
        });
        await batch.commit();
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'students');
    }
  },

  deleteStudent: async (studentId: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `students/${studentId}`;
    try {
      await deleteDoc(doc(db, 'students', studentId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  clearAllStudentsAndAttendance: async (): Promise<{ deletedStudents: number; deletedAttendance: number }> => {
    if (!auth.currentUser) return { deletedStudents: 0, deletedAttendance: 0 };
    let deletedStudents = 0;
    let deletedAttendance = 0;

    try {
      const studentSnap = await getDocs(collection(db, 'students'));
      const studentDocs = studentSnap.docs;
      for (let i = 0; i < studentDocs.length; i += 450) {
        const batch = writeBatch(db);
        studentDocs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
      deletedStudents = studentDocs.length;

      const attSnap = await getDocs(collection(db, 'studentAttendance'));
      const attDocs = attSnap.docs;
      for (let i = 0; i < attDocs.length; i += 450) {
        const batch = writeBatch(db);
        attDocs.slice(i, i + 450).forEach(d => batch.delete(d.ref));
        await batch.commit();
      }
      deletedAttendance = attDocs.length;
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, 'students');
    }

    return { deletedStudents, deletedAttendance };
  },

  // Save Case Record
  saveCaseRecord: async (record: CaseRecord): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `caseRecords/${record.id}`;
    try {
      await setDoc(doc(db, 'caseRecords', record.id), {
        ...record,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteCaseRecord: async (caseId: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `caseRecords/${caseId}`;
    try {
      await deleteDoc(doc(db, 'caseRecords', caseId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Save Individual Counseling
  saveIndividualCounseling: async (c: IndividualCounseling): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `individualCounseling/${c.id}`;
    try {
      await setDoc(doc(db, 'individualCounseling', c.id), {
        ...c,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteIndividualCounseling: async (id: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `individualCounseling/${id}`;
    try {
      await deleteDoc(doc(db, 'individualCounseling', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Save Group Counseling
  saveGroupCounseling: async (g: GroupCounseling): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `groupCounseling/${g.id}`;
    try {
      await setDoc(doc(db, 'groupCounseling', g.id), {
        ...g,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteGroupCounseling: async (id: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `groupCounseling/${id}`;
    try {
      await deleteDoc(doc(db, 'groupCounseling', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Save Daily Agenda
  saveDailyAgenda: async (a: DailyAgenda): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `dailyAgenda/${a.id}`;
    try {
      await setDoc(doc(db, 'dailyAgenda', a.id), {
        ...a,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteDailyAgenda: async (id: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `dailyAgenda/${id}`;
    try {
      await deleteDoc(doc(db, 'dailyAgenda', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Save Call Notice
  saveCallNotice: async (n: CallNotice): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `callNotices/${n.id}`;
    try {
      await setDoc(doc(db, 'callNotices', n.id), {
        ...n,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteCallNotice: async (id: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `callNotices/${id}`;
    try {
      await deleteDoc(doc(db, 'callNotices', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Save Home Visit
  saveHomeVisit: async (v: HomeVisit): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `homeVisits/${v.id}`;
    try {
      await setDoc(doc(db, 'homeVisits', v.id), {
        ...v,
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteHomeVisit: async (id: string): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `homeVisits/${id}`;
    try {
      await deleteDoc(doc(db, 'homeVisits', id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Save School Profile
  saveSchoolProfile: async (profile: SchoolProfile): Promise<void> => {
    if (!auth.currentUser) return;
    const path = `schoolProfile/default`;
    try {
      await setDoc(doc(db, 'schoolProfile', 'default'), {
        ...profile,
        id: 'default',
        updatedAt: new Date().toISOString()
      }, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  // Save Student Attendance (strict schema sanitization matching blueprint & rules)
  saveAttendance: async (record: StudentAttendance): Promise<void> => {
    if (!auth.currentUser) return;
    const safeId = record.id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const path = `studentAttendance/${safeId}`;
    const payload: StudentAttendance = {
      id: safeId,
      date: String(record.date).slice(0, 30),
      studentId: String(record.studentId).slice(0, 128),
      studentName: String(record.studentName).slice(0, 150),
      nis: String(record.nis || '').slice(0, 30),
      gradeRoom: String(record.gradeRoom).slice(0, 20),
      status: record.status,
      notes: String(record.notes || '').slice(0, 500),
      recordedBy: String(record.recordedBy || '').slice(0, 150),
      updatedAt: new Date().toISOString().slice(0, 50)
    };
    try {
      await setDoc(doc(db, 'studentAttendance', safeId), payload, { merge: true });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  deleteAttendance: async (id: string): Promise<void> => {
    if (!auth.currentUser) return;
    const safeId = id.replace(/[^a-zA-Z0-9_-]/g, '-').slice(0, 128);
    const path = `studentAttendance/${safeId}`;
    try {
      await deleteDoc(doc(db, 'studentAttendance', safeId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  // Push all local data to Firebase Firestore (Initial sync / manual migration)
  pushAllToFirestore: async (): Promise<{ count: number }> => {
    let count = 0;
    const students = StorageService.getStudents();
    for (const s of students) {
      await FirebaseSyncService.saveStudent(s);
      count++;
    }

    const cases = StorageService.getCaseRecords();
    for (const c of cases) {
      await FirebaseSyncService.saveCaseRecord(c);
      count++;
    }

    const individuals = StorageService.getIndividualCounseling();
    for (const i of individuals) {
      await FirebaseSyncService.saveIndividualCounseling(i);
      count++;
    }

    const groups = StorageService.getGroupCounseling();
    for (const g of groups) {
      await FirebaseSyncService.saveGroupCounseling(g);
      count++;
    }

    const agendas = StorageService.getDailyAgenda();
    for (const a of agendas) {
      await FirebaseSyncService.saveDailyAgenda(a);
      count++;
    }

    const notices = StorageService.getCallNotices();
    for (const n of notices) {
      await FirebaseSyncService.saveCallNotice(n);
      count++;
    }

    const visits = StorageService.getHomeVisits();
    for (const v of visits) {
      await FirebaseSyncService.saveHomeVisit(v);
      count++;
    }

    const profile = StorageService.getSchoolProfile();
    await FirebaseSyncService.saveSchoolProfile(profile);
    count++;

    const attendances = StorageService.getAttendance();
    for (const att of attendances) {
      await FirebaseSyncService.saveAttendance(att);
      count++;
    }

    return { count };
  },

  // Pull all records from Firestore and update LocalStorage
  pullAllFromFirestore: async (): Promise<{ studentsCount: number; casesCount: number }> => {
    let studentsCount = 0;
    let casesCount = 0;

    try {
      // Students
      const studentSnap = await getDocs(collection(db, 'students'));
      if (!studentSnap.empty) {
        const remoteMap = new Map<string, Student>();
        studentSnap.forEach(d => {
          const s = d.data() as Student;
          if (s && s.id) remoteMap.set(s.id, s);
        });
        const remoteStudents = Array.from(remoteMap.values());
        StorageService.saveStudents(remoteStudents);
        studentsCount = remoteStudents.length;
      }

      // Cases
      const caseSnap = await getDocs(collection(db, 'caseRecords'));
      if (!caseSnap.empty) {
        const remoteCases: CaseRecord[] = [];
        caseSnap.forEach(d => remoteCases.push(d.data() as CaseRecord));
        StorageService.saveCaseRecords(remoteCases);
        casesCount = remoteCases.length;
      }

      // Individual Counseling
      const indSnap = await getDocs(collection(db, 'individualCounseling'));
      if (!indSnap.empty) {
        const remoteInd: IndividualCounseling[] = [];
        indSnap.forEach(d => remoteInd.push(d.data() as IndividualCounseling));
        StorageService.saveIndividualCounseling(remoteInd);
      }

      // Group Counseling
      const grpSnap = await getDocs(collection(db, 'groupCounseling'));
      if (!grpSnap.empty) {
        const remoteGrp: GroupCounseling[] = [];
        grpSnap.forEach(d => remoteGrp.push(d.data() as GroupCounseling));
        StorageService.saveGroupCounseling(remoteGrp);
      }

      // Daily Agenda
      const agSnap = await getDocs(collection(db, 'dailyAgenda'));
      if (!agSnap.empty) {
        const remoteAg: DailyAgenda[] = [];
        agSnap.forEach(d => remoteAg.push(d.data() as DailyAgenda));
        StorageService.saveDailyAgenda(remoteAg);
      }

      // Call Notices
      const notSnap = await getDocs(collection(db, 'callNotices'));
      if (!notSnap.empty) {
        const remoteNot: CallNotice[] = [];
        notSnap.forEach(d => remoteNot.push(d.data() as CallNotice));
        StorageService.saveCallNotices(remoteNot);
      }

      // Home Visits
      const visSnap = await getDocs(collection(db, 'homeVisits'));
      if (!visSnap.empty) {
        const remoteVis: HomeVisit[] = [];
        visSnap.forEach(d => remoteVis.push(d.data() as HomeVisit));
        StorageService.saveHomeVisits(remoteVis);
      }

      // Student Attendance
      const attSnap = await getDocs(collection(db, 'studentAttendance'));
      if (!attSnap.empty) {
        const remoteAtt: StudentAttendance[] = [];
        attSnap.forEach(d => remoteAtt.push(d.data() as StudentAttendance));
        StorageService.saveAttendance(remoteAtt);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, 'multiple_collections');
    }

    return { studentsCount, casesCount };
  },

  // Setup real-time listeners for live multi-user sync across different devices
  subscribeToCollections: (callbacks: {
    onStudentsChange?: (students: Student[]) => void;
    onCasesChange?: (cases: CaseRecord[]) => void;
    onIndividualChange?: (items: IndividualCounseling[]) => void;
    onGroupChange?: (items: GroupCounseling[]) => void;
    onDailyAgendaChange?: (items: DailyAgenda[]) => void;
    onCallNoticesChange?: (items: CallNotice[]) => void;
    onHomeVisitsChange?: (items: HomeVisit[]) => void;
    onProfileChange?: (profile: SchoolProfile) => void;
    onAttendanceChange?: (items: StudentAttendance[]) => void;
  }) => {
    const unsubscribes: (() => void)[] = [];

    // Students real-time listener
    if (callbacks.onStudentsChange) {
      const unsub = onSnapshot(collection(db, 'students'), (snapshot) => {
        const map = new Map<string, Student>();
        snapshot.forEach(docSnap => {
          const s = docSnap.data() as Student;
          if (s && s.id) map.set(s.id, s);
        });
        callbacks.onStudentsChange!(Array.from(map.values()));
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'students');
      });
      unsubscribes.push(unsub);
    }

    // Cases real-time listener
    if (callbacks.onCasesChange) {
      const unsub = onSnapshot(collection(db, 'caseRecords'), (snapshot) => {
        const list: CaseRecord[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as CaseRecord));
        callbacks.onCasesChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'caseRecords');
      });
      unsubscribes.push(unsub);
    }

    // Individual counseling
    if (callbacks.onIndividualChange) {
      const unsub = onSnapshot(collection(db, 'individualCounseling'), (snapshot) => {
        const list: IndividualCounseling[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as IndividualCounseling));
        callbacks.onIndividualChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'individualCounseling');
      });
      unsubscribes.push(unsub);
    }

    // Group counseling
    if (callbacks.onGroupChange) {
      const unsub = onSnapshot(collection(db, 'groupCounseling'), (snapshot) => {
        const list: GroupCounseling[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as GroupCounseling));
        callbacks.onGroupChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'groupCounseling');
      });
      unsubscribes.push(unsub);
    }

    // Daily Agenda
    if (callbacks.onDailyAgendaChange) {
      const unsub = onSnapshot(collection(db, 'dailyAgenda'), (snapshot) => {
        const list: DailyAgenda[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as DailyAgenda));
        callbacks.onDailyAgendaChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'dailyAgenda');
      });
      unsubscribes.push(unsub);
    }

    // Call Notices
    if (callbacks.onCallNoticesChange) {
      const unsub = onSnapshot(collection(db, 'callNotices'), (snapshot) => {
        const list: CallNotice[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as CallNotice));
        callbacks.onCallNoticesChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'callNotices');
      });
      unsubscribes.push(unsub);
    }

    // Home Visits
    if (callbacks.onHomeVisitsChange) {
      const unsub = onSnapshot(collection(db, 'homeVisits'), (snapshot) => {
        const list: HomeVisit[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as HomeVisit));
        callbacks.onHomeVisitsChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'homeVisits');
      });
      unsubscribes.push(unsub);
    }

    // School Profile
    if (callbacks.onProfileChange) {
      const unsub = onSnapshot(doc(db, 'schoolProfile', 'default'), (docSnap) => {
        if (docSnap.exists()) {
          callbacks.onProfileChange!(docSnap.data() as SchoolProfile);
        }
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'schoolProfile');
      });
      unsubscribes.push(unsub);
    }

    // Student Attendance
    if (callbacks.onAttendanceChange) {
      const unsub = onSnapshot(collection(db, 'studentAttendance'), (snapshot) => {
        const list: StudentAttendance[] = [];
        snapshot.forEach(docSnap => list.push(docSnap.data() as StudentAttendance));
        callbacks.onAttendanceChange!(list);
      }, (err) => {
        handleFirestoreError(err, OperationType.GET, 'studentAttendance');
      });
      unsubscribes.push(unsub);
    }

    return () => {
      unsubscribes.forEach(u => u());
    };
  }
};
