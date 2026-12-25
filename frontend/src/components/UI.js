import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Modal,
  FlatList,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  Image,
  useWindowDimensions,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CARD_SHADOW, COLORS, ROLE_THEME } from '../theme';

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
    bg: '#0F172A',
    activeBg: 'rgba(99, 102, 241, 0.22)',
    activeAccent: '#818CF8',
    border: 'rgba(255, 255, 255, 0.08)',
    title: 'Admin',
    sub: 'Institution Management',
  },
  Student: {
    bg: '#0F172A',
    activeBg: 'rgba(37, 99, 235, 0.22)',
    activeAccent: '#60A5FA',
    border: 'rgba(255, 255, 255, 0.08)',
    title: 'Student Portal',
    sub: 'Academic Workspace',
  },
  Teacher: {
    bg: '#0F172A',
    activeBg: 'rgba(13, 148, 136, 0.22)',
    activeAccent: '#2DD4BF',
    border: 'rgba(255, 255, 255, 0.08)',
    title: 'Faculty Console',
    sub: 'Classroom Operations',
  },
  SuperAdmin: {
    bg: '#090D16',
    activeBg: 'rgba(148, 163, 184, 0.18)',
    activeAccent: '#E2E8F0',
    border: 'rgba(255, 255, 255, 0.08)',
    title: 'SuperAdmin',
    sub: 'Platform Governance',
  },
};

export const AppHeader = ({ schoolName, role, onLogout }) => {
  const theme = ROLE_THEME[role] || ROLE_THEME.Student;
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={[styles.headerBadge, { backgroundColor: theme.soft, borderColor: COLORS.border }]}>
          <Ionicons name={theme.icon} size={18} color={theme.dark} />
        </View>
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {schoolName || 'Study is Food'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            Study is Food Platform
          </Text>
        </View>
      </View>
      <View style={styles.headerRight}>
        <View style={[styles.rolePill, { backgroundColor: theme.soft }]}>
          <Text style={[styles.rolePillText, { color: theme.dark }]}>{role}</Text>
        </View>
        {onLogout && (
          <TouchableOpacity onPress={onLogout} style={styles.logoutIconBtn} accessibilityLabel="Logout">
            <Ionicons name="log-out-outline" size={18} color={COLORS.coralDark} />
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
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text style={styles.sidebarTitle} numberOfLines={1}>{sidebarTheme.title}</Text>
            <Text style={styles.sidebarSub} numberOfLines={1}>{schoolName || sidebarTheme.sub}</Text>
          </View>
        </View>

        <View style={styles.sidebarSection}>
          <Text style={styles.sidebarGroupLabel}>WORKSPACE</Text>
          {mainTabs.map((tab) => {
            const active = activeTab === tab.key;
            return (
              <TouchableOpacity
                key={tab.key}
                onPress={() => onChangeTab(tab.key)}
                activeOpacity={0.8}
                style={[
                  styles.sidebarItem,
                  active && {
                    backgroundColor: sidebarTheme.activeBg,
                    borderLeftColor: sidebarTheme.activeAccent,
                  },
                ]}
              >
                <Ionicons
                  name={active ? tab.activeIcon || tab.icon : tab.icon}
                  size={18}
                  color={active ? '#FFFFFF' : '#94A3B8'}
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
                activeTab === profileTab.key && {
                  backgroundColor: sidebarTheme.activeBg,
                  borderLeftColor: sidebarTheme.activeAccent,
                },
              ]}
            >
              <Ionicons
                name={activeTab === profileTab.key ? profileTab.activeIcon || profileTab.icon : profileTab.icon}
                size={18}
                color={activeTab === profileTab.key ? '#FFFFFF' : '#94A3B8'}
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
              <Ionicons name="log-out-outline" size={18} color="#F87171" />
              <Text style={[styles.sidebarItemText, { color: '#FCA5A5' }]}>Sign Out</Text>
            </TouchableOpacity>
          )}
        </View>
      </View>

      <View style={styles.desktopMain}>
        <View style={styles.desktopTopBar}>
          <View style={styles.desktopTopLeft}>
            <Text style={styles.desktopPageName} numberOfLines={1}>{activeMeta?.label || 'Dashboard'}</Text>
            <Text style={styles.desktopSchoolSub} numberOfLines={1}>
              {schoolName || 'Study is Food'} • Enterprise Campus Portal
            </Text>
          </View>
          <View style={styles.desktopTopRight}>
            <View style={[styles.rolePill, { backgroundColor: roleTheme.soft }]}>
              <Text style={[styles.rolePillText, { color: roleTheme.dark }]} numberOfLines={1}>
                {userName ? `${userName} · ${role}` : role}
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
  color = COLORS.indigo,
  darkColor,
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
      { backgroundColor: color, opacity: loading || disabled ? 0.65 : 1 },
      style,
    ]}
  >
    {loading ? (
      <ActivityIndicator color="#FFF" />
    ) : (
      <View style={styles.btnInner}>
        {icon && <Ionicons name={icon} size={17} color="#FFF" style={{ marginRight: 8 }} />}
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
    <View style={[styles.inputBox, error ? styles.inputError : null, multiline ? { minHeight: 92, alignItems: 'flex-start' } : null]}>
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
          <Ionicons name={rightIcon} size={18} color={COLORS.muted} />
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
        <Ionicons name="chevron-down" size={18} color={COLORS.muted} />
      </TouchableOpacity>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setOpen(false)}>
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select'}</Text>
              <TouchableOpacity onPress={() => setOpen(false)}>
                <Ionicons name="close" size={20} color={COLORS.ink} />
              </TouchableOpacity>
            </View>
            {options.length === 0 ? (
              <Text style={styles.emptyModalText}>No options available.</Text>
            ) : (
              <FlatList
                data={options}
                showsVerticalScrollIndicator={false}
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
                      {active && <Ionicons name="checkmark" size={18} color={COLORS.sky} />}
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
      <View style={styles.statTopRow}>
        <Text style={styles.statTitle}>{title}</Text>
        <View style={[styles.statIconWrap, { backgroundColor: soft }]}>
          <Ionicons name={icon} size={18} color={accent} />
        </View>
      </View>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statSub}>{subtitle}</Text>
    </View>
  );
};

export const NoticeBoard = ({ notices, loading, canAdd = false, onAddPress }) => (
  <View style={styles.noticeSection}>
    <View style={styles.noticeHeaderRow}>
      <View style={styles.noticeTitleWrap}>
        <View style={styles.noticeIconBadge}>
          <Ionicons name="notifications-outline" size={18} color={COLORS.indigo} />
        </View>
        <View>
          <Text style={styles.sectionTitle}>Announcements &amp; Notices</Text>
          <Text style={styles.sectionSub}>Official updates from administration</Text>
        </View>
      </View>
      {canAdd && (
        <TouchableOpacity style={styles.postNoticeBtn} onPress={onAddPress}>
          <Ionicons name="add" size={16} color="#FFF" />
          <Text style={styles.postNoticeText}>New Notice</Text>
        </TouchableOpacity>
      )}
    </View>

    {loading ? (
      <View style={styles.noticeEmptyCard}>
        <ActivityIndicator color={COLORS.indigo} />
      </View>
    ) : !Array.isArray(notices) || notices.length === 0 ? (
      <View style={styles.noticeEmptyCard}>
        <View style={[styles.noticeIconBadge, { width: 40, height: 40, borderRadius: 10 }]}>
          <Ionicons name="document-text-outline" size={20} color={COLORS.muted} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.emptyTitle}>No notices published</Text>
          <Text style={styles.emptyCopy}>There are no active announcements at this time.</Text>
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

const BANNER_THEMES = {
  info: { bg: COLORS.indigoSoft, border: '#C7D2FE', text: COLORS.indigoDark, icon: 'information-circle' },
  success: { bg: COLORS.mintSoft, border: '#99F6E4', text: COLORS.mintDark, icon: 'checkmark-circle' },
  error: { bg: COLORS.coralSoft, border: '#FECACA', text: COLORS.coralDark, icon: 'alert-circle' },
  warning: { bg: COLORS.sunnySoft, border: '#FDE68A', text: COLORS.sunnyDark, icon: 'warning' },
};

export const StatusBanner = ({ message, variant = 'info', onDismiss, style }) => {
  if (!message) return null;
  const cfg = BANNER_THEMES[variant] || BANNER_THEMES.info;
  return (
    <View style={[styles.statusBanner, { backgroundColor: cfg.bg, borderColor: cfg.border }, style]}>
      <Ionicons name={cfg.icon} size={17} color={cfg.text} />
      <Text style={[styles.statusBannerText, { color: cfg.text }]}>{message}</Text>
      {onDismiss && (
        <TouchableOpacity onPress={onDismiss} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
          <Ionicons name="close" size={16} color={cfg.text} />
        </TouchableOpacity>
      )}
    </View>
  );
};

export const FormCardHeader = ({ icon, color, soft, title, subtitle }) => (
  <View style={styles.formHeader}>
    <View style={[styles.formHeaderIcon, { backgroundColor: soft }]}>
      <Ionicons name={icon} size={18} color={color} />
    </View>
    <View style={{ flex: 1 }}>
      <Text style={styles.formHeaderTitle}>{title}</Text>
      {subtitle ? <Text style={styles.formHeaderSub}>{subtitle}</Text> : null}
    </View>
  </View>
);

export const DirectoryPanel = ({ title, count, emptyText, rightSlot = null, children }) => (
  <View style={styles.dirPanelCard}>
    <View style={styles.dirPanelHeader}>
      <View style={styles.dirPanelTitleRow}>
        <Text style={styles.dirPanelTitle}>{title}</Text>
        <View style={styles.dirPanelBadge}>
          <Text style={styles.dirPanelBadgeText}>{count}</Text>
        </View>
      </View>
      {rightSlot}
    </View>
    {count === 0 ? (
      <View style={styles.dirPanelEmpty}>
        <Text style={styles.dirEmptyText}>{emptyText}</Text>
      </View>
    ) : (
      <View>{children}</View>
    )}
  </View>
);

export const SearchField = ({ value, onChangeText, placeholder = 'Search...' }) => (
  <View style={styles.searchWrap}>
    <Ionicons name="search-outline" size={16} color={COLORS.muted} />
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      style={styles.searchInput}
      autoCapitalize="none"
    />
    {value ? (
      <TouchableOpacity onPress={() => onChangeText('')}>
        <Ionicons name="close-circle" size={16} color={COLORS.muted} />
      </TouchableOpacity>
    ) : null}
  </View>
);

export const ConfirmModal = ({
  visible,
  title = 'Confirm Action',
  message = 'Are you sure you want to proceed?',
  confirmLabel = 'Delete',
  confirmColor = COLORS.coralDark,
  loading = false,
  onCancel,
  onConfirm,
}) => (
  <Modal visible={Boolean(visible)} transparent animationType="fade" onRequestClose={onCancel}>
    <View style={styles.modalBackdrop}>
      <View style={styles.confirmCard}>
        <View style={styles.confirmHeader}>
          <View style={styles.confirmIcon}>
            <Ionicons name="alert-circle-outline" size={20} color={confirmColor} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.confirmTitle}>{title}</Text>
            <Text style={styles.confirmMessage}>{message}</Text>
          </View>
        </View>
        <View style={styles.confirmActions}>
          <TouchableOpacity
            style={styles.confirmCancelBtn}
            onPress={onCancel}
            disabled={loading}
          >
            <Text style={styles.confirmCancelText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.confirmOkBtn, { backgroundColor: confirmColor, opacity: loading ? 0.65 : 1 }]}
            onPress={onConfirm}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator size="small" color="#FFF" />
            ) : (
              <Text style={styles.confirmOkText}>{confirmLabel}</Text>
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  </Modal>
);

export const BottomTabs = ({ tabs, activeTab, onChange, accent = COLORS.indigo }) => (
  <View style={styles.tabBar}>
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.tabBarScroll}
    >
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
              size={20}
              color={active ? accent : COLORS.muted}
            />
            <Text
              numberOfLines={1}
              style={[styles.tabLabel, active && { color: accent, fontWeight: '700' }]}
            >
              {tab.label}
            </Text>
          </TouchableOpacity>
        );
      })}
    </ScrollView>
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
    width: 256,
    paddingHorizontal: 14,
    paddingVertical: 18,
    justifyContent: 'space-between',
    borderRightWidth: 1,
    borderRightColor: '#1E293B',
  },
  sidebarBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingBottom: 16,
    marginBottom: 16,
    borderBottomWidth: 1,
  },
  sidebarLogo: {
    width: 38,
    height: 38,
    borderRadius: 9,
  },
  sidebarTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: '#FFFFFF',
    letterSpacing: -0.2,
  },
  sidebarSub: {
    fontSize: 12,
    fontWeight: '500',
    color: '#94A3B8',
    marginTop: 1,
  },
  sidebarSection: {
    flex: 1,
  },
  sidebarGroupLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.8,
    color: '#64748B',
    marginBottom: 8,
    paddingHorizontal: 10,
  },
  sidebarItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    borderLeftWidth: 3,
    borderLeftColor: 'transparent',
    marginBottom: 3,
  },
  sidebarItemText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#CBD5E1',
  },
  sidebarItemTextActive: {
    color: '#FFFFFF',
    fontWeight: '600',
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
    borderBottomWidth: 1,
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
    fontSize: 17,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.2,
  },
  desktopSchoolSub: {
    fontSize: 12,
    fontWeight: '500',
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
    borderBottomWidth: 1,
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
    width: 36,
    height: 36,
    borderRadius: 9,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  headerSub: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.muted,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rolePill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  rolePillText: {
    fontSize: 12,
    fontWeight: '600',
  },
  logoutIconBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: COLORS.coralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryBtn: {
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 18,
    minHeight: 44,
    alignItems: 'center',
    justifyContent: 'center',
  },
  btnInner: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  primaryBtnText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '600',
  },
  fieldWrap: {
    marginBottom: 14,
    width: '100%',
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkSoft,
    marginBottom: 6,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  inputError: {
    borderColor: COLORS.coral,
  },
  input: {
    flex: 1,
    fontSize: 14,
    color: COLORS.ink,
    fontWeight: '500',
    paddingVertical: 10,
  },
  errorText: {
    color: COLORS.coralDark,
    fontSize: 12,
    fontWeight: '600',
    marginTop: 4,
  },
  selectTrigger: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 10,
    paddingHorizontal: 12,
    minHeight: 44,
  },
  selectText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.ink,
    flex: 1,
    marginRight: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    maxHeight: '70%',
    width: '100%',
    maxWidth: 440,
    padding: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
    paddingBottom: 10,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  modalTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
  },
  emptyModalText: {
    textAlign: 'center',
    color: COLORS.muted,
    fontWeight: '500',
    paddingVertical: 20,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 11,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginBottom: 2,
  },
  optionRowActive: {
    backgroundColor: COLORS.skySoft,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500',
    color: COLORS.ink,
  },
  optionTextActive: {
    color: COLORS.skyDark,
    fontWeight: '600',
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    width: '48%',
    marginBottom: 12,
    ...CARD_SHADOW,
  },
  statCardDesktop: {
    width: '23.8%',
  },
  statTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statIconWrap: {
    width: 34,
    height: 34,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  statTitle: {
    fontSize: 12,
    fontWeight: '600',
    color: COLORS.muted,
    flex: 1,
    marginRight: 8,
  },
  statValue: {
    fontSize: 26,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.5,
    marginBottom: 2,
  },
  statSub: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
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
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: COLORS.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: COLORS.ink,
  },
  sectionSub: {
    fontSize: 12,
    color: COLORS.muted,
    fontWeight: '500',
  },
  postNoticeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: COLORS.indigo,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  postNoticeText: {
    color: '#FFF',
    fontSize: 12,
    fontWeight: '600',
  },
  noticeEmptyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    ...CARD_SHADOW,
  },
  emptyTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: COLORS.ink,
    marginBottom: 2,
  },
  emptyCopy: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: '500',
  },
  noticeCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 16,
    marginBottom: 10,
    ...CARD_SHADOW,
  },
  noticeCardTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  noticeTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    flex: 1,
  },
  noticeDate: {
    fontSize: 12,
    fontWeight: '500',
    color: COLORS.muted,
  },
  noticeDetails: {
    fontSize: 13,
    color: COLORS.inkSoft,
    fontWeight: '400',
    lineHeight: 20,
  },
  tabBar: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: COLORS.border,
  },
  tabBarScroll: {
    flexDirection: 'row',
    flexGrow: 1,
    paddingVertical: 8,
    paddingHorizontal: 6,
  },
  tabItem: {
    minWidth: 74,
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 8,
    gap: 2,
  },
  tabLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.muted,
  },
  statusBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 9,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  statusBannerText: {
    flex: 1,
    fontSize: 12.5,
    fontWeight: '600',
    lineHeight: 18,
  },
  formHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    paddingBottom: 14,
    marginBottom: 14,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  formHeaderIcon: {
    width: 36,
    height: 36,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
  },
  formHeaderTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  formHeaderSub: { fontSize: 12, color: COLORS.muted, marginTop: 2, lineHeight: 17 },
  dirPanelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  dirPanelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  dirPanelTitleRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  dirPanelTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.ink },
  dirPanelBadge: {
    backgroundColor: '#E2E8F0',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  dirPanelBadgeText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
  dirPanelEmpty: { padding: 28, alignItems: 'center' },
  dirEmptyText: { fontSize: 13, fontWeight: '500', color: COLORS.muted, textAlign: 'center' },
  searchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: COLORS.ink,
    paddingVertical: 2,
  },
  confirmCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    ...CARD_SHADOW,
  },
  confirmHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 18,
  },
  confirmIcon: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: COLORS.coralSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  confirmTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
  confirmMessage: { fontSize: 13, color: COLORS.muted, lineHeight: 19 },
  confirmActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 10 },
  confirmCancelBtn: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 9,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  confirmCancelText: { fontSize: 13, fontWeight: '600', color: COLORS.inkSoft },
  confirmOkBtn: {
    paddingHorizontal: 18,
    paddingVertical: 10,
    borderRadius: 9,
    minWidth: 92,
    alignItems: 'center',
  },
  confirmOkText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});
