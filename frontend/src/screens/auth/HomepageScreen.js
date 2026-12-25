import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  Modal,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { CARD_SHADOW, COLORS } from '../../theme';
import { PrimaryButton, useResponsive } from '../../components/UI';

const getInitials = (name = '') => {
  const words = String(name).trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return 'SI';
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return `${words[0][0]}${words[1][0]}`.toUpperCase();
};

const HomepageScreen = ({ onOpenLogin, onOpenRegister }) => {
  const { isDesktop } = useResponsive();
  const [portalPickerOpen, setPortalPickerOpen] = useState(false);
  const [selectedSchool, setSelectedSchool] = useState(null);
  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadSchools = async () => {
      setSchoolsLoading(true);
      try {
        const res = await api.get('/Schools');
        if (active && Array.isArray(res.data)) {
          setSchools(res.data);
        } else if (active) {
          setSchools([]);
        }
      } catch (e) {
        if (active) setSchools([]);
      } finally {
        if (active) setSchoolsLoading(false);
      }
    };
    loadSchools();
    return () => {
      active = false;
    };
  }, []);

  const openPortalPicker = (school = null) => {
    setSelectedSchool(school);
    setPortalPickerOpen(true);
  };
  const roleCards = [
    {
      role: 'Student',
      badge: 'ACADEMIC PORTAL',
      desc: 'Monitor subject attendance, review exam grades, view schedules, and communicate with administration.',
      icon: 'school-outline',
      accent: COLORS.sky,
      soft: COLORS.skySoft,
    },
    {
      role: 'Teacher',
      badge: 'FACULTY CONSOLE',
      desc: 'Record daily class attendance, publish student assessments, and manage classroom rosters.',
      icon: 'briefcase-outline',
      accent: COLORS.mint,
      soft: COLORS.mintSoft,
    },
    {
      role: 'Admin',
      badge: 'INSTITUTION CONTROL',
      desc: 'Configure classes, curriculum subjects, faculty accounts, student credentials, and campus notices.',
      icon: 'shield-checkmark-outline',
      accent: COLORS.indigo,
      soft: COLORS.indigoSoft,
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.container, isDesktop && styles.containerDesktop]}
      >
        <View style={styles.topRow}>
          <View style={styles.brandWrap}>
            <Image
              source={require('../../../assets/icon.png')}
              style={styles.brandLogo}
              resizeMode="cover"
            />
            <View>
              <Text style={styles.brandName}>Study is Food</Text>
              <Text style={styles.brandSub}>Academic Operations Suite</Text>
            </View>
          </View>
          <View style={styles.topActions}>
            {isDesktop && (
              <TouchableOpacity style={styles.navLinkBtn} onPress={onOpenRegister}>
                <Text style={styles.navLinkText}>Register Institution</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.signInChip} onPress={() => openPortalPicker(null)}>
              <Text style={styles.signInChipText}>Sign In</Text>
              <Ionicons name="arrow-forward" size={15} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.heroBox, isDesktop && styles.heroBoxDesktop]}>
          <View style={styles.bannerPill}>
            <Ionicons name="shield-checkmark" size={13} color={COLORS.indigo} />
            <Text style={styles.bannerPillText}>MULTI-CAMPUS EDUCATION PLATFORM</Text>
          </View>

          <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
            Unified Academic &amp;{' '}
            <Text style={{ color: COLORS.indigo }}>Campus Management</Text>
          </Text>
          <Text style={[styles.heroCopy, isDesktop && styles.heroCopyDesktop]}>
            Streamline attendance tracking, assessments, faculty operations, and multi-school
            administration from one secure web and mobile platform.
          </Text>

          <View style={[styles.ctaStack, isDesktop && styles.ctaRowDesktop]}>
            <PrimaryButton
              title="Sign In to Portal"
              icon="log-in-outline"
              color={COLORS.ink}
              onPress={() => openPortalPicker(null)}
              style={isDesktop ? { minWidth: 210 } : { marginBottom: 12 }}
            />
            <TouchableOpacity
              style={[styles.secondaryBtn, isDesktop && { minWidth: 210, paddingHorizontal: 22 }]}
              onPress={onOpenRegister}
            >
              <Ionicons name="business-outline" size={17} color={COLORS.inkSoft} />
              <Text style={styles.secondaryBtnText}>Register Institution</Text>
            </TouchableOpacity>
          </View>
        </View>

        <View style={styles.partnersSection}>
          <View style={[styles.partnersHeader, isDesktop && styles.partnersHeaderDesktop]}>
            <View style={{ flex: 1 }}>
              <Text style={styles.partnersEyebrow}>PARTNERED INSTITUTIONS</Text>
              <Text style={styles.partnersTitle}>Schools Powered by Study is Food</Text>
              <Text style={styles.partnersSub}>
                Verified campuses actively running academic operations on the platform.
              </Text>
            </View>
            {!schoolsLoading && schools.length > 0 && (
              <View style={styles.partnersCountPill}>
                <View style={styles.partnersCountDot} />
                <Text style={styles.partnersCountText}>
                  {schools.length} Active {schools.length === 1 ? 'Institution' : 'Institutions'}
                </Text>
              </View>
            )}
          </View>

          {schoolsLoading ? (
            <View style={styles.partnersEmptyCard}>
              <ActivityIndicator size="small" color={COLORS.indigo} />
              <Text style={styles.partnersEmptyText}>Loading partnered institutions...</Text>
            </View>
          ) : schools.length === 0 ? (
            <View style={styles.partnersEmptyCard}>
              <Ionicons name="business-outline" size={22} color={COLORS.muted} />
              <Text style={styles.partnersEmptyTitle}>No active institutions listed yet</Text>
              <Text style={styles.partnersEmptyText}>
                Register a school and have a SuperAdmin approve it to appear in the directory.
              </Text>
            </View>
          ) : (
            <View style={isDesktop ? styles.partnersGridDesktop : styles.partnersStack}>
              {schools.map((sch) => {
                const classCount = Array.isArray(sch.classes) ? sch.classes.length : 0;
                const teacherCount = Array.isArray(sch.roles?.teachers) ? sch.roles.teachers.length : 0;
                const studentCount = Array.isArray(sch.roles?.students) ? sch.roles.students.length : 0;
                const adminName = sch.adminId?.name;

                return (
                  <TouchableOpacity
                    key={sch._id}
                    style={[styles.partnerCard, isDesktop && styles.partnerCardDesktop]}
                    activeOpacity={0.86}
                    onPress={() => openPortalPicker(sch)}
                  >
                    <View style={styles.partnerTopRow}>
                      <View style={styles.partnerMonogram}>
                        <Text style={styles.partnerMonogramText}>{getInitials(sch.schoolName)}</Text>
                      </View>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <Text style={styles.partnerName} numberOfLines={1}>
                          {sch.schoolName}
                        </Text>
                        <Text style={styles.partnerMeta} numberOfLines={1}>
                          {adminName ? `Admin: ${adminName}` : 'Institutional Workspace'}
                        </Text>
                      </View>
                      <View style={styles.verifiedBadge}>
                        <Ionicons name="checkmark-circle" size={13} color={COLORS.mintDark} />
                        <Text style={styles.verifiedBadgeText}>Active</Text>
                      </View>
                    </View>

                    <View style={styles.partnerMetricsRow}>
                      <View style={styles.partnerMetricBox}>
                        <Text style={styles.partnerMetricVal}>{classCount}</Text>
                        <Text style={styles.partnerMetricLbl}>Classes</Text>
                      </View>
                      <View style={styles.partnerMetricDivider} />
                      <View style={styles.partnerMetricBox}>
                        <Text style={styles.partnerMetricVal}>{teacherCount}</Text>
                        <Text style={styles.partnerMetricLbl}>Faculty</Text>
                      </View>
                      <View style={styles.partnerMetricDivider} />
                      <View style={styles.partnerMetricBox}>
                        <Text style={styles.partnerMetricVal}>{studentCount}</Text>
                        <Text style={styles.partnerMetricLbl}>Students</Text>
                      </View>
                    </View>

                    <View style={styles.partnerFooterRow}>
                      <Text style={styles.partnerActionText}>Open Institution Portal</Text>
                      <Ionicons name="arrow-forward" size={14} color={COLORS.indigo} />
                    </View>
                  </TouchableOpacity>
                );
              })}
            </View>
          )}
        </View>

        <Text style={styles.footerText}>Study is Food · Enterprise Campus Management</Text>
      </ScrollView>

      <Modal
        visible={portalPickerOpen}
        transparent
        animationType="fade"
        onRequestClose={() => setPortalPickerOpen(false)}
      >
        <View style={styles.pickerOverlay}>
          <View style={styles.pickerCard}>
            <View style={styles.pickerHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.pickerTitle}>
                  {selectedSchool ? selectedSchool.schoolName : 'Select Sign In Portal'}
                </Text>
                <Text style={styles.pickerSub}>
                  {selectedSchool
                    ? 'Choose your role to sign in to this institution.'
                    : 'Choose the workspace for your institutional role.'}
                </Text>
              </View>
              <TouchableOpacity onPress={() => setPortalPickerOpen(false)} style={styles.pickerCloseBtn}>
                <Ionicons name="close" size={18} color={COLORS.muted} />
              </TouchableOpacity>
            </View>

            <View style={styles.pickerList}>
              {roleCards.map((c) => (
                <TouchableOpacity
                  key={c.role}
                  style={styles.pickerOption}
                  activeOpacity={0.85}
                  onPress={() => {
                    setPortalPickerOpen(false);
                    onOpenLogin(c.role, selectedSchool?._id || '');
                  }}
                >
                  <View style={[styles.pickerIcon, { backgroundColor: c.soft }]}>
                    <Ionicons name={c.icon} size={18} color={c.accent} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.pickerOptionTitle}>{c.role} Sign In</Text>
                    <Text style={styles.pickerOptionSub}>{c.badge}</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={16} color={COLORS.muted} />
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              style={styles.pickerOperatorBtn}
              onPress={() => {
                setPortalPickerOpen(false);
                onOpenLogin('SuperAdmin');
              }}
            >
              <Ionicons name="layers-outline" size={14} color={COLORS.indigo} />
              <Text style={styles.pickerOperatorText}>Platform Operator (SuperAdmin)</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default HomepageScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, paddingBottom: 36, maxWidth: 680, width: '100%', alignSelf: 'center' },
  containerDesktop: { maxWidth: 1120, paddingHorizontal: 36, paddingVertical: 28 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  navLinkBtn: {
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 9,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  navLinkText: { color: COLORS.inkSoft, fontWeight: '600', fontSize: 13 },
  brandWrap: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  brandLogo: {
    width: 42,
    height: 42,
    borderRadius: 10,
  },
  brandName: { fontSize: 18, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.3 },
  brandSub: { fontSize: 11, fontWeight: '600', color: COLORS.muted },
  signInChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.ink,
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: 9,
  },
  signInChipText: { color: '#FFF', fontWeight: '600', fontSize: 13 },
  heroBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 28,
    alignItems: 'center',
    marginBottom: 30,
    ...CARD_SHADOW,
  },
  bannerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.indigoSoft,
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 16,
  },
  bannerPillText: { fontSize: 11, fontWeight: '700', letterSpacing: 0.6, color: COLORS.indigoDark },
  heroBoxDesktop: { paddingVertical: 52, paddingHorizontal: 44, marginBottom: 36 },
  heroTitle: { fontSize: 28, fontWeight: '700', color: COLORS.ink, textAlign: 'center', letterSpacing: -0.5, marginBottom: 12 },
  heroTitleDesktop: { fontSize: 42, lineHeight: 50, maxWidth: 740 },
  heroCopy: { fontSize: 15, color: COLORS.muted, fontWeight: '400', textAlign: 'center', lineHeight: 22, marginBottom: 22 },
  heroCopyDesktop: { fontSize: 16, lineHeight: 24, maxWidth: 620, marginBottom: 28 },
  ctaStack: { width: '100%' },
  ctaRowDesktop: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 12, width: 'auto' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 12,
    minHeight: 44,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  secondaryBtnText: { fontSize: 14, fontWeight: '600', color: COLORS.inkSoft },
  partnersSection: {
    marginTop: 4,
  },
  partnersHeader: {
    gap: 10,
    marginBottom: 16,
  },
  partnersHeaderDesktop: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  partnersEyebrow: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.7,
    color: COLORS.indigo,
    marginBottom: 4,
  },
  partnersTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.3,
    marginBottom: 4,
  },
  partnersSub: {
    fontSize: 13.5,
    color: COLORS.muted,
    lineHeight: 19,
  },
  partnersCountPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
  },
  partnersCountDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
    backgroundColor: COLORS.mint,
  },
  partnersCountText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  partnersGridDesktop: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 16,
  },
  partnersStack: {
    gap: 12,
  },
  partnerCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    ...CARD_SHADOW,
  },
  partnerCardDesktop: {
    width: '32%',
    minWidth: 280,
    flexGrow: 1,
    maxWidth: '49%',
  },
  partnerTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 14,
  },
  partnerMonogram: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: COLORS.indigoSoft,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  partnerMonogramText: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.indigoDark,
    letterSpacing: 0.4,
  },
  partnerName: {
    fontSize: 15.5,
    fontWeight: '700',
    color: COLORS.ink,
    marginBottom: 2,
  },
  partnerMeta: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
  },
  verifiedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.mintSoft,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  verifiedBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.mintDark,
  },
  partnerMetricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 10,
    paddingVertical: 10,
    marginBottom: 12,
  },
  partnerMetricBox: {
    flex: 1,
    alignItems: 'center',
  },
  partnerMetricVal: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  partnerMetricLbl: {
    fontSize: 11,
    fontWeight: '600',
    color: COLORS.muted,
    marginTop: 1,
  },
  partnerMetricDivider: {
    width: 1,
    height: 24,
    backgroundColor: COLORS.border,
  },
  partnerFooterRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 2,
  },
  partnerActionText: {
    fontSize: 12.5,
    fontWeight: '600',
    color: COLORS.indigo,
  },
  partnersEmptyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    gap: 6,
  },
  partnersEmptyTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: COLORS.ink,
  },
  partnersEmptyText: {
    fontSize: 12.5,
    color: COLORS.muted,
    textAlign: 'center',
  },
  footerText: { textAlign: 'center', marginTop: 28, fontSize: 12, fontWeight: '500', color: COLORS.muted },
  pickerOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.48)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  pickerCard: {
    width: '100%',
    maxWidth: 440,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    ...CARD_SHADOW,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  pickerTitle: { fontSize: 18, fontWeight: '700', color: COLORS.ink, marginBottom: 2 },
  pickerSub: { fontSize: 12.5, color: COLORS.muted },
  pickerCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerList: { gap: 10 },
  pickerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 13,
    borderRadius: 12,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pickerOptionTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.ink, marginBottom: 1 },
  pickerOptionSub: { fontSize: 11, fontWeight: '700', color: COLORS.muted, letterSpacing: 0.5 },
  pickerOperatorBtn: {
    marginTop: 14,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  pickerOperatorText: { fontSize: 12.5, fontWeight: '600', color: COLORS.indigo },
});
