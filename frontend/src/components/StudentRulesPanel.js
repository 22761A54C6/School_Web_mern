import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../api/client';
import { CARD_SHADOW, COLORS } from '../theme';
import {
  ConfirmModal,
  InputField,
  PrimaryButton,
  SelectDropdown,
  StatusBanner,
  useResponsive,
} from './UI';

const UNIFORM_PRESET_REASONS = [
  'Incomplete Uniform',
  'Missing Student ID Card',
  'Improper Footwear',
  'Untidy / Dress Code Violation',
];

const DISCIPLINE_SEVERITIES = ['Minor', 'Moderate', 'Serious'];
const CALENDAR_TYPES = ['Holiday', 'Half-Day', 'Exam', 'Event'];

const SEVERITY_COLORS = {
  Minor: { bg: COLORS.sunnySoft, text: COLORS.sunnyDark },
  Moderate: { bg: '#FFEDD5', text: '#C2410C' },
  Serious: { bg: COLORS.coralSoft, text: COLORS.coralDark },
};

const STATUS_BADGE = {
  Active: { bg: COLORS.coralSoft, text: COLORS.coralDark },
  Resolved: { bg: COLORS.mintSoft, text: COLORS.mintDark },
  Pending: { bg: COLORS.sunnySoft, text: COLORS.sunnyDark },
  Approved: { bg: COLORS.mintSoft, text: COLORS.mintDark },
  Rejected: { bg: COLORS.coralSoft, text: COLORS.coralDark },
};

const PolicySectionCard = ({ icon, color, soft, title, badge, items }) => (
  <View style={styles.policyCard}>
    <View style={styles.policyHeader}>
      <View style={[styles.iconBox, { backgroundColor: soft }]}>
        <Ionicons name={icon} size={17} color={color} />
      </View>
      <Text style={styles.policyTitle}>{title}</Text>
      {badge ? (
        <View style={[styles.statusPill, { backgroundColor: badge.bg }]}>
          <Text style={[styles.statusPillText, { color: badge.text }]}>{badge.label}</Text>
        </View>
      ) : null}
    </View>
    <View style={{ gap: 8 }}>
      {items.map((row) => (
        <View key={row.label} style={styles.policyItemRow}>
          <Text style={styles.policyItemLabel}>{row.label}</Text>
          <Text style={styles.policyItemValue}>{row.value}</Text>
        </View>
      ))}
    </View>
  </View>
);

export const StudentRightsBanner = ({ policyText, onReportViolation }) => (
  <View style={styles.rightsCard}>
    <View style={styles.rightsTopRow}>
      <View style={styles.rightsIconBox}>
        <Ionicons name="hand-left-outline" size={18} color={COLORS.mintDark} />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={styles.rightsEyebrow}>PROTECTED STUDENT RIGHTS</Text>
        <Text style={styles.rightsTitle}>Zero Punishment, Harassment &amp; Discrimination</Text>
      </View>
      {onReportViolation && (
        <TouchableOpacity style={styles.rightsReportBtn} onPress={onReportViolation}>
          <Text style={styles.rightsReportText}>Report Issue</Text>
        </TouchableOpacity>
      )}
    </View>
    <Text style={styles.rightsBody}>
      {policyText ||
        'Zero physical punishment, zero mental harassment, and zero discrimination of any kind.'}
    </Text>
  </View>
);

export const SchoolTimingsAndCalendar = ({ rules = {}, calendar = [] }) => (
  <View style={{ gap: 14 }}>
    <PolicySectionCard
      icon="time-outline"
      color={COLORS.sky}
      soft={COLORS.skySoft}
      title="School Timings & Schedule"
      badge={{ label: rules.schoolWorkingDays || 'Mon – Sat', bg: COLORS.skySoft, text: COLORS.skyDark }}
      items={[
        { label: 'Working Days', value: rules.schoolWorkingDays || 'Monday – Saturday' },
        { label: 'Regular School Hours', value: rules.schoolRegularHours || '08:30 AM – 03:30 PM' },
        { label: 'Half-Day Schools', value: rules.schoolHalfDayHours || 'Saturday: 08:30 AM – 12:30 PM' },
        { label: 'Holidays Policy', value: rules.schoolHolidaySummary || 'Per official academic calendar' },
      ]}
    />

    <View style={styles.panelCard}>
      <View style={styles.panelHeader}>
        <Text style={styles.panelTitle}>Academic Calendar ({calendar.length})</Text>
      </View>
      {calendar.length === 0 ? (
        <View style={styles.emptyBox}>
          <Text style={styles.emptyText}>No calendar holidays or events scheduled yet.</Text>
        </View>
      ) : (
        calendar.map((ev, idx) => (
          <View key={ev._id || idx} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
            <View style={{ flex: 1 }}>
              <View style={styles.metaTopRow}>
                <Text style={styles.rowTitle}>{ev.title}</Text>
                <View style={styles.tagPill}>
                  <Text style={styles.tagText}>{ev.type || 'Event'}</Text>
                </View>
              </View>
              {ev.notes ? <Text style={styles.rowSub}>{ev.notes}</Text> : null}
            </View>
            <Text style={styles.dateBadge}>{ev.date}</Text>
          </View>
        ))
      )}
    </View>
  </View>
);

export const GovernanceOverview = ({
  rules = {},
  calendar = [],
  mode = 'student', // student | teacher
  attendancePct = null,
  activeUniformCount = null,
  examGradedCount = null,
  onReportViolation,
}) => {
  const minAtt = rules.minAttendancePct ?? 75;
  const maxWarn = rules.maxUniformWarnings ?? 3;
  const minPass = rules.minPassMarks ?? 35;

  return (
    <View style={{ gap: 14 }}>
      <StudentRightsBanner policyText={rules.studentRightsPolicy} onReportViolation={onReportViolation} />

      {mode === 'teacher' && (
        <PolicySectionCard
          icon="briefcase-outline"
          color={COLORS.mint}
          soft={COLORS.mintSoft}
          title="Teacher Rules & Responsibilities"
          badge={{ label: 'Faculty Code', bg: COLORS.mintSoft, text: COLORS.mintDark }}
          items={[
            { label: 'Working Hours', value: rules.teacherWorkingHours || '08:15 AM – 04:00 PM' },
            { label: 'Faculty Attendance', value: rules.teacherAttendancePolicy || 'Daily check-in before 08:25 AM' },
            { label: 'Holidays & Breaks', value: rules.teacherHolidayPolicy || 'Per official academic calendar' },
            { label: 'Responsibilities', value: rules.teacherResponsibilities || 'Lessons, grading & mentoring' },
          ]}
        />
      )}

      <PolicySectionCard
        icon="school-outline"
        color={COLORS.indigo}
        soft={COLORS.indigoSoft}
        title="Student Rules (Attendance, Uniforms, Discipline, Leave & Exams)"
        badge={
          attendancePct !== null
            ? {
                label: attendancePct >= minAtt ? `${attendancePct}% Compliant` : `${attendancePct}% Below ${minAtt}%`,
                bg: attendancePct >= minAtt ? COLORS.mintSoft : COLORS.coralSoft,
                text: attendancePct >= minAtt ? COLORS.mintDark : COLORS.coralDark,
              }
            : { label: `Min ${minAtt}% Att.`, bg: COLORS.indigoSoft, text: COLORS.indigoDark }
        }
        items={[
          { label: 'Attendance', value: `Minimum ${minAtt}% attendance required across subjects.` },
          {
            label: 'Uniforms (Warnings)',
            value:
              activeUniformCount !== null
                ? `${rules.uniformPolicy} (Active warnings: ${activeUniformCount}/${maxWarn})`
                : `${rules.uniformPolicy} (Limit: ${maxWarn} warnings)`,
          },
          { label: 'Discipline', value: rules.disciplinePolicy },
          { label: 'Leave Policy', value: rules.leavePolicy },
          {
            label: 'Examinations',
            value:
              examGradedCount !== null
                ? `${rules.examPolicy} (Pass mark: ${minPass}/100 · Graded: ${examGradedCount})`
                : `${rules.examPolicy} (Pass mark: ${minPass}/100)`,
          },
        ]}
      />

      <PolicySectionCard
        icon="business-outline"
        color={COLORS.ink}
        soft="#F1F5F9"
        title="Private School Regulations"
        badge={{ label: 'Governance', bg: '#F1F5F9', text: COLORS.inkSoft }}
        items={[
          { label: 'Fees Structure', value: rules.feeRegulations },
          { label: 'Fee Increases', value: rules.feeIncreasePolicy },
          { label: 'Admissions', value: rules.admissionRegulations },
          { label: 'Management Rules', value: rules.managementRegulations },
        ]}
      />

      <SchoolTimingsAndCalendar rules={rules} calendar={calendar} />
    </View>
  );
};

export const StaffRulesManager = ({
  schoolId,
  students = [],
  classId = '',
  allowPolicyEdit = false,
  accentColor = COLORS.indigo,
  accentDark = COLORS.indigoDark,
}) => {
  const { isDesktop } = useResponsive();
  const [subTab, setSubTab] = useState('uniform'); // uniform | discipline | leave | policy | calendar
  const [loading, setLoading] = useState(true);
  const [records, setRecords] = useState([]);
  const [rules, setRules] = useState({});
  const [calendar, setCalendar] = useState([]);

  // Warning / Discipline form
  const [targetStudent, setTargetStudent] = useState('');
  const [titleInput, setTitleInput] = useState('');
  const [detailsInput, setDetailsInput] = useState('');
  const [severity, setSeverity] = useState('Minor');
  const [formMsg, setFormMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Leave filter / review note
  const [leaveFilter, setLeaveFilter] = useState('Pending');
  const [reviewNotes, setReviewNotes] = useState({});

  // Calendar event form
  const [evDate, setEvDate] = useState(new Date().toISOString().substring(0, 10));
  const [evTitle, setEvTitle] = useState('');
  const [evType, setEvType] = useState('Holiday');
  const [evNotes, setEvNotes] = useState('');
  const [calMsg, setCalMsg] = useState('');

  // Confirmation modal for deletion
  const [deleteTarget, setDeleteTarget] = useState(null); // { kind: 'record'|'calendar', id, label }
  const [deleting, setDeleting] = useState(false);

  // Editable policy fields
  const [policyForm, setPolicyForm] = useState({});
  const [policyMsg, setPolicyMsg] = useState('');

  const syncPolicyForm = (cfg) => {
    setPolicyForm({
      minAttendancePct: String(cfg.minAttendancePct ?? 75),
      maxUniformWarnings: String(cfg.maxUniformWarnings ?? 3),
      minPassMarks: String(cfg.minPassMarks ?? 35),
      uniformPolicy: cfg.uniformPolicy || '',
      disciplinePolicy: cfg.disciplinePolicy || '',
      leavePolicy: cfg.leavePolicy || '',
      examPolicy: cfg.examPolicy || '',
      teacherWorkingHours: cfg.teacherWorkingHours || '',
      teacherAttendancePolicy: cfg.teacherAttendancePolicy || '',
      teacherHolidayPolicy: cfg.teacherHolidayPolicy || '',
      teacherResponsibilities: cfg.teacherResponsibilities || '',
      feeRegulations: cfg.feeRegulations || '',
      feeIncreasePolicy: cfg.feeIncreasePolicy || '',
      admissionRegulations: cfg.admissionRegulations || '',
      managementRegulations: cfg.managementRegulations || '',
      studentRightsPolicy: cfg.studentRightsPolicy || '',
      schoolWorkingDays: cfg.schoolWorkingDays || '',
      schoolRegularHours: cfg.schoolRegularHours || '',
      schoolHalfDayHours: cfg.schoolHalfDayHours || '',
      schoolHolidaySummary: cfg.schoolHolidaySummary || '',
    });
  };

  const loadRulesData = useCallback(async () => {
    if (!schoolId) return;
    setLoading(true);
    try {
      const recUrl = classId
        ? `/StudentRules/Records/${schoolId}?classId=${encodeURIComponent(classId)}`
        : `/StudentRules/Records/${schoolId}`;
      const [cfgRes, recRes] = await Promise.all([
        api.get(`/StudentRules/Config/${schoolId}`),
        api.get(recUrl),
      ]);
      const cfg = cfgRes.data?.rules || cfgRes.data || {};
      const cal = Array.isArray(cfgRes.data?.academicCalendar) ? cfgRes.data.academicCalendar : [];
      setRules(cfg);
      setCalendar(cal);
      syncPolicyForm(cfg);
      setRecords(Array.isArray(recRes.data) ? recRes.data : []);
    } catch (e) {
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [schoolId, classId]);

  useEffect(() => {
    loadRulesData();
  }, [loadRulesData]);

  const studentOptions = students.map((s) => ({
    label: `${s.name} (${s.rollNum}${s.sclassName?.sclassName ? ` · ${s.sclassName.sclassName}` : ''})`,
    value: s._id,
  }));

  const uniformRecords = records.filter((r) => r.category === 'Uniform');
  const disciplineRecords = records.filter((r) => r.category === 'Discipline');
  const leaveRecords = records.filter((r) => r.category === 'Leave');
  const pendingLeaves = leaveRecords.filter((r) => r.status === 'Pending');
  const visibleLeaves = leaveFilter === 'Pending' ? pendingLeaves : leaveRecords;

  const setField = (k, v) => setPolicyForm((prev) => ({ ...prev, [k]: v }));

  const handleIssueRecord = async (category) => {
    setFormMsg('');
    if (!targetStudent || !titleInput.trim()) {
      setFormMsg('Select a student and enter a reason.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/StudentRules/Warning', {
        studentId: targetStudent,
        category,
        title: titleInput.trim(),
        details: detailsInput.trim(),
        severity: category === 'Discipline' ? severity : 'Warning',
      });
      if (res.data?.message) {
        setFormMsg(res.data.message);
      } else {
        setTitleInput('');
        setDetailsInput('');
        setFormMsg(category === 'Uniform' ? 'Uniform warning issued.' : 'Discipline record logged.');
        await loadRulesData();
      }
    } catch (e) {
      setFormMsg('Could not save record.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleUpdateStatus = async (recordId, status, reviewNote = '') => {
    await api.put(`/StudentRules/Record/${recordId}/Status`, { status, reviewNote });
    await loadRulesData();
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === 'calendar') {
        const res = await api.delete(`/StudentRules/Calendar/${schoolId}/${deleteTarget.id}`);
        if (Array.isArray(res.data)) setCalendar(res.data);
      } else {
        await api.delete(`/StudentRules/Record/${deleteTarget.id}`);
        await loadRulesData();
      }
      setDeleteTarget(null);
    } catch (e) {
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const handleSavePolicy = async () => {
    setPolicyMsg('');
    setSubmitting(true);
    try {
      const res = await api.put(`/StudentRules/Config/${schoolId}`, {
        ...policyForm,
        minAttendancePct: Number(policyForm.minAttendancePct) || 75,
        maxUniformWarnings: Number(policyForm.maxUniformWarnings) || 3,
        minPassMarks: Number(policyForm.minPassMarks) || 35,
      });
      const updated = res.data?.rules || res.data || {};
      setRules(updated);
      syncPolicyForm(updated);
      setPolicyMsg('All school governance policies saved.');
    } catch (e) {
      setPolicyMsg('Could not save school rules.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleAddCalendarEvent = async () => {
    setCalMsg('');
    if (!evDate.trim() || !evTitle.trim()) {
      setCalMsg('Enter date and event title.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post(`/StudentRules/Calendar/${schoolId}`, {
        date: evDate.trim(),
        title: evTitle.trim(),
        type: evType,
        notes: evNotes.trim(),
      });
      if (Array.isArray(res.data)) {
        setCalendar(res.data);
        setEvTitle('');
        setEvNotes('');
        setCalMsg('Calendar entry added.');
      } else {
        setCalMsg(res.data?.message || 'Could not add calendar event.');
      }
    } catch (e) {
      setCalMsg('Could not add calendar event.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteCalendarEvent = (ev) => {
    setDeleteTarget({ kind: 'calendar', id: ev._id, label: ev.title });
  };

  const tabs = [
    { key: 'uniform', label: `Uniform (${uniformRecords.length})` },
    { key: 'discipline', label: `Discipline (${disciplineRecords.length})` },
    { key: 'leave', label: `Leave (${pendingLeaves.length} Pending)` },
    { key: 'policy', label: 'School Rules & Rights' },
    { key: 'calendar', label: `Timings & Calendar (${calendar.length})` },
  ];

  const activeList = subTab === 'uniform' ? uniformRecords : disciplineRecords;

  return (
    <View>
      <View style={styles.segRow}>
        {tabs.map((t) => {
          const active = subTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.segBtn, active && styles.segBtnActive]}
              onPress={() => {
                setSubTab(t.key);
                setFormMsg('');
                setPolicyMsg('');
                setCalMsg('');
              }}
            >
              <Text style={[styles.segText, active && { color: accentDark, fontWeight: '700' }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={accentColor} />
        </View>
      ) : null}

      {(subTab === 'uniform' || subTab === 'discipline') && (
        <View style={isDesktop ? styles.desktopSplit : null}>
          <View style={[styles.card, isDesktop && styles.leftCol]}>
            <Text style={styles.cardHeading}>
              {subTab === 'uniform' ? 'Issue Uniform Warning' : 'Log Discipline Incident'}
            </Text>
            <Text style={styles.cardSub}>
              {subTab === 'uniform'
                ? `Track uniform warnings (limit: ${rules.maxUniformWarnings ?? 3}).`
                : 'Record behavioral conduct incidents with severity level.'}
            </Text>

            <SelectDropdown
              label="Student"
              placeholder="Select student"
              options={studentOptions}
              selectedValue={targetStudent}
              onSelect={setTargetStudent}
            />

            {subTab === 'uniform' ? (
              <View style={styles.presetWrap}>
                {UNIFORM_PRESET_REASONS.map((reason) => {
                  const active = titleInput === reason;
                  return (
                    <TouchableOpacity
                      key={reason}
                      style={[styles.presetChip, active && styles.presetChipActive]}
                      onPress={() => setTitleInput(reason)}
                    >
                      <Text style={[styles.presetChipText, active && styles.presetChipTextActive]}>
                        {reason}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            ) : (
              <View style={styles.severityRow}>
                {DISCIPLINE_SEVERITIES.map((lvl) => {
                  const active = severity === lvl;
                  return (
                    <TouchableOpacity
                      key={lvl}
                      style={[styles.sevChip, active && styles.sevChipActive]}
                      onPress={() => setSeverity(lvl)}
                    >
                      <Text style={[styles.sevChipText, active && styles.sevChipTextActive]}>
                        {lvl}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            )}

            <InputField
              label={subTab === 'uniform' ? 'Warning Reason' : 'Incident / Rule Violated'}
              value={titleInput}
              onChangeText={setTitleInput}
              placeholder={subTab === 'uniform' ? 'e.g. Missing ID card' : 'e.g. Classroom misconduct'}
            />
            <InputField
              label="Additional Notes (optional)"
              value={detailsInput}
              onChangeText={setDetailsInput}
              placeholder="Action taken or remarks..."
              multiline
            />

            {formMsg ? <Text style={styles.infoMsg}>{formMsg}</Text> : null}
            <PrimaryButton
              title={subTab === 'uniform' ? 'Issue Uniform Warning' : 'Log Discipline Record'}
              color={subTab === 'uniform' ? COLORS.sunnyDark : accentColor}
              darkColor={accentDark}
              loading={submitting}
              onPress={() => handleIssueRecord(subTab === 'uniform' ? 'Uniform' : 'Discipline')}
            />
          </View>

          <View style={isDesktop ? styles.rightCol : null}>
            <View style={styles.panelCard}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>
                  {subTab === 'uniform' ? 'Uniform Warnings Log' : 'Discipline Records'}
                </Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{activeList.length}</Text>
                </View>
              </View>
              {activeList.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>No records logged yet.</Text>
                </View>
              ) : (
                activeList.map((rec, idx) => {
                  const stStyle = STATUS_BADGE[rec.status] || STATUS_BADGE.Active;
                  const sevStyle = SEVERITY_COLORS[rec.severity] || SEVERITY_COLORS.Minor;
                  return (
                    <View key={rec._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                      <View style={{ flex: 1, minWidth: 0 }}>
                        <View style={styles.metaTopRow}>
                          <Text style={styles.rowTitle}>{rec.student?.name || 'Student'}</Text>
                          {rec.student?.rollNum ? (
                            <View style={[styles.tagPill, { backgroundColor: COLORS.skySoft }]}>
                              <Text style={[styles.tagText, { color: COLORS.skyDark }]}>
                                {rec.student.rollNum}
                              </Text>
                            </View>
                          ) : null}
                          {subTab === 'discipline' && rec.severity ? (
                            <View style={[styles.tagPill, { backgroundColor: sevStyle.bg }]}>
                              <Text style={[styles.tagText, { color: sevStyle.text }]}>{rec.severity}</Text>
                            </View>
                          ) : null}
                          <View style={[styles.tagPill, { backgroundColor: stStyle.bg }]}>
                            <Text style={[styles.tagText, { color: stStyle.text }]}>{rec.status}</Text>
                          </View>
                        </View>
                        <Text style={styles.rowReason}>{rec.title}</Text>
                        {rec.details ? <Text style={styles.rowSub}>{rec.details}</Text> : null}
                        <Text style={styles.rowFoot}>
                          By {rec.issuedByName || 'Staff'} · {rec.date ? String(rec.date).substring(0, 10) : ''}
                        </Text>
                      </View>
                      <View style={styles.rowActions}>
                        {rec.status !== 'Resolved' && (
                          <TouchableOpacity
                            style={styles.resolveBtn}
                            onPress={() => handleUpdateStatus(rec._id, 'Resolved', 'Resolved by staff')}
                          >
                            <Ionicons name="checkmark" size={15} color={COLORS.mintDark} />
                          </TouchableOpacity>
                        )}
                        <TouchableOpacity
                          style={styles.deleteBtn}
                          onPress={() => setDeleteTarget({ kind: 'record', id: rec._id, label: rec.title })}
                        >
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
      )}

      {subTab === 'leave' && (
        <View style={styles.panelCard}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>Student Leave Applications</Text>
            <View style={styles.filterPills}>
              {['Pending', 'All'].map((f) => (
                <TouchableOpacity
                  key={f}
                  style={[styles.filterPill, leaveFilter === f && styles.filterPillActive]}
                  onPress={() => setLeaveFilter(f)}
                >
                  <Text
                    style={[
                      styles.filterPillText,
                      leaveFilter === f && { color: accentDark, fontWeight: '700' },
                    ]}
                  >
                    {f}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
          {visibleLeaves.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>No {leaveFilter.toLowerCase()} leave requests.</Text>
            </View>
          ) : (
            visibleLeaves.map((rec, idx) => {
              const stStyle = STATUS_BADGE[rec.status] || STATUS_BADGE.Pending;
              const noteVal = reviewNotes[rec._id] || '';
              return (
                <View key={rec._id} style={[styles.leaveRow, idx === 0 && { borderTopWidth: 0 }]}>
                  <View style={styles.metaTopRow}>
                    <Text style={styles.rowTitle}>{rec.student?.name || 'Student'}</Text>
                    {rec.student?.rollNum ? (
                      <View style={[styles.tagPill, { backgroundColor: COLORS.skySoft }]}>
                        <Text style={[styles.tagText, { color: COLORS.skyDark }]}>{rec.student.rollNum}</Text>
                      </View>
                    ) : null}
                    <View style={[styles.tagPill, { backgroundColor: stStyle.bg }]}>
                      <Text style={[styles.tagText, { color: stStyle.text }]}>{rec.status}</Text>
                    </View>
                  </View>
                  <Text style={styles.rowReason}>
                    {rec.title} ({rec.fromDate} → {rec.toDate})
                  </Text>
                  {rec.details ? <Text style={styles.rowSub}>{rec.details}</Text> : null}
                  {rec.reviewNote ? <Text style={styles.reviewNoteText}>Remarks: {rec.reviewNote}</Text> : null}
                  {rec.status === 'Pending' && (
                    <View style={styles.leaveActionArea}>
                      <View style={{ flex: 1, minWidth: 180 }}>
                        <InputField
                          value={noteVal}
                          onChangeText={(txt) => setReviewNotes((prev) => ({ ...prev, [rec._id]: txt }))}
                          placeholder="Optional review note..."
                        />
                      </View>
                      <View style={styles.leaveBtnRow}>
                        <TouchableOpacity
                          style={[styles.decisionBtn, { backgroundColor: COLORS.mint }]}
                          onPress={() => handleUpdateStatus(rec._id, 'Approved', noteVal)}
                        >
                          <Ionicons name="checkmark-circle-outline" size={15} color="#FFF" />
                          <Text style={styles.decisionBtnText}>Approve</Text>
                        </TouchableOpacity>
                        <TouchableOpacity
                          style={[styles.decisionBtn, { backgroundColor: COLORS.coral }]}
                          onPress={() => handleUpdateStatus(rec._id, 'Rejected', noteVal)}
                        >
                          <Ionicons name="close-circle-outline" size={15} color="#FFF" />
                          <Text style={styles.decisionBtnText}>Reject</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  )}
                </View>
              );
            })
          )}
        </View>
      )}

      {subTab === 'policy' && (
        allowPolicyEdit ? (
          <View style={{ gap: 16 }}>
            <View style={styles.card}>
              <Text style={styles.cardHeading}>1. Student Rules (Attendance, Uniforms, Discipline, Leave &amp; Exams)</Text>
              <View style={styles.numGridRow}>
                <View style={{ flex: 1 }}>
                  <InputField label="Min Attendance (%)" value={policyForm.minAttendancePct} onChangeText={(v) => setField('minAttendancePct', v)} keyboardType="numeric" />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Max Uniform Warnings" value={policyForm.maxUniformWarnings} onChangeText={(v) => setField('maxUniformWarnings', v)} keyboardType="numeric" />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Exam Pass Marks" value={policyForm.minPassMarks} onChangeText={(v) => setField('minPassMarks', v)} keyboardType="numeric" />
                </View>
              </View>
              <InputField label="Uniform Guidelines" value={policyForm.uniformPolicy} onChangeText={(v) => setField('uniformPolicy', v)} multiline />
              <InputField label="Discipline Code" value={policyForm.disciplinePolicy} onChangeText={(v) => setField('disciplinePolicy', v)} multiline />
              <InputField label="Leave Policy" value={policyForm.leavePolicy} onChangeText={(v) => setField('leavePolicy', v)} multiline />
              <InputField label="Examination Rules" value={policyForm.examPolicy} onChangeText={(v) => setField('examPolicy', v)} multiline />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardHeading}>2. Teacher Rules (Working Hours, Attendance, Holidays &amp; Responsibilities)</Text>
              <InputField label="Working Hours" value={policyForm.teacherWorkingHours} onChangeText={(v) => setField('teacherWorkingHours', v)} />
              <InputField label="Faculty Attendance Rule" value={policyForm.teacherAttendancePolicy} onChangeText={(v) => setField('teacherAttendancePolicy', v)} multiline />
              <InputField label="Holidays Policy" value={policyForm.teacherHolidayPolicy} onChangeText={(v) => setField('teacherHolidayPolicy', v)} multiline />
              <InputField label="Teaching Responsibilities" value={policyForm.teacherResponsibilities} onChangeText={(v) => setField('teacherResponsibilities', v)} multiline />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardHeading}>3. Private School Rules &amp; Student Rights</Text>
              <InputField label="Student Rights (No Physical Punishment / Harassment / Discrimination)" value={policyForm.studentRightsPolicy} onChangeText={(v) => setField('studentRightsPolicy', v)} multiline />
              <InputField label="Fee Collection Regulations" value={policyForm.feeRegulations} onChangeText={(v) => setField('feeRegulations', v)} multiline />
              <InputField label="Fee Increase Regulations" value={policyForm.feeIncreasePolicy} onChangeText={(v) => setField('feeIncreasePolicy', v)} multiline />
              <InputField label="Admissions Policy" value={policyForm.admissionRegulations} onChangeText={(v) => setField('admissionRegulations', v)} multiline />
              <InputField label="Management Regulations" value={policyForm.managementRegulations} onChangeText={(v) => setField('managementRegulations', v)} multiline />
            </View>

            <View style={styles.card}>
              <Text style={styles.cardHeading}>4. School Timings &amp; Half-Day Schedule</Text>
              <View style={styles.numGridRow}>
                <View style={{ flex: 1 }}>
                  <InputField label="Working Days" value={policyForm.schoolWorkingDays} onChangeText={(v) => setField('schoolWorkingDays', v)} />
                </View>
                <View style={{ flex: 1 }}>
                  <InputField label="Regular Timings" value={policyForm.schoolRegularHours} onChangeText={(v) => setField('schoolRegularHours', v)} />
                </View>
              </View>
              <InputField label="Half-Day School Timings" value={policyForm.schoolHalfDayHours} onChangeText={(v) => setField('schoolHalfDayHours', v)} />
              <InputField label="Holiday Summary" value={policyForm.schoolHolidaySummary} onChangeText={(v) => setField('schoolHolidaySummary', v)} multiline />
              {policyMsg ? <Text style={styles.infoMsg}>{policyMsg}</Text> : null}
              <PrimaryButton
                title="Save All School Governance Rules"
                color={accentColor}
                darkColor={accentDark}
                loading={submitting}
                onPress={handleSavePolicy}
              />
            </View>
          </View>
        ) : (
          <GovernanceOverview rules={rules} calendar={calendar} mode="teacher" />
        )
      )}

      {subTab === 'calendar' && (
        allowPolicyEdit ? (
          <View style={isDesktop ? styles.desktopSplit : null}>
            <View style={[styles.card, isDesktop && styles.leftCol]}>
              <Text style={styles.cardHeading}>Add Academic Calendar Event</Text>
              <Text style={styles.cardSub}>Schedule holidays, half-day schools, exam dates, and events.</Text>

              <InputField label="Date (YYYY-MM-DD)" value={evDate} onChangeText={setEvDate} placeholder="2026-12-26" />
              <View style={styles.severityRow}>
                {CALENDAR_TYPES.map((tp) => {
                  const active = evType === tp;
                  return (
                    <TouchableOpacity
                      key={tp}
                      style={[styles.sevChip, active && styles.sevChipActive]}
                      onPress={() => setEvType(tp)}
                    >
                      <Text style={[styles.sevChipText, active && styles.sevChipTextActive]}>{tp}</Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
              <InputField label="Event / Holiday Title" value={evTitle} onChangeText={setEvTitle} placeholder="e.g. Republic Day / Half-Day Assembly" />
              <InputField label="Notes (optional)" value={evNotes} onChangeText={setEvNotes} placeholder="Timings or instructions..." multiline />
              {calMsg ? <Text style={styles.infoMsg}>{calMsg}</Text> : null}
              <PrimaryButton
                title="Add to Academic Calendar"
                color={accentColor}
                darkColor={accentDark}
                loading={submitting}
                onPress={handleAddCalendarEvent}
              />
            </View>

            <View style={isDesktop ? styles.rightCol : null}>
              <View style={styles.panelCard}>
                <View style={styles.panelHeader}>
                  <Text style={styles.panelTitle}>Academic Calendar &amp; Holidays ({calendar.length})</Text>
                </View>
                {calendar.length === 0 ? (
                  <View style={styles.emptyBox}>
                    <Text style={styles.emptyText}>No calendar entries yet.</Text>
                  </View>
                ) : (
                  calendar.map((ev, idx) => (
                    <View key={ev._id || idx} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.metaTopRow}>
                          <Text style={styles.rowTitle}>{ev.title}</Text>
                          <View style={styles.tagPill}>
                            <Text style={styles.tagText}>{ev.type}</Text>
                          </View>
                        </View>
                        <Text style={styles.rowSub}>Date: {ev.date}{ev.notes ? ` · ${ev.notes}` : ''}</Text>
                      </View>
                      <TouchableOpacity style={styles.deleteBtn} onPress={() => handleDeleteCalendarEvent(ev)}>
                        <Ionicons name="trash-outline" size={15} color={COLORS.coralDark} />
                      </TouchableOpacity>
                    </View>
                  ))
                )}
              </View>
            </View>
          </View>
        ) : (
          <SchoolTimingsAndCalendar rules={rules} calendar={calendar} />
        )
      )}

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'calendar' ? 'Remove Calendar Event?' : 'Delete Record?'}
        message={`Remove "${deleteTarget?.label || ''}"?`}
        confirmLabel="Remove"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </View>
  );
};

export const StudentRulesView = ({
  studentId,
  attendancePct = 0,
  examGradedCount = 0,
  onReportViolation,
}) => {
  const { isDesktop } = useResponsive();
  const [subTab, setSubTab] = useState('policy'); // policy | warnings | leave | calendar
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState({
    rules: {},
    academicCalendar: [],
    uniformWarnings: [],
    disciplineRecords: [],
    leaveRequests: [],
  });

  const today = new Date().toISOString().substring(0, 10);
  const [fromDate, setFromDate] = useState(today);
  const [toDate, setToDate] = useState(today);
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [leaveMsg, setLeaveMsg] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadStudentRules = useCallback(async () => {
    if (!studentId) return;
    setLoading(true);
    try {
      const res = await api.get(`/StudentRules/My/${studentId}`);
      if (res.data) {
        setData({
          rules: res.data.rules || {},
          academicCalendar: Array.isArray(res.data.academicCalendar) ? res.data.academicCalendar : [],
          uniformWarnings: Array.isArray(res.data.uniformWarnings) ? res.data.uniformWarnings : [],
          disciplineRecords: Array.isArray(res.data.disciplineRecords) ? res.data.disciplineRecords : [],
          leaveRequests: Array.isArray(res.data.leaveRequests) ? res.data.leaveRequests : [],
        });
      }
    } catch (e) {
      // ignore
    } finally {
      setLoading(false);
    }
  }, [studentId]);

  useEffect(() => {
    loadStudentRules();
  }, [loadStudentRules]);

  const activeUniformWarnings = data.uniformWarnings.filter((w) => w.status === 'Active');
  const allAlerts = [...data.uniformWarnings, ...data.disciplineRecords];

  const handleSubmitLeave = async () => {
    setLeaveMsg('');
    if (!fromDate.trim() || !reason.trim()) {
      setLeaveMsg('Enter leave date and reason.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.post('/StudentRules/Leave', {
        studentId,
        fromDate: fromDate.trim(),
        toDate: (toDate || fromDate).trim(),
        reason: reason.trim(),
        details: details.trim(),
      });
      if (res.data?.message) {
        setLeaveMsg(res.data.message);
      } else {
        setReason('');
        setDetails('');
        setLeaveMsg('Leave request submitted for Faculty / Admin review.');
        await loadStudentRules();
      }
    } catch (e) {
      setLeaveMsg('Could not submit leave request.');
    } finally {
      setSubmitting(false);
    }
  };

  const tabs = [
    { key: 'policy', label: 'Rules & Rights' },
    { key: 'warnings', label: `Warnings (${allAlerts.length})` },
    { key: 'leave', label: `Leave (${data.leaveRequests.length})` },
    { key: 'calendar', label: 'Timings & Calendar' },
  ];

  return (
    <View>
      <View style={styles.segRow}>
        {tabs.map((t) => {
          const active = subTab === t.key;
          return (
            <TouchableOpacity
              key={t.key}
              style={[styles.segBtn, active && styles.segBtnActive]}
              onPress={() => setSubTab(t.key)}
            >
              <Text style={[styles.segText, active && { color: COLORS.skyDark, fontWeight: '700' }]}>
                {t.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>

      {loading ? (
        <View style={styles.centerBox}>
          <ActivityIndicator size="small" color={COLORS.sky} />
        </View>
      ) : null}

      {subTab === 'policy' && (
        <GovernanceOverview
          rules={data.rules}
          calendar={data.academicCalendar}
          mode="student"
          attendancePct={attendancePct}
          activeUniformCount={activeUniformWarnings.length}
          examGradedCount={examGradedCount}
          onReportViolation={onReportViolation}
        />
      )}

      {subTab === 'warnings' && (
        <View style={styles.panelCard}>
          <View style={styles.panelHeader}>
            <Text style={styles.panelTitle}>My Uniform Warnings &amp; Discipline Log</Text>
            <View style={styles.countBadge}>
              <Text style={styles.countBadgeText}>{allAlerts.length}</Text>
            </View>
          </View>
          {allAlerts.length === 0 ? (
            <View style={styles.emptyBox}>
              <Text style={styles.emptyText}>Great record — no uniform warnings or discipline notices.</Text>
            </View>
          ) : (
            allAlerts.map((rec, idx) => {
              const stStyle = STATUS_BADGE[rec.status] || STATUS_BADGE.Active;
              return (
                <View key={rec._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                  <View style={{ flex: 1 }}>
                    <View style={styles.metaTopRow}>
                      <View
                        style={[
                          styles.tagPill,
                          {
                            backgroundColor:
                              rec.category === 'Uniform' ? COLORS.sunnySoft : COLORS.indigoSoft,
                          },
                        ]}
                      >
                        <Text
                          style={[
                            styles.tagText,
                            {
                              color:
                                rec.category === 'Uniform' ? COLORS.sunnyDark : COLORS.indigoDark,
                            },
                          ]}
                        >
                          {rec.category}
                        </Text>
                      </View>
                      {rec.severity && rec.category === 'Discipline' ? (
                        <View style={styles.tagPill}>
                          <Text style={styles.tagText}>{rec.severity}</Text>
                        </View>
                      ) : null}
                      <View style={[styles.tagPill, { backgroundColor: stStyle.bg }]}>
                        <Text style={[styles.tagText, { color: stStyle.text }]}>{rec.status}</Text>
                      </View>
                    </View>
                    <Text style={styles.rowReason}>{rec.title}</Text>
                    {rec.details ? <Text style={styles.rowSub}>{rec.details}</Text> : null}
                    <Text style={styles.rowFoot}>
                      Issued by {rec.issuedByName || 'Staff'} ·{' '}
                      {rec.date ? String(rec.date).substring(0, 10) : ''}
                    </Text>
                  </View>
                </View>
              );
            })
          )}
        </View>
      )}

      {subTab === 'leave' && (
        <View style={isDesktop ? styles.desktopSplit : null}>
          <View style={[styles.card, isDesktop && styles.leftCol]}>
            <Text style={styles.cardHeading}>Apply for Leave</Text>
            <Text style={styles.cardSub}>
              {data.rules.leavePolicy || 'Submit leave dates and reason for review.'}
            </Text>

            <View style={styles.numGridRow}>
              <View style={{ flex: 1 }}>
                <InputField label="From Date (YYYY-MM-DD)" value={fromDate} onChangeText={setFromDate} />
              </View>
              <View style={{ flex: 1 }}>
                <InputField label="To Date (YYYY-MM-DD)" value={toDate} onChangeText={setToDate} />
              </View>
            </View>

            <InputField
              label="Leave Reason"
              value={reason}
              onChangeText={setReason}
              placeholder="e.g. Medical / Family event"
            />
            <InputField
              label="Details (optional)"
              value={details}
              onChangeText={setDetails}
              placeholder="Additional information..."
              multiline
            />

            {leaveMsg ? <Text style={styles.infoMsg}>{leaveMsg}</Text> : null}
            <PrimaryButton
              title="Submit Leave Application"
              color={COLORS.sky}
              darkColor={COLORS.skyDark}
              loading={submitting}
              onPress={handleSubmitLeave}
            />
          </View>

          <View style={isDesktop ? styles.rightCol : null}>
            <View style={styles.panelCard}>
              <View style={styles.panelHeader}>
                <Text style={styles.panelTitle}>My Leave Applications</Text>
                <View style={styles.countBadge}>
                  <Text style={styles.countBadgeText}>{data.leaveRequests.length}</Text>
                </View>
              </View>
              {data.leaveRequests.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyText}>No leave requests submitted yet.</Text>
                </View>
              ) : (
                data.leaveRequests.map((rec, idx) => {
                  const stStyle = STATUS_BADGE[rec.status] || STATUS_BADGE.Pending;
                  return (
                    <View key={rec._id} style={[styles.panelRow, idx === 0 && { borderTopWidth: 0 }]}>
                      <View style={{ flex: 1 }}>
                        <View style={styles.metaTopRow}>
                          <Text style={styles.rowTitle}>
                            {rec.fromDate} → {rec.toDate}
                          </Text>
                          <View style={[styles.tagPill, { backgroundColor: stStyle.bg }]}>
                            <Text style={[styles.tagText, { color: stStyle.text }]}>{rec.status}</Text>
                          </View>
                        </View>
                        <Text style={styles.rowReason}>{rec.title}</Text>
                        {rec.details ? <Text style={styles.rowSub}>{rec.details}</Text> : null}
                        {rec.reviewNote ? <Text style={styles.reviewNoteText}>Remarks: {rec.reviewNote}</Text> : null}
                      </View>
                    </View>
                  );
                })
              )}
            </View>
          </View>
        </View>
      )}

      {subTab === 'calendar' && (
        <SchoolTimingsAndCalendar rules={data.rules} calendar={data.academicCalendar} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  centerBox: { paddingVertical: 16, alignItems: 'center' },
  segRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 4,
    marginBottom: 16,
    gap: 4,
  },
  segBtn: { flex: 1, minWidth: 105, paddingVertical: 8, paddingHorizontal: 10, borderRadius: 7, alignItems: 'center' },
  segBtnActive: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: COLORS.border },
  segText: { fontSize: 12, fontWeight: '600', color: COLORS.muted, textAlign: 'center' },
  desktopSplit: { flexDirection: 'row', alignItems: 'flex-start', gap: 22 },
  leftCol: { width: '40%', minWidth: 320, marginBottom: 0 },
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
  cardHeading: { fontSize: 15.5, fontWeight: '700', color: COLORS.ink, marginBottom: 12 },
  cardSub: { fontSize: 12.5, color: COLORS.muted, marginBottom: 14, lineHeight: 18 },
  presetWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginBottom: 12 },
  presetChip: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 7,
  },
  presetChipActive: { backgroundColor: COLORS.sunnySoft, borderColor: COLORS.sunnyDark },
  presetChipText: { fontSize: 11.5, fontWeight: '600', color: COLORS.inkSoft },
  presetChipTextActive: { color: COLORS.sunnyDark, fontWeight: '700' },
  severityRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 12 },
  sevChip: {
    flex: 1,
    minWidth: 72,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: COLORS.border,
    backgroundColor: '#F8FAFC',
    alignItems: 'center',
  },
  sevChipActive: { backgroundColor: COLORS.indigoSoft, borderColor: COLORS.indigo },
  sevChipText: { fontSize: 12, fontWeight: '600', color: COLORS.muted },
  sevChipTextActive: { color: COLORS.indigoDark, fontWeight: '700' },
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
  countBadge: { backgroundColor: '#E2E8F0', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  countBadgeText: { fontSize: 11.5, fontWeight: '700', color: COLORS.inkSoft },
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
  leaveRow: { paddingHorizontal: 16, paddingVertical: 14, borderTopWidth: 1, borderTopColor: '#F1F5F9' },
  metaTopRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8, marginBottom: 4 },
  rowTitle: { fontSize: 14, fontWeight: '700', color: COLORS.ink },
  rowReason: { fontSize: 13.5, fontWeight: '600', color: COLORS.ink, marginTop: 2 },
  rowSub: { fontSize: 12.5, color: COLORS.muted, marginTop: 2, lineHeight: 18 },
  rowFoot: { fontSize: 11.5, color: COLORS.muted, marginTop: 4, fontWeight: '500' },
  reviewNoteText: { fontSize: 12, fontWeight: '600', color: COLORS.indigoDark, marginTop: 4 },
  dateBadge: { fontSize: 12, fontWeight: '700', color: COLORS.indigo },
  tagPill: { backgroundColor: '#F1F5F9', paddingHorizontal: 8, paddingVertical: 2, borderRadius: 5 },
  tagText: { fontSize: 11, fontWeight: '700', color: COLORS.inkSoft },
  rowActions: { flexDirection: 'row', gap: 8 },
  resolveBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    backgroundColor: COLORS.mintSoft,
    borderWidth: 1,
    borderColor: '#99F6E4',
    alignItems: 'center',
    justifyContent: 'center',
  },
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
  leaveActionArea: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 10, marginTop: 10 },
  leaveBtnRow: { flexDirection: 'row', gap: 8, marginBottom: 12 },
  decisionBtn: { flexDirection: 'row', alignItems: 'center', gap: 5, paddingHorizontal: 12, paddingVertical: 9, borderRadius: 8 },
  decisionBtnText: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },
  numGridRow: { flexDirection: 'row', gap: 10, flexWrap: 'wrap' },
  policyCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 18,
    ...CARD_SHADOW,
  },
  policyHeader: { flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 12 },
  iconBox: { width: 34, height: 34, borderRadius: 9, alignItems: 'center', justifyContent: 'center' },
  policyTitle: { flex: 1, fontSize: 14.5, fontWeight: '700', color: COLORS.ink },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusPillText: { fontSize: 11, fontWeight: '700' },
  policyItemRow: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  policyItemLabel: { fontSize: 11.5, fontWeight: '700', color: COLORS.muted, marginBottom: 2 },
  policyItemValue: { fontSize: 13, color: COLORS.ink, lineHeight: 18 },
  rightsCard: {
    backgroundColor: '#F0FDFA',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#99F6E4',
    padding: 18,
    ...CARD_SHADOW,
  },
  rightsTopRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 10 },
  rightsIconBox: {
    width: 38,
    height: 38,
    borderRadius: 10,
    backgroundColor: '#CCFBF1',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightsEyebrow: { fontSize: 10.5, fontWeight: '700', letterSpacing: 0.7, color: COLORS.mintDark },
  rightsTitle: { fontSize: 15.5, fontWeight: '700', color: COLORS.ink },
  rightsBody: { fontSize: 13, color: COLORS.inkSoft, lineHeight: 19 },
  rightsReportBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#99F6E4',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  rightsReportText: { fontSize: 12, fontWeight: '700', color: COLORS.mintDark },
});
