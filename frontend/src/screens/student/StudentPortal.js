import React, { useCallback, useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CARD_SHADOW, COLORS } from '../../theme';
import { InputField, NoticeBoard, PortalShell, PrimaryButton, StatCard, StatusBanner, useResponsive } from '../../components/UI';
import ProfileScreen from '../shared/ProfileScreen';
import { StudentRulesView } from '../../components/StudentRulesPanel';
import { StudentFeesView } from '../../components/FeesPanel';
import { useUrlTab } from '../../utils/webRouter';
import { formatCurrency } from '../../utils/classFormatters';

const TABS = [
  { key: 'home', label: 'Home', icon: 'home-outline', activeIcon: 'home' },
  { key: 'subjects', label: 'Subjects', icon: 'book-outline', activeIcon: 'book' },
  { key: 'attendance', label: 'Attendance', icon: 'calendar-outline', activeIcon: 'calendar' },
  { key: 'fees', label: 'Fees', icon: 'card-outline', activeIcon: 'card' },
  { key: 'rules', label: 'Rules & Rights', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
  { key: 'complain', label: 'Complain', icon: 'chatbox-ellipses-outline', activeIcon: 'chatbox-ellipses' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const StudentPortal = () => {
  const { currentUser, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const [activeTab, setActiveTab] = useUrlTab('Student', TABS, 'home');
  const [refreshing, setRefreshing] = useState(false);

  const [details, setDetails] = useState(null);
  const [subjects, setSubjects] = useState([]);
  const [notices, setNotices] = useState([]);
  const [feeSummary, setFeeSummary] = useState({ totalPending: 0, pendingCount: 0 });
  const [loadError, setLoadError] = useState('');

  const [complaint, setComplaint] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [feedbackMsg, setFeedbackMsg] = useState('');

  const schoolId = currentUser?.school?._id || currentUser?.schoolId;
  const schoolName = currentUser?.school?.schoolName || 'Student Portal';
  const classId = currentUser?.sclassName?._id;

  const loadData = useCallback(async () => {
    if (!currentUser?._id) return;
    setLoadError('');
    try {
      const [stuRes, subRes, notRes, feeRes] = await Promise.all([
        api.get(`/Student/${currentUser._id}`),
        classId ? api.get(`/ClassSubjects/${classId}`) : Promise.resolve({ data: [] }),
        schoolId ? api.get(`/NoticeList/${schoolId}`) : Promise.resolve({ data: [] }),
        api.get(`/Fees/Student/${currentUser._id}`).catch(() => ({ data: null })),
      ]);
      if (stuRes.data && stuRes.data._id) setDetails(stuRes.data);
      setSubjects(Array.isArray(subRes.data) ? subRes.data : []);
      setNotices(Array.isArray(notRes.data) ? notRes.data : []);
      if (feeRes?.data?.summary) setFeeSummary(feeRes.data.summary);
    } catch (e) {
      setLoadError('Could not load student data. Pull down to refresh.');
    }
  }, [currentUser?._id, classId, schoolId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const attendanceList = details?.attendance || [];
  const examResults = details?.examResult || [];
  const totalAtt = attendanceList.length;
  const presentCount = attendanceList.filter((a) => a.status === 'Present').length;
  const attPct = totalAtt > 0 ? Math.round((presentCount / totalAtt) * 100) : 0;

  const handleSubmitComplain = async () => {
    setFeedbackMsg('');
    if (!complaint.trim()) {
      setFeedbackMsg('Please write your complaint before submitting.');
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
      setFeedbackMsg('Complaint submitted successfully!');
    } catch (e) {
      setFeedbackMsg('Failed to submit complaint.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PortalShell
      schoolName={schoolName}
      role="Student"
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
              <View style={[styles.heroIcon, { backgroundColor: COLORS.skySoft }]}>
                <Ionicons name="school-outline" size={22} color={COLORS.sky} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Welcome back, {currentUser?.name}</Text>
                <Text style={styles.heroSub}>
                  Class {currentUser?.sclassName?.sclassName || ''} · Roll {currentUser?.rollNum}
                </Text>
              </View>
              {feeSummary.pendingCount > 0 && (
                <TouchableOpacity
                  style={styles.feeAlertChip}
                  onPress={() => setActiveTab('fees')}
                  activeOpacity={0.85}
                >
                  <Ionicons name="card-outline" size={14} color={COLORS.coralDark} />
                  <Text style={styles.feeAlertText}>
                    Due: {formatCurrency(feeSummary.totalPending)}
                  </Text>
                </TouchableOpacity>
              )}
            </View>

            <View style={styles.statsGrid}>
              <StatCard
                title="Subjects"
                value={subjects.length}
                subtitle="In your class"
                icon="book"
                accent={COLORS.sky}
                soft={COLORS.skySoft}
              />
              <StatCard
                title="Attendance"
                value={`${attPct}%`}
                subtitle={`${presentCount}/${totalAtt} present`}
                icon="checkmark-circle"
                accent={COLORS.mint}
                soft={COLORS.mintSoft}
              />
              <StatCard
                title="Class"
                value={currentUser?.sclassName?.sclassName || 'N/A'}
                subtitle="Enrolled"
                icon="school"
                accent={COLORS.sunny}
                soft={COLORS.sunnySoft}
              />
              <StatCard
                title="Marks Graded"
                value={examResults.length}
                subtitle="Subjects scored"
                icon="trophy"
                accent={COLORS.coral}
                soft={COLORS.coralSoft}
              />
            </View>

            <View style={styles.progressCard}>
              <View style={styles.progressTop}>
                <Text style={styles.progressTitle}>Overall Attendance Progress</Text>
                <Text style={[styles.progressPct, { color: COLORS.skyDark }]}>{attPct}%</Text>
              </View>
              <View style={styles.progressTrack}>
                <View style={[styles.progressFill, { width: `${attPct}%` }]} />
              </View>
            </View>

            <NoticeBoard notices={notices} />
          </ScrollView>
        )}

        {activeTab === 'subjects' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}>
            <Text style={styles.pageTitle}>My Subjects &amp; Exam Marks</Text>
            {subjects.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No subjects assigned to your class yet.</Text>
              </View>
            ) : (
              <View style={isDesktop ? styles.gridDesktop : null}>
                {subjects.map((sub) => {
                  const score = examResults.find(
                    (r) => (r.subName?._id || r.subName) === sub._id
                  );
                  return (
                    <View key={sub._id} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>{sub.subName}</Text>
                        <Text style={styles.itemSub}>
                          Code: {sub.subCode} • {sub.sessions} sessions
                        </Text>
                      </View>
                      <View style={[styles.pill, { backgroundColor: COLORS.sunnySoft }]}>
                        <Text style={[styles.pillText, { color: COLORS.sunnyDark }]}>
                          {score ? `${score.marksObtained} marks` : 'Not graded'}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        )}

        {activeTab === 'attendance' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}>
            <Text style={styles.pageTitle}>Attendance Record</Text>
            {attendanceList.length === 0 ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyText}>No attendance recorded yet.</Text>
              </View>
            ) : (
              <View style={isDesktop ? styles.gridDesktop : null}>
                {attendanceList.map((att, idx) => {
                  const present = att.status === 'Present';
                  return (
                    <View key={`${att.date}-${idx}`} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>{att.subName?.subName || 'Subject'}</Text>
                        <Text style={styles.itemSub}>
                          {att.date ? String(att.date).substring(0, 10) : ''}
                        </Text>
                      </View>
                      <View
                        style={[
                          styles.pill,
                          { backgroundColor: present ? COLORS.mintSoft : COLORS.coralSoft },
                        ]}
                      >
                        <Text
                          style={[
                            styles.pillText,
                            { color: present ? COLORS.mintDark : COLORS.coralDark },
                          ]}
                        >
                          {att.status}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            )}
          </ScrollView>
        )}

        {activeTab === 'complain' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <Text style={styles.pageTitle}>Send a Note / Complain</Text>
            <View style={[styles.formCard, isDesktop && { maxWidth: 680 }]}>
              <InputField
                label="What would you like to share with your school?"
                value={complaint}
                onChangeText={setComplaint}
                placeholder="Write your concern or feedback..."
                multiline
              />
              {feedbackMsg ? <Text style={styles.feedbackText}>{feedbackMsg}</Text> : null}
              <PrimaryButton
                title="Submit Complain"
                icon="send"
                loading={submitting}
                onPress={handleSubmitComplain}
              />
            </View>
          </ScrollView>
        )}

        {activeTab === 'fees' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <Text style={styles.pageTitle}>Student Fee Portal &amp; Receipts</Text>
            <StudentFeesView studentId={currentUser?._id} />
          </ScrollView>
        )}

        {activeTab === 'rules' && (
          <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
            <Text style={styles.pageTitle}>Student Rules, Rights &amp; Leave</Text>
            <StudentRulesView
              studentId={currentUser?._id}
              attendancePct={attPct}
              examGradedCount={examResults.length}
              onReportViolation={() => setActiveTab('complain')}
            />
          </ScrollView>
        )}

        {activeTab === 'profile' && <ProfileScreen />}
    </PortalShell>
  );
};

export default StudentPortal;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  body: { flex: 1 },
  content: { padding: 16, paddingBottom: 32, maxWidth: 720, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1180, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 40 },
  gridDesktop: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  gridCardDesktop: { width: '48.8%', marginBottom: 0 },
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
  feeAlertChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.coralSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 8,
  },
  feeAlertText: { fontSize: 12, fontWeight: '700', color: COLORS.coralDark },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  progressCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 8,
    ...CARD_SHADOW,
  },
  progressTop: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 },
  progressTitle: { fontSize: 14, fontWeight: '600', color: COLORS.ink },
  progressPct: { fontSize: 14, fontWeight: '700' },
  progressTrack: { height: 8, borderRadius: 999, backgroundColor: '#F1F5F9', overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: COLORS.mint, borderRadius: 999 },
  pageTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.2, marginBottom: 14 },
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
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  itemSub: { fontSize: 12, fontWeight: '500', color: COLORS.muted, marginTop: 2 },
  pill: { paddingHorizontal: 10, paddingVertical: 5, borderRadius: 999 },
  pillText: { fontSize: 12, fontWeight: '600' },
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
  feedbackText: { fontSize: 13, fontWeight: '600', color: COLORS.skyDark, marginBottom: 12 },
});
