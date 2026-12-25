import React, { useMemo, useState } from 'react';
import {
  FlatList,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { COLORS } from '../../theme';
import {
  ConfirmModal,
  StatusBanner,
  useResponsive,
} from '../../components/UI';
import { parseGradeSection, toCompactCode } from '../../utils/classFormatters';

const PRIMARY_BLUE = '#2F5BD0';
const INK_DARK = '#18212F';
const LABEL_SLATE = '#526070';
const INPUT_BORDER = '#B8C0CC';
const CARD_BORDER = '#DDE1E8';
const ROW_DIVIDER = '#E8EBF0';

const buildClassCatalog = (classes = []) => {
  const groups = new Map();
  for (const cls of classes) {
    const parsed = parseGradeSection(cls.sclassName || '');
    const explicitGrade = cls.gradeName && String(cls.gradeName).trim();
    const gradeLabel = explicitGrade || (parsed.section ? `Class ${parsed.grade}` : cls.sclassName);
    const key = gradeLabel.toLowerCase();
    const sectionLabel = (cls.section || parsed.section || 'Standard').toUpperCase();

    if (!groups.has(key)) {
      groups.set(key, {
        key,
        gradeLabel,
        items: [],
      });
    }
    groups.get(key).items.push({
      _id: cls._id,
      sclassName: cls.sclassName,
      sectionLabel,
    });
  }
  return Array.from(groups.values()).map((grp) => ({
    ...grp,
    items: grp.items.sort((a, b) => a.sectionLabel.localeCompare(b.sectionLabel)),
  }));
};

const InlineSelect = ({ label, placeholder, options = [], selectedValue, onSelect, allowCustom = false }) => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selectedOption = options.find((o) => String(o.value) === String(selectedValue));
  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => String(o.label || '').toLowerCase().includes(q));
  }, [options, query]);

  const trimmed = query.trim();
  const hasExact = options.some((o) => String(o.label || '').trim().toLowerCase() === trimmed.toLowerCase());

  const closeModal = () => {
    setOpen(false);
    setQuery('');
  };

  return (
    <View style={styles.fieldCol}>
      {label ? <Text style={styles.fieldLabel}>{label}</Text> : null}
      <TouchableOpacity
        style={styles.selectBox}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <Text style={[styles.selectText, !selectedOption && { color: '#94A3B8' }]} numberOfLines={1}>
          {selectedOption ? selectedOption.label : selectedValue || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={16} color={LABEL_SLATE} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={closeModal}>
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={closeModal}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}} style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>{label || 'Select option'}</Text>
              <TouchableOpacity onPress={closeModal} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={20} color={INK_DARK} />
              </TouchableOpacity>
            </View>

            {(options.length > 5 || allowCustom) && (
              <View style={styles.modalSearchWrap}>
                <Ionicons name="search-outline" size={16} color={LABEL_SLATE} />
                <TextInput
                  value={query}
                  onChangeText={setQuery}
                  placeholder={allowCustom ? 'Search or type name...' : 'Search...'}
                  placeholderTextColor="#94A3B8"
                  style={styles.modalSearchInput}
                />
              </View>
            )}

            {filteredOptions.length === 0 ? (
              <Text style={styles.emptyModalText}>No options available.</Text>
            ) : (
              <FlatList
                data={filteredOptions}
                keyExtractor={(item, idx) => `${String(item.value)}-${idx}`}
                style={{ maxHeight: 280 }}
                showsVerticalScrollIndicator={false}
                renderItem={({ item }) => {
                  const active = String(item.value) === String(selectedValue);
                  return (
                    <TouchableOpacity
                      style={[styles.optionRow, active && styles.optionRowActive]}
                      onPress={() => {
                        onSelect(item.value, item);
                        closeModal();
                      }}
                    >
                      <Text style={[styles.optionText, active && styles.optionTextActive]}>{item.label}</Text>
                      {active && <Ionicons name="checkmark" size={18} color={PRIMARY_BLUE} />}
                    </TouchableOpacity>
                  );
                }}
              />
            )}

            {allowCustom && trimmed && !hasExact ? (
              <TouchableOpacity
                style={styles.customOptionBtn}
                onPress={() => {
                  onSelect(trimmed, { label: trimmed, value: trimmed, isCustom: true });
                  closeModal();
                }}
              >
                <Ionicons name="add-circle-outline" size={17} color={PRIMARY_BLUE} />
                <Text style={styles.customOptionText}>Use "{trimmed}"</Text>
              </TouchableOpacity>
            ) : null}
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
};

const formatStudentAssigned = (student, classCatalog) => {
  const clsName = student.sclassName?.sclassName || '';
  if (!clsName) return 'Unassigned';
  for (const grp of classCatalog) {
    const match = grp.items.find(
      (i) => i._id === (student.sclassName?._id || student.sclassName) || i.sclassName === clsName
    );
    if (match) {
      return match.sectionLabel === 'STANDARD'
        ? grp.gradeLabel
        : `${grp.gradeLabel} · ${match.sectionLabel}`;
    }
  }
  const parsed = parseGradeSection(clsName);
  return parsed.section ? `Class ${parsed.grade} · ${parsed.section}` : clsName;
};

const formatTeacherAssigned = (teacher) => {
  if (Array.isArray(teacher.assignedSubjects) && teacher.assignedSubjects.length > 0) {
    const grouped = new Map();
    for (const a of teacher.assignedSubjects) {
      const subj = a.subjectName || 'Subject';
      const code = toCompactCode(a.gradeName || '');
      const sec = a.sectionLabel || '';
      const tag =
        sec.toUpperCase() === 'ALL'
          ? a.gradeName || 'All sections'
          : code && sec && sec.toUpperCase() !== 'STANDARD'
            ? `${code}${sec}`
            : [a.gradeName, sec !== 'STANDARD' ? sec : ''].filter(Boolean).join(' ');
      if (!grouped.has(subj)) grouped.set(subj, []);
      if (tag && !grouped.get(subj).includes(tag)) grouped.get(subj).push(tag);
    }
    return Array.from(grouped.entries())
      .map(([subj, tags]) => (tags.length > 0 ? `${subj} · ${tags.join(', ')}` : subj))
      .join(' | ');
  }
  const subName = teacher.teachSubject?.subName;
  const clsName = teacher.teachSclass?.sclassName;
  if (subName && clsName) return `${subName} · ${clsName}`;
  return subName || clsName || 'Unassigned';
};

const AdminDirectorySection = ({
  adminId,
  classes,
  students,
  teachers,
  subjects,
  onReload,
}) => {
  const { isDesktop } = useResponsive();
  const [roleTab, setRoleTab] = useState('student'); // student | teacher

  // Shared identity & contact fields
  const [fullName, setFullName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');

  // Student fields & assignment state
  const [fatherName, setFatherName] = useState('');
  const [motherName, setMotherName] = useState('');
  const [stuGradeKey, setStuGradeKey] = useState('');
  const [stuClassId, setStuClassId] = useState('');
  const [stuRoll, setStuRoll] = useState('');

  // Teacher fields & assignment rows
  const [teaEmail, setTeaEmail] = useState('');
  const [teacherAssignments, setTeacherAssignments] = useState([
    { subjectName: '', gradeKey: '', sectionValue: 'ALL' },
  ]);

  // Shared credentials sub-section
  const [tempPassword, setTempPassword] = useState('');

  // Edit existing student modal state
  const [editingStudent, setEditingStudent] = useState(null);
  const [editStuName, setEditStuName] = useState('');
  const [editFatherName, setEditFatherName] = useState('');
  const [editMotherName, setEditMotherName] = useState('');
  const [editStuRoll, setEditStuRoll] = useState('');
  const [editStuMobile, setEditStuMobile] = useState('');
  const [savingStudent, setSavingStudent] = useState(false);

  const [submitting, setSubmitting] = useState(false);
  const [loginStatus, setLoginStatus] = useState(null);

  // Recent logins search/filter
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all'); // all | Student | Teacher

  // Delete confirmation modal
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const classCatalog = useMemo(() => buildClassCatalog(classes), [classes]);
  const gradeOptions = useMemo(
    () => classCatalog.map((g) => ({ label: g.gradeLabel, value: g.key })),
    [classCatalog]
  );

  const selectedStudentGrade = useMemo(
    () => classCatalog.find((g) => g.key === stuGradeKey),
    [classCatalog, stuGradeKey]
  );

  const studentSectionOptions = useMemo(() => {
    if (!selectedStudentGrade) return [];
    return selectedStudentGrade.items.map((item) => ({
      label: item.sectionLabel === 'STANDARD' ? 'Standard' : item.sectionLabel,
      value: item._id,
    }));
  }, [selectedStudentGrade]);

  const subjectNameOptions = useMemo(() => {
    const names = new Set();
    for (const sub of subjects || []) {
      if (sub.subName) names.add(String(sub.subName).trim());
    }
    for (const cls of classes || []) {
      if (Array.isArray(cls.subjectAllocations)) {
        for (const alloc of cls.subjectAllocations) {
          if (alloc.subject) names.add(String(alloc.subject).trim());
        }
      }
    }
    return Array.from(names)
      .sort((a, b) => a.localeCompare(b))
      .map((name) => ({ label: name, value: name }));
  }, [subjects, classes]);

  const handleSelectStudentGrade = (gradeKey) => {
    setStuGradeKey(gradeKey);
    const grp = classCatalog.find((g) => g.key === gradeKey);
    if (grp && grp.items.length === 1) {
      setStuClassId(grp.items[0]._id);
    } else {
      setStuClassId('');
    }
  };

  const updateTeacherRow = (idx, patch) => {
    setTeacherAssignments((prev) =>
      prev.map((row, i) => (i === idx ? { ...row, ...patch } : row))
    );
  };

  const resolveSubjectIdForClass = (subjectName, classId) => {
    if (!subjectName || !classId) return null;
    const match = (subjects || []).find(
      (s) =>
        (s.sclassName?._id || s.sclassName) === classId &&
        String(s.subName || '').trim().toLowerCase() === subjectName.trim().toLowerCase()
    );
    return match?._id || null;
  };

  const handleCreateLogin = async () => {
    setLoginStatus(null);
    const cleanName = fullName.trim();
    const cleanMobile = mobileNumber.trim();

    if (!cleanName || !tempPassword) {
      setLoginStatus({
        variant: 'error',
        text: 'Fill in Full name and Temporary password.',
      });
      return;
    }

    if (roleTab === 'student') {
      const cleanRoll = stuRoll.trim();
      if (!stuClassId || !cleanRoll) {
        setLoginStatus({
          variant: 'error',
          text: 'Select Class, Section, and enter Roll number under Login credentials.',
        });
        return;
      }
      setSubmitting(true);
      try {
        const res = await api.post('/StudentReg', {
          name: cleanName,
          fatherName: fatherName.trim() || undefined,
          motherName: motherName.trim() || undefined,
          mobileNumber: cleanMobile || undefined,
          rollNum: cleanRoll,
          password: tempPassword,
          sclassName: stuClassId,
          adminID: adminId,
        });
        if (res.data?.message) {
          setLoginStatus({ variant: 'warning', text: res.data.message });
        } else {
          setFullName('');
          setFatherName('');
          setMotherName('');
          setMobileNumber('');
          setTempPassword('');
          setStuRoll('');
          setLoginStatus({
            variant: 'success',
            text: `Student login created for ${cleanName} (Roll #${cleanRoll.toUpperCase()}).`,
          });
          await onReload();
        }
      } catch (e) {
        setLoginStatus({ variant: 'error', text: 'Could not create student login.' });
      } finally {
        setSubmitting(false);
      }
      return;
    }

    // Teacher creation
    const cleanEmail = teaEmail.trim();
    if (!cleanEmail) {
      setLoginStatus({
        variant: 'error',
        text: 'Enter Faculty Email address under Login credentials.',
      });
      return;
    }

    const validRows = teacherAssignments.filter((r) => r.subjectName || r.gradeKey);
    const resolvedAssignments = [];
    for (const row of validRows) {
      const grp = classCatalog.find((g) => g.key === row.gradeKey);
      if (!grp) {
        if (row.subjectName) {
          resolvedAssignments.push({
            subjectName: row.subjectName,
            gradeName: '',
            sectionLabel: '',
          });
        }
        continue;
      }
      if (row.sectionValue === 'ALL') {
        for (const item of grp.items) {
          resolvedAssignments.push({
            subjectName: row.subjectName,
            subjectId: resolveSubjectIdForClass(row.subjectName, item._id),
            gradeName: grp.gradeLabel,
            classId: item._id,
            sectionLabel: item.sectionLabel,
          });
        }
      } else {
        const secItem = grp.items.find((i) => i._id === row.sectionValue) || grp.items[0];
        if (secItem) {
          resolvedAssignments.push({
            subjectName: row.subjectName,
            subjectId: resolveSubjectIdForClass(row.subjectName, secItem._id),
            gradeName: grp.gradeLabel,
            classId: secItem._id,
            sectionLabel: secItem.sectionLabel,
          });
        }
      }
    }

    const firstWithClass = resolvedAssignments.find((a) => a.classId);
    const firstWithSubj = resolvedAssignments.find((a) => a.subjectId);

    setSubmitting(true);
    try {
      const res = await api.post('/TeacherReg', {
        name: cleanName,
        mobileNumber: cleanMobile || undefined,
        email: cleanEmail,
        password: tempPassword,
        school: adminId,
        ...(firstWithClass ? { teachSclass: firstWithClass.classId } : {}),
        ...(firstWithSubj ? { teachSubject: firstWithSubj.subjectId } : {}),
        subjectAssignments: resolvedAssignments,
      });
      if (res.data?.message) {
        setLoginStatus({ variant: 'warning', text: res.data.message });
      } else {
        setFullName('');
        setMobileNumber('');
        setTeaEmail('');
        setTempPassword('');
        setTeacherAssignments([{ subjectName: '', gradeKey: '', sectionValue: 'ALL' }]);
        setLoginStatus({
          variant: 'success',
          text: `Teacher login created for ${cleanName} (${cleanEmail}).`,
        });
        await onReload();
      }
    } catch (e) {
      setLoginStatus({ variant: 'error', text: 'Could not create teacher login.' });
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      const endpoint =
        deleteTarget.type === 'Student'
          ? `/Student/${deleteTarget.id}`
          : `/Teacher/${deleteTarget.id}`;
      await api.delete(endpoint);
      setDeleteTarget(null);
      await onReload();
    } catch (e) {
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const openEditStudent = (student) => {
    setEditingStudent(student);
    setEditStuName(student.name || '');
    setEditFatherName(student.fatherName || '');
    setEditMotherName(student.motherName || '');
    setEditStuRoll(student.rollNum ? String(student.rollNum) : '');
    setEditStuMobile(student.mobileNumber || '');
  };

  const handleSaveStudentEdit = async () => {
    if (!editingStudent) return;
    if (!editStuName.trim()) {
      setLoginStatus({ variant: 'error', text: 'Student name cannot be empty.' });
      return;
    }
    setSavingStudent(true);
    try {
      await api.put(`/Student/${editingStudent._id}`, {
        name: editStuName.trim(),
        fatherName: editFatherName.trim(),
        motherName: editMotherName.trim(),
        rollNum: editStuRoll.trim(),
        mobileNumber: editStuMobile.trim(),
      });
      setLoginStatus({
        variant: 'success',
        text: `Updated student details for ${editStuName.trim()}.`,
      });
      setEditingStudent(null);
      await onReload();
    } catch (e) {
      setLoginStatus({ variant: 'error', text: 'Failed to update student data.' });
    } finally {
      setSavingStudent(false);
    }
  };

  const recentLogins = useMemo(() => {
    const stuRows = (students || []).map((s) => {
      const parents = [
        s.fatherName ? `Father: ${s.fatherName}` : null,
        s.motherName ? `Mother: ${s.motherName}` : null,
      ]
        .filter(Boolean)
        .join(' · ');
      return {
        _id: s._id,
        raw: s,
        name: s.name || 'Student',
        parentInfo: parents,
        loginId: s.rollNum || '-',
        role: 'Student',
        assignedTo: formatStudentAssigned(s, classCatalog),
        fatherName: s.fatherName,
        motherName: s.motherName,
        createdAt: s.createdAt ? new Date(s.createdAt).getTime() : 0,
      };
    });
    const teaRows = (teachers || []).map((t) => ({
      _id: t._id,
      raw: t,
      name: t.name || 'Teacher',
      parentInfo: '',
      loginId: t.email || '-',
      role: 'Teacher',
      assignedTo: formatTeacherAssigned(t),
      createdAt: t.createdAt ? new Date(t.createdAt).getTime() : 0,
    }));
    const combined = [...stuRows, ...teaRows].sort((a, b) => b.createdAt - a.createdAt);
    const q = search.trim().toLowerCase();
    return combined.filter((row) => {
      if (roleFilter !== 'all' && row.role !== roleFilter) return false;
      if (!q) return true;
      return (
        String(row.name).toLowerCase().includes(q) ||
        String(row.fatherName || '').toLowerCase().includes(q) ||
        String(row.motherName || '').toLowerCase().includes(q) ||
        String(row.loginId).toLowerCase().includes(q) ||
        String(row.role).toLowerCase().includes(q) ||
        String(row.assignedTo).toLowerCase().includes(q)
      );
    });
  }, [students, teachers, classCatalog, search, roleFilter]);

  return (
    <View style={styles.pageWrap}>
      {/* Card 1: Create login */}
      <View style={styles.cardBox}>
        <View style={styles.roleSwitchRow}>
          {[
            { key: 'student', label: 'Student' },
            { key: 'teacher', label: 'Teacher' },
          ].map((btn) => {
            const active = roleTab === btn.key;
            return (
              <TouchableOpacity
                key={btn.key}
                style={[styles.roleToggleBtn, active ? styles.roleToggleActive : styles.roleToggleInactive]}
                onPress={() => {
                  setRoleTab(btn.key);
                  setLoginStatus(null);
                }}
                activeOpacity={0.85}
              >
                <Text style={[styles.roleToggleText, active ? styles.roleToggleTextActive : styles.roleToggleTextInactive]}>
                  {btn.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Common fields row */}
        <View style={isDesktop ? styles.gridRow : styles.stackRow}>
          <View style={styles.fieldCol}>
            <Text style={styles.fieldLabel}>Full name</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Full name"
              placeholderTextColor="#94A3B8"
              style={styles.inputBox}
            />
          </View>
          <View style={styles.fieldCol}>
            <Text style={styles.fieldLabel}>
              {roleTab === 'student' ? 'Parent mobile number' : 'Mobile number'}
            </Text>
            <TextInput
              value={mobileNumber}
              onChangeText={setMobileNumber}
              placeholder={roleTab === 'student' ? 'Parent 10-digit mobile' : '10-digit mobile'}
              placeholderTextColor="#94A3B8"
              keyboardType="phone-pad"
              style={styles.inputBox}
            />
          </View>
        </View>

        {/* Student-specific fields & class assignment */}
        {roleTab === 'student' && (
          <>
            <View style={isDesktop ? styles.gridRow : styles.stackRow}>
              <View style={styles.fieldCol}>
                <Text style={styles.fieldLabel}>Father name</Text>
                <TextInput
                  value={fatherName}
                  onChangeText={setFatherName}
                  placeholder="Father full name"
                  placeholderTextColor="#94A3B8"
                  style={styles.inputBox}
                />
              </View>
              <View style={styles.fieldCol}>
                <Text style={styles.fieldLabel}>Mother name</Text>
                <TextInput
                  value={motherName}
                  onChangeText={setMotherName}
                  placeholder="Mother full name"
                  placeholderTextColor="#94A3B8"
                  style={styles.inputBox}
                />
              </View>
            </View>

            <Text style={styles.subHeading}>Assign class</Text>
            <View style={isDesktop ? styles.gridRow : styles.stackRow}>
              <InlineSelect
                label="Class"
                placeholder="Select class"
                options={gradeOptions}
                selectedValue={stuGradeKey}
                onSelect={handleSelectStudentGrade}
              />
              <InlineSelect
                label="Section"
                placeholder={stuGradeKey ? 'Select section' : 'Select class first'}
                options={studentSectionOptions}
                selectedValue={stuClassId}
                onSelect={setStuClassId}
              />
            </View>

            <Text style={styles.subHeading}>Login credentials</Text>
            <View style={isDesktop ? styles.gridRow : styles.stackRow}>
              <View style={styles.fieldCol}>
                <Text style={styles.fieldLabel}>Roll number</Text>
                <TextInput
                  value={stuRoll}
                  onChangeText={setStuRoll}
                  placeholder="Roll number"
                  placeholderTextColor="#94A3B8"
                  style={styles.inputBox}
                />
              </View>
              <View style={styles.fieldCol}>
                <Text style={styles.fieldLabel}>Temporary password</Text>
                <TextInput
                  value={tempPassword}
                  onChangeText={setTempPassword}
                  placeholder="Changed at first login"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  style={styles.inputBox}
                />
              </View>
            </View>
          </>
        )}

        {/* Teacher-specific subject assignments & login credentials */}
        {roleTab === 'teacher' && (
          <>
            <Text style={styles.subHeading}>Assign subjects</Text>
            <View style={{ gap: 10 }}>
              {teacherAssignments.map((row, idx) => {
                const rowGrade = classCatalog.find((g) => g.key === row.gradeKey);
                const rowSections = [
                  { label: 'All sections', value: 'ALL' },
                  ...(rowGrade
                    ? rowGrade.items.map((item) => ({
                        label: item.sectionLabel === 'STANDARD' ? 'Standard' : item.sectionLabel,
                        value: item._id,
                      }))
                    : []),
                ];
                return (
                  <View key={idx} style={[isDesktop ? styles.gridRow : styles.stackRow, { alignItems: isDesktop ? 'flex-end' : 'stretch' }]}>
                    <InlineSelect
                      label="Subject"
                      placeholder="Select subject"
                      options={subjectNameOptions}
                      selectedValue={row.subjectName}
                      allowCustom
                      onSelect={(val) => updateTeacherRow(idx, { subjectName: val })}
                    />
                    <InlineSelect
                      label="Class"
                      placeholder="Select class"
                      options={gradeOptions}
                      selectedValue={row.gradeKey}
                      onSelect={(val) => updateTeacherRow(idx, { gradeKey: val, sectionValue: 'ALL' })}
                    />
                    <InlineSelect
                      label="Section"
                      placeholder="All sections"
                      options={rowSections}
                      selectedValue={row.sectionValue}
                      onSelect={(val) => updateTeacherRow(idx, { sectionValue: val })}
                    />
                    {teacherAssignments.length > 1 && (
                      <TouchableOpacity
                        style={styles.removeRowBtn}
                        onPress={() => setTeacherAssignments((prev) => prev.filter((_, i) => i !== idx))}
                      >
                        <Ionicons name="close" size={16} color={LABEL_SLATE} />
                      </TouchableOpacity>
                    )}
                  </View>
                );
              })}
            </View>
            <TouchableOpacity
              style={styles.addSubjectDashedBtn}
              onPress={() =>
                setTeacherAssignments((prev) => [
                  ...prev,
                  { subjectName: '', gradeKey: '', sectionValue: 'ALL' },
                ])
              }
              activeOpacity={0.85}
            >
              <Text style={styles.addSubjectDashedText}>+ Add subject</Text>
            </TouchableOpacity>

            <Text style={styles.subHeading}>Login credentials</Text>
            <View style={isDesktop ? styles.gridRow : styles.stackRow}>
              <View style={styles.fieldCol}>
                <Text style={styles.fieldLabel}>Email address</Text>
                <TextInput
                  value={teaEmail}
                  onChangeText={setTeaEmail}
                  placeholder="teacher@school.edu"
                  placeholderTextColor="#94A3B8"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.inputBox}
                />
              </View>
              <View style={styles.fieldCol}>
                <Text style={styles.fieldLabel}>Temporary password</Text>
                <TextInput
                  value={tempPassword}
                  onChangeText={setTempPassword}
                  placeholder="Changed at first login"
                  placeholderTextColor="#94A3B8"
                  secureTextEntry
                  style={styles.inputBox}
                />
              </View>
            </View>
          </>
        )}

        <StatusBanner
          message={loginStatus?.text}
          variant={loginStatus?.variant || 'info'}
          onDismiss={() => setLoginStatus(null)}
        />

        <TouchableOpacity
          style={[styles.createBtn, submitting && { opacity: 0.7 }]}
          onPress={handleCreateLogin}
          disabled={submitting}
          activeOpacity={0.85}
        >
          <Text style={styles.createBtnText}>{submitting ? 'Creating...' : 'Create login'}</Text>
        </TouchableOpacity>
      </View>

      {/* Card 2: Recent logins */}
      <View style={styles.cardBox}>
        <View style={styles.recentHeaderRow}>
          <Text style={styles.subHeading}>Recent logins</Text>
          <View style={styles.recentControls}>
            <View style={styles.filterPills}>
              {[
                { key: 'all', label: 'All' },
                { key: 'Student', label: 'Student' },
                { key: 'Teacher', label: 'Teacher' },
              ].map((pill) => {
                const active = roleFilter === pill.key;
                return (
                  <TouchableOpacity
                    key={pill.key}
                    style={[styles.filterPill, active && styles.filterPillActive]}
                    onPress={() => setRoleFilter(pill.key)}
                  >
                    <Text style={[styles.filterPillText, active && styles.filterPillTextActive]}>{pill.label}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>
            <View style={styles.compactSearch}>
              <Ionicons name="search-outline" size={14} color={LABEL_SLATE} />
              <TextInput
                value={search}
                onChangeText={setSearch}
                placeholder="Search logins..."
                placeholderTextColor="#94A3B8"
                style={styles.compactSearchInput}
              />
            </View>
          </View>
        </View>

        {recentLogins.length === 0 ? (
          <Text style={styles.emptyTableText}>
            {search || roleFilter !== 'all' ? 'No logins match your filter.' : 'No student or teacher logins created yet.'}
          </Text>
        ) : (
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={{ minWidth: isDesktop ? 880 : 540, flex: 1 }}>
              <View style={styles.tableHeadRow}>
                <Text style={[styles.thCell, { flex: 1.5 }]}>Name</Text>
                <Text style={[styles.thCell, { flex: 1.15 }]}>Login ID</Text>
                <Text style={[styles.thCell, { flex: 0.75 }]}>Role</Text>
                <Text style={[styles.thCell, { flex: 1.4 }]}>Assigned to</Text>
                <View style={{ width: 76 }} />
              </View>
              {recentLogins.map((row) => (
                <View key={`${row.role}-${row._id}`} style={styles.tableDataRow}>
                  <View style={{ flex: 1.5, paddingRight: 10 }}>
                    <Text style={styles.tdCellText} numberOfLines={1}>{row.name}</Text>
                    {row.parentInfo ? (
                      <Text style={styles.tdSubText} numberOfLines={1}>{row.parentInfo}</Text>
                    ) : null}
                  </View>
                  <Text style={[styles.tdCell, { flex: 1.15 }]} numberOfLines={1}>{row.loginId}</Text>
                  <Text style={[styles.tdCell, { flex: 0.75 }]} numberOfLines={1}>{row.role}</Text>
                  <Text style={[styles.tdCell, { flex: 1.4 }]} numberOfLines={1}>{row.assignedTo}</Text>
                  <View style={{ width: 76, flexDirection: 'row', justifyContent: 'flex-end', gap: 6 }}>
                    {row.role === 'Student' && (
                      <TouchableOpacity
                        onPress={() => openEditStudent(row.raw)}
                        style={styles.rowEditBtn}
                      >
                        <Ionicons name="create-outline" size={15} color={PRIMARY_BLUE} />
                      </TouchableOpacity>
                    )}
                    <TouchableOpacity
                      onPress={() =>
                        setDeleteTarget({
                          type: row.role,
                          id: row._id,
                          label: `${row.name} (${row.loginId})`,
                        })
                      }
                      style={styles.rowDeleteBtn}
                    >
                      <Ionicons name="trash-outline" size={15} color={COLORS.coralDark} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </View>
          </ScrollView>
        )}
      </View>

      <Modal
        visible={Boolean(editingStudent)}
        transparent
        animationType="fade"
        onRequestClose={() => setEditingStudent(null)}
      >
        <TouchableOpacity style={styles.modalBackdrop} activeOpacity={1} onPress={() => setEditingStudent(null)}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}} style={[styles.modalSheet, { maxWidth: 480, gap: 10 }]}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Update Student Data</Text>
              <TouchableOpacity onPress={() => setEditingStudent(null)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={20} color={INK_DARK} />
              </TouchableOpacity>
            </View>
            <View>
              <Text style={styles.fieldLabel}>Name</Text>
              <TextInput
                value={editStuName}
                onChangeText={setEditStuName}
                placeholder="Student name"
                placeholderTextColor="#94A3B8"
                style={styles.inputBox}
              />
            </View>
            <View>
              <Text style={styles.fieldLabel}>Father name</Text>
              <TextInput
                value={editFatherName}
                onChangeText={setEditFatherName}
                placeholder="Father full name"
                placeholderTextColor="#94A3B8"
                style={styles.inputBox}
              />
            </View>
            <View>
              <Text style={styles.fieldLabel}>Mother name</Text>
              <TextInput
                value={editMotherName}
                onChangeText={setEditMotherName}
                placeholder="Mother full name"
                placeholderTextColor="#94A3B8"
                style={styles.inputBox}
              />
            </View>
            <View style={styles.gridRow}>
              <View style={[styles.fieldCol, { minWidth: 140 }]}>
                <Text style={styles.fieldLabel}>Roll number</Text>
                <TextInput
                  value={editStuRoll}
                  onChangeText={setEditStuRoll}
                  placeholder="Roll number"
                  placeholderTextColor="#94A3B8"
                  style={styles.inputBox}
                />
              </View>
              <View style={[styles.fieldCol, { minWidth: 140 }]}>
                <Text style={styles.fieldLabel}>Parent mobile number</Text>
                <TextInput
                  value={editStuMobile}
                  onChangeText={setEditStuMobile}
                  placeholder="Parent 10-digit mobile"
                  placeholderTextColor="#94A3B8"
                  keyboardType="phone-pad"
                  style={styles.inputBox}
                />
              </View>
            </View>
            <View style={styles.editModalActions}>
              <TouchableOpacity
                style={styles.editCancelBtn}
                onPress={() => setEditingStudent(null)}
              >
                <Text style={styles.editCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.createBtn, savingStudent && { opacity: 0.7 }]}
                onPress={handleSaveStudentEdit}
                disabled={savingStudent}
              >
                <Text style={styles.createBtnText}>{savingStudent ? 'Saving...' : 'Save changes'}</Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title={`Remove ${deleteTarget?.type || 'Login'}?`}
        message={`Remove "${deleteTarget?.label || ''}" from the school directory? This action cannot be undone.`}
        confirmLabel={`Remove ${deleteTarget?.type || ''}`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
      />
    </View>
  );
};

export default AdminDirectorySection;

const styles = StyleSheet.create({
  pageWrap: {
    maxWidth: 960,
    width: '100%',
    alignSelf: 'center',
    gap: 16,
  },
  cardBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: CARD_BORDER,
    borderRadius: 12,
    padding: 20,
    gap: 14,
  },
  roleSwitchRow: {
    flexDirection: 'row',
    gap: 8,
  },
  roleToggleBtn: {
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: PRIMARY_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  roleToggleActive: { backgroundColor: PRIMARY_BLUE },
  roleToggleInactive: { backgroundColor: '#FFFFFF' },
  roleToggleText: { fontSize: 14, fontWeight: '600' },
  roleToggleTextActive: { color: '#FFFFFF' },
  roleToggleTextInactive: { color: PRIMARY_BLUE },
  gridRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  stackRow: {
    gap: 12,
  },
  fieldCol: {
    flex: 1,
    minWidth: 200,
  },
  fieldLabel: {
    fontSize: 13.5,
    fontWeight: '500',
    color: LABEL_SLATE,
    marginBottom: 4,
  },
  inputBox: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 8,
    paddingHorizontal: 10,
    fontSize: 14,
    color: INK_DARK,
    backgroundColor: '#FFFFFF',
  },
  selectBox: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 8,
    paddingHorizontal: 10,
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  selectText: {
    flex: 1,
    fontSize: 14,
    color: INK_DARK,
  },
  subHeading: {
    fontSize: 18,
    fontWeight: '700',
    color: INK_DARK,
    marginTop: 2,
  },
  addSubjectDashedBtn: {
    alignSelf: 'flex-start',
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: PRIMARY_BLUE,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addSubjectDashedText: {
    fontSize: 14,
    fontWeight: '600',
    color: PRIMARY_BLUE,
  },
  removeRowBtn: {
    width: 34,
    height: 44,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    backgroundColor: '#F8FAFC',
  },
  createBtn: {
    alignSelf: 'flex-end',
    minHeight: 44,
    paddingHorizontal: 22,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: PRIMARY_BLUE,
    backgroundColor: PRIMARY_BLUE,
    alignItems: 'center',
    justifyContent: 'center',
  },
  createBtnText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  recentHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
  },
  recentControls: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: 8,
  },
  filterPills: {
    flexDirection: 'row',
    gap: 6,
  },
  filterPill: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 7,
    borderWidth: 1,
    borderColor: CARD_BORDER,
    backgroundColor: '#FFFFFF',
  },
  filterPillActive: {
    backgroundColor: '#EFF4FF',
    borderColor: '#BFDBFE',
  },
  filterPillText: {
    fontSize: 12,
    fontWeight: '600',
    color: LABEL_SLATE,
  },
  filterPillTextActive: {
    color: PRIMARY_BLUE,
  },
  compactSearch: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 8,
    paddingHorizontal: 10,
    minHeight: 34,
    minWidth: 170,
    backgroundColor: '#FFFFFF',
  },
  compactSearchInput: {
    flex: 1,
    fontSize: 13,
    color: INK_DARK,
    paddingVertical: 4,
  },
  tableHeadRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingBottom: 8,
  },
  thCell: {
    fontSize: 13.5,
    fontWeight: '700',
    color: LABEL_SLATE,
    paddingRight: 10,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: ROW_DIVIDER,
    paddingVertical: 12,
  },
  tdCell: {
    fontSize: 14,
    color: INK_DARK,
    paddingRight: 10,
  },
  tdCellText: {
    fontSize: 14,
    fontWeight: '600',
    color: INK_DARK,
  },
  tdSubText: {
    fontSize: 12,
    color: LABEL_SLATE,
    marginTop: 2,
  },
  emptyTableText: {
    fontSize: 13.5,
    color: LABEL_SLATE,
    paddingVertical: 12,
  },
  rowEditBtn: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: '#EFF4FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowDeleteBtn: {
    width: 30,
    height: 30,
    borderRadius: 7,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  editCancelBtn: {
    minHeight: 44,
    paddingHorizontal: 18,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  editCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: LABEL_SLATE,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalSheet: {
    width: '100%',
    maxWidth: 440,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: CARD_BORDER,
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  modalTitle: { fontSize: 16, fontWeight: '700', color: INK_DARK },
  modalSearchWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: INPUT_BORDER,
    borderRadius: 8,
    paddingHorizontal: 10,
    minHeight: 38,
    marginBottom: 8,
  },
  modalSearchInput: { flex: 1, fontSize: 13.5, color: INK_DARK, paddingVertical: 6 },
  emptyModalText: { fontSize: 13.5, color: LABEL_SLATE, textAlign: 'center', paddingVertical: 16 },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
    paddingHorizontal: 10,
    borderRadius: 8,
    borderBottomWidth: 1,
    borderBottomColor: ROW_DIVIDER,
  },
  optionRowActive: { backgroundColor: '#EFF4FF' },
  optionText: { fontSize: 14, color: INK_DARK },
  optionTextActive: { color: PRIMARY_BLUE, fontWeight: '700' },
  customOptionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: '#EFF4FF',
    borderWidth: 1,
    borderColor: '#BFDBFE',
  },
  customOptionText: { fontSize: 13.5, fontWeight: '600', color: PRIMARY_BLUE },
});
