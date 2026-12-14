import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet, Image } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS } from '../../theme';
import { PrimaryButton } from '../../components/UI';

const HomepageScreen = ({ onOpenLogin, onOpenRegister }) => {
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
      <ScrollView contentContainerStyle={styles.container}>
        <View style={styles.topRow}>
          <View style={styles.brandWrap}>
            <Image
              source={require('../../../assets/icon.png')}
              style={styles.brandLogo}
              resizeMode="cover"
            />
            <View>
              <Text style={styles.brandName}>BrightSprout</Text>
              <Text style={styles.brandSub}>Study is Food</Text>
            </View>
          </View>
          <TouchableOpacity style={styles.signInChip} onPress={() => onOpenLogin('Student')}>
            <Text style={styles.signInChipText}>Sign In</Text>
            <Ionicons name="arrow-forward" size={16} color="#FFF" />
          </TouchableOpacity>
        </View>

        <View style={styles.heroBox}>
          <View style={styles.bannerPill}>
            <Ionicons name="star" size={14} color={COLORS.sunnyDark} />
            <Text style={styles.bannerPillText}>A Cheerful Place to Learn, Teach &amp; Grow</Text>
          </View>

          <Text style={styles.heroTitle}>
            Welcome to Your <Text style={{ color: COLORS.skyDark }}>Playful</Text> Digital{' '}
            <Text style={{ color: COLORS.coralDark }}>Campus</Text>
          </Text>
          <Text style={styles.heroCopy}>
            One unified mobile and web portal for students, teachers, and school admins.
          </Text>

          <View style={styles.ctaStack}>
            <PrimaryButton
              title="Enter School Portal"
              icon="rocket"
              color={COLORS.coral}
              darkColor={COLORS.coralDark}
              onPress={() => onOpenLogin('Student')}
              style={{ marginBottom: 12 }}
            />
            <TouchableOpacity style={styles.secondaryBtn} onPress={onOpenRegister}>
              <Ionicons name="add-circle-outline" size={18} color={COLORS.indigo} />
              <Text style={styles.secondaryBtnText}>Register a New School</Text>
            </TouchableOpacity>
          </View>
        </View>

        <Text style={styles.sectionHeading}>Made for Everyone at School</Text>

        {roleCards.map((c) => (
          <TouchableOpacity
            key={c.role}
            style={styles.roleCard}
            activeOpacity={0.85}
            onPress={() => onOpenLogin(c.role)}
          >
            <View style={[styles.roleIconBox, { backgroundColor: c.accent }]}>
              <Ionicons name={c.icon} size={26} color="#FFF" />
            </View>
            <View style={{ flex: 1 }}>
              <View style={[styles.roleBadge, { backgroundColor: c.soft }]}>
                <Text style={[styles.roleBadgeText, { color: c.accent }]}>{c.badge}</Text>
              </View>
              <Text style={styles.roleTitle}>{c.role} Portal</Text>
              <Text style={styles.roleDesc}>{c.desc}</Text>
            </View>
            <Ionicons name="chevron-forward" size={20} color={c.accent} />
          </TouchableOpacity>
        ))}

        <Text style={styles.footerText}>BrightSprout Academy • Learn. Play. Shine.</Text>
      </ScrollView>
    </SafeAreaView>
  );
};

export default HomepageScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, paddingBottom: 36, maxWidth: 680, width: '100%', alignSelf: 'center' },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 24 },
  brandWrap: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  brandLogo: {
    width: 48,
    height: 48,
    borderRadius: 14,
  },
  brandIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: COLORS.sky,
    alignItems: 'center',
    justifyContent: 'center',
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
  heroTitle: { fontSize: 28, fontWeight: '800', color: COLORS.ink, textAlign: 'center', marginBottom: 10 },
  heroCopy: { fontSize: 15, color: COLORS.muted, fontWeight: '600', textAlign: 'center', lineHeight: 22, marginBottom: 20 },
  ctaStack: { width: '100%' },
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
