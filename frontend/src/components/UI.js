import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  Image,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, ROLE_THEME } from '../theme';

export const useResponsive = () => {
  const { width } = useWindowDimensions();
  return {
    width,
    isDesktop: width >= 900,
    isTablet: width >= 640 && width < 900,
  };
};

const SIDEBAR_THEME = {
  Admin: {
    bg: '#2A2376',
    activeBg: 'rgba(255, 255, 255, 0.16)',
    border: 'rgba(255, 255, 255, 0.12)',
    title: 'Admin Control',
    sub: 'School Center',
  },
  Student: {
    bg: '#0C4A6E',
    activeBg: 'rgba(255, 255, 255, 0.18)',
    border: 'rgba(255, 255, 255, 0.14)',
    title: 'Student Portal',
    sub: 'Learning Zone',
  },
  Teacher: {
    bg: '#064E3B',
    activeBg: 'rgba(255, 255, 255, 0.18)',
    border: 'rgba(255, 255, 255, 0.14)',
    title: 'Teacher Hub',
    sub: 'Classroom Center',
  },
  SuperAdmin: {
    bg: '#1E1B4B',
    activeBg: 'rgba(167, 139, 250, 0.24)',
    border: 'rgba(255, 255, 255, 0.12)',
    title: 'SuperAdmin',
    sub: 'Platform Control',
  },
};

export const AppHeader = ({ schoolName, role, onLogout }) => {
  const theme = ROLE_THEME[role] || ROLE_THEME.Student;
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={[styles.headerBadge, { backgroundColor: theme.accent }]}>
          <Ionicons name={theme.icon} size={20} color="#FFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {schoolName || 'Study is Food'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            provided by Study is Food
          </Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <View style={[styles.rolePill, { backgroundColor: theme.soft }]}>
          <Text style={[styles.rolePillText, { color: theme.dark }]}>{role}</Text>
        </View>
        {onLogout && (
          <TouchableOpacity onPress={onLogout} style={styles.logoutIconBtn} accessibilityLabel="Logout">
            <Ionicons name="log-out-outline" size={20} color={COLORS.coralDark} />
          </TouchableOpacity>
        )}
      </View>
    </View>
  );
};

export const PortalShell = ({
  schoolName,
  role,
  userName,
  tabs,
  activeTab,
  onChangeTab,
  onLogout,
  children,
}) => {
  const { isDesktop } = useResponsive();
  const roleTheme = ROLE_THEME[role] || ROLE_THEME.Student;
  const sidebarTheme = SIDEBAR_THEME[role] || SIDEBAR_THEME.Admin;

  const mainTabs = tabs.filter((t) => t.key !== 'profile');
  const profileTab = tabs.find((t) => t.key === 'profile');
  const activeMeta = tabs.find((t) => t.key === activeTab);

  if (!isDesktop) {
    return (
      <SafeAreaView style={styles.safe}>
        <AppHeader schoolName={schoolName} role={role} onLogout={onLogout} />
        <View style={styles.mobileBody}>{children}</View>
        <BottomTabs tabs={tabs} activeTab={activeTab} onChange={onChangeTab} accent={roleTheme.accent} />
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.desktopShell}>
      <View style={[styles.sidebar, { backgroundColor: sidebarTheme.bg }]}>
        <View style={[styles.sidebarBrand, { borderBottomColor: sidebarTheme.border }]}>
          <Image
            source={require('../../assets/icon.png')}
            style={styles.sidebarLogo}
            resizeMode="cover"
          />
          <View style={{ flex: 1 }}>
            <Text style={styles.sidebarTitle} numberOfLines={1}>{sidebarTheme.title}</Text>
            <Text style={styles.sidebarSub} numberOfLines={1}>{schoolName || sidebarTheme.sub}</Text>
          </View>
        </View>

        <View style={styles.sidebarSection}>
          <Text style={styles.sidebarGroupLabel}>MANAGEMENT</Text>
          {mainTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => onChangeTab(tab.key)}
                activeOpacity={0.8}
                style={[styles.sidebarItem, active && { backgroundColor: sidebarTheme.activeBg }]}
              >
                <Ionicons
                  name={active ? tab.activeIcon || tab.icon : tab.icon}
                  size={19}
                  color={active ? '#FFFFFF' : 'rgba(255,255,255,0.72)'}
                />
                <Text style={[styles.sidebarItemText, active && styles.sidebarItemTextActive]}>
                  {tab.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        <View style={[styles.sidebarFooter, { borderTopColor: sidebarTheme.border }]}>
          <Text style={styles.sidebarGroupLabel}>ACCOUNT</Text>
          {profileTab && (
            <TouchableOpacity
              onPress={() => onChangeTab(profileTab.key)}
              activeOpacity={0.8}
              style={[
                styles.sidebarItem,
                activeTab === profileTab.key && { backgroundColor: sidebarTheme.activeBg },
              ]}
            >
              <Ionicons
                name={activeTab === profileTab.key ? profileTab.activeIcon || profileTab.icon : profileTab.icon}
                size={19}
                color={activeTab === profileTab.key ? '#FFFFFF' : 'rgba(255,255,255,0.72)'}
              />
              <Text
                style={[
                  styles.sidebarItemText,
                  activeTab === profileTab.key && styles.sidebarItemTextActive,
                ]}
              >
                {profileTab.label}
              </Text>
            </TouchableOpacity>
          )}

          {onLogout && (
            <TouchableOpacity onPress={onLogout} activeOpacity={0.8} style={styles.sidebarItem}>
              <Ionicons name="log-out-outline" size={19} color="#FCA5A5" />
              <Text style={[styles.sidebarItemText, { color: '#FECACA' }]}>Logout</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.desktopMain}>
        <View style={styles.desktopTopBar}>
          <View style={styles.desktopTopLeft}>
            <Text style={styles.desktopPageName} numberOfLines={1}>{activeMeta?.label || 'Dashboard'}</Text>
            <Text style={styles.desktopSchoolSub} numberOfLines={1}>
              {schoolName || 'Study is Food'} • provided by Study is Food
            </Text>
          </View>
          <View style={styles.desktopTopRight}>
            <View style={[styles.rolePill, { backgroundColor: roleTheme.soft }]}>
              <Text style={[styles.rolePillText, { color: roleTheme.dark }]} numberOfLines={1}>
                {userName ? `${userName} • ${role}` : role}
              </Text>
            </View>
          </View>
        </View>
        <View style={styles.desktopContentWrap}>{children}</View>
      </View>
    </View>
  );
};

export const PrimaryButton = ({
  title,
  onPress,
  color = COLORS.sky,
  darkColor = COLORS.skyDark,
  loading = false,
  disabled = false,
  icon,
  style,
}) => (
  <TouchableOpacity
    onPress={onPress}
    disabled={loading || disabled}
    activeOpacity={0.85}
    style={[
      styles.primaryBtn,
      { backgroundColor: color, borderBottomColor: darkColor, opacity: loading || disabled ? 0.7 : 1 },
      style,
    ]}
  >
    {loading ? (
      <ActivityIndicator color="#FFF" />
    ) : (
      <View style={styles.btnInner}>
        {icon && <Ionicons name={icon} size={18} color="#FFF" style={{ marginRight: 8 }} />}
        <Text style={styles.primaryBtnText}>{title}</Text>
      </View>
    )}
  </TouchableOpacity>
);

export const InputField = ({
  label,
  value,
  onChangeText,
  placeholder,
  secureTextEntry = false,
  keyboardType = 'default',
  error,
  rightIcon,
  onRightIconPress,
  multiline = false,
}) => (
  <View style={styles.fieldWrap}>
    {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
    <View style={[styles.inputBox, error ? styles.inputError : null, multiline ? { minHeight: 96, alignItems: 'flex-start' } : null]}>
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#94A3B8"
        secureTextEntry={secureTextEntry}
        keyboardType={keyboardType}
        autoCapitalize="none"
        multiline={multiline}
        style={[styles.input, multiline ? { textAlignVertical: 'top', paddingTop: 10 } : null]}
      />
      {rightIcon && (
        <TouchableOpacity onPress={onRightIconPress} style={{ padding: 6 }}>
          <Ionicons name={rightIcon} size={20} color={COLORS.muted} />
        </TouchableOpacity>
      )}
    </View>
    {error ? <Text style={styles.errorText}>{error}</Text> : null}
  </View>
);

export const SelectDropdown = ({
  label,
  placeholder = 'Select an option',
  options = [],
  selectedValue,
  onSelect,
  error,
  loading = false,
}) => {
  const [open, setOpen] = useState(false);
  const selectedItem = options.find((o) => String(o.value) === String(selectedValue));

  return (
    <View style={styles.fieldWrap}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TouchableOpacity
        onPress={() => setOpen(true)}
        style={[styles.selectTrigger, error ? styles.inputError : null]}
        activeOpacity={0.8}
      >
        <Text style={[styles.selectText, !selectedItem && { color: '#94A3B8' }]} numberOfLines={1}>
          {loading ? 'Loading...' : selectedItem ? selectedItem.label : placeholder}
        </Text>
        <Ionicons name="chevron-down" size={20} color={COLORS.muted} />
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select'}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={22} color={COLORS.ink} />
              </TouchableOpacity>
            </View>
            {options.length === 0 ? (
              <Text style={styles.emptyModalText}>No options available yet.</Text>
            ) : (
              <FlatList
                data={options}
                keyExtractor={(item) => String(item.value)}
                renderItem={({ item }) => {
                  const active = String(item.value) === String(selectedValue);
                  return (
                    <TouchableOpacity
                      style={[styles.optionRow, active && styles.optionRowActive]}
                      onPress={() => {
                        onSelect(item.value, item);
                        setOpen(false);
                      }}
                    >
                      <Text style={[styles.optionText, active && styles.optionTextActive]}>
                        {item.label}
                      </Text>
                      {active && <Ionicons name="checkmark-circle" size={20} color={COLORS.sky} />}
                    </TouchableOpacity>
                  );
                }}
              />
            )}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

export const StatCard = ({ title, value, subtitle, icon, accent, soft, style }) => {
  const { isDesktop } = useResponsive();
  return (
    <View style={[styles.statCard, isDesktop && styles.statCardDesktop, style]}>
      <View style={[styles.statIconWrap, { backgroundColor: soft }]}>
        <Ionicons name={icon} size={24} color={accent} />
      </View>
      <Text style={styles.statTitle}>{title}</Text>
      <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
      <Text style={styles.statSub}>{subtitle}</Text>
    </View>
  );
};

export const NoticeBoard = ({ notices, loading, canAdd = false, onAddPress }) => (
  <View style={styles.noticeSection}>
    <View style={styles.noticeHeaderRow}>
      <View style={styles.noticeTitleWrap}>
        <View style={styles.noticeIconBadge}>
          <Ionicons name="megaphone" size={18} color={COLORS.sunnyDark} />
        </View>
        <View>
          <Text style={styles.sectionTitle}>School Notice Board</Text>
          <Text style={styles.sectionSub}>Latest announcements &amp; updates</Text>
        </View>
      </View>
      {canAdd && (
        <TouchableOpacity style={styles.postNoticeBtn} onPress={onAddPress}>
          <Ionicons name="add" size={16} color="#FFF" />
          <Text style={styles.postNoticeText}>Post Notice</Text>
        </TouchableOpacity>
      )}
    </View>

    {loading ? (
      <View style={styles.noticeEmptyCard}>
        <ActivityIndicator color={COLORS.sky} />
      </View>
    ) : !Array.isArray(notices) || notices.length === 0 ? (
      <View style={styles.noticeEmptyCard}>
        <View style={[styles.noticeIconBadge, { width: 46, height: 46, borderRadius: 14 }]}>
          <Ionicons name="megaphone-outline" size={24} color={COLORS.sunny} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.emptyTitle}>No Notices Yet</Text>
          <Text style={styles.emptyCopy}>Everything is quiet right now! Check back later for updates.</Text>
        </View>
      </View>
    ) : (
      notices.map((n) => (
        <View key={n._id} style={styles.noticeCard}>
          <View style={styles.noticeCardTop}>
            <Text style={styles.noticeTitle}>{n.title}</Text>
            <Text style={styles.noticeDate}>
              {n.date ? String(n.date).substring(0, 10) : ''}
            </Text>
          </View>
          <Text style={styles.noticeDetails}>{n.details}</Text>
        </View>
      ))
    )}
  </View>
);

export const BottomTabs = ({ tabs, activeTab, onChange, accent = COLORS.sky }) => (
  <View style={styles.tabBar}>
    {tabs.map((tab) => {
      const active = activeTab === tab.key;
      return (
        <TouchableOpacity
          key={tab.key}
          onPress={() => onChange(tab.key)}
          style={styles.tabItem}
          activeOpacity={0.75}
        >
          <Ionicons
            name={active ? tab.activeIcon || tab.icon : tab.icon}
            size={22}
            color={active ? accent : COLORS.muted}
          />
          <Text style={[styles.tabLabel, active && { color: accent, fontWeight: '800' }]}>
            {tab.label}
          </Text>
        </TouchableOpacity>
      );
    })}
  </View>
);

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.bg },
  mobileBody: { flex: 1 },
  desktopShell: {
    flex: 1,
    flexDirection: 'row',
    backgroundColor: COLORS.bg,
  },
  sidebar: {
    width: 264,
    paddingHorizontal: 14,
    paddingVertical: 18,
    justifyContent: 'space-between',
  },
  sidebarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingBottom: 18,
    marginBottom: 16,
    borderBottomWidth: 1,
  },
  sidebarLogo: {
    width: 42,
    height: 42,
    borderRadius: 12,
  },
  sidebarTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: '#FFFFFF',
  },
  sidebarSub: {
    fontSize: 12,
    fontWeight: '600',
    color: 'rgba(255, 255, 255, 0.72)',
    marginTop: 2,
  },
  sidebarSection: {
    flex: 1,
  },
  sidebarGroupLabel: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 0.8,
    color: 'rgba(255, 255, 255, 0.55)',
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  sidebarItemText: {
    fontSize: 14,
    fontWeight: '700',
    color: 'rgba(255, 255, 255, 0.8)',
  },
  sidebarItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '800',
  },
  sidebarFooter: {
    paddingTop: 14,
    borderTopWidth: 1,
  },
  desktopMain: {
    flex: 1,
    minWidth: 0,
    backgroundColor: COLORS.bg,
  },
  desktopTopBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 28,
    paddingVertical: 14,
  },
  desktopTopLeft: {
    flex: 1,
    minWidth: 0,
    marginRight: 16,
  },
  desktopPageName: {
    fontSize: 18,
    fontWeight: '800',
    color: COLORS.ink,
  },
  desktopSchoolSub: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
    marginTop: 2,
  },
  desktopTopRight: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 0,
    gap: 10,
  },
  desktopContentWrap: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 2,
    borderBottomColor: COLORS.border,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 10,
    marginRight: 8,
  },
  headerBadge: {
    width: 40,
    height: 40,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
  },
  headerSub: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rolePill: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 999,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '800',
  },
  logoutIconBtn: {
    width: 36,
    height: 36,
    borderRadius: 12,
    backgroundColor: COLORS.coralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderBottomWidth: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '800',
  },
  fieldWrap: {
    marginBottom: 14,
    width: '100%',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '800',
    color: COLORS.inkSoft,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 12,
    minHeight: 48,
  },
  inputError: {
    borderColor: COLORS.coralDark,
  },
  input: {
    flex: 1,
    fontSize: 15,
    color: COLORS.ink,
    fontWeight: '600',
    paddingVertical: 10,
  },
  errorText: {
    color: COLORS.coralDark,
    fontSize: 12,
    fontWeight: '700',
    marginTop: 4,
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 2,
    borderColor: '#CBD5E1',
    borderRadius: 14,
    paddingHorizontal: 14,
    minHeight: 48,
  },
  selectText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    flex: 1,
    marginRight: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    maxHeight: '70%',
    width: '100%',
    maxWidth: 460,
    padding: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
  },
  emptyModalText: {
    textAlign: 'center',
    color: COLORS.muted,
    fontWeight: '600',
    paddingVertical: 20,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    paddingHorizontal: 12,
    borderRadius: 12,
    marginBottom: 4,
  },
  optionRowActive: {
    backgroundColor: COLORS.skySoft,
  },
  optionText: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  optionTextActive: {
    color: COLORS.skyDark,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 16,
    alignItems: 'center',
    width: '48%',
    marginBottom: 12,
  },
  statCardDesktop: {
    width: '23.8%',
  },
  statIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  statTitle: {
    fontSize: 11,
    fontWeight: '800',
    color: COLORS.muted,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: '800',
    marginBottom: 2,
  },
  statSub: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '600',
    textAlign: 'center',
  },
  noticeSection: {
    marginTop: 12,
  },
  noticeHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 8,
  },
  noticeTitleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    flex: 1,
  },
  noticeIconBadge: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: COLORS.sunnySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '800',
    color: COLORS.ink,
  },
  sectionSub: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '600',
  },
  postNoticeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.sky,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
  },
  postNoticeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '800',
  },
  noticeEmptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 18,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
    marginBottom: 2,
  },
  emptyCopy: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '600',
  },
  noticeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 2,
    borderColor: COLORS.border,
    padding: 14,
    marginBottom: 10,
  },
  noticeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: '800',
    color: COLORS.ink,
    flex: 1,
  },
  noticeDate: {
    fontSize: 12,
    fontWeight: '700',
    color: COLORS.skyDark,
  },
  noticeDetails: {
    fontSize: 13,
    color: COLORS.inkSoft,
    fontWeight: '600',
    lineHeight: 19,
  },
  tabBar: {
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderTopWidth: 2,
    borderTopColor: COLORS.border,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '700',
    color: COLORS.muted,
  },
});
