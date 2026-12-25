import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { CARD_SHADOW, COLORS } from '../../theme';
import {
  InputField,
  PortalShell,
  PrimaryButton,
  StatCard,
  useResponsive,
} from '../../components/UI';
import ProfileScreen from '../shared/ProfileScreen';
import { useUrlTab } from '../../utils/webRouter';

const TABS = [
  { key: 'overview', label: 'Overview', icon: 'analytics-outline', activeIcon: 'analytics' },
  { key: 'schools', label: 'Schools', icon: 'business-outline', activeIcon: 'business' },
  { key: 'users', label: 'Users', icon: 'people-outline', activeIcon: 'people' },
  { key: 'permissions', label: 'Permissions', icon: 'shield-checkmark-outline', activeIcon: 'shield-checkmark' },
  { key: 'complains', label: 'Feedback', icon: 'chatbubbles-outline', activeIcon: 'chatbubbles' },
  { key: 'profile', label: 'Profile', icon: 'person-outline', activeIcon: 'person' },
];

const USER_FILTERS = ['All', 'Admin', 'Teacher', 'Student'];
const PERMISSION_FILTERS = ['Pending', 'Approved', 'Rejected', 'All'];
const DETAIL_SECTIONS = [
  { key: 'classes', label: 'Classes' },
  { key: 'teachers', label: 'Teachers' },
  { key: 'students', label: 'Students' },
  { key: 'subjects', label: 'Subjects' },
  { key: 'notices', label: 'Notices' },
  { key: 'complains', label: 'Complains' },
];

const SuperAdminPortal = () => {
  const { currentUser, logout } = useAuth();
  const { isDesktop } = useResponsive();
  const [activeTab, setActiveTab] = useUrlTab('SuperAdmin', TABS, 'overview');
  const [refreshing, setRefreshing] = useState(false);

  const [overview, setOverview] = useState({
    totalSchools: 0,
    totalAdmins: 0,
    totalTeachers: 0,
    totalStudents: 0,
    totalClasses: 0,
    totalSubjects: 0,
    totalNotices: 0,
    totalComplains: 0,
    schools: [],
  });
  const [users, setUsers] = useState([]);
  const [userFilter, setUserFilter] = useState('All');
  const [complains, setComplains] = useState([]);
  const [notices, setNotices] = useState([]);
  const [feedbackTab, setFeedbackTab] = useState('complains');

  // Admin approval permissions state
  const [permissionsData, setPermissionsData] = useState({
    counts: { pending: 0, approved: 0, rejected: 0, all: 0 },
    requests: [],
  });
  const [permFilter, setPermFilter] = useState('Pending');
  const [rejectTargetId, setRejectTargetId] = useState(null);
  const [rejectReason, setRejectReason] = useState('');
  const [permMsg, setPermMsg] = useState('');

  // Selected school drill-down state
  const [selectedSchoolId, setSelectedSchoolId] = useState(null);
  const [schoolDetails, setSchoolDetails] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailSection, setDetailSection] = useState('classes');

  // Create School + Admin form
  const [schoolName, setSchoolName] = useState('');
  const [adminName, setAdminName] = useState('');
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPw, setAdminPw] = useState('');
  const [schoolMsg, setSchoolMsg] = useState('');
  const [creatingSchool, setCreatingSchool] = useState(false);

  const loadAll = useCallback(async () => {
    try {
      const [ovRes, usrRes, cmpRes, notRes, permRes] = await Promise.all([
        api.get('/SuperAdmin/Overview'),
        api.get('/SuperAdmin/Users'),
        api.get('/SuperAdmin/Complains'),
        api.get('/SuperAdmin/Notices'),
        api.get('/SuperAdmin/Permissions'),
      ]);
      if (ovRes.data && typeof ovRes.data.totalSchools === 'number') {
        setOverview(ovRes.data);
      }
      setUsers(Array.isArray(usrRes.data) ? usrRes.data : []);
      setComplains(Array.isArray(cmpRes.data) ? cmpRes.data : []);
      setNotices(Array.isArray(notRes.data) ? notRes.data : []);
      if (permRes.data && Array.isArray(permRes.data.requests)) {
        setPermissionsData(permRes.data);
      }
    } catch (e) {
      // handled cleanly by auth interceptor on 401
    }
  }, []);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const loadSchoolDetails = useCallback(async (id) => {
    if (!id) return;
    setDetailLoading(true);
    try {
      const res = await api.get(`/SuperAdmin/School/${id}/Details`);
      if (res.data && res.data.school) {
        setSchoolDetails(res.data);
      }
    } catch (e) {
      setSchoolDetails(null);
    } finally {
      setDetailLoading(false);
    }
  }, []);

  const openSchoolDetail = (id) => {
    setSelectedSchoolId(id);
    setDetailSection('classes');
    setActiveTab('schools');
    loadSchoolDetails(id);
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadAll();
    if (selectedSchoolId) {
      await loadSchoolDetails(selectedSchoolId);
    }
    setRefreshing(false);
  };

  const handleCreateSchool = async () => {
    setSchoolMsg('');
    if (!schoolName.trim() || !adminName.trim() || !adminEmail.trim() || !adminPw) {
      setSchoolMsg('Fill in school name, admin name, email, and password.');
      return;
    }
    setCreatingSchool(true);
    try {
      const res = await api.post('/SuperAdmin/SchoolCreate', {
        schoolName: schoolName.trim(),
        name: adminName.trim(),
        email: adminEmail.trim(),
        password: adminPw,
      });
      if (res.data?.message) {
        setSchoolMsg(res.data.message);
      } else {
        setSchoolName('');
        setAdminName('');
        setAdminEmail('');
        setAdminPw('');
        setSchoolMsg('School and admin created!');
        await loadAll();
      }
    } catch (e) {
      setSchoolMsg('Could not create school.');
    } finally {
      setCreatingSchool(false);
    }
  };

  const handleDeleteSchool = async (id) => {
    await api.delete(`/SuperAdmin/School/${id}`);
    if (selectedSchoolId === id) {
      setSelectedSchoolId(null);
      setSchoolDetails(null);
    }
    await loadAll();
  };

  const handleDeleteUser = async (id) => {
    await api.delete(`/SuperAdmin/User/${id}`);
    await loadAll();
    if (selectedSchoolId) {
      await loadSchoolDetails(selectedSchoolId);
    }
  };

  const handleApproveAdmin = async (id) => {
    setPermMsg('');
    const res = await api.put(`/SuperAdmin/Permissions/${id}/Approve`);
    setPermMsg(res.data?.message || 'Admin approved!');
    if (rejectTargetId === id) {
      setRejectTargetId(null);
      setRejectReason('');
    }
    await loadAll();
  };

  const handleRejectAdmin = async (id) => {
    setPermMsg('');
    if (!rejectReason.trim()) {
      setPermMsg('Please enter a rejection reason.');
      return;
    }
    const res = await api.put(`/SuperAdmin/Permissions/${id}/Reject`, {
      reason: rejectReason.trim(),
    });
    setPermMsg(res.data?.message || 'Admin rejected.');
    setRejectTargetId(null);
    setRejectReason('');
    await loadAll();
  };

  const filteredUsers =
    userFilter === 'All' ? users : users.filter((u) => u.role === userFilter);
  const filteredPermissions =
    permFilter === 'All'
      ? permissionsData.requests
      : permissionsData.requests.filter((r) => r.approvalStatus === permFilter);

  const renderSchoolDetailView = () => {
    if (detailLoading && !schoolDetails) {
      return (
        <View style={styles.emptyCard}>
          <ActivityIndicator size="large" color="#7C3AED" />
          <Text style={[styles.emptyText, { marginTop: 10 }]}>Loading school details...</Text>
        </View>
      );
    }
    if (!schoolDetails) {
      return (
        <View style={styles.emptyCard}>
          <Text style={styles.emptyText}>Could not load school details.</Text>
        </View>
      );
    }

    const {
      school,
      counts = {},
      admins = [],
      classes = [],
      teachers = [],
      students = [],
      subjects = [],
      notices: schNotices = [],
      complains: schComplains = [],
    } = schoolDetails;

    return (
      <>
        <View style={styles.detailTopActions}>
          <TouchableOpacity
            style={styles.backBtn}
            onPress={() => {
              setSelectedSchoolId(null);
              setSchoolDetails(null);
            }}
          >
            <Ionicons name="arrow-back" size={18} color={COLORS.inkSoft} />
            <Text style={styles.backBtnText}>Back to All Schools</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.deletePillBtn}
            onPress={() => handleDeleteSchool(school._id)}
          >
            <Ionicons name="trash-outline" size={16} color={COLORS.coralDark} />
            <Text style={styles.deletePillText}>Delete School</Text>
          </TouchableOpacity>
        </View>

        <View style={[styles.hero, { backgroundColor: '#FFFFFF', borderColor: COLORS.border }]}>
          <View style={[styles.heroIcon, { backgroundColor: COLORS.indigoSoft }]}>
            <Ionicons name="business-outline" size={22} color={COLORS.indigo} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.heroTitle}>{school.schoolName}</Text>
            <Text style={styles.heroSub}>
              Institution ID: {school.schoolId || school._id}
            </Text>
            <Text style={styles.heroSub}>
              Primary Admin: {school.admin?.name || 'N/A'} ({school.admin?.email || 'No email'})
            </Text>
            {school.createdAt ? (
              <Text style={styles.heroSub}>
                Created: {String(school.createdAt).substring(0, 10)}
              </Text>
            ) : null}
          </View>
        </View>

        <View style={styles.statsGrid}>
          <StatCard title="Classes" value={counts.classes || 0} subtitle="Active classrooms" icon="easel" accent={COLORS.sky} soft={COLORS.skySoft} />
          <StatCard title="Teachers" value={counts.teachers || 0} subtitle="Faculty members" icon="book" accent={COLORS.mint} soft={COLORS.mintSoft} />
          <StatCard title="Students" value={counts.students || 0} subtitle="Enrolled learners" icon="school" accent="#7C3AED" soft="#F3E8FF" />
          <StatCard title="Subjects" value={counts.subjects || 0} subtitle={`${counts.notices || 0} notices • ${counts.complains || 0} complains`} icon="layers" accent={COLORS.sunny} soft={COLORS.sunnySoft} />
        </View>

        {admins.length > 0 && (
          <View style={styles.metaCard}>
            <Text style={styles.cardHeading}>School Administrators ({admins.length})</Text>
            {admins.map((adm) => (
              <View key={adm._id} style={styles.inlineAdminRow}>
                <Ionicons name="shield-checkmark" size={18} color={COLORS.indigo} />
                <Text style={styles.inlineAdminText}>
                  {adm.name} • {adm.email}
                </Text>
              </View>
            ))}
          </View>
        )}

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: 14 }}>
          <View style={styles.detailTabRow}>
            {DETAIL_SECTIONS.map((sec) => {
              const active = detailSection === sec.key;
              const count = counts[sec.key] ?? 0;
              return (
                <TouchableOpacity
                  key={sec.key}
                  style={[styles.detailTabBtn, active && styles.detailTabBtnActive]}
                  onPress={() => setDetailSection(sec.key)}
                >
                  <Text style={[styles.detailTabText, active && styles.detailTabTextActive]}>
                    {sec.label} ({count})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </ScrollView>

        {detailSection === 'classes' && (
          classes.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No classes created in this school yet.</Text></View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {classes.map((cls) => {
                const clsStuCount = students.filter((s) => (s.sclassName?._id || s.sclassName) === cls._id).length;
                const clsSubCount = subjects.filter((sub) => (sub.sclassName?._id || sub.sclassName) === cls._id).length;
                return (
                  <View key={cls._id} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                    <View style={[styles.iconPill, { backgroundColor: COLORS.skySoft }]}>
                      <Ionicons name="easel" size={18} color={COLORS.skyDark} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{cls.sclassName}</Text>
                      <Text style={styles.itemSub}>{clsStuCount} students • {clsSubCount} subjects</Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )
        )}

        {detailSection === 'teachers' && (
          teachers.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No teachers assigned to this school yet.</Text></View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {teachers.map((t) => (
                <View key={t._id} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                  <View style={[styles.iconPill, { backgroundColor: COLORS.mintSoft }]}>
                    <Ionicons name="book" size={18} color={COLORS.mintDark} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{t.name}</Text>
                    <Text style={styles.itemSub}>{t.email}</Text>
                    <Text style={styles.itemSub}>
                      Class: {t.teachSclass?.sclassName || 'N/A'} • Subject: {t.teachSubject?.subName || 'Unassigned'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )
        )}

        {detailSection === 'students' && (
          students.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No students enrolled in this school yet.</Text></View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {students.map((s) => {
                const attCount = Array.isArray(s.attendance) ? s.attendance.length : 0;
                const presentCount = Array.isArray(s.attendance)
                  ? s.attendance.filter((a) => a.status === 'Present').length
                  : 0;
                const marksCount = Array.isArray(s.examResult) ? s.examResult.length : 0;
                return (
                  <View key={s._id} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                    <View style={{ backgroundColor: COLORS.indigoSoft, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 8 }}>
                      <Text style={{ fontWeight: '700', fontSize: 12, color: COLORS.indigoDark }}>{s.rollNum}</Text>
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{s.name} ({s.rollNum})</Text>
                      <Text style={styles.itemSub}>Class: {s.sclassName?.sclassName || 'N/A'}</Text>
                      <Text style={styles.itemSub}>
                        Attendance: {presentCount}/{attCount} • Exam scores: {marksCount}
                      </Text>
                    </View>
                  </View>
                );
              })}
            </View>
          )
        )}

        {detailSection === 'subjects' && (
          subjects.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No subjects configured in this school yet.</Text></View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {subjects.map((sub) => (
                <View key={sub._id} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                  <View style={[styles.iconPill, { backgroundColor: COLORS.sunnySoft }]}>
                    <Ionicons name="library" size={18} color={COLORS.sunnyDark} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{sub.subName} ({sub.subCode})</Text>
                    <Text style={styles.itemSub}>
                      Class: {sub.sclassName?.sclassName || 'N/A'} • {sub.sessions} sessions
                    </Text>
                    <Text style={styles.itemSub}>
                      Teacher: {sub.teacher?.name || 'Not assigned'}
                    </Text>
                  </View>
                </View>
              ))}
            </View>
          )
        )}

        {detailSection === 'notices' && (
          schNotices.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No notices published by this school yet.</Text></View>
          ) : (
            schNotices.map((n) => (
              <View key={n._id} style={styles.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{n.title}</Text>
                  <Text style={styles.itemSub}>{n.details}</Text>
                  <Text style={[styles.itemSub, { color: '#6D28D9' }]}>
                    {n.date ? String(n.date).substring(0, 10) : ''}
                  </Text>
                </View>
              </View>
            ))
          )
        )}

        {detailSection === 'complains' && (
          schComplains.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No complaints submitted in this school yet.</Text></View>
          ) : (
            schComplains.map((c) => (
              <View key={c._id} style={styles.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>
                    {c.user?.name || 'User'} ({c.user?.role || 'Member'})
                  </Text>
                  <Text style={styles.itemSub}>{c.complaint}</Text>
                  <Text style={[styles.itemSub, { color: '#6D28D9' }]}>
                    {c.date ? String(c.date).substring(0, 10) : ''}
                  </Text>
                </View>
              </View>
            ))
          )
        )}
      </>
    );
  };

  return (
    <PortalShell
      schoolName="Study is Food Platform"
      role="SuperAdmin"
      userName={currentUser?.name}
      tabs={TABS}
      activeTab={activeTab}
      onChangeTab={(tabKey) => {
        if (tabKey !== 'schools') {
          setSelectedSchoolId(null);
          setSchoolDetails(null);
        }
        setActiveTab(tabKey);
      }}
      onLogout={logout}
    >
      {activeTab === 'overview' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <View style={[styles.hero, { backgroundColor: '#FFFFFF', borderColor: COLORS.border }]}>
            <View style={[styles.heroIcon, { backgroundColor: COLORS.indigoSoft }]}>
              <Ionicons name="layers-outline" size={22} color={COLORS.indigo} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.heroTitle}>Study is Food Platform Control</Text>
              <Text style={styles.heroSub}>
                Signed in as {currentUser?.name || 'Owner'} · Monitoring {overview.totalSchools} institutions
              </Text>
            </View>
          </View>

          <View style={styles.statsGrid}>
            <StatCard
              title="Schools"
              value={overview.totalSchools}
              subtitle="Registered tenants"
              icon="business"
              accent="#7C3AED"
              soft="#F3E8FF"
            />
            <StatCard
              title="School Admins"
              value={overview.totalAdmins}
              subtitle="Principals / leads"
              icon="shield-checkmark"
              accent={COLORS.indigo}
              soft={COLORS.indigoSoft}
            />
            <StatCard
              title="Teachers"
              value={overview.totalTeachers}
              subtitle="Across all schools"
              icon="book"
              accent={COLORS.mint}
              soft={COLORS.mintSoft}
            />
            <StatCard
              title="Students"
              value={overview.totalStudents}
              subtitle={`${overview.totalClasses} total classes`}
              icon="school"
              accent={COLORS.sky}
              soft={COLORS.skySoft}
            />
          </View>

          <View style={styles.sectionHeaderRow}>
            <Text style={styles.pageTitle}>Registered Schools</Text>
            <TouchableOpacity
              style={styles.actionChip}
              onPress={() => {
                setSelectedSchoolId(null);
                setSchoolDetails(null);
                setActiveTab('schools');
              }}
            >
              <Text style={styles.actionChipText}>Manage Schools</Text>
            </TouchableOpacity>
          </View>

          {overview.schools.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No schools onboarded yet.</Text>
            </View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {overview.schools.map((sch) => (
                <TouchableOpacity
                  key={sch._id}
                  activeOpacity={0.85}
                  onPress={() => openSchoolDetail(sch._id)}
                  style={[styles.schoolCard, isDesktop && styles.gridCardDesktop]}
                >
                  <View style={styles.schoolCardTop}>
                    <View style={[styles.iconPill, { backgroundColor: '#F3E8FF' }]}>
                      <Ionicons name="school" size={18} color="#6D28D9" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemTitle}>{sch.schoolName}</Text>
                      <Text style={styles.itemSub}>
                        Admin: {sch.admin?.name || 'N/A'} ({sch.admin?.email || 'No email'})
                      </Text>
                    </View>
                    <Ionicons name="chevron-forward" size={18} color="#6D28D9" />
                  </View>
                  <View style={styles.metricsRow}>
                    <Text style={styles.metricTag}>{sch.classCount} Classes</Text>
                    <Text style={styles.metricTag}>{sch.teacherCount} Teachers</Text>
                    <Text style={styles.metricTag}>{sch.studentCount} Students</Text>
                    <Text style={styles.metricTag}>{sch.subjectCount} Subjects</Text>
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {activeTab === 'schools' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
          keyboardShouldPersistTaps="handled"
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          {selectedSchoolId ? (
            renderSchoolDetailView()
          ) : (
            <>
              <Text style={styles.pageTitle}>Schools Directory &amp; Onboarding</Text>
              <View style={isDesktop ? styles.desktopSplit : null}>
                <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
                  <Text style={styles.cardHeading}>Onboard New School</Text>
                  <InputField
                    label="School Name"
                    value={schoolName}
                    onChangeText={setSchoolName}
                    placeholder="e.g. Oakridge Public School"
                  />
                  <InputField
                    label="Admin Full Name"
                    value={adminName}
                    onChangeText={setAdminName}
                    placeholder="Principal / Admin name"
                  />
                  <InputField
                    label="Admin Email"
                    value={adminEmail}
                    onChangeText={setAdminEmail}
                    placeholder="admin@school.com"
                    keyboardType="email-address"
                  />
                  <InputField
                    label="Initial Admin Password"
                    value={adminPw}
                    onChangeText={setAdminPw}
                    placeholder="Set temporary password"
                    secureTextEntry
                  />
                  {schoolMsg ? <Text style={styles.infoMsg}>{schoolMsg}</Text> : null}
                  <PrimaryButton
                    title="Create School & Admin"
                    color={COLORS.indigo}
                    darkColor={COLORS.indigoDark}
                    loading={creatingSchool}
                    onPress={handleCreateSchool}
                  />
                </View>

                <View style={isDesktop ? styles.desktopRightCol : null}>
                  {overview.schools.length === 0 ? (
                    <View style={styles.emptyCard}>
                      <Text style={styles.emptyText}>No schools registered yet.</Text>
                    </View>
                  ) : (
                    overview.schools.map((sch) => (
                      <TouchableOpacity
                        key={sch._id}
                        activeOpacity={0.85}
                        onPress={() => openSchoolDetail(sch._id)}
                        style={styles.listCard}
                      >
                        <View style={[styles.iconPill, { backgroundColor: '#F3E8FF' }]}>
                          <Ionicons name="business" size={18} color="#6D28D9" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.itemTitle}>{sch.schoolName}</Text>
                          <Text style={styles.itemSub}>
                            Admin: {sch.admin?.name || 'N/A'} • {sch.admin?.email || 'No email'}
                          </Text>
                          <Text style={styles.itemSub}>
                            {sch.classCount} classes • {sch.teacherCount} teachers • {sch.studentCount} students • Tap for full data
                          </Text>
                        </View>
                        <TouchableOpacity
                          onPress={(e) => {
                            e?.stopPropagation?.();
                            handleDeleteSchool(sch._id);
                          }}
                          style={styles.deleteBtn}
                        >
                          <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                        </TouchableOpacity>
                      </TouchableOpacity>
                    ))
                  )}
                </View>
              </View>
            </>
          )}
        </ScrollView>
      )}

      {activeTab === 'users' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}>
          <Text style={styles.pageTitle}>Platform Users ({filteredUsers.length})</Text>
          <View style={[styles.segRow, isDesktop && { maxWidth: 480 }]}>
            {USER_FILTERS.map((key) => {
              const active = userFilter === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.segBtn, active && styles.segBtnActive]}
                  onPress={() => setUserFilter(key)}
                >
                  <Text style={[styles.segText, active && styles.segTextActive]}>{key}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filteredUsers.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No matching users found.</Text>
            </View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {filteredUsers.map((u) => (
                <View key={u._id} style={[styles.listCard, isDesktop && styles.gridCardDesktop]}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>{u.name} ({u.role})</Text>
                    <Text style={styles.itemSub}>
                      School: {u.school?.schoolName || 'N/A'}
                    </Text>
                    <Text style={styles.itemSub}>
                      {u.email ? u.email : `Roll #${u.rollNum ?? 'N/A'}`}
                      {u.sclassName?.sclassName ? ` • ${u.sclassName.sclassName}` : ''}
                    </Text>
                  </View>
                  {u.role !== 'Admin' && (
                    <TouchableOpacity onPress={() => handleDeleteUser(u._id)} style={styles.deleteBtn}>
                      <Ionicons name="trash-outline" size={18} color={COLORS.coralDark} />
                    </TouchableOpacity>
                  )}
                </View>
              ))}
            </View>
          )}
        </ScrollView>
      )}

      {activeTab === 'permissions' && (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}
          refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
          <View style={styles.sectionHeaderRow}>
            <Text style={styles.pageTitle}>
              Admin Registration Permissions ({permissionsData.counts?.pending || 0} Pending)
            </Text>
          </View>

          {permMsg ? <Text style={styles.infoMsg}>{permMsg}</Text> : null}

          <View style={[styles.segRow, isDesktop && { maxWidth: 520 }]}>
            {PERMISSION_FILTERS.map((key) => {
              const active = permFilter === key;
              const cnt = permissionsData.counts?.[key.toLowerCase()] ?? 0;
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.segBtn, active && styles.segBtnActive]}
                  onPress={() => setPermFilter(key)}
                >
                  <Text style={[styles.segText, active && styles.segTextActive]}>
                    {key} ({cnt})
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {filteredPermissions.length === 0 ? (
            <View style={styles.emptyCard}>
              <Text style={styles.emptyText}>No {permFilter.toLowerCase()} admin requests.</Text>
            </View>
          ) : (
            <View style={isDesktop ? styles.gridDesktop : null}>
              {filteredPermissions.map((req) => {
                const st = req.approvalStatus || 'Approved';
                const statusBg =
                  st === 'Pending'
                    ? COLORS.sunnySoft
                    : st === 'Rejected'
                      ? COLORS.coralSoft
                      : COLORS.mintSoft;
                const statusText =
                  st === 'Pending'
                    ? COLORS.sunnyDark
                    : st === 'Rejected'
                      ? COLORS.coralDark
                      : COLORS.mintDark;
                const isRejecting = rejectTargetId === req._id;

                return (
                  <View key={req._id} style={[styles.permCard, isDesktop && styles.gridCardDesktop]}>
                    <View style={styles.permHeader}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.itemTitle}>{req.schoolName || 'School'}</Text>
                        <Text style={styles.itemSub}>
                          {req.name} • {req.email}
                        </Text>
                        {req.createdAt ? (
                          <Text style={styles.itemSub}>
                            Requested: {String(req.createdAt).substring(0, 10)}
                          </Text>
                        ) : null}
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: statusBg }]}>
                        <Text style={[styles.statusBadgeText, { color: statusText }]}>{st}</Text>
                      </View>
                    </View>

                    {st === 'Rejected' && req.rejectionReason ? (
                      <View style={styles.reasonBanner}>
                        <Text style={styles.reasonBannerText}>
                          Reason: {req.rejectionReason}
                        </Text>
                      </View>
                    ) : null}

                    {isRejecting ? (
                      <View style={styles.rejectBox}>
                        <InputField
                          label="Rejection Reason"
                          value={rejectReason}
                          onChangeText={setRejectReason}
                          placeholder="Explain why this request is rejected..."
                          multiline
                        />
                        <View style={styles.permActionRow}>
                          <TouchableOpacity
                            style={[styles.permActionBtn, { backgroundColor: COLORS.coral }]}
                            onPress={() => handleRejectAdmin(req._id)}
                          >
                            <Text style={styles.permActionText}>Confirm Reject</Text>
                          </TouchableOpacity>
                          <TouchableOpacity
                            style={[styles.permActionBtn, { backgroundColor: COLORS.surfaceSoft, borderWidth: 1, borderColor: COLORS.border }]}
                            onPress={() => {
                              setRejectTargetId(null);
                              setRejectReason('');
                            }}
                          >
                            <Text style={[styles.permActionText, { color: COLORS.inkSoft }]}>Cancel</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ) : (
                      <View style={styles.permActionRow}>
                        {st !== 'Approved' && (
                          <TouchableOpacity
                            style={[styles.permActionBtn, { backgroundColor: COLORS.mint }]}
                            onPress={() => handleApproveAdmin(req._id)}
                          >
                            <Ionicons name="checkmark-circle" size={16} color="#FFF" />
                            <Text style={styles.permActionText}>Accept</Text>
                          </TouchableOpacity>
                        )}
                        {st !== 'Rejected' && (
                          <TouchableOpacity
                            style={[styles.permActionBtn, { backgroundColor: COLORS.coral }]}
                            onPress={() => {
                              setRejectTargetId(req._id);
                              setRejectReason('');
                              setPermMsg('');
                            }}
                          >
                            <Ionicons name="close-circle" size={16} color="#FFF" />
                            <Text style={styles.permActionText}>Reject</Text>
                          </TouchableOpacity>
                        )}
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
        </ScrollView>
      )}

      {activeTab === 'complains' && (
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={[styles.content, isDesktop && styles.contentDesktop]}>
          <View style={[styles.segRow, isDesktop && { maxWidth: 420 }]}>
            {['complains', 'notices'].map((key) => {
              const active = feedbackTab === key;
              return (
                <TouchableOpacity
                  key={key}
                  style={[styles.segBtn, active && styles.segBtnActive]}
                  onPress={() => setFeedbackTab(key)}
                >
                  <Text style={[styles.segText, active && styles.segTextActive]}>
                    {key === 'complains' ? `Complains (${complains.length})` : `Notices (${notices.length})`}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {feedbackTab === 'complains' ? (
            complains.length === 0 ? (
              <View style={styles.emptyCard}><Text style={styles.emptyText}>No complaints platform-wide.</Text></View>
            ) : (
              complains.map((c) => (
                <View key={c._id} style={styles.listCard}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.itemTitle}>
                      {c.school?.schoolName || 'School'} • {c.user?.name || 'User'} ({c.user?.role || 'Member'})
                    </Text>
                    <Text style={styles.itemSub}>{c.complaint}</Text>
                    <Text style={[styles.itemSub, { color: '#6D28D9' }]}>
                      {c.date ? String(c.date).substring(0, 10) : ''}
                    </Text>
                  </View>
                </View>
              ))
            )
          ) : notices.length === 0 ? (
            <View style={styles.emptyCard}><Text style={styles.emptyText}>No notices published across schools.</Text></View>
          ) : (
            notices.map((n) => (
              <View key={n._id} style={styles.listCard}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemTitle}>{n.title}</Text>
                  <Text style={styles.itemSub}>
                    {n.school?.schoolName || 'School'} • {n.date ? String(n.date).substring(0, 10) : ''}
                  </Text>
                  <Text style={styles.itemSub}>{n.details}</Text>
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

export default SuperAdminPortal;

const styles = StyleSheet.create({
  content: { padding: 16, paddingBottom: 32, maxWidth: 720, width: '100%', alignSelf: 'center' },
  contentDesktop: { maxWidth: 1180, paddingHorizontal: 28, paddingTop: 24, paddingBottom: 40 },
  desktopSplit: { flexDirection: 'row', alignItems: 'flex-start', gap: 22 },
  desktopLeftCol: { width: '38%', minWidth: 320, marginBottom: 0 },
  desktopRightCol: { flex: 1 },
  gridDesktop: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  gridCardDesktop: { width: '48.8%', marginBottom: 0 },
  detailTopActions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 14,
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  backBtnText: { fontSize: 13, fontWeight: '600', color: COLORS.inkSoft },
  deletePillBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.coralSoft,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  deletePillText: { fontSize: 13, fontWeight: '600', color: COLORS.coralDark },
  metaCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 14,
    ...CARD_SHADOW,
  },
  inlineAdminRow: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 4 },
  inlineAdminText: { fontSize: 13, fontWeight: '600', color: COLORS.inkSoft },
  detailTabRow: { flexDirection: 'row', gap: 8 },
  detailTabBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  detailTabBtnActive: {
    backgroundColor: COLORS.indigoSoft,
    borderColor: COLORS.indigo,
  },
  detailTabText: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
  detailTabTextActive: { color: COLORS.indigoDark, fontWeight: '700' },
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
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 8 },
  sectionHeaderRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  pageTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.2, marginBottom: 12 },
  actionChip: { backgroundColor: COLORS.indigoSoft, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 8 },
  actionChipText: { fontSize: 12, fontWeight: '600', color: COLORS.indigoDark },
  schoolCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
    ...CARD_SHADOW,
  },
  schoolCardTop: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 12 },
  metricsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  metricTag: {
    backgroundColor: COLORS.surfaceSoft,
    color: COLORS.inkSoft,
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
  },
  formCard: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 18, marginBottom: 16, ...CARD_SHADOW },
  cardHeading: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 12 },
  infoMsg: { fontSize: 13, fontWeight: '600', color: COLORS.indigo, marginBottom: 10 },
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
  iconPill: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  itemSub: { fontSize: 12, fontWeight: '500', color: COLORS.muted, marginTop: 2 },
  deleteBtn: { width: 34, height: 34, borderRadius: 8, backgroundColor: COLORS.coralSoft, alignItems: 'center', justifyContent: 'center' },
  emptyCard: { backgroundColor: '#FFFFFF', borderRadius: 12, borderWidth: 1, borderColor: COLORS.border, padding: 24, alignItems: 'center', ...CARD_SHADOW },
  emptyText: { fontSize: 13, fontWeight: '500', color: COLORS.muted },
  segRow: { flexDirection: 'row', backgroundColor: '#F1F5F9', borderRadius: 10, padding: 4, marginBottom: 14, gap: 4 },
  segBtn: { flex: 1, paddingVertical: 8, borderRadius: 8, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF', ...CARD_SHADOW },
  segText: { fontSize: 13, fontWeight: '600', color: COLORS.muted },
  segTextActive: { color: COLORS.indigo, fontWeight: '700' },
  permCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
    ...CARD_SHADOW,
  },
  permHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    marginBottom: 10,
  },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  statusBadgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  reasonBanner: {
    backgroundColor: COLORS.coralSoft,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  reasonBannerText: {
    color: COLORS.coralDark,
    fontSize: 12,
    fontWeight: '600',
  },
  rejectBox: {
    marginTop: 4,
  },
  permActionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 4,
  },
  permActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: 8,
  },
  permActionText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: '600',
  },
});
