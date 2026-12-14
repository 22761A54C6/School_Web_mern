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
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { COLORS, ROLE_THEME } from '../theme';

export const AppHeader = ({ schoolName, role, userName, onLogout }) => {
  const theme = ROLE_THEME[role] || ROLE_THEME.Student;
  return (
    <View style={styles.header}>
      <View style={styles.headerLeft}>
        <View style={[styles.headerBadge, { backgroundColor: theme.accent }]}>
          <Ionicons name={theme.icon} size={20} color="#FFF" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.headerTitle} numberOfLines={1}>
            {schoolName || 'BrightSprout Academy'}
          </Text>
          <Text style={styles.headerSub} numberOfLines={1}>
            provided by BrightSprout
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

export const StatCard = ({ title, value, subtitle, icon, accent, soft }) => (
  <View style={styles.statCard}>
    <View style={[styles.statIconWrap, { backgroundColor: soft }]}>
      <Ionicons name={icon} size={24} color={accent} />
    </View>
    <Text style={styles.statTitle}>{title}</Text>
    <Text style={[styles.statValue, { color: accent }]}>{value}</Text>
    <Text style={styles.statSub}>{subtitle}</Text>
  </View>
);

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
    paddingHorizontal: 10,
    paddingVertical: 5,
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
    padding: 20,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    maxHeight: '70%',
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
