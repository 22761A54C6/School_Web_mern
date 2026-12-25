import React, { useCallback, useEffect, useState } from 'react';
import { RefreshControl, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CARD_SHADOW, COLORS } from '../../theme';
import {
  NoticeBoard,
  PortalShell,
  StatCard,
  StatusBanner,
  useResponsive,
} from '../../components/UI';
import { StaffRulesManager } from '../../components/StudentRulesPanel';
import ProfileScreen from '../shared/ProfileScreen';
import { useUrlTab } from '../../utils/webRouter';
import { getInitials } from '../../utils/classFormatters';
import AdminClassesSection from './AdminClassesSection';
import AdminDirectorySection from './AdminDirectorySection';
import AdminCommsSection from './AdminCommsSection';

const TABS = [
  { key: 'home', label: 'Overview', icon: 'grid-outline', activeIcon: 'grid' },
  { key: 'classes', label: 'Classes', icon: 'easel-outline', activeIcon: 'easel' },
  { key: 'people', label: 'Directory', icon: 'people-outline', activeIcon: 'people' },
  { key: 'rules', label: 'Rules & Policy', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
  { key: 'notices', label: 'Communications', icon: 'megaphone-outline', activeIcon: 'megaphone' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const AdminPortal = () => {
  const { currentUser, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const [activeTab, setActiveTab] = useUrlTab('Admin', TABS, 'home');
  const [refreshing, setRefreshing] = useState(false);
  const [loadError, setLoadError] = useState('');

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [notices, setNotices] = useState([]);
  const [complains, setComplains] = useState([]);

  const [noticeSection, setNoticeSection] = useState('notices');

  const adminId = currentUser?._id;
  const schoolName = currentUser?.schoolName || currentUser?.school?.schoolName || 'Study is Food';

  const loadAll = useCallback(async () => {
    if (!adminId) return;
    setLoadError('');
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
      setLoadError('Could not load latest campus data. Pull down or switch tabs to retry.');
    }
  }, [adminId]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    setRefreshing(false);
  };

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
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <StatusBanner message={loadError} variant="error" onDismiss={() => setLoadError('')} />

          <View style={[styles.hero, isDesktop && styles.heroDesktop]}>
            <View style={styles.heroLeft}>
              <View style={styles.heroIcon}>
                <Ionicons name="shield-checkmark-outline" size={22} color={COLORS.indigo} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.heroEyebrow}>INSTITUTION ADMINISTRATION</Text>
                <Text style={styles.heroTitle}>Welcome back, {currentUser?.name}</Text>
                <Text style={styles.heroSub}>{schoolName} · Active Campus Overview</Text>
              </View>
            </View>

            <View style={styles.quickActionRow}>
              <TouchableOpacity style={styles.quickBtn} onPress={() => setActiveTab('classes')} activeOpacity={0.85}>
                <Ionicons name="add" size={15} color={COLORS.indigoDark} />
                <Text style={styles.quickBtnText}>Add Class</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.quickBtn, styles.quickBtnPrimary]}
                onPress={() => setActiveTab('people')}
                activeOpacity={0.85}
              >
                <Ionicons name="person-add-outline" size={14} color="#FFFFFF" />
                <Text style={[styles.quickBtnText, { color: '#FFFFFF' }]}>Issue Login</Text>
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <StatCard title="Students" value={students.length} subtitle="Enrolled accounts" icon="people" accent={COLORS.sky} soft={COLORS.skySoft} />
            <StatCard title="Classes" value={classes.length} subtitle={`${subjects.length} subjects`} icon="easel" accent={COLORS.indigo} soft={COLORS.indigoSoft} />
            <StatCard title="Faculty" value={teachers.length} subtitle="Assigned educators" icon="briefcase" accent={COLORS.mint} soft={COLORS.mintSoft} />
            <StatCard
              title="Notices"
              value={notices.length}
              subtitle={`${complains.length} complaints`}
              icon="megaphone"
              accent={COLORS.sunnyDark}
              soft={COLORS.sunnySoft}
            />
          </View>

          <View style={isDesktop ? styles.homeBottomGrid : null}>
            <View style={isDesktop ? styles.homeBottomCol : null}>
              <NoticeBoard
                notices={notices}
                canAdd
                onAddPress={() => {
                  setNoticeSection('notices');
                  setActiveTab('notices');
                }}
              />
            </View>

            <View style={isDesktop ? styles.homeBottomCol : null}>
              <View style={styles.panelCard}>
                <View style={styles.panelHeader}>
                  <View style={styles.panelHeaderLeft}>
                    <Ionicons name="chatbox-ellipses-outline" size={16} color={COLORS.coralDark} />
                    <Text style={styles.panelTitle}>Recent Grievances &amp; Feedback</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => {
                      setNoticeSection('complains');
                      setActiveTab('notices');
                    }}
                  >
                    <Text style={styles.panelLink}>View all ({complains.length})</Text>
                  </TouchableOpacity>
                </View>

                {complains.length === 0 ? (
                  <View style={styles.panelEmpty}>
                    <Text style={styles.emptyText}>No complaints submitted yet.</Text>
                  </View>
                ) : (
                  complains.slice(0, 4).map((c, idx) => (
                    <View key={c._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                      <View style={styles.rowAvatar}>
                        <Text style={styles.rowAvatarText}>{getInitials(c.user?.name || 'U')}</Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View style={styles.rowMetaTop}>
                          <Text style={styles.itemTitle} numberOfLines={1}>{c.user?.name || 'Member'}</Text>
                          <View style={styles.metaTag}>
                            <Text style={styles.metaTagText}>{c.user?.role || 'User'}</Text>
                          </View>
                        </View>
                        <Text style={styles.itemSub} numberOfLines={2}>{c.complaint}</Text>
                      </View>
                      <Text style={styles.dateText}>{c.date ? String(c.date).substring(0, 10) : ''}</Text>
                    </View>
                  ))
                )}
              </View>
            </View>
          </View>
        </ScrollView>
      )}

      {activeTab === 'classes' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
          <AdminClassesSection
            adminId={adminId}
            classes={classes}
            students={students}
            onReload={loadAll}
          />
        </ScrollView>
      )}

      {activeTab === 'people' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
          <View style={[styles.pageHeaderRow, { maxWidth: 960, width: '100%', alignSelf: 'center', marginBottom: 14 }]}>
            <Text style={[styles.pageTitle, { fontSize: 28, color: '#18212F' }]}>Create login</Text>
          </View>
          <AdminDirectorySection
            adminId={adminId}
            classes={classes}
            students={students}
            teachers={teachers}
            subjects={subjects}
            onReload={loadAll}
          />
        </ScrollView>
      )}

      {activeTab === 'rules' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
          <View style={styles.pageHeaderRow}>
            <View>
              <Text style={styles.pageTitle}>School Governance, Rules &amp; Rights</Text>
              <Text style={styles.pageSub}>Manage student &amp; teacher rules, private school regulations, student rights, school timings, and compliance.</Text>
            </View>
          </View>
          <StaffRulesManager schoolId={adminId} students={students} allowPolicyEdit accentColor={COLORS.indigo} accentDark={COLORS.indigoDark} />
        </ScrollView>
      )}

      {activeTab === 'notices' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]} keyboardShouldPersistTaps="handled">
          <View style={styles.pageHeaderRow}>
            <View>
              <Text style={styles.pageTitle}>Campus Communications</Text>
              <Text style={styles.pageSub}>Broadcast school announcements and review submitted complaints.</Text>
            </View>
            <View style={[styles.segRow, isDesktop && { width: 300, marginBottom: 0 }]}>
              {['notices', 'complains'].map((key) => {
                const active = noticeSection === key;
                return (
                  <TouchableOpacity key={key} style={[styles.segBtn, active && styles.segBtnActive]} onPress={() => setNoticeSection(key)}>
                    <Text style={[styles.segText, active && styles.segTextActive]}>
                      {key === 'notices' ? `Notices (${notices.length})` : `Complains (${complains.length})`}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          </View>
          <AdminCommsSection adminId={adminId} section={noticeSection} notices={notices} complains={complains} onReload={loadAll} />
        </ScrollView>
      )}

      {activeTab === 'profile' && <ProfileScreen />}
    </PortalShell>
  );
};

export default AdminPortal;

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, maxWidth: 720, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1200, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 40 },
  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    marginBottom: 18,
    gap: 14,
    ...CARD_SHADOW,
  },
  heroDesktop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 22, paddingVertical: 20 },
  heroLeft: { flexDirection: 'row', alignItems: 'center', gap: 14, flex: 1 },
  heroIcon: { width: 46, height: 46, borderRadius: 12, backgroundColor: COLORS.indigoSoft, alignItems: 'center', justifyContent: 'center' },
  heroEyebrow: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.7, color: COLORS.indigo, marginBottom: 2 },
  heroTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.3 },
  heroSub: { fontSize: 13, fontWeight: '500', color: COLORS.muted, marginTop: 2 },
  quickActionRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  quickBtn: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: COLORS.indigoSoft, borderWidth: 1, borderColor: '#C7D2FE', paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  quickBtnPrimary: { backgroundColor: COLORS.indigo, borderColor: COLORS.indigo },
  quickBtnText: { fontSize: 12.5, fontWeight: '600', color: COLORS.indigoDark },
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between' },
  homeBottomGrid: { flexDirection: 'row', gap: 18, alignItems: 'flex-start' },
  homeBottomCol: { flex: 1, minWidth: 0 },
  pageHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12, marginBottom: 18 },
  pageTitle: { fontSize: 19, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.3 },
  pageSub: { fontSize: 13, color: COLORS.muted, marginTop: 2 },
  panelCard: { backgroundColor: '#FFFFFF', borderRadius: 14, borderWidth: 1, borderColor: COLORS.border, overflow: 'hidden', ...CARD_SHADOW },
  panelHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', backgroundColor: '#F8FAFC', borderBottomWidth: 1, borderBottomColor: COLORS.border, paddingHorizontal: 16, paddingVertical: 12, gap: 10 },
  panelHeaderLeft: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  panelTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.ink },
  panelLink: { fontSize: 12.5, fontWeight: '600', color: COLORS.indigo },
  panelEmpty: { padding: 28, alignItems: 'center' },
  emptyText: { fontSize: 13, fontWeight: '500', color: COLORS.muted },
  panelRow: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, paddingVertical: 13, gap: 12, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  rowAvatar: { width: 36, height: 36, borderRadius: 9, backgroundColor: COLORS.indigoSoft, alignItems: 'center', justifyContent: 'center' },
  rowAvatarText: { fontSize: 12.5, fontWeight: '700', color: COLORS.indigoDark },
  rowMetaTop: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  metaTag: { backgroundColor: '#F1F5F9', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  metaTagText: { fontSize: 11, fontWeight: '700', color: COLORS.inkSoft },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  itemSub: { fontSize: 12.5, fontWeight: '500', color: COLORS.muted, marginTop: 2, lineHeight: 18 },
  dateText: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  segRow: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 10, padding: 4, marginBottom: 14, gap: 4 },
  segBtn: { flex: 1, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 7, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border },
  segText: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted },
  segTextActive: { color: COLORS.indigo, fontWeight: '700' },
});
