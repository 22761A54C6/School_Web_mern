import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { useAuth } from '../../context/AuthContext';
import { COLORS, ROLE_THEME } from '../../theme';
import { InputField, PrimaryButton, SelectDropdown } from '../../components/UI';
import AuthShell from '../../components/AuthShell';

const ROLE_SCREEN_CONFIG = {
  Student: {
    panelBg: '#0B1930',
    eyebrow: 'ACADEMIC PORTAL · STUDENTS',
    badgeLabel: 'STUDENT PORTAL',
    headline: 'Track attendance, grades & daily campus updates.',
    summary: 'Sign in with your school-issued Roll Number to monitor subjects, attendance, and announcements.',
    highlights: [
      {
        icon: 'checkmark-circle-outline',
        title: 'Real-Time Attendance',
        desc: 'Track subject attendance percentages and daily session records.',
      },
      {
        icon: 'trophy-outline',
        title: 'Exam Marks & Transcripts',
        desc: 'Review published scores across every enrolled curriculum subject.',
      },
      {
        icon: 'megaphone-outline',
        title: 'Notices & Support Desk',
        desc: 'Stay updated on campus announcements and contact administration.',
      },
    ],
    securityNote: 'Student sessions use institution-isolated JWT authentication.',
    title: 'Student Sign In',
    subtitle: 'Select your institution and enter your assigned Roll Number.',
    ctaLabel: 'Sign In to Student Portal',
    footerNotice: 'Student credentials are issued by your School Administrator.',
    otherRoles: ['Teacher', 'Admin'],
  },
  Teacher: {
    panelBg: '#082423',
    eyebrow: 'FACULTY CONSOLE · EDUCATORS',
    badgeLabel: 'FACULTY CONSOLE',
    headline: 'Manage class rosters, attendance & student grading.',
    summary: 'Sign in with your institutional faculty email to record daily attendance and publish exam scores.',
    highlights: [
      {
        icon: 'calendar-outline',
        title: 'Daily Attendance Marking',
        desc: 'Record Present or Absent status for students in your assigned class.',
      },
      {
        icon: 'stats-chart-outline',
        title: 'Subject Assessments',
        desc: 'Enter and update exam marks for your taught curriculum subject.',
      },
      {
        icon: 'chatbox-ellipses-outline',
        title: 'Administration Messaging',
        desc: 'Coordinate classroom feedback and notices directly with leadership.',
      },
    ],
    securityNote: 'Faculty workspaces are scoped strictly to assigned classes and subjects.',
    title: 'Faculty Sign In',
    subtitle: 'Access your class roster, attendance register, and grading console.',
    ctaLabel: 'Sign In to Faculty Console',
    footerNotice: 'Faculty logins are provisioned by your School Administrator.',
    otherRoles: ['Student', 'Admin'],
  },
  Admin: {
    panelBg: '#121536',
    eyebrow: 'INSTITUTION CONTROL · ADMINISTRATION',
    badgeLabel: 'INSTITUTION ADMINISTRATION',
    headline: 'Complete oversight for multi-campus school leadership.',
    summary: 'Manage classes, subjects, teacher/student accounts, and institutional notices from one control center.',
    highlights: [
      {
        icon: 'layers-outline',
        title: 'Academic Configuration',
        desc: 'Create classes, curriculum subjects, and session targets across terms.',
      },
      {
        icon: 'people-outline',
        title: 'Faculty & Student Provisioning',
        desc: 'Issue verified teacher emails and student roll numbers securely.',
      },
      {
        icon: 'shield-checkmark-outline',
        title: 'Announcements & Grievances',
        desc: 'Publish campus-wide notices and resolve student or faculty feedback.',
      },
    ],
    securityNote: 'Protected by 7-day JWT session tokens and school-level isolation.',
    title: 'Admin Sign In',
    subtitle: 'Sign in with your approved institutional administrator credentials.',
    ctaLabel: 'Sign In as Admin',
    footerNotice: null,
    otherRoles: ['Student', 'Teacher'],
  },
  SuperAdmin: {
    panelBg: '#090D16',
    eyebrow: 'PLATFORM GOVERNANCE · OPERATOR',
    badgeLabel: 'PLATFORM OPERATOR',
    headline: 'Centralized control across all registered institutions.',
    summary: 'Monitor platform tenants, verify new school registrations, and audit system-wide feedback.',
    highlights: [
      {
        icon: 'business-outline',
        title: 'Institution Directory',
        desc: 'Inspect onboarded schools, enrollment totals, and administrator details.',
      },
      {
        icon: 'checkmark-done-outline',
        title: 'Registration Approvals',
        desc: 'Approve or reject incoming school registration applications with reasons.',
      },
      {
        icon: 'analytics-outline',
        title: 'Platform-Wide Oversight',
        desc: 'Audit users, notices, and escalated complaints across every campus.',
      },
    ],
    securityNote: 'Restricted platform operator environment protected by JWT verification.',
    title: 'Operator Sign In',
    subtitle: 'Authenticate with Study is Food SuperAdmin credentials.',
    ctaLabel: 'Sign In as SuperAdmin',
    footerNotice: null,
    otherRoles: ['Admin'],
  },
};

const RoleLoginView = ({
  role,
  initialSchoolId = '',
  onBackHome,
  onSwitchRole,
  onOpenRegister,
}) => {
  const { loginUser, registerSuperAdmin } = useAuth();
  const [superAdminMode, setSuperAdminMode] = useState('login');
  const [superAdminName, setSuperAdminName] = useState('');
  const [schools, setSchools] = useState([]);
  const [schoolsLoading, setSchoolsLoading] = useState(role !== 'SuperAdmin');
  const [selectedSchool, setSelectedSchool] = useState(initialSchoolId || '');

  const [rollNum, setRollNum] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    setErrorMsg('');
    setPassword('');
    setSuperAdminMode('login');
  }, [role]);

  useEffect(() => {
    if (initialSchoolId) {
      setSelectedSchool(initialSchoolId);
    }
  }, [initialSchoolId]);

  useEffect(() => {
    if (role === 'SuperAdmin') {
      setSchoolsLoading(false);
      return;
    }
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
  }, [role]);

  const handleSubmit = async () => {
    setErrorMsg('');

    if (role !== 'SuperAdmin' && schools.length > 0 && !selectedSchool) {
      setErrorMsg('Please select your institution.');
      return;
    }

    if (role === 'Student') {
      if (!rollNum.trim() || !password) {
        setErrorMsg('Please enter your roll number and password.');
        return;
      }
    } else if (role === 'SuperAdmin' && superAdminMode === 'register') {
      if (!superAdminName.trim() || !email.trim() || !password) {
        setErrorMsg('Please enter your full name, email, and password.');
        return;
      }
    } else {
      if (!email.trim() || !password) {
        setErrorMsg('Please enter your email address and password.');
        return;
      }
    }

    setLoading(true);
    try {
      if (role === 'SuperAdmin' && superAdminMode === 'register') {
        const res = await registerSuperAdmin({
          name: superAdminName.trim(),
          email: email.trim(),
          password,
        });
        if (!res.ok) {
          setErrorMsg(res.message || 'SuperAdmin registration failed');
        }
        return;
      }

      const payload =
        role === 'Student'
          ? {
              rollNum: rollNum.trim().toUpperCase(),
              password,
              ...(selectedSchool ? { schoolId: selectedSchool } : {}),
            }
          : role === 'SuperAdmin'
            ? {
                email: email.trim(),
                password,
              }
            : {
                email: email.trim(),
                password,
                ...(selectedSchool ? { schoolId: selectedSchool } : {}),
              };

      const res = await loginUser(role, payload);
      if (!res.ok) {
        setErrorMsg(res.message || 'Invalid credentials');
      }
    } catch (err) {
      setErrorMsg('Could not reach server. Make sure backend is running on port 5000.');
    } finally {
      setLoading(false);
    }
  };

  const theme = ROLE_THEME[role] || ROLE_THEME.Student;
  const cfg = ROLE_SCREEN_CONFIG[role] || ROLE_SCREEN_CONFIG.Student;
  const schoolOptions = schools.map((s) => ({ label: s.schoolName, value: s._id }));
  const isSuperAdminRegister = role === 'SuperAdmin' && superAdminMode === 'register';

  return (
    <AuthShell
      badgeLabel={cfg.eyebrow}
      headline={cfg.headline}
      summary={cfg.summary}
      highlights={cfg.highlights}
      securityNote={cfg.securityNote}
      accentColor={theme.accent}
      panelBg={cfg.panelBg}
      onBackHome={onBackHome}
    >
      <View style={[styles.accentStrip, { backgroundColor: theme.accent }]} />

      <View style={styles.formHeader}>
        <View style={[styles.roleBadge, { backgroundColor: theme.soft }]}>
          <Ionicons name={theme.icon} size={14} color={theme.dark} />
          <Text style={[styles.roleBadgeText, { color: theme.dark }]}>{cfg.badgeLabel}</Text>
        </View>

        <Text style={styles.title}>
          {isSuperAdminRegister ? 'Register SuperAdmin' : cfg.title}
        </Text>
        <Text style={styles.subtitle}>
          {isSuperAdminRegister
            ? 'Create a Study is Food platform operator account.'
            : cfg.subtitle}
        </Text>
      </View>

      {errorMsg ? (
        <View style={styles.errorBanner}>
          <Ionicons name="alert-circle" size={17} color={COLORS.coralDark} />
          <Text style={styles.errorBannerText}>{errorMsg}</Text>
        </View>
      ) : null}

      {role !== 'SuperAdmin' && (
        <SelectDropdown
          label="Institution"
          placeholder={
            schools.length === 0 && !schoolsLoading
              ? 'No institutions registered yet'
              : 'Select your institution'
          }
          options={schoolOptions}
          selectedValue={selectedSchool}
          loading={schoolsLoading}
          onSelect={(val) => {
            setSelectedSchool(val);
            setErrorMsg('');
          }}
        />
      )}

      {isSuperAdminRegister && (
        <InputField
          label="Operator Full Name"
          value={superAdminName}
          onChangeText={setSuperAdminName}
          placeholder="Enter full name"
        />
      )}

      {role === 'Student' ? (
        <InputField
          label="Student Roll Number"
          value={rollNum}
          onChangeText={setRollNum}
          placeholder="Enter roll number"
        />
      ) : (
        <InputField
          label={role === 'Admin' ? 'Administrator Email Address' : role === 'Teacher' ? 'Faculty Email Address' : 'Operator Email Address'}
          value={email}
          onChangeText={setEmail}
          placeholder="name@institution.edu"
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
        title={isSuperAdminRegister ? 'Register SuperAdmin' : cfg.ctaLabel}
        color={theme.accent}
        darkColor={theme.dark}
        loading={loading}
        onPress={handleSubmit}
        style={{ width: '100%', marginTop: 4 }}
      />

      {cfg.footerNotice && (
        <View style={styles.footerInfoRow}>
          <Ionicons name="lock-closed-outline" size={14} color={COLORS.muted} />
          <Text style={styles.footerInfoText}>{cfg.footerNotice}</Text>
        </View>
      )}

      {role === 'Admin' && (
        <View style={styles.footerActionRow}>
          <Text style={styles.footerLabel}>New institution on Study is Food?</Text>
          <TouchableOpacity style={styles.inlineActionBtn} onPress={onOpenRegister}>
            <Text style={styles.inlineActionText}>Register School</Text>
            <Ionicons name="arrow-forward" size={13} color={COLORS.indigo} />
          </TouchableOpacity>
        </View>
      )}

      {role === 'SuperAdmin' && (
        <View style={styles.footerActionRow}>
          <Text style={styles.footerLabel}>
            {superAdminMode === 'login'
              ? 'Need another operator account?'
              : 'Already have an operator account?'}
          </Text>
          <TouchableOpacity
            style={styles.inlineActionBtn}
            onPress={() => {
              setSuperAdminMode((m) => (m === 'login' ? 'register' : 'login'));
              setErrorMsg('');
            }}
          >
            <Text style={styles.inlineActionText}>
              {superAdminMode === 'login' ? 'Register SuperAdmin' : 'Sign In'}
            </Text>
          </TouchableOpacity>
        </View>
      )}

      <View style={styles.dividerRow}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OTHER PORTALS</Text>
        <View style={styles.dividerLine} />
      </View>

      <View style={styles.switchPortalRow}>
        {cfg.otherRoles.map((targetRole) => {
          const targetTheme = ROLE_THEME[targetRole] || ROLE_THEME.Student;
          return (
            <TouchableOpacity
              key={targetRole}
              style={styles.switchPortalChip}
              onPress={() => onSwitchRole && onSwitchRole(targetRole)}
              activeOpacity={0.8}
            >
              <Ionicons name={targetTheme.icon} size={14} color={targetTheme.dark} />
              <Text style={styles.switchPortalText}>{targetRole} Sign In</Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {role === 'Admin' && (
        <TouchableOpacity
          style={styles.superAdminBtn}
          onPress={() => onSwitchRole && onSwitchRole('SuperAdmin')}
          activeOpacity={0.8}
        >
          <Ionicons name="layers-outline" size={15} color={COLORS.indigo} />
          <Text style={styles.superAdminBtnText}>Platform Operator (SuperAdmin)</Text>
        </TouchableOpacity>
      )}
    </AuthShell>
  );
};

export const StudentLoginScreen = (props) => <RoleLoginView {...props} role="Student" />;
export const TeacherLoginScreen = (props) => <RoleLoginView {...props} role="Teacher" />;
export const AdminLoginScreen = (props) => <RoleLoginView {...props} role="Admin" />;
export const SuperAdminLoginScreen = (props) => <RoleLoginView {...props} role="SuperAdmin" />;

const LoginScreen = ({ initialRole = 'Student', ...props }) => (
  <RoleLoginView {...props} role={initialRole} />
);

export default LoginScreen;

const styles = StyleSheet.create({
  accentStrip: {
    width: 36,
    height: 4,
    borderRadius: 999,
    marginBottom: 14,
  },
  formHeader: {
    marginBottom: 18,
  },
  roleBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
    marginBottom: 10,
  },
  roleBadgeText: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.6,
  },
  title: {
    fontSize: 23,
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
  footerInfoRow: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  footerInfoText: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'center',
  },
  footerActionRow: {
    marginTop: 14,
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
  inlineActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.indigoSoft,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 6,
  },
  inlineActionText: {
    color: COLORS.indigoDark,
    fontSize: 12.5,
    fontWeight: '600',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 18,
    marginBottom: 12,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: COLORS.border,
  },
  dividerText: {
    fontSize: 10,
    fontWeight: '700',
    color: COLORS.muted,
    letterSpacing: 0.7,
  },
  switchPortalRow: {
    flexDirection: 'row',
    gap: 8,
  },
  switchPortalChip: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 10,
  },
  switchPortalText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  superAdminBtn: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: COLORS.indigoSoft,
    borderWidth: 1,
    borderColor: '#C7D2FE',
    borderRadius: 8,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  superAdminBtnText: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.indigoDark,
  },
});
