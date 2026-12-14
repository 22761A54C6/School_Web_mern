import React, { useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';
import { InputField, PrimaryButton } from '../../components/UI';

const AdminRegisterScreen = ({ onBackHome, onOpenLogin }) => {
  const { registerAdmin } = useAuth();

  const [name, setName] = useState('');
  const [schoolName, setSchoolName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [pendingInfo, setPendingInfo] = useState(null);

  const handleRegister = async () => {
    setErrorMsg('');
    if (!name.trim() || !schoolName.trim() || !email.trim() || !password) {
      setErrorMsg('Please fill out all fields.');
      return;
    }
    setLoading(true);
    try {
      const res = await registerAdmin({
        name: name.trim(),
        schoolName: schoolName.trim(),
        email: email.trim(),
        password,
      });
      if (!res.ok) {
        setErrorMsg(res.message || 'Registration failed');
      } else if (res.pendingApproval) {
        setPendingInfo({
          schoolName: res.schoolName || schoolName.trim(),
          message: res.message,
        });
        setName('');
        setSchoolName('');
        setEmail('');
        setPassword('');
      }
    } catch (e) {
      setErrorMsg('Could not reach server. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backBtn} onPress={onBackHome}>
          <Ionicons name="arrow-back" size={18} color={COLORS.inkSoft} />
          <Text style={styles.backBtnText}>Back to Home</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={styles.badge}>
            <Ionicons name="school" size={28} color="#FFF" />
          </View>
          <Text style={styles.title}>Create Your School</Text>
          <Text style={styles.subtitle}>Set up your Study is Food admin account in seconds.</Text>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.coralDark} />
              <Text style={styles.errorBannerText}>{errorMsg}</Text>
            </View>
          ) : null}

          {pendingInfo ? (
            <View style={styles.pendingBox}>
              <Ionicons name="time-outline" size={34} color={COLORS.sunnyDark} />
              <Text style={styles.pendingTitle}>Waiting for SuperAdmin Approval</Text>
              <Text style={styles.pendingCopy}>
                {pendingInfo.message ||
                  `${pendingInfo.schoolName} was registered and is pending platform review. You will be able to sign in once approved.`}
              </Text>
              <PrimaryButton
                title="Go to Sign In"
                color={COLORS.indigo}
                darkColor={COLORS.indigoDark}
                onPress={onOpenLogin}
                style={{ width: '100%', marginTop: 12 }}
              />
            </View>
          ) : (
            <>
              <InputField
                label="Admin Full Name"
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
              />
              <InputField
                label="School Name"
                value={schoolName}
                onChangeText={setSchoolName}
                placeholder="Enter school name"
              />
              <InputField
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholder="Enter email address"
                keyboardType="email-address"
              />
              <InputField
                label="Password"
                value={password}
                onChangeText={setPassword}
                placeholder="Create password"
                secureTextEntry={!showPassword}
                rightIcon={showPassword ? 'eye' : 'eye-off'}
                onRightIconPress={() => setShowPassword((v) => !v)}
              />

              <PrimaryButton
                title="Register School"
                color={COLORS.indigo}
                darkColor={COLORS.indigoDark}
                loading={loading}
                onPress={handleRegister}
                style={{ width: '100%', marginTop: 6 }}
              />
            </>
          )}

          <View style={styles.footerRow}>
            <Text style={styles.footerLabel}>Already have an account?</Text>
            <TouchableOpacity style={styles.loginChip} onPress={onOpenLogin}>
              <Text style={styles.loginChipText}>Sign In Here</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminRegisterScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { flexGrow: 1, justifyContent: 'center', padding: 20, paddingBottom: 36, maxWidth: 500, width: '100%', alignSelf: 'center' },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 12,
    marginBottom: 16,
  },
  backBtnText: { fontSize: 13, fontWeight: '800', color: COLORS.inkSoft },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 28,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 24,
    alignItems: 'center',
  },
  badge: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: COLORS.indigo,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 25, fontWeight: '800', color: COLORS.ink, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.muted, fontWeight: '600', textAlign: 'center', marginBottom: 18 },
  errorBanner: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.coralSoft,
    padding: 10,
    borderRadius: 12,
    marginBottom: 12,
  },
  errorBannerText: { color: COLORS.coralDark, fontSize: 13, fontWeight: '700', flex: 1 },
  pendingBox: {
    width: '100%',
    alignItems: 'center',
    backgroundColor: COLORS.sunnySoft,
    borderRadius: 18,
    padding: 18,
    marginBottom: 8,
  },
  pendingTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#92400E',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  pendingCopy: {
    fontSize: 13,
    fontWeight: '600',
    color: '#78350F',
    textAlign: 'center',
    lineHeight: 19,
  },
  footerRow: {
    width: '100%',
    marginTop: 20,
    paddingTop: 16,
    borderTopWidth: 2,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  footerLabel: { fontSize: 13, color: COLORS.muted, fontWeight: '600' },
  loginChip: {
    backgroundColor: COLORS.skySoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  loginChipText: { color: COLORS.skyDark, fontSize: 12, fontWeight: '800' },
});
