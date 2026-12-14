import React from 'react';
import { ScrollView, View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS, ROLE_THEME } from '../../theme';
import { PrimaryButton } from '../../components/UI';

const ProfileScreen = () => {
  const { currentUser, currentRole, logout } = useAuth();
  const theme = ROLE_THEME[currentRole] || ROLE_THEME.Student;

  const schoolName = currentUser?.schoolName || currentUser?.school?.schoolName || 'N/A';

  const rows = [
    { label: 'Full Name', value: currentUser?.name, icon: 'person-outline' },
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
    <ScrollView contentContainerStyle={styles.container}>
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
  container: { padding: 18, paddingBottom: 32, maxWidth: 680, width: '100%', alignSelf: 'center' },
  hero: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  avatar: {
    width: 72,
    height: 72,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  avatarText: { color: '#FFF', fontSize: 30, fontWeight: '800' },
  name: { fontSize: 22, fontWeight: '800', color: COLORS.ink, marginBottom: 6 },
  badge: { paddingHorizontal: 14, paddingVertical: 5, borderRadius: 999 },
  badgeText: { fontSize: 12, fontWeight: '800' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 18,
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
    width: 36,
    height: 36,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowLabel: { fontSize: 11, fontWeight: '800', color: COLORS.muted, textTransform: 'uppercase' },
  rowValue: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginTop: 1 },
});
