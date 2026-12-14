import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';
import {
  InputField,
  NoticeBoard,
  PortalShell,
  PrimaryButton,
  SelectDropdown,
  StatCard,
  useResponsive,
} from '../../components/UI';
import ProfileScreen from '../shared/ProfileScreen';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'classes', label: 'Classes', icon: 'easel-outline', activeIcon: 'easel' },
  { key: 'people', label: 'Manage', icon: 'people-outline', activeIcon: 'people' },
  { key: 'notices', label: 'Notices', icon: 'megaphone-outline', activeIcon: 'megaphone' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const AdminPortal = () => {
  const { currentUser, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const [activeTab, setActiveTab] = useState('home');
  const [refreshing, setRefreshing] = useState(false);

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [notices, setNotices] = useState([]);
  const [complains, setComplains] = useState([]);

  // Classes form
  const [newClassName, setNewClassName] = useState('');
  const [classMsg, setClassMsg] = useState('');

  // Manage sub-tabs
  const [peopleSection, setPeopleSection] = useState('students'); // students | teachers | subjects

  // Student form
  const [stuName, setStuName] = useState('');
  const [stuRoll, setStuRoll] = useState('');
  const [stuClass, setStuClass] = useState('');
  const [stuPw, setStuPw] = useState('');
  const [stuMsg, setStuMsg] = useState('');

  // Teacher form
  const [teaName, setTeaName] = useState('');
  const [teaEmail, setTeaEmail] = useState('');
  const [teaPw, setTeaPw] = useState('');
  const [teaClass, setTeaClass] = useState('');
  const [teaSubject, setTeaSubject] = useState('');
  const [freeSubjects, setFreeSubjects] = useState([]);
  const [teaMsg, setTeaMsg] = useState('');

  // Subject form
  const [subName, setSubName] = useState('');
  const [subCode, setSubCode] = useState('');
  const [subSessions, setSubSessions] = useState('');
  const [subClass, setSubClass] = useState('');
  const [subMsg, setSubMsg] = useState('');

  // Notices & Complains
  const [noticeSection, setNoticeSection] = useState('notices'); // notices | complains
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDetails, setNoticeDetails] = useState('');
  const [noticeMsg, setNoticeMsg] = useState('');

  const adminId = currentUser?._id;
  const schoolName = currentUser?.schoolName || currentUser?.school?.schoolName || 'Admin Control';

  const loadAll = useCallback(async () => {
    if (!adminId) return;
    try {
      const [cRes, sRes, tRes, subRes, nRes, cmpRes] = await Promise.all([
        api.get(`/SclassList/${adminId}`),
        api.get(`/Students/${adminId}`),
        api.get(`/Teachers/${adminId}`),
        api.get(`/AllSubjects/${adminId}`),
        api.get(`/NoticeList/${adminId}`),
        api.get(`/ComplainList/${adminId}`),
      ]);
      setClasses(Array.isArray(cRes.data) ? cRes.data : []);
      setStudents(Array.isArray(sRes.data) ? sRes.data : []);
      setTeachers(Array.isArray(tRes.data) ? tRes.data : []);
      setSubjects(Array.isArray(subRes.data) ? subRes.data : []);
      setNotices(Array.isArray(nRes.data) ? nRes.data : []);
      setComplains(Array.isArray(cmpRes.data) ? cmpRes.data : []);
    } catch (e) {
      // ignore
    }
  }, [adminId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  useEffect(() => {
    if (!teaClass) {
      setFreeSubjects([]);
      return;
    }
    api
      .get(`/FreeSubjectList/${teaClass}`)
      .then((res) => setFreeSubjects(Array.isArray(res.data) ? res.data : []))
      .catch(() => setFreeSubjects([]));
  }, [teaClass]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

  const handleAddClass = async () => {
    setClassMsg('');
    if (!newClassName.trim()) {
      setClassMsg('Enter a class name.');
      return;
    }
    const res = await api.post('/SclassCreate', { sclassName: newClassName.trim(), adminID: adminId });
    if (res.data?.message) {
      setClassMsg(res.data.message);
    } else {
      setNewClassName('');
      setClassMsg('Class added!');
      loadAll();
    }
  };

  const handleDeleteClass = async (id) => {
    await api.delete(`/Sclass/${id}`);
    loadAll();
  };

  const handleAddStudent = async () => {
    setStuMsg('');
    if (!stuName.trim() || !stuRoll.trim() || !stuClass || !stuPw) {
      setStuMsg('Fill in name, roll number, class, and password.');
      return;
    }
    const res = await api.post('/StudentReg', {
      name: stuName.trim(),
      rollNum: Number(stuRoll.trim()),
      password: stuPw,
      sclassName: stuClass,
      adminID: adminId,
    });
    if (res.data?.message) {
      setStuMsg(res.data.message);
    } else {
      const issuedRoll = stuRoll.trim();
      setStuName('');
      setStuRoll('');
      setStuPw('');
      setStuMsg(`Student login created! Share Roll #${issuedRoll} and password with the student.`);
      loadAll();
    }
  };

  const handleDeleteStudent = async (id) => {
    await api.delete(`/Student/${id}`);
    loadAll();
  };

  const handleAddTeacher = async () => {
    setTeaMsg('');
    if (!teaName.trim() || !teaEmail.trim() || !teaPw || !teaClass) {
      setTeaMsg('Fill in name, email, password, and class.');
      return;
    }
    const res = await api.post('/TeacherReg', {
      name: teaName.trim(),
      email: teaEmail.trim(),
      password: teaPw,
      school: adminId,
      teachSclass: teaClass,
      ...(teaSubject ? { teachSubject: teaSubject } : {}),
    });
    if (res.data?.message) {
      setTeaMsg(res.data.message);
    } else {
      const issuedEmail = teaEmail.trim();
      setTeaName('');
      setTeaEmail('');
      setTeaPw('');
      setTeaSubject('');
      setTeaMsg(`Teacher login created! Share ${issuedEmail} and password with the teacher.`);
      loadAll();
    }
  };

  const handleDeleteTeacher = async (id) => {
    await api.delete(`/Teacher/${id}`);
    loadAll();
  };

  const handleAddSubject = async () => {
    setSubMsg('');
    if (!subName.trim() || !subCode.trim() || !subSessions.trim() || !subClass) {
      setSubMsg('Fill in subject name, code, sessions, and class.');
      return;
    }
    const res = await api.post('/SubjectCreate', {
      subjects: [{ subName: subName.trim(), subCode: subCode.trim(), sessions: subSessions.trim() }],
      sclassName: subClass,
      adminID: adminId,
    });
    if (res.data?.message) {
      setSubMsg(res.data.message);
    } else {
      setSubName('');
      setSubCode('');
      setSubSessions('');
      setSubMsg('Subject added!');
      loadAll();
    }
  };

  const handleDeleteSubject = async (id) => {
    await api.delete(`/Subject/${id}`);
    loadAll();
  };

  const handleAddNotice = async () => {
    setNoticeMsg('');
    if (!noticeTitle.trim() || !noticeDetails.trim()) {
      setNoticeMsg('Enter notice title and details.');
      return;
    }
    await api.post('/NoticeCreate', {
      title: noticeTitle.trim(),
      details: noticeDetails.trim(),
      date: new Date().toISOString().substring(0, 10),
      adminID: adminId,
    });
    setNoticeTitle('');
    setNoticeDetails('');
    setNoticeMsg('Notice published!');
    loadAll();
  };

  const handleDeleteNotice = async (id) => {
    await api.delete(`/Notice/${id}`);
    loadAll();
  };

  const classOptions = classes.map((c) => ({ label: c.sclassName, value: c._id }));
  const freeSubjectOptions = freeSubjects.map((s) => ({ label: s.subName, value: s._id }));

  return (
    <PortalShell
      schoolName={schoolName}
      role="Admin"
      userName={currentUser?.name}
      tabs={TABS}
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      onLogout={logout}
    >
        {activeTab === 'home' && (
          <ScrollView
            contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <View style={[styles.hero, { backgroundColor: COLORS.indigoSoft, borderColor: '#C7D2FE' }]}>
              <View style={[styles.heroIcon, { backgroundColor: COLORS.indigo }]}>
                <Ionicons name="grid" size={26} color="#FFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Welcome back, {currentUser?.name}!</Text>
                <Text style={styles.heroSub}>Managing {schoolName}</Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <StatCard title="Students" value={students.length} subtitle="Enrolled" icon="people" accent={COLORS.coral} soft={COLORS.coralSoft} />
              <StatCard title="Classes" value={classes.length} subtitle="Active" icon="school" accent={COLORS.sky} soft={COLORS.skySoft} />
              <StatCard title="Teachers" value={teachers.length} subtitle="Educators" icon="person" accent={COLORS.mint} soft={COLORS.mintSoft} />
              <StatCard title="Subjects" value={subjects.length} subtitle="Curriculum" icon="book" accent={COLORS.sunny} soft={COLORS.sunnySoft} />
            </View>

            <NoticeBoard
              notices={notices}
              canAdd
              onAddPress={() => {
                setNoticeSection('notices');
                setActiveTab('notices');
              }}
            />
          </ScrollView>
        )}

        {activeTab === 'classes' && (
          <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <Text style={styles.pageTitle}>Classes Management</Text>
            <View style={isDesktop ? styles.desktopSplit : null}>
              <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
                <InputField
                  label="Add a New Class"
                  value={newClassName}
                  onChangeText={setNewClassName}
                  placeholder="e.g. Class 1"
                />
                {classMsg ? <Text style={styles.infoMsg}>{classMsg}</Text> : null}
                <PrimaryButton title="Add Class" color={COLORS.indigo} darkColor={COLORS.indigoDark} onPress={handleAddClass} />
              </View>

              <View style={isDesktop ? styles.desktopRightCol : null}>
                {classes.length === 0 ? (
                  <View style={styles.emptyCard}><Text style={styles.emptyText}>No classes yet.</Text></View>
                ) : (
                  classes.map((cls) => (
                    <View key={cls._id} style={styles.listCard}>
                      <View style={[styles.iconPill, { backgroundColor: COLORS.skySoft }]}>
                        <Ionicons name="easel" size={18} color={COLORS.skyDark} />
                      </View>
                      <Text style={[styles.itemTitle, { flex: 1 }]}>{cls.sclassName}</Text>
                      <TouchableOpacity onPress={() => handleDeleteClass(cls._id)} style={styles.deleteBtn}>
                        <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            </View>
          </ScrollView>
        )}

        {activeTab === 'people' && (
          <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <View style={[styles.segRow, isDesktop && { maxWidth: 480 }]}>
              {['students', 'teachers', 'subjects'].map((key) => {
                const active = peopleSection === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.segBtn, active && styles.segBtnActive]}
                    onPress={() => setPeopleSection(key)}
                  >
                    <Text style={[styles.segText, active && styles.segTextActive]}>
                      {key.charAt(0).toUpperCase() + key.slice(1)}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {peopleSection === 'students' && (
              <View style={isDesktop ? styles.desktopSplit : null}>
                <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
                  <Text style={styles.cardHeading}>Create Student Login</Text>
                  <InputField label="Full Name" value={stuName} onChangeText={setStuName} placeholder="Student name" />
                  <InputField label="Roll Number (Login ID)" value={stuRoll} onChangeText={setStuRoll} placeholder="e.g. 101" keyboardType="numeric" />
                  <SelectDropdown label="Class" placeholder="Select class" options={classOptions} selectedValue={stuClass} onSelect={setStuClass} />
                  <InputField label="Password" value={stuPw} onChangeText={setStuPw} placeholder="Set login password" secureTextEntry />
                  {stuMsg ? <Text style={styles.infoMsg}>{stuMsg}</Text> : null}
                  <PrimaryButton title="Create Student Login" color={COLORS.sky} darkColor={COLORS.skyDark} onPress={handleAddStudent} />
                </View>
                <View style={isDesktop ? styles.desktopRightCol : null}>
                  {students.length === 0 ? (
                    <View style={styles.emptyCard}><Text style={styles.emptyText}>No student logins created yet.</Text></View>
                  ) : (
                    students.map((s) => (
                      <View key={s._id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{s.name} (Roll #{s.rollNum})</Text>
                          <Text style={styles.itemSub}>Class: {s.sclassName?.sclassName || 'N/A'}</Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteStudent(s._id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}

            {peopleSection === 'teachers' && (
              <View style={isDesktop ? styles.desktopSplit : null}>
                <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
                  <Text style={styles.cardHeading}>Create Teacher Login</Text>
                  <InputField label="Full Name" value={teaName} onChangeText={setTeaName} placeholder="Teacher name" />
                  <InputField label="Email (Login ID)" value={teaEmail} onChangeText={setTeaEmail} placeholder="teacher@school.com" keyboardType="email-address" />
                  <SelectDropdown label="Class" placeholder="Select class" options={classOptions} selectedValue={teaClass} onSelect={(v) => { setTeaClass(v); setTeaSubject(''); }} />
                  <SelectDropdown label="Subject (optional)" placeholder="Select unassigned subject" options={freeSubjectOptions} selectedValue={teaSubject} onSelect={setTeaSubject} />
                  <InputField label="Password" value={teaPw} onChangeText={setTeaPw} placeholder="Set login password" secureTextEntry />
                  {teaMsg ? <Text style={styles.infoMsg}>{teaMsg}</Text> : null}
                  <PrimaryButton title="Create Teacher Login" color={COLORS.mint} darkColor={COLORS.mintDark} onPress={handleAddTeacher} />
                </View>
                <View style={isDesktop ? styles.desktopRightCol : null}>
                  {teachers.length === 0 ? (
                    <View style={styles.emptyCard}><Text style={styles.emptyText}>No teacher logins created yet.</Text></View>
                  ) : (
                    teachers.map((t) => (
                      <View key={t._id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{t.name}</Text>
                          <Text style={styles.itemSub}>
                            {t.email} • {t.teachSclass?.sclassName || 'Class'} ({t.teachSubject?.subName || 'No subject'})
                          </Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteTeacher(t._id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}

            {peopleSection === 'subjects' && (
              <View style={isDesktop ? styles.desktopSplit : null}>
                <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
                  <Text style={styles.cardHeading}>Add Subject</Text>
                  <SelectDropdown label="Class" placeholder="Select class" options={classOptions} selectedValue={subClass} onSelect={setSubClass} />
                  <InputField label="Subject Name" value={subName} onChangeText={setSubName} placeholder="e.g. Mathematics" />
                  <InputField label="Subject Code" value={subCode} onChangeText={setSubCode} placeholder="e.g. MATH101" />
                  <InputField label="Sessions" value={subSessions} onChangeText={setSubSessions} placeholder="e.g. 24" keyboardType="numeric" />
                  {subMsg ? <Text style={styles.infoMsg}>{subMsg}</Text> : null}
                  <PrimaryButton title="Add Subject" color={COLORS.sunny} darkColor={COLORS.sunnyDark} onPress={handleAddSubject} />
                </View>
                <View style={isDesktop ? styles.desktopRightCol : null}>
                  {subjects.length === 0 ? (
                    <View style={styles.emptyCard}><Text style={styles.emptyText}>No subjects added yet.</Text></View>
                  ) : (
                    subjects.map((sub) => (
                      <View key={sub._id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{sub.subName} ({sub.subCode})</Text>
                          <Text style={styles.itemSub}>
                            Class: {sub.sclassName?.sclassName || 'N/A'} • {sub.sessions} sessions
                          </Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteSubject(sub._id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>
              </View>
            )}
          </ScrollView>
        )}

        {activeTab === 'notices' && (
          <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <View style={[styles.segRow, isDesktop && { maxWidth: 420 }]}>
              {['notices', 'complains'].map((key) => {
                const active = noticeSection === key;
                return (
                  <TouchableOpacity
                    key={key}
                    style={[styles.segBtn, active && styles.segBtnActive]}
                    onPress={() => setNoticeSection(key)}
                  >
                    <Text style={[styles.segText, active && styles.segTextActive]}>
                      {key === 'notices' ? 'Notices' : 'Complains'}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {noticeSection === 'notices' ? (
              <View style={isDesktop ? styles.desktopSplit : null}>
                <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
                  <Text style={styles.cardHeading}>Post School Notice</Text>
                  <InputField label="Title" value={noticeTitle} onChangeText={setNoticeTitle} placeholder="Notice headline" />
                  <InputField label="Details" value={noticeDetails} onChangeText={setNoticeDetails} placeholder="Announcement details..." multiline />
                  {noticeMsg ? <Text style={styles.infoMsg}>{noticeMsg}</Text> : null}
                  <PrimaryButton title="Publish Notice" color={COLORS.indigo} darkColor={COLORS.indigoDark} onPress={handleAddNotice} />
                </View>
                <View style={isDesktop ? styles.desktopRightCol : null}>
                  {notices.length === 0 ? (
                    <View style={styles.emptyCard}><Text style={styles.emptyText}>No notices published yet.</Text></View>
                  ) : (
                    notices.map((n) => (
                      <View key={n._id} style={styles.listCard}>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{n.title}</Text>
                          <Text style={styles.itemSub}>{n.details}</Text>
                        </View>
                        <TouchableOpacity onPress={() => handleDeleteNotice(n._id)} style={styles.deleteBtn}>
                          <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                        </TouchableOpacity>
                      </View>
                    ))
                  )}
                </View>
              </View>
            ) : complains.length === 0 ? (
              <View style={styles.emptyCard}><Text style={styles.emptyText}>No complains received yet.</Text></View>
            ) : (
              complains.map((c) => (
                <View key={c._id} style={styles.listCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>
                      {c.user?.name || 'User'} ({c.user?.role || 'Member'})
                    </Text>
                    <Text style={styles.itemSub}>{c.complaint}</Text>
                    <Text style={[styles.itemSub, { color: COLORS.skyDark }]}>
                      {c.date ? String(c.date).substring(0, 10) : ''}
                    </Text>
                  </View>
                </View>
              ))
            )}
          </ScrollView>
        )}

        {activeTab === 'profile' && <ProfileScreen />}
    </PortalShell>
  );
};

export default AdminPortal;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, maxWidth: 720, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1180, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 40 },
  desktopSplit: { flexDirection: 'row', alignItems: 'flex-start', gap: 22 },
  desktopLeftCol: { width: '38%', minWidth: 320, marginBottom: 0 },
  desktopRightCol: { flex: 1 },
  hero: { flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 22, borderWidth: 2, padding: 18, marginBottom: 16 },
  heroIcon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  heroSub: { fontSize: 13, fontWeight: '700', color: COLORS.inkSoft, marginTop: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  pageTitle: { fontSize: 20, fontWeight: '800', color: COLORS.ink, marginBottom: 14 },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 22, borderWidth: 2, borderColor: COLORS.border, padding: 16, marginBottom: 16 },
  cardHeading: { fontSize: 16, fontWeight: '800', color: COLORS.ink, marginBottom: 10 },
  infoMsg: { fontSize: 13, fontWeight: '800', color: COLORS.indigo, marginBottom: 10 },
  listCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#FFFFFF', borderRadius: 18, borderWidth: 2, borderColor: COLORS.border, padding: 14, marginBottom: 10, gap: 10 },
  iconPill: { width: 38, height: 38, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: 15, fontWeight: '800', color: COLORS.ink },
  itemSub: { fontSize: 12, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  deleteBtn: { width: 36, height: 36, borderRadius: 12, backgroundColor: COLORS.coralSoft, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 20, borderWidth: 2, borderColor: COLORS.border, padding: 24, alignItems: 'center' },
  emptyText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  segRow: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 14, padding: 4, marginBottom: 14, gap: 6 },
  segBtn: { flex: 1, paddingVertical: 9, borderRadius: 11, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF' },
  segText: { fontSize: 13, fontWeight: '700', color: COLORS.muted },
  segTextActive: { color: COLORS.indigo, fontWeight: '800' },
});
