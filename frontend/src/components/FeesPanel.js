import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/client';
import { CARD_SHADOW, COLORS } from '../theme';
import {
  ConfirmModal,
  InputField,
  PrimaryButton,
  SearchField,
  SelectDropdown,
  StatCard,
  StatusBanner,
  useResponsive,
} from './UI';
import { formatCurrency } from '../utils/classFormatters';

const PAYMENT_METHODS = ['UPI', 'Debit / Credit Card', 'Net Banking'];

export const AdminFeesManager = ({
  schoolId,
  classes = [],
  students = [],
  accentColor = COLORS.indigo,
  accentDark = COLORS.indigoDark,
}) => {
  const { isDesktop } = useResponsive();
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState({
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    paidCount: 0,
    pendingCount: 0,
  });

  const [targetType, setTargetType] = useState('class'); // school | class | student
  const [selectedClassId, setSelectedClassId] = useState('');
  const [selectedStudentId, setSelectedStudentId] = useState('');
  const [title, setTitle] = useState('Term 1 Tuition Fee');
  const [term, setTerm] = useState(`Term 1 · ${new Date().getFullYear()}`);
  const [tuitionAmount, setTuitionAmount] = useState('5000');
  const [extraFees, setExtraFees] = useState('500');
  const [dueDate, setDueDate] = useState(`${new Date().getFullYear()}-12-31`);
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [filter, setFilter] = useState('Pending'); // Pending | Paid | All
  const [search, setSearch] = useState('');
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const loadSchoolFees = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      const res = await api.get(`/Fees/School/${schoolId}`);
      setInvoices(Array.isArray(res.data?.invoices) ? res.data.invoices : []);
      if (res.data?.summary) setSummary(res.data.summary);
    } catch (e) {
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [schoolId]);

  useEffect(() => {
    loadSchoolFees();
  }, [loadSchoolFees]);

  const classOptions = classes.map((c) => ({ label: c.sclassName, value: c._id }));
  const studentOptions = students.map((s) => ({
    label: `${s.name} (${s.rollNum}${s.sclassName?.sclassName ? ` · ${s.sclassName.sclassName}` : ''})`,
    value: s._id,
  }));

  const handleCreateFees = async () => {
    setFormMsg('');
    const tAmt = Number(tuitionAmount || 0);
    const eAmt = Number(extraFees || 0);
    if (!title.trim() || tAmt + eAmt <= 0) {
      setFormMsg('Enter a fee title and positive fee amount.');
      return;
    }
    if (targetType === 'class' && !selectedClassId) {
      setFormMsg('Select a class for fee assignment.');
      return;
    }
    if (targetType === 'student' && !selectedStudentId) {
      setFormMsg('Select a student for fee assignment.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await api.post('/Fees/Create', {
        adminID: schoolId,
        title: title.trim(),
        term: term.trim(),
        tuitionAmount: tAmt,
        extraFees: eAmt,
        dueDate: dueDate.trim(),
        ...(targetType === 'class' ? { classId: selectedClassId } : {}),
        ...(targetType === 'student' ? { studentId: selectedStudentId } : {}),
      });
      setFormMsg(res.data?.message || 'Fee invoices created.');
      await loadSchoolFees();
    } catch (e) {
      setFormMsg('Could not create fee invoices.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleMarkPaid = async (invoiceId) => {
    await api.post(`/Fees/Pay/${invoiceId}`, { paymentMethod: 'Admin Recorded' });
    await loadSchoolFees();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/Fees/${deleteTarget._id}`);
      setDeleteTarget(null);
      await loadSchoolFees();
    } catch (e) {
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const q = search.trim().toLowerCase();
  const visibleInvoices = invoices.filter((inv) => {
    const matchesStatus =
      filter === 'All' || String(inv.status).toLowerCase() === filter.toLowerCase();
    if (!matchesStatus) return false;
    if (!q) return true;
    return (
      String(inv.student?.name || '').toLowerCase().includes(q) ||
      String(inv.student?.rollNum || '').toLowerCase().includes(q) ||
      String(inv.title || '').toLowerCase().includes(q)
    );
  });

  const computedTotal = (Number(tuitionAmount || 0) || 0) + (Number(extraFees || 0) || 0);

  return (
    <View>
      <View style={styles.statsGrid}>
        <StatCard
          title="Collected"
          value={formatCurrency(summary.totalCollected)}
          subtitle={`${summary.paidCount} paid`}
          icon="checkmark-circle"
          accent={COLORS.mint}
          soft={COLORS.mintSoft}
        />
        <StatCard
          title="Pending Dues"
          value={formatCurrency(summary.totalPending)}
          subtitle={`${summary.pendingCount} pending`}
          icon="time"
          accent={COLORS.sunnyDark}
          soft={COLORS.sunnySoft}
        />
        <StatCard
          title="Total Billed"
          value={formatCurrency(summary.totalBilled)}
          subtitle={`${invoices.length} invoices`}
          icon="card"
          accent={accentColor}
          soft={COLORS.indigoSoft}
        />
      </View>

      <View style={isDesktop ? styles.desktopSplit : null}>
        <View style={[styles.card, isDesktop && styles.leftCol]}>
          <Text style={styles.cardHeading}>Assign Student Fees</Text>
          <Text style={styles.cardSub}>
            Bill an entire school, class section, or individual student directly in their portal.
          </Text>

          <View style={styles.targetTabs}>
            {[
              { key: 'class', label: 'By Class' },
              { key: 'student', label: 'Student' },
              { key: 'school', label: 'All Students' },
            ].map((t) => {
              const active = targetType === t.key;
              return (
                <TouchableOpacity
                  key={t.key}
                  style={[styles.targetTab, active && styles.targetTabActive]}
                  onPress={() => setTargetType(t.key)}
                >
                  <Text style={[styles.targetTabText, active && { color: accentDark, fontWeight: '700' }]}>
                    {t.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {targetType === 'class' && (
            <SelectDropdown
              label="Target Class"
              placeholder="Select class"
              options={classOptions}
              selectedValue={selectedClassId}
              onSelect={setSelectedClassId}
            />
          )}

          {targetType === 'student' && (
            <SelectDropdown
              label="Target Student"
              placeholder="Select student"
              options={studentOptions}
              selectedValue={selectedStudentId}
              onSelect={setSelectedStudentId}
            />
          )}

          <InputField label="Fee Title" value={title} onChangeText={setTitle} placeholder="e.g. Term 1 Tuition Fee" />
          <InputField label="Term / Billing Period" value={term} onChangeText={setTerm} placeholder="Term 1 · 2026" />

          <View style={styles.twoColRow}>
            <View style={{ flex: 1 }}>
              <InputField
                label="Tuition Amount"
                value={tuitionAmount}
                onChangeText={setTuitionAmount}
                keyboardType="numeric"
              />
            </View>
            <View style={{ flex: 1 }}>
              <InputField
                label="Extra / Lab Fee"
                value={extraFees}
                onChangeText={setExtraFees}
                keyboardType="numeric"
              />
            </View>
          </View>

          <InputField label="Due Date (YYYY-MM-DD)" value={dueDate} onChangeText={setDueDate} placeholder="2026-12-31" />

          <View style={styles.totalPreviewBox}>
            <Text style={styles.totalPreviewLbl}>Total Per Student:</Text>
            <Text style={styles.totalPreviewVal}>{formatCurrency(computedTotal)}</Text>
          </View>

          <StatusBanner message={formMsg} variant="info" onDismiss={() => setFormMsg('')} />
          <PrimaryButton
            title="Issue Fee Invoice(s)"
            color={accentColor}
            darkColor={accentDark}
            loading={submitting}
            onPress={handleCreateFees}
          />
        </View>

        <View style={isDesktop ? styles.rightCol : null}>
          <View style={styles.panelCard}>
            <View style={styles.panelHeader}>
              <Text style={styles.panelTitle}>Fee Ledger ({visibleInvoices.length})</Text>
              <View style={styles.filterPills}>
                {['Pending', 'Paid', 'All'].map((f) => (
                  <TouchableOpacity
                    key={f}
                    style={[styles.filterPill, filter === f && styles.filterPillActive]}
                    onPress={() => setFilter(f)}
                  >
                    <Text style={[styles.filterPillText, filter === f && { color: accentDark, fontWeight: '700' }]}>
                      {f}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            {invoices.length > 0 && (
              <SearchField
                value={search}
                onChangeText={setSearch}
                placeholder="Search by student, roll ID, or fee title..."
              />
            )}

            {loading ? (
              <View style={styles.emptyBox}>
                <ActivityIndicator size="small" color={accentColor} />
              </View>
            ) : visibleInvoices.length === 0 ? (
              <View style={styles.emptyBox}>
                <Text style={styles.emptyText}>No {filter.toLowerCase()} fee invoices found.</Text>
              </View>
            ) : (
              visibleInvoices.map((inv, idx) => {
                const paid = inv.status === 'Paid';
                return (
                  <View key={inv._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                    <View style={{ flex: 1, minWidth: 0 }}>
                      <View style={styles.metaTopRow}>
                        <Text style={styles.rowTitle}>{inv.student?.name || 'Student'}</Text>
                        {inv.student?.rollNum ? (
                          <View style={[styles.tagPill, { backgroundColor: COLORS.skySoft }]}>
                            <Text style={[styles.tagText, { color: COLORS.skyDark }]}>{inv.student.rollNum}</Text>
                          </View>
                        ) : null}
                        <View
                          style={[
                            styles.tagPill,
                            { backgroundColor: paid ? COLORS.mintSoft : COLORS.sunnySoft },
                          ]}
                        >
                          <Text
                            style={[
                              styles.tagText,
                              { color: paid ? COLORS.mintDark : COLORS.sunnyDark },
                            ]}
                          >
                            {inv.status}
                          </Text>
                        </View>
                      </View>
                      <Text style={styles.rowReason}>
                        {inv.title} · {formatCurrency(inv.totalAmount)}
                      </Text>
                      <Text style={styles.rowFoot}>
                        {inv.term} {inv.dueDate ? `· Due: ${inv.dueDate}` : ''}
                        {paid && inv.receiptNumber ? ` · Receipt: ${inv.receiptNumber}` : ''}
                      </Text>
                    </View>

                    <View style={styles.rowActions}>
                      {!paid && (
                        <TouchableOpacity
                          style={styles.payMiniBtn}
                          onPress={() => handleMarkPaid(inv._id)}
                        >
                          <Text style={styles.payMiniBtnText}>Mark Paid</Text>
                        </TouchableOpacity>
                      )}
                      <TouchableOpacity style={styles.deleteBtn} onPress={() => setDeleteTarget(inv)}>
                        <Ionicons name="trash-outline" size={15} color={COLORS.coralDark} />
                      </TouchableOpacity>
                    </View>
                  </View>
                );
              })
            )}
          </View>
        </View>
      </View>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title="Delete Fee Invoice?"
        message={`Delete "${deleteTarget?.title || 'Invoice'}" for ${deleteTarget?.student?.name || 'this student'}?`}
        confirmLabel="Delete Invoice"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </View>
  );
};

export const StudentFeesView = ({ studentId }) => {
  const [loading, setLoading] = useState(true);
  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState({
    totalBilled: 0,
    totalCollected: 0,
    totalPending: 0,
    paidCount: 0,
    pendingCount: 0,
  });
  const [filter, setFilter] = useState('All');

  const [payingInvoice, setPayingInvoice] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [txRef, setTxRef] = useState('');
  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState('');

  const loadStudentFees = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    try {
      const res = await api.get(`/Fees/Student/${studentId}`);
      setInvoices(Array.isArray(res.data?.invoices) ? res.data.invoices : []);
      if (res.data?.summary) setSummary(res.data.summary);
    } catch (e) {
      setInvoices([]);
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadStudentFees();
  }, [loadStudentFees]);

  const handleConfirmPay = async () => {
    if (!payingInvoice) return;
    setPaying(true);
    setPayMsg('');
    try {
      const res = await api.post(`/Fees/Pay/${payingInvoice._id}`, {
        paymentMethod,
        ...(txRef.trim() ? { transactionRef: txRef.trim() } : {}),
      });
      if (res.data?.receiptNumber) {
        setPayingInvoice(null);
        setTxRef('');
        setPayMsg(`Payment successful! Receipt ${res.data.receiptNumber} generated.`);
        await loadStudentFees();
      } else {
        setPayMsg(res.data?.message || 'Payment could not be completed.');
      }
    } catch (e) {
      setPayMsg('Payment request failed. Try again.');
    } finally {
      setPaying(false);
    }
  };

  const visibleInvoices =
    filter === 'All'
      ? invoices
      : invoices.filter((inv) => String(inv.status).toLowerCase() === filter.toLowerCase());

  return (
    <View>
      <View style={styles.statsGrid}>
        <StatCard
          title="Total Due"
          value={formatCurrency(summary.totalPending)}
          subtitle={`${summary.pendingCount} pending`}
          icon="alert-circle"
          accent={COLORS.coralDark}
          soft={COLORS.coralSoft}
        />
        <StatCard
          title="Total Paid"
          value={formatCurrency(summary.totalCollected)}
          subtitle={`${summary.paidCount} receipt(s)`}
          icon="checkmark-circle"
          accent={COLORS.mint}
          soft={COLORS.mintSoft}
        />
        <StatCard
          title="Total Billed"
          value={formatCurrency(summary.totalBilled)}
          subtitle={`${invoices.length} invoice(s)`}
          icon="receipt"
          accent={COLORS.sky}
          soft={COLORS.skySoft}
        />
      </View>

      {payMsg ? (
        <View style={styles.successBanner}>
          <Ionicons name="checkmark-circle" size={18} color={COLORS.mintDark} />
          <Text style={styles.successBannerText}>{payMsg}</Text>
        </View>
      ) : null}

      <View style={styles.panelCard}>
        <View style={styles.panelHeader}>
          <Text style={styles.panelTitle}>My Fee Invoices &amp; Receipts</Text>
          <View style={styles.filterPills}>
            {['All', 'Pending', 'Paid'].map((f) => (
              <TouchableOpacity
                key={f}
                style={[styles.filterPill, filter === f && styles.filterPillActive]}
                onPress={() => setFilter(f)}
              >
                <Text
                  style={[
                    styles.filterPillText,
                    filter === f && { color: COLORS.skyDark, fontWeight: '700' },
                  ]}
                >
                  {f}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {loading ? (
          <View style={styles.emptyBox}>
            <ActivityIndicator size="small" color={COLORS.sky} />
          </View>
        ) : visibleInvoices.length === 0 ? (
          <View style={styles.emptyBox}>
            <Text style={styles.emptyText}>No {filter.toLowerCase()} fee invoices found.</Text>
          </View>
        ) : (
          visibleInvoices.map((inv, idx) => {
            const paid = inv.status === 'Paid';
            return (
              <View key={inv._id} style={[styles.studentFeeRow, idx === 0 && { borderTopWidth: 0 }]}>
                <View style={{ flex: 1, minWidth: 200 }}>
                  <View style={styles.metaTopRow}>
                    <Text style={styles.rowTitle}>{inv.title}</Text>
                    <View
                      style={[
                        styles.tagPill,
                        { backgroundColor: paid ? COLORS.mintSoft : COLORS.coralSoft },
                      ]}
                    >
                      <Text
                        style={[
                          styles.tagText,
                          { color: paid ? COLORS.mintDark : COLORS.coralDark },
                        ]}
                      >
                        {inv.status}
                      </Text>
                    </View>
                  </View>

                  <Text style={styles.rowSub}>
                    {inv.term} {inv.dueDate ? `· Due date: ${inv.dueDate}` : ''}
                  </Text>
                  <Text style={styles.breakdownText}>
                    Tuition: {formatCurrency(inv.tuitionAmount)} · Extra Fees: {formatCurrency(inv.extraFees)} ·{' '}
                    <Text style={{ fontWeight: '700', color: COLORS.ink }}>
                      Total: {formatCurrency(inv.totalAmount)}
                    </Text>
                  </Text>

                  {paid && (
                    <View style={styles.receiptBox}>
                      <Ionicons name="receipt-outline" size={14} color={COLORS.mintDark} />
                      <Text style={styles.receiptText}>
                        Receipt {inv.receiptNumber} · {inv.paymentMethod} · Ref: {inv.transactionRef}
                      </Text>
                    </View>
                  )}
                </View>

                {!paid && (
                  <PrimaryButton
                    title={`Pay ${formatCurrency(inv.totalAmount)}`}
                    icon="card-outline"
                    color={COLORS.sky}
                    darkColor={COLORS.skyDark}
                    onPress={() => {
                      setPayingInvoice(inv);
                      setPaymentMethod('UPI');
                      setTxRef('');
                    }}
                    style={{ minWidth: 150 }}
                  />
                )}
              </View>
            );
          })
        )}
      </View>

      <Modal
        visible={Boolean(payingInvoice)}
        transparent
        animationType="fade"
        onRequestClose={() => setPayingInvoice(null)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <View style={styles.modalHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.modalTitle}>Portal Fee Payment</Text>
                  <Text style={styles.modalSub}>
                    {payingInvoice?.title} · {payingInvoice?.term}
                  </Text>
                </View>
                <TouchableOpacity onPress={() => setPayingInvoice(null)} style={styles.modalCloseBtn}>
                  <Ionicons name="close" size={18} color={COLORS.muted} />
                </TouchableOpacity>
              </View>

              <View style={styles.amountHighlightBox}>
                <Text style={styles.amountHighlightLbl}>Total Payable Amount</Text>
                <Text style={styles.amountHighlightVal}>
                  {formatCurrency(payingInvoice?.totalAmount)}
                </Text>
              </View>

              <Text style={styles.methodLabel}>Select Payment Method</Text>
              <View style={styles.methodGrid}>
                {PAYMENT_METHODS.map((m) => {
                  const active = paymentMethod === m;
                  return (
                    <TouchableOpacity
                      key={m}
                      style={[styles.methodChip, active && styles.methodChipActive]}
                      onPress={() => setPaymentMethod(m)}
                    >
                      <Text style={[styles.methodChipText, active && styles.methodChipTextActive]}>
                        {m}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <InputField
                label="Transaction / UPI Reference (optional)"
                value={txRef}
                onChangeText={setTxRef}
                placeholder="Auto-generated if left blank"
              />

              <PrimaryButton
                title={`Confirm Payment · ${formatCurrency(payingInvoice?.totalAmount)}`}
                color={COLORS.sky}
                darkColor={COLORS.skyDark}
                loading={paying}
                onPress={handleConfirmPay}
              />
            </ScrollView>
          </View>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  statsGrid: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', marginBottom: 6 },
  desktopSplit: { flexDirection: 'row', alignItems: 'flex-start', gap: 22 },
  leftCol: { width: '38%', minWidth: 320, marginBottom: 0 },
  rightCol: { flex: 1, minWidth: 0 },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    marginBottom: 16,
    ...CARD_SHADOW,
  },
  cardHeading: { fontSize: 15.5, fontWeight: '700', color: COLORS.ink, marginBottom: 4 },
  cardSub: { fontSize: 12.5, color: COLORS.muted, marginBottom: 14, lineHeight: 18 },
  targetTabs: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    gap: 4,
    marginBottom: 14,
  },
  targetTab: { flex: 1, paddingVertical: 8, borderRadius: 7, alignItems: 'center' },
  targetTabActive: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border },
  targetTabText: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted },
  twoColRow: { flexDirection: 'row', gap: 10 },
  totalPreviewBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 12,
  },
  totalPreviewLbl: { fontSize: 12.5, fontWeight: '600', color: COLORS.inkSoft },
  totalPreviewVal: { fontSize: 15, fontWeight: '700', color: COLORS.indigo },
  infoMsg: { fontSize: 13, fontWeight: '600', color: COLORS.indigo, marginBottom: 10 },
  panelCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    overflow: 'hidden',
    ...CARD_SHADOW,
  },
  panelHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
    paddingHorizontal: 16,
    paddingVertical: 12,
    gap: 10,
  },
  panelTitle: { fontSize: 13.5, fontWeight: '700', color: COLORS.ink },
  filterPills: { flexDirection: 'row', gap: 6 },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  filterPillActive: { backgroundColor: COLORS.indigoSoft, borderColor: '#C7D2FE' },
  filterPillText: { fontSize: 11.5, fontWeight: '600', color: COLORS.muted },
  emptyBox: { padding: 28, alignItems: 'center' },
  emptyText: { fontSize: 13, fontWeight: '500', color: COLORS.muted, textAlign: 'center' },
  panelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  studentFeeRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    gap: 14,
    borderTopWidth: 1,
    borderTopColor: '#F1F5F9',
  },
  metaTopRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  rowTitle: { fontSize: 14.5, fontWeight: '700', color: COLORS.ink },
  rowReason: { fontSize: 13.5, fontWeight: '600', color: COLORS.ink },
  rowSub: { fontSize: 12.5, color: COLORS.muted, marginTop: 2 },
  rowFoot: { fontSize: 11.5, color: COLORS.muted, marginTop: 3 },
  breakdownText: { fontSize: 12.5, color: COLORS.inkSoft, marginTop: 4 },
  receiptBox: {
    marginTop: 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.mintSoft,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
    alignSelf: 'flex-start',
  },
  receiptText: { fontSize: 11.5, fontWeight: '600', color: COLORS.mintDark },
  tagPill: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  tagText: { fontSize: 11, fontWeight: '700', color: COLORS.inkSoft },
  rowActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  payMiniBtn: {
    backgroundColor: COLORS.mintSoft,
    borderWidth: 1,
    borderColor: '#99F6E4',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
  },
  payMiniBtnText: { fontSize: 11.5, fontWeight: '700', color: COLORS.mintDark },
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
  successBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: COLORS.mintSoft,
    borderWidth: 1,
    borderColor: '#99F6E4',
    borderRadius: 10,
    padding: 12,
    marginBottom: 14,
  },
  successBannerText: { fontSize: 13, fontWeight: '600', color: COLORS.mintDark, flex: 1 },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 460,
    maxHeight: '90%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 22,
    ...CARD_SHADOW,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 16,
  },
  modalTitle: { fontSize: 17, fontWeight: '700', color: COLORS.ink, marginBottom: 2 },
  modalSub: { fontSize: 12.5, color: COLORS.muted },
  modalCloseBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  amountHighlightBox: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 12,
    padding: 14,
    marginBottom: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  amountHighlightLbl: { fontSize: 13, fontWeight: '600', color: COLORS.inkSoft },
  amountHighlightVal: { fontSize: 20, fontWeight: '700', color: COLORS.skyDark },
  methodLabel: { fontSize: 12, fontWeight: '600', color: COLORS.inkSoft, marginBottom: 8 },
  methodGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  methodChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
  },
  methodChipActive: { backgroundColor: COLORS.skySoft, borderColor: COLORS.sky },
  methodChipText: { fontSize: 12.5, fontWeight: '600', color: COLORS.muted },
  methodChipTextActive: { color: COLORS.skyDark, fontWeight: '700' },
});
