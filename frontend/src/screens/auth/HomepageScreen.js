import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme';
import { PrimaryButton, useResponsive } from '../../components/UI';

const HomepageScreen = ({ onOpenLogin, onOpenRegister }) => {
  const { isDesktop } = useResponsive();
  const roleCards = [
    {
      role: 'Student',
      badge: 'For Learners',
      desc: 'Check attendance, explore subjects, view exam marks, and submit notes.',
      icon: 'school',
      accent: COLORS.sky,
      soft: COLORS.skySoft,
    },
    {
      role: 'Teacher',
      badge: 'For Educators',
      desc: 'Take class attendance, update marks, and track classroom progress.',
      icon: 'book',
      accent: COLORS.mint,
      soft: COLORS.mintSoft,
    },
    {
      role: 'Admin',
      badge: 'For School Leaders',
      desc: 'Manage classes, subjects, teachers, students, and school notices.',
      icon: 'shield-checkmark',
      accent: COLORS.indigo,
      soft: COLORS.indigoSoft,
    },
  ];

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={[styles.container, isDesktop && styles.containerDesktop]}>
        <View style={styles.topRow}>
          <View style={styles.brandWrap}>
            <Image
              source={require('../../../assets/icon.png')}
              style={styles.brandLogo}
              resizeMode="cover"
            />
            <View>
              <Text style={styles.brandName}>Study is Food</Text>
              <Text style={styles.brandSub}>Digital School Platform</Text>
            </View>
          </View>
          <View style={styles.topActions}>
            {isDesktop && (
              <TouchableOpacity style={styles.navLinkBtn} onPress={onOpenRegister}>
                <Text style={styles.navLinkText}>Register School</Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.signInChip} onPress={() => onOpenLogin('Student')}>
              <Text style={styles.signInChipText}>Sign In</Text>
              <Ionicons name="arrow-forward" size={16} color="#FFF" />
            </TouchableOpacity>
          </View>
        </View>

        <View style={[styles.heroBox, isDesktop && styles.heroBoxDesktop]}>
          <View style={styles.bannerPill}>
            <Ionicons name="star" size={14} color={COLORS.sunnyDark} />
            <Text style={styles.bannerPillText}>A Cheerful Place to Learn, Teach &amp; Grow</Text>
          </View>

          <Text style={[styles.heroTitle, isDesktop && styles.heroTitleDesktop]}>
            Welcome to Your <Text style={{ color: COLORS.skyDark }}>Playful</Text> Digital{' '}
            <Text style={{ color: COLORS.coralDark }}>Campus</Text>
          </Text>
          <Text style={[styles.heroCopy, isDesktop && styles.heroCopyDesktop]}>
            One unified mobile and web portal for students, teachers, and school admins.
          </Text>

          <View style={[styles.ctaStack, isDesktop && styles.ctaRowDesktop]}>
            <PrimaryButton
              title="Enter School Portal"
              icon="rocket"
              color={COLORS.coral}
              darkColor={COLORS.coralDark}
              onPress={() => onOpenLogin('Student')}
              style={isDesktop ? { minWidth: 220 } : { marginBottom: 12 }}
            />
            <TouchableOpacity
              style={[styles.secondaryBtn, isDesktop && { minWidth: 220, paddingHorizontal: 22 }]}
              onPress={onOpenRegister}
            >
              <Ionicons name="add-circle-outline" size={18} color={COLORS.indigo} />
              <Text style={styles.secondaryBtnText}>Register a New School</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={[styles.sectionHeading, isDesktop && styles.sectionHeadingDesktop]}>
          Made for Everyone at School
        </Text>

        <View style={isDesktop ? styles.roleGridDesktop : null}>
          {roleCards.map((c) => (
            <TouchableOpacity
              key={c.role}
              style={[styles.roleCard, isDesktop && styles.roleCardDesktop]}
              activeOpacity={0.85}
              onPress={() => onOpenLogin(c.role)}
            >
              <View style={[styles.roleIconBox, { backgroundColor: c.accent }]}>
                <Ionicons name={c.icon} size={26} color="#FFF" />
              </View>
              <View style={isDesktop ? styles.roleContentDesktop : { flex: 1 }}>
                <View style={[styles.roleBadge, { backgroundColor: c.soft }]}>
                  <Text style={[styles.roleBadgeText, { color: c.accent }]}>{c.badge}</Text>
                </View>
                <Text style={styles.roleTitle}>{c.role} Portal</Text>
                <Text style={styles.roleDesc}>{c.desc}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color={c.accent} style={isDesktop ? styles.roleChevronDesktop : null} />
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.footerText}>Study is Food • Learn. Play. Shine.</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomepageScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, paddingBottom: 36, maxWidth: 680, width: '100%', alignSelf: 'center' },
  containerDesktop: { maxWidth: 1120, paddingHorizontal: 36, paddingVertical: 28 },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  topActions: { flexDirection: 'row', alignItems: 'center', gap: 14 },
  navLinkBtn: { paddingHorizontal: 14, paddingVertical: 8, borderRadius: 12, backgroundColor: COLORS.indigoSoft },
  navLinkText: { color: COLORS.indigo, fontWeight: '800', fontSize: 13 },
  brandWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogo: {
    width: 48,
    height: 48,
    borderRadius: 14,
  },
  brandName: { fontSize: 20, fontWeight: '800', color: COLORS.ink },
  brandSub: { fontSize: 11, fontWeight: '700', color: COLORS.skyDark },
  signInChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.sky,
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 14,
  },
  signInChipText: { color: '#FFF', fontWeight: '800', fontSize: 13 },
  heroBox: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    marginBottom: 26,
  },
  bannerPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.sunnySoft,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 999,
    marginBottom: 14,
  },
  bannerPillText: { fontSize: 12, fontWeight: '800', color: '#92400E' },
  heroBoxDesktop: { paddingVertical: 44, paddingHorizontal: 40, marginBottom: 34 },
  heroTitle: { fontSize: 28, fontWeight: '800', color: COLORS.ink, textAlign: 'center', marginBottom: 10 },
  heroTitleDesktop: { fontSize: 40, lineHeight: 48, maxWidth: 740 },
  heroCopy: { fontSize: 15, color: COLORS.muted, fontWeight: '600', textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  heroCopyDesktop: { fontSize: 17, maxWidth: 620, marginBottom: 26 },
  ctaStack: { width: '100%' },
  ctaRowDesktop: { flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 14, width: 'auto' },
  secondaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 13,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: COLORS.indigoSoft,
    backgroundColor: COLORS.indigoSoft,
  },
  secondaryBtnText: { fontSize: 15, fontWeight: '800', color: COLORS.indigo },
  sectionHeading: { fontSize: 19, fontWeight: '800', color: COLORS.ink, marginBottom: 14 },
  sectionHeadingDesktop: { fontSize: 22, textAlign: 'center', marginBottom: 20 },
  roleGridDesktop: { flexDirection: 'row', gap: 18, alignItems: 'stretch' },
  roleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 12,
    gap: 14,
  },
  roleCardDesktop: {
    flex: 1,
    flexDirection: 'column',
    alignItems: 'flex-start',
    padding: 22,
    marginBottom: 0,
    position: 'relative',
  },
  roleContentDesktop: {
    flex: 1,
    width: '100%',
  },
  roleChevronDesktop: {
    alignSelf: 'flex-end',
    marginTop: 8,
  },
  roleIconBox: {
    width: 52,
    height: 52,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleBadge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 9,
    paddingVertical: 3,
    borderRadius: 999,
    marginBottom: 4,
  },
  roleBadgeText: { fontSize: 11, fontWeight: '800' },
  roleTitle: { fontSize: 16, fontWeight: '800', color: COLORS.ink, marginBottom: 2 },
  roleDesc: { fontSize: 13, color: COLORS.muted, fontWeight: '600', lineHeight: 18 },
  footerText: { textAlign: 'center', marginTop: 18, fontSize: 12, fontWeight: '700', color: COLORS.muted },
});
