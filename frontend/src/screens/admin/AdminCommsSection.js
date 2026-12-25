import React, { useState } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { CARD_SHADOW, COLORS } from '../../theme';
import {
  ConfirmModal,
  DirectoryPanel,
  FormCardHeader,
  InputField,
  PrimaryButton,
  StatusBanner,
  useResponsive,
} from '../../components/UI';
import { getInitials } from '../../utils/classFormatters';

const AdminCommsSection = ({ adminId, section, notices, complains, onReload }) => {
  const { isDesktop } = useResponsive();
  const [noticeTitle, setNoticeTitle] = useState('');
  const [noticeDetails, setNoticeDetails] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState(null);

  const [deleteNoticeTarget, setDeleteNoticeTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const handleAddNotice = async () => {
    setStatus(null);
    if (!noticeTitle.trim() || !noticeDetails.trim()) {
      setStatus({ variant: 'error', text: 'Enter notice headline and details.' });
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/NoticeCreate', {
        title: noticeTitle.trim(),
        details: noticeDetails.trim(),
        date: new Date().toISOString().substring(0, 10),
        adminID: adminId,
      });
      setNoticeTitle('');
      setNoticeDetails('');
      setStatus({ variant: 'success', text: 'Notice published across campus.' });
      await onReload();
    } catch (e) {
      setStatus({ variant: 'error', text: 'Could not publish notice.' });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDeleteNotice = async () => {
    if (!deleteNoticeTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/Notice/${deleteNoticeTarget._id}`);
      setDeleteNoticeTarget(null);
      await onReload();
    } catch (e) {
      setDeleteNoticeTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <View>
      {section === 'notices' ? (
        <View style={isDesktop ? styles.desktopSplit : null}>
          <View style={[styles.formCard, isDesktop && styles.desktopLeftCol]}>
            <FormCardHeader
              icon="megaphone-outline"
              color={COLORS.indigo}
              soft={COLORS.indigoSoft}
              title="Publish Announcement"
              subtitle="Visible immediately across all Student and Faculty dashboards."
            />
            <InputField label="Headline" value={noticeTitle} onChangeText={setNoticeTitle} placeholder="Notice headline" />
            <InputField
              label="Announcement Details"
              value={noticeDetails}
              onChangeText={setNoticeDetails}
              placeholder="Write details for your campus..."
              multiline
            />
            <StatusBanner
              message={status?.text}
              variant={status?.variant || 'info'}
              onDismiss={() => setStatus(null)}
            />
            <PrimaryButton
              title="Publish Notice"
              color={COLORS.indigo}
              darkColor={COLORS.indigoDark}
              loading={submitting}
              onPress={handleAddNotice}
            />
          </View>

          <View style={isDesktop ? styles.desktopRightCol : null}>
            <DirectoryPanel
              title="Published Announcements"
              count={notices.length}
              emptyText="No notices published yet."
            >
              {notices.map((n, idx) => (
                <View key={n._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                  <View style={[styles.rowIconBox, { backgroundColor: COLORS.indigoSoft }]}>
                    <Ionicons name="notifications-outline" size={17} color={COLORS.indigo} />
                  </View>
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <Text style={styles.itemTitle}>{n.title}</Text>
                    <Text style={styles.itemSub}>{n.details}</Text>
                    {n.date ? <Text style={styles.dateText}>{String(n.date).substring(0, 10)}</Text> : null}
                  </View>
                  <TouchableOpacity onPress={() => setDeleteNoticeTarget(n)} style={styles.deleteBtn}>
                    <Ionicons name="trash-outline" size={16} color={COLORS.coralDark} />
                  </TouchableOpacity>
                </View>
              ))}
            </DirectoryPanel>
          </View>
        </View>
      ) : (
        <DirectoryPanel
          title="Student & Faculty Complains"
          count={complains.length}
          emptyText="No complains received yet."
        >
          {complains.map((c, idx) => (
            <View key={c._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
              <View style={styles.rowAvatar}>
                <Text style={styles.rowAvatarText}>{getInitials(c.user?.name || 'U')}</Text>
              </View>
              <View style={{ flex: 1, minWidth: 0 }}>
                <View style={styles.rowMetaTop}>
                  <Text style={styles.itemTitle}>{c.user?.name || 'User'}</Text>
                  <View style={styles.metaTag}>
                    <Text style={styles.metaTagText}>{c.user?.role || 'Member'}</Text>
                  </View>
                </View>
                <Text style={styles.itemSub}>{c.complaint}</Text>
              </View>
              <Text style={styles.dateText}>{c.date ? String(c.date).substring(0, 10) : ''}</Text>
            </View>
          ))}
        </DirectoryPanel>
      )}

      <ConfirmModal
        visible={Boolean(deleteNoticeTarget)}
        title="Delete Notice?"
        message={`Delete announcement "${deleteNoticeTarget?.title || ''}"?`}
        confirmLabel="Delete Notice"
        loading={deleting}
        onCancel={() => setDeleteNoticeTarget(null)}
        onConfirm={confirmDeleteNotice}
      />
    </View>
  );
};

export default AdminCommsSection;

const styles = StyleSheet.create({
  desktopSplit: { flexDirection: 'row', alignItems: 'flex-start', gap: 22 },
  desktopLeftCol: { width: '38%', minWidth: 330, marginBottom: 0 },
  desktopRightCol: { flex: 1, minWidth: 0 },
  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 16,
    ...CARD_SHADOW,
  },
  panelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 13,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  rowAvatar: {
    width: 36,
    height: 36,
    borderRadius: 9,
    backgroundColor: COLORS.indigoSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowAvatarText: { fontSize: 12.5, fontWeight: '700', color: COLORS.indigoDark },
  rowIconBox: { width: 36, height: 36, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  rowMetaTop: { flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' },
  metaTag: { backgroundColor: '#F1F5F9', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  metaTagText: { fontSize: 11, fontWeight: '700', color: COLORS.inkSoft },
  itemTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  itemSub: { fontSize: 12.5, fontWeight: '500', color: COLORS.muted, marginTop: 2, lineHeight: 18 },
  dateText: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted, marginTop: 2 },
  deleteBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
