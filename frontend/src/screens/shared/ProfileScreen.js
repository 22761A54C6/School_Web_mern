import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { CARD_SHADOW, COLORS, ROLE_THEME } from '../../theme';
import { PrimaryButton } from '../../components/UI';

const ProfileScreen = () => {
  const { currentUser, currentRole, logout } = useAuth();
  const theme = ROLE_THEME[currentRole] || ROLE_THEME.Student;

  const schoolName = currentUser?.schoolName || currentUser?.school?.schoolName || 'N/A';

  const rows = [
    { label: 'Full Name', value: currentUser?.name, icon: 'person-outline' },
    currentUser?.fatherName ? { label: 'Father Name', value: currentUser.fatherName, icon: 'people-outline' } : null,
    currentUser?.motherName ? { label: 'Mother Name', value: currentUser.motherName, icon: 'people-outline' } : null,
    currentUser?.mobileNumber ? { label: currentRole === 'Student' ? 'Parent Mobile Number' : 'Mobile Number', value: currentUser.mobileNumber, icon: 'call-outline' } : null,
    { label: 'Role', value: currentRole, icon: 'shield-checkmark-outline' },
    { label: 'School', value: schoolName, icon: 'business-outline' },
    currentUser?.email ? { label: 'Email', value: currentUser.email, icon: 'mail-outline' } : null,
    currentUser?.rollNum !== undefined && currentUser?.rollNum !== null
      ? { label: 'Roll Number', value: String(currentUser.rollNum), icon: 'id-card-outline' }
      : null,
    currentUser?.sclassName?.sclassName
      ? { label: 'Class', value: currentUser.sclassName.sclassName, icon: 'easel-outline' }
      : null,
    currentUser?.teachSclass?.sclassName
      ? { label: 'Teaching Class', value: currentUser.teachSclass.sclassName, icon: 'easel-outline' }
      : null,
    currentUser?.teachSubject?.subName
      ? { label: 'Subject', value: currentUser.teachSubject.subName, icon: 'book-outline' }
      : null,
    currentUser?.schoolId ? { label: 'School ID', value: currentUser.schoolId, icon: 'key-outline' } : null,
  ].filter(Boolean);

  return (
    <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={[styles.avatar, { backgroundColor: theme.accent }]}>
          <Text style={styles.avatarText}>
            {String(currentUser?.name || 'U').charAt(0).toUpperCase()}
          </Text>
        </View>
        <Text style={styles.name}>{currentUser?.name}</Text>
        <View style={[styles.badge, { backgroundColor: theme.soft }]}>
          <Text style={[styles.badgeText, { color: theme.dark }]}>{currentRole}</Text>
        </View>
      </View>

      <View style={styles.card}>
        {rows.map((r) => (
          <View key={r.label} style={styles.row}>
            <View style={[styles.rowIcon, { backgroundColor: theme.soft }]}>
              <Ionicons name={r.icon} size={18} color={theme.dark} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.rowLabel}>{r.label}</Text>
              <Text style={styles.rowValue}>{r.value}</Text>
            </View>
          </View>
        ))}
      </View>

      <PrimaryButton
        title="Sign Out"
        icon="log-out-outline"
        color={COLORS.coral}
        darkColor={COLORS.coralDark}
        onPress={logout}
      />
    </ScrollView>
  );
};

export default ProfileScreen;

const styles = StyleSheet.create({
  container: { padding: 24, paddingBottom: 32, maxWidth: 760, width: '100%', alignSelf: 'center' },
  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
    ...CARD_SHADOW,
  },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  avatarText: { color: '#FFF', fontSize: 26, fontWeight: '700' },
  name: { fontSize: 20, fontWeight: '700', color: COLORS.ink, marginBottom: 6 },
  badge: { paddingHorizontal: 12, paddingVertical: 4, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '600' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 18,
    ...CARD_SHADOW,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  rowIcon: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 11, fontWeight: '600', color: COLORS.muted, textTransform: 'uppercase', letterSpacing: 0.5 },
  rowValue: { fontSize: 14, fontWeight: '600', color: COLORS.ink, marginTop: 1 },
});
