import React, { useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../../context/AuthContext';
import { COLORS } from '../../theme';
import { InputField, PrimaryButton } from '../../components/UI';
import AuthShell from '../../components/AuthShell';

const ONBOARDING_HIGHLIGHTS = [
  {
    icon: 'document-text-outline',
    title: '1. Submit School Profile',
    desc: 'Register your institution name and primary administrator credentials.',
  },
  {
    icon: 'checkmark-done-outline',
    title: '2. SuperAdmin Verification',
    desc: 'Platform operators review and approve new institution requests promptly.',
  },
  {
    icon: 'rocket-outline',
    title: '3. Provision Campus Roster',
    desc: 'Once approved, create classes, subjects, teacher accounts, and student IDs.',
  },
];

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
      setErrorMsg('Please fill out all required fields.');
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
    <AuthShell
      badgeLabel="INSTITUTION ONBOARDING"
      headline="Launch your institution on Study is Food."
      summary="Set up a dedicated academic operations portal for your administrators, faculty, and students."
      highlights={ONBOARDING_HIGHLIGHTS}
      securityNote="All new institution registrations undergo platform verification before activation."
      accentColor={COLORS.indigo}
      onBackHome={onBackHome}
    >
      <View style={styles.formHeader}>
        <View style={styles.badge}>
          <Ionicons name="business-outline" size={14} color={COLORS.indigoDark} />
          <Text style={styles.badgeText}>INSTITUTION REGISTRATION</Text>
        </View>
        <Text style={styles.title}>Register your institution</Text>
        <Text style={styles.subtitle}>
          Create an administrator account for SuperAdmin verification.
        </Text>
      </View>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={17} color={COLORS.coralDark} />
          <Text style={styles.errorBannerText}>{errorMsg}</Text>
        </View>
      ) : null}

      {pendingInfo ? (
        <View style={styles.pendingBox}>
          <Ionicons name="time-outline" size={30} color={COLORS.sunnyDark} />
          <Text style={styles.pendingTitle}>Awaiting SuperAdmin Approval</Text>
          <Text style={styles.pendingCopy}>
            {pendingInfo.message ||
              `${pendingInfo.schoolName} was registered and is pending platform review. You will be able to sign in once approved.`}
          </Text>
          <PrimaryButton
            title="Proceed to Sign In"
            color={COLORS.indigo}
            darkColor={COLORS.indigoDark}
            onPress={onOpenLogin}
            style={{ width: '100%', marginTop: 14 }}
          />
        </View>
      ) : (
        <>
          <InputField
            label="Administrator Full Name"
            value={name}
            onChangeText={setName}
            placeholder="e.g. Dr. Ramesh Kumar"
          />
          <InputField
            label="Institution / School Name"
            value={schoolName}
            onChangeText={setSchoolName}
            placeholder="e.g. Siddardha High School"
          />
          <InputField
            label="Work Email Address"
            value={email}
            onChangeText={setEmail}
            placeholder="admin@institution.edu"
            keyboardType="email-address"
          />
          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Create a secure password"
            secureTextEntry={!showPassword}
            rightIcon={showPassword ? 'eye' : 'eye-off'}
            onRightIconPress={() => setShowPassword((v) => !v)}
          />

          <PrimaryButton
            title="Submit Institution Registration"
            color={COLORS.indigo}
            darkColor={COLORS.indigoDark}
            loading={loading}
            onPress={handleRegister}
            style={{ width: '100%', marginTop: 4 }}
          />
        </>
      )}

      <View style={styles.footerRow}>
        <Text style={styles.footerLabel}>Already have an approved account?</Text>
        <TouchableOpacity style={styles.loginChip} onPress={onOpenLogin}>
          <Text style={styles.loginChipText}>Sign In</Text>
          <Ionicons name="arrow-forward" size={13} color={COLORS.skyDark} />
        </TouchableOpacity>
      </View>
    </AuthShell>
  );
};

export default AdminRegisterScreen;

const styles = StyleSheet.create({
  formHeader: {
    marginBottom: 18,
  },
  badge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.indigoSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 12,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.indigoDark,
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.35,
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 13.5,
    color: COLORS.muted,
    lineHeight: 19,
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.coralSoft,
    borderWidth: 1,
    borderColor: '#FECACA',
    padding: 10,
    borderRadius: 8,
    marginBottom: 14,
  },
  errorBannerText: {
    color: COLORS.coralDark,
    fontSize: 13,
    fontWeight: '600',
    flex: 1,
  },
  pendingBox: {
    alignItems: 'center',
    backgroundColor: COLORS.sunnySoft,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FDE68A',
    padding: 18,
    marginBottom: 8,
  },
  pendingTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#92400E',
    marginTop: 8,
    marginBottom: 4,
    textAlign: 'center',
  },
  pendingCopy: {
    fontSize: 13,
    fontWeight: '500',
    color: '#78350F',
    textAlign: 'center',
    lineHeight: 19,
  },
  footerRow: {
    marginTop: 18,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  footerLabel: {
    fontSize: 12.5,
    color: COLORS.muted,
    fontWeight: '500',
  },
  loginChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.skySoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  loginChipText: {
    color: COLORS.skyDark,
    fontSize: 12.5,
    fontWeight: '600',
  },
});
