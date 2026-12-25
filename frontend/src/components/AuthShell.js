import React from 'react';
import { ScrollView, View, Text, TouchableOpacity, Image, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { CARD_SHADOW, COLORS } from '../theme';
import { useResponsive } from './UI';

const AuthShell = ({
  badgeLabel = 'ACADEMIC OPERATIONS SUITE',
  headline,
  summary,
  highlights = [],
  securityNote = 'Protected by role-scoped JWT authentication.',
  accentColor = COLORS.sky,
  panelBg = '#0F172A',
  topAction = null,
  onBackHome,
  children,
}) => {
  const { isDesktop } = useResponsive();

  return (
    <SafeAreaView style={styles.safe}>
      <View style={styles.topBar}>
        <View style={styles.topBarInner}>
          <TouchableOpacity style={styles.brandRow} onPress={onBackHome} activeOpacity={0.8}>
            <Image
              source={require('../../assets/icon.png')}
              style={styles.brandLogo}
              resizeMode="cover"
            />
            <View>
              <Text style={styles.brandName}>Study is Food</Text>
              <Text style={styles.brandSub}>Academic Operations Suite</Text>
            </View>
          </TouchableOpacity>

          <View style={styles.topRightRow}>
            {topAction}
            <TouchableOpacity style={styles.backBtn} onPress={onBackHome} activeOpacity={0.8}>
              <Ionicons name="arrow-back" size={16} color={COLORS.inkSoft} />
              <Text style={styles.backBtnText}>Back to Home</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[
          styles.scrollContent,
          isDesktop && styles.scrollContentDesktop,
        ]}
        keyboardShouldPersistTaps="handled"
      >
        {isDesktop ? (
          <View style={styles.splitCard}>
            <View style={[styles.leftPanel, { backgroundColor: panelBg }]}>
              <View>
                <View style={styles.eyebrowPill}>
                  <View style={[styles.eyebrowDot, { backgroundColor: accentColor }]} />
                  <Text style={styles.eyebrowText}>{badgeLabel}</Text>
                </View>

                <Text style={styles.headline}>{headline}</Text>
                <Text style={styles.summary}>{summary}</Text>

                {highlights.length > 0 && (
                  <View style={styles.highlightsList}>
                    {highlights.map((item) => (
                      <View key={item.title} style={styles.highlightRow}>
                        <View style={styles.highlightIconBox}>
                          <Ionicons name={item.icon} size={16} color="#E2E8F0" />
                        </View>
                        <View style={{ flex: 1 }}>
                          <Text style={styles.highlightTitle}>{item.title}</Text>
                          <Text style={styles.highlightDesc}>{item.desc}</Text>
                        </View>
                      </View>
                    ))}
                  </View>
                )}
              </View>

              <View style={styles.securityBox}>
                <Ionicons name="shield-checkmark-outline" size={16} color="#94A3B8" />
                <Text style={styles.securityText}>{securityNote}</Text>
              </View>
            </View>

            <View style={styles.rightPanel}>
              <View style={styles.formColumn}>{children}</View>
            </View>
          </View>
        ) : (
          <View style={styles.mobileCard}>{children}</View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

export default AuthShell;

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: COLORS.bg,
  },
  topBar: {
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 20,
    paddingVertical: 12,
  },
  topBarInner: {
    maxWidth: 1020,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  brandLogo: {
    width: 34,
    height: 34,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#0F172A',
  },
  brandName: {
    fontSize: 15,
    fontWeight: '700',
    color: COLORS.ink,
    letterSpacing: -0.2,
  },
  brandSub: {
    fontSize: 11,
    fontWeight: '500',
    color: COLORS.muted,
  },
  topRightRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  backBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  backBtnText: {
    fontSize: 13,
    fontWeight: '600',
    color: COLORS.inkSoft,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
    paddingBottom: 36,
  },
  scrollContentDesktop: {
    paddingVertical: 32,
  },
  splitCard: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    flexDirection: 'row',
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  leftPanel: {
    width: '43%',
    backgroundColor: '#0F172A',
    padding: 36,
    justifyContent: 'space-between',
    gap: 28,
  },
  eyebrowPill: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 7,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.12)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    marginBottom: 18,
  },
  eyebrowDot: {
    width: 7,
    height: 7,
    borderRadius: 999,
  },
  eyebrowText: {
    fontSize: 10,
    fontWeight: '700',
    color: '#E2E8F0',
    letterSpacing: 0.7,
  },
  headline: {
    fontSize: 25,
    fontWeight: '700',
    color: '#FFFFFF',
    lineHeight: 33,
    letterSpacing: -0.4,
    marginBottom: 10,
  },
  summary: {
    fontSize: 13.5,
    color: '#94A3B8',
    lineHeight: 20,
    marginBottom: 24,
  },
  highlightsList: {
    gap: 14,
  },
  highlightRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  highlightIconBox: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  highlightTitle: {
    fontSize: 13,
    fontWeight: '600',
    color: '#F8FAFC',
    marginBottom: 2,
  },
  highlightDesc: {
    fontSize: 12,
    color: '#94A3B8',
    lineHeight: 17,
  },
  securityBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 18,
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
  },
  securityText: {
    flex: 1,
    fontSize: 11.5,
    color: '#94A3B8',
    lineHeight: 16,
  },
  rightPanel: {
    flex: 1,
    padding: 36,
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
  },
  formColumn: {
    maxWidth: 420,
    width: '100%',
    alignSelf: 'center',
  },
  mobileCard: {
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 24,
    ...CARD_SHADOW,
  },
});
