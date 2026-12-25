import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CARD_SHADOW, COLORS } from '../../theme';
import { InputField, NoticeBoard, PortalShell, PrimaryButton, StatCard, StatusBanner, useResponsive } from '../../components/UI';
import ProfileScreen from '../shared/ProfileScreen';
import { StaffRulesManager } from '../../components/StudentRulesPanel';
import { useUrlTab } from '../../utils/webRouter';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'class', label: 'My Class', icon: 'people-outline', activeIcon: 'people' },
  { key: 'rules', label: 'Rules & Timings', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
  { key: 'complain', label: 'Complain', icon: 'chatbox-ellipses-outline', activeIcon: 'chatbox-ellipses' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const TeacherPortal = () => {
  const { currentUser, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const [activeTab, setActiveTab] = useUrlTab('Teacher', TABS, 'home');
  const [refreshing, setRefreshing] = useState(false);

  const [students, setStudents] = useState([]);
  const [subjectDetails, setSubjectDetails] = useState(null);
  const [notices, setNotices] = useState([]);
  const [loadError, setLoadError] = useState('');

  const [selectedStudent, setSelectedStudent] = useState(null);
  const [marksInput, setMarksInput] = useState('');
  const [actionMsg, setActionMsg] = useState('');

  const [complaint, setComplaint] = useState('');
  const [complainMsg, setComplainMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const schoolId = currentUser?.school?._id || currentUser?.schoolId;
  const schoolName = currentUser?.school?.schoolName || 'Teacher Hub';
  const classId = currentUser?.teachSclass?._id;
  const subjectId = currentUser?.teachSubject?._id;

  const loadData = useCallback(async () => {
    setLoadError('');
    try {
      const [stuRes, subRes, notRes] = await Promise.all([
        classId ? api.get(`/Sclass/Students/${classId}`) : Promise.resolve({ data: [] }),
        subjectId ? api.get(`/Subject/${subjectId}`) : Promise.resolve({ data: null }),
        schoolId ? api.get(`/NoticeList/${schoolId}`) : Promise.resolve({ data: [] }),
      ]);
      setStudents(Array.isArray(stuRes.data) ? stuRes.data : []);
      if (subRes.data && subRes.data._id) setSubjectDetails(subRes.data);
      setNotices(Array.isArray(notRes.data) ? notRes.data : []);
    } catch (e) {
      setLoadError('Could not load class data. Pull down to refresh.');
    }
  }, [classId, subjectId, schoolId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const markAttendance = async (studentId, status) => {
    setActionMsg('');
    if (!subjectId) {
      setActionMsg('No subject assigned to teacher.');
      return;
    }
    try {
      const res = await api.put(`/StudentAttendance/${studentId}`, {
        subName: subjectId,
        status,
        date: new Date().toISOString().substring(0, 10),
      });
      setActionMsg(res.data?.message || `Marked ${status} for today!`);
    } catch (e) {
      setActionMsg('Failed to update attendance.');
    }
  };

  const saveMarks = async (studentId) => {
    setActionMsg('');
    if (!marksInput.trim() || !subjectId) {
      setActionMsg('Enter numeric marks first.');
      return;
    }
    try {
      await api.put(`/UpdateExamResult/${studentId}`, {
        subName: subjectId,
        marksObtained: Number(marksInput.trim()),
      });
      setMarksInput('');
      setActionMsg('Exam marks saved!');
    } catch (e) {
      setActionMsg('Failed to save marks.');
    }
  };

  const submitComplain = async () => {
    setComplainMsg('');
    if (!complaint.trim()) {
      setComplainMsg('Please enter your message.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/ComplainCreate', {
        user: currentUser._id,
        date: new Date().toISOString().substring(0, 10),
        complaint: complaint.trim(),
        school: schoolId,
      });
      setComplaint('');
      setComplainMsg('Submitted to school admin!');
    } catch (e) {
      setComplainMsg('Failed to submit.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalShell
      schoolName={schoolName}
      role="Teacher"
      userName={currentUser?.name}
      tabs={TABS}
      activeTab={activeTab}
      onChangeTab={setActiveTab}
      onLogout={logout}
    >
        {activeTab === 'home' && (
          <ScrollView
            showsVerticalScrollIndicator={false}
            contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <StatusBanner message={loadError} variant="error" onDismiss={() => setLoadError('')} />
            <View style={[styles.hero, { backgroundColor: '#FFFFFF', borderColor: COLORS.border }]}>
              <View style={[styles.heroIcon, { backgroundColor: COLORS.mintSoft }]}>
                <Ionicons name="briefcase-outline" size={22} color={COLORS.mint} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Welcome back, {currentUser?.name}</Text>
                <Text style={styles.heroSub}>
                  {currentUser?.teachSubject?.subName || 'Subject'} · Class{' '}
                  {currentUser?.teachSclass?.sclassName || ''}
                </Text>
              </View>
            </View>

            <View style={styles.statsGrid}>
              <StatCard
                title="Class Students"
                value={students.length}
                subtitle="Enrolled learners"
                icon="people"
                accent={COLORS.sky}
                soft={COLORS.skySoft}
              />
              <StatCard
                title="Sessions"
                value={subjectDetails?.sessions || currentUser?.teachSubject?.sessions || '0'}
                subtitle="Planned lessons"
                icon="layers"
                accent={COLORS.mint}
                soft={COLORS.mintSoft}
              />
              <StatCard
                title="Class"
                value={currentUser?.teachSclass?.sclassName || 'N/A'}
                subtitle="Assigned"
                icon="school"
                accent={COLORS.sunny}
                soft={COLORS.sunnySoft}
              />
              <StatCard
                title="Subject"
                value={currentUser?.teachSubject?.subName || 'N/A'}
                subtitle="Teaching"
                icon="ribbon"
                accent={COLORS.coral}
                soft={COLORS.coralSoft}
              />
            </View>

            <NoticeBoard notices={notices} />
          </ScrollView>
        )}

        {activeTab === 'class' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}>
            <Text style={styles.pageTitle}>
              Class {currentUser?.teachSclass?.sclassName || ''} Students
            </Text>

            <View style={isDesktop ? styles.desktopSplit : null}>
              <View style={isDesktop ? styles.desktopRightCol : null}>
                {students.length === 0 ? (
                  <View style={styles.emptyCard}>
                    <Text style={styles.emptyText}>No students found in this class.</Text>
                  </View>
                ) : (
                  students.map((stu) => {
                    const isSelected = selectedStudent?._id === stu._id;
                    return (
                      <TouchableOpacity
                        key={stu._id}
                        style={[styles.listCard, isSelected && { borderColor: COLORS.mint }]}
                        onPress={() => { setSelectedStudent(stu); setActionMsg(''); }}
                      >
                        <View style={[styles.avatarChip, { backgroundColor: COLORS.skySoft }]}>
                          <Text style={[styles.avatarChipText, { color: COLORS.skyDark }]}>{stu.rollNum}</Text>
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{stu.name}</Text>
                          <Text style={styles.itemSub}>Click to take attendance or grade</Text>
                        </View>
                        <Ionicons name="chevron-forward" size={18} color={isSelected ? COLORS.mintDark : COLORS.muted} />
                      </TouchableOpacity>
                    );
                  })
                )}
              </View>

              {(selectedStudent || isDesktop) && (
                <View style={isDesktop ? styles.desktopLeftCol : null}>
                  {selectedStudent ? (
                    <View style={styles.actionCard}>
                      <View style={styles.actionHeader}>
                        <Text style={styles.actionTitle}>
                          {selectedStudent.name} ({selectedStudent.rollNum})
                        </Text>
                        <TouchableOpacity onPress={() => { setSelectedStudent(null); setActionMsg(''); }}>
                          <Ionicons name="close" size={22} color={COLORS.muted} />
                        </TouchableOpacity>
                      </View>

                      <View style={styles.attBtnRow}>
                        <TouchableOpacity
                          style={[styles.attBtn, { backgroundColor: COLORS.mintSoft }]}
                          onPress={() => markAttendance(selectedStudent._id, 'Present')}
                        >
                          <Text style={[styles.attBtnText, { color: COLORS.mintDark }]}>Mark Present</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.attBtn, { backgroundColor: COLORS.coralSoft }]}
                          onPress={() => markAttendance(selectedStudent._id, 'Absent')}
                        >
                          <Text style={[styles.attBtnText, { color: COLORS.coralDark }]}>Mark Absent</Text>
                        </TouchableOpacity>
                      </View>

                      <InputField
                        label="Update Exam Marks"
                        value={marksInput}
                        onChangeText={setMarksInput}
                        placeholder="Enter score (0-100)"
                        keyboardType="numeric"
                      />
                      {actionMsg ? <Text style={styles.actionMsg}>{actionMsg}</Text> : null}
                      <PrimaryButton
                        title="Save Marks"
                        color={COLORS.mint}
                        darkColor={COLORS.mintDark}
                        onPress={() => saveMarks(selectedStudent._id)}
                      />
                    </View>
                  ) : (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyText}>Select a student from the list to mark attendance or enter marks.</Text>
                    </View>
                  )}
                </View>
              )}
            </View>
          </ScrollView>
        )}

        {activeTab === 'complain' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <Text style={styles.pageTitle}>Send Feedback / Complain</Text>
            <View style={[styles.formCard, isDesktop && { maxWidth: 680 }]}>
              <InputField
                label="Message for School Administration"
                value={complaint}
                onChangeText={setComplaint}
                placeholder="Write your note..."
                multiline
              />
              {complainMsg ? <Text style={styles.actionMsg}>{complainMsg}</Text> : null}
              <PrimaryButton
                title="Submit"
                icon="send"
                color={COLORS.mint}
                darkColor={COLORS.mintDark}
                loading={submitting}
                onPress={submitComplain}
              />
            </View>
          </ScrollView>
        )}

        {activeTab === 'rules' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <Text style={styles.pageTitle}>Teacher &amp; Student Rules, Timings &amp; Compliance</Text>
            <StaffRulesManager
              schoolId={schoolId}
              students={students}
              classId={classId || ''}
              allowPolicyEdit={false}
              accentColor={COLORS.mint}
              accentDark={COLORS.mintDark}
            />
          </ScrollView>
        )}

        {activeTab === 'profile' && <ProfileScreen />}
    </PortalShell>
  );
};

export default TeacherPortal;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, maxWidth: 720, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1180, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 40 },
  desktopSplit: { flexDirection: 'row', alignItems: 'flex-start', gap: 22 },
  desktopLeftCol: { width: '40%', minWidth: 320 },
  desktopRightCol: { flex: 1 },
  hero: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    borderRadius: 12,
    borderWidth: 1,
    padding: 18,
    marginBottom: 16,
    ...CARD_SHADOW,
  },
  heroIcon: { width: 44, height: 44, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 17, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.2 },
  heroSub: { fontSize: 13, fontWeight: '500', color: COLORS.muted, marginTop: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  pageTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.2, marginBottom: 14 },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.mint,
    padding: 16,
    marginBottom: 16,
    ...CARD_SHADOW,
  },
  actionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  attBtnRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  attBtn: { flex: 1, paddingVertical: 10, borderRadius: 8, alignItems: 'center' },
  attBtnText: { fontSize: 13, fontWeight: '600' },
  actionMsg: { fontSize: 13, fontWeight: '600', color: COLORS.mintDark, marginBottom: 10 },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
    gap: 12,
    ...CARD_SHADOW,
  },
  avatarChip: {
    minWidth: 44,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarChipText: { fontSize: 13, fontWeight: '700' },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  itemSub: { fontSize: 12, fontWeight: '500', color: COLORS.muted, marginTop: 2 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    ...CARD_SHADOW,
  },
  emptyText: { fontSize: 13, fontWeight: '500', color: COLORS.muted },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    ...CARD_SHADOW,
  },
});
