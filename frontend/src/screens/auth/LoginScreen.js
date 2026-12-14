import React, { useEffect, useState } from 'react';
import { ScrollView, View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, ROLE_THEME } from '../../theme';
import { InputField, PrimaryButton, SelectDropdown } from '../../components/UI';

const ROLES = ['Student', 'Teacher', 'Admin'];

const LoginScreen = ({ initialRole = 'Student', onBackHome, onOpenRegister }) => {
  const { loginUser } = useAuth();
  const [selectedRole, setSelectedRole] = useState(initialRole);
  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(true);
  const [selectedSchool, setSelectedSchool] = useState('');

  const [rollNum, setRollNum] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setSelectedRole(initialRole);
  }, [initialRole]);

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

  const handleRoleSwitch = (nextRole) => {
    setSelectedRole(nextRole);
    setErrorMsg('');
  };

  const handleSubmit = async () => {
    setErrorMsg('');

    if (schools.length > 0 && !selectedSchool) {
      setErrorMsg('Please select your school.');
      return;
    }

    if (selectedRole === 'Student') {
      if (!rollNum.trim() || !password) {
        setErrorMsg('Please enter your roll number and password.');
        return;
      }
    } else {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter your email and password.');
        return;
      }
    }

    setLoading(true);
    try {
      const payload =
        selectedRole === 'Student'
          ? {
              rollNum: Number(rollNum.trim()),
              password,
              ...(selectedSchool ? { schoolId: selectedSchool } : {}),
            }
          : {
              email: email.trim(),
              password,
              ...(selectedSchool ? { schoolId: selectedSchool } : {}),
            };

      const res = await loginUser(selectedRole, payload);
      if (!res.ok) {
        setErrorMsg(res.message || 'Invalid credentials');
      }
    } catch (err) {
      setErrorMsg('Could not reach server. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const theme = ROLE_THEME[selectedRole];
  const schoolOptions = schools.map((s) => ({ label: s.schoolName, value: s._id }));

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <TouchableOpacity style={styles.backBtn} onPress={onBackHome}>
          <Ionicons name="arrow-back" size={18} color={COLORS.inkSoft} />
          <Text style={styles.backBtnText}>Back to Home</Text>
        </TouchableOpacity>

        <View style={styles.card}>
          <View style={[styles.roleIconCircle, { backgroundColor: theme.accent }]}>
            <Ionicons name={theme.icon} size={30} color="#FFF" />
          </View>

          <Text style={styles.title}>Welcome Back!</Text>
          <Text style={styles.subtitle}>Choose your role below and sign in to BrightSprout</Text>

          <View style={styles.roleTabs}>
            {ROLES.map((roleKey) => {
              const cfg = ROLE_THEME[roleKey];
              const active = selectedRole === roleKey;
              return (
                <TouchableOpacity
                  key={roleKey}
                  style={[
                    styles.roleTab,
                    active && { backgroundColor: '#FFFFFF', borderColor: cfg.accent },
                  ]}
                  onPress={() => handleRoleSwitch(roleKey)}
                >
                  <Ionicons name={cfg.icon} size={16} color={active ? cfg.dark : COLORS.muted} />
                  <Text style={[styles.roleTabText, active && { color: cfg.dark }]}>{roleKey}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <View style={[styles.helperBanner, { backgroundColor: theme.soft }]}>
            <Text style={[styles.helperText, { color: theme.dark }]}>{theme.tagline}</Text>
          </View>

          {errorMsg ? (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={18} color={COLORS.coralDark} />
              <Text style={styles.errorBannerText}>{errorMsg}</Text>
            </View>
          ) : null}

          <SelectDropdown
            label="Select School"
            placeholder={schools.length === 0 && !schoolsLoading ? 'No schools registered yet' : 'Choose your school'}
            options={schoolOptions}
            selectedValue={selectedSchool}
            loading={schoolsLoading}
            onSelect={(val) => {
              setSelectedSchool(val);
              setErrorMsg('');
            }}
          />

          {selectedRole === 'Student' ? (
            <InputField
              label="Roll Number"
              value={rollNum}
              onChangeText={setRollNum}
              placeholder="Enter roll number"
              keyboardType="numeric"
            />
          ) : (
            <InputField
              label={`${selectedRole} Email Address`}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter email address"
              keyboardType="email-address"
            />
          )}

          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Enter password"
            secureTextEntry={!showPassword}
            rightIcon={showPassword ? 'eye' : 'eye-off'}
            onRightIconPress={() => setShowPassword((v) => !v)}
          />

          <PrimaryButton
            title={`Sign In as ${selectedRole}`}
            color={theme.accent}
            darkColor={theme.dark}
            loading={loading}
            onPress={handleSubmit}
            style={{ width: '100%', marginTop: 6 }}
          />

          {selectedRole === 'Admin' && (
            <View style={styles.footerRow}>
              <Text style={styles.footerLabel}>New school on BrightSprout?</Text>
              <TouchableOpacity style={styles.registerChip} onPress={onOpenRegister}>
                <Text style={styles.registerChipText}>Create a School Account</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default LoginScreen;

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  container: { padding: 20, paddingBottom: 36, maxWidth: 500, width: '100%', alignSelf: 'center' },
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
  roleIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: { fontSize: 26, fontWeight: '800', color: COLORS.ink, marginBottom: 4 },
  subtitle: { fontSize: 14, color: COLORS.muted, fontWeight: '600', textAlign: 'center', marginBottom: 18 },
  roleTabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 16,
    padding: 5,
    width: '100%',
    gap: 6,
    marginBottom: 12,
  },
  roleTab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    paddingVertical: 10,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: 'transparent',
  },
  roleTabText: { fontSize: 13, fontWeight: '800', color: COLORS.muted },
  helperBanner: {
    width: '100%',
    padding: 10,
    borderRadius: 14,
    marginBottom: 14,
  },
  helperText: { fontSize: 12, fontWeight: '700', textAlign: 'center' },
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
  registerChip: {
    backgroundColor: COLORS.indigoSoft,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 10,
  },
  registerChipText: { color: COLORS.indigoDark, fontSize: 12, fontWeight: '800' },
});
