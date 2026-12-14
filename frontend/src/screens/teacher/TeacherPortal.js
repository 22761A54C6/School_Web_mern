import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';
import { InputField, NoticeBoard, PortalShell, PrimaryButton, StatCard, useResponsive } from '../../components/UI';
import ProfileScreen from '../shared/ProfileScreen';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'class', label: 'My Class', icon: 'people-outline', activeIcon: 'people' },
  { key: 'complain', label: 'Complain', icon: 'chatbox-ellipses-outline', activeIcon: 'chatbox-ellipses' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const TeacherPortal = () => {
  const { currentUser, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const [activeTab, setActiveTab] = useState('home');
  const [refreshing, setRefreshing] = useState(false);

  const [students, setStudents] = useState([]);
  const [subjectDetails, setSubjectDetails] = useState(null);
  const [notices, setNotices] = useState([]);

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
      // ignore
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
            contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
          >
            <View style={[styles.hero, { backgroundColor: COLORS.mintSoft, borderColor: '#A7F3D0' }]}>
              <View style={[styles.heroIcon, { backgroundColor: COLORS.mint }]}>
                <Ionicons name="book" size={26} color="#FFF" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Welcome, {currentUser?.name}!</Text>
                <Text style={styles.heroSub}>
                  {currentUser?.teachSubject?.subName || 'Subject'} • Class{' '}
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
          <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}>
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
                          {selectedStudent.name} (Roll #{selectedStudent.rollNum})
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
          <ScrollView contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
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
    gap: 12,
    borderRadius: 22,
    borderWidth: 2,
    padding: 18,
    marginBottom: 16,
  },
  heroIcon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  heroTitle: { fontSize: 18, fontWeight: '800', color: COLORS.ink },
  heroSub: { fontSize: 13, fontWeight: '700', color: COLORS.inkSoft, marginTop: 2 },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  pageTitle: { fontSize: 20, fontWeight: '800', color: COLORS.ink, marginBottom: 14 },
  actionCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.mint,
    padding: 16,
    marginBottom: 16,
  },
  actionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  actionTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink },
  attBtnRow: { flexDirection: 'row', gap: 10, marginBottom: 14 },
  attBtn: { flex: 1, paddingVertical: 11, borderRadius: 12, alignItems: 'center' },
  attBtnText: { fontSize: 13, fontWeight: '800' },
  actionMsg: { fontSize: 13, fontWeight: '800', color: COLORS.mintDark, marginBottom: 10 },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
    gap: 12,
  },
  avatarChip: { width: 40, height: 40, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  avatarChipText: { fontSize: 14, fontWeight: '800' },
  itemTitle: { fontSize: 15, fontWeight: '800', color: COLORS.ink },
  itemSub: { fontSize: 12, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  emptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
  },
  emptyText: { fontSize: 14, fontWeight: '700', color: COLORS.muted },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 18,
  },
});
