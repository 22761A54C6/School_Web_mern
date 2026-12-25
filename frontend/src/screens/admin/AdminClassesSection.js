import React, { useMemo, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import api from '../../api/client';
import { CARD_SHADOW, COLORS } from '../../theme';
import {
  ConfirmModal,
  DirectoryPanel,
  PrimaryButton,
  SearchField,
  StatusBanner,
  useResponsive,
} from '../../components/UI';
import { parseGradeSection, toCompactCode } from '../../utils/classFormatters';

const DEFAULT_SECTIONS = () => [
  { _id: null, section: 'A', capacity: '40', room: '201' },
  { _id: null, section: 'B', capacity: '40', room: '202' },
];

const DEFAULT_SUBJECTS = () => [
  { subject: 'Mathematics', sections: 'A, B', periodsPerWeek: '6' },
  { subject: 'English', sections: 'A, B', periodsPerWeek: '6' },
  { subject: 'Science', sections: 'A, B', periodsPerWeek: '5' },
];

const DEFAULT_FEES = () => [
  { feeType: 'Tuition', amount: '24000', frequency: 'Yearly', dueDate: '10 June' },
  { feeType: 'Exam', amount: '1500', frequency: 'Per term', dueDate: '1 September' },
  { feeType: 'Transport (optional)', amount: '900', frequency: 'Monthly', dueDate: '5th of month' },
];

const DEFAULT_STAFF = () => [
  { role: 'Coordinator' },
  { role: 'Attendant' },
];

const groupClasses = (classes = []) => {
  const map = new Map();
  for (const cls of classes) {
    const parsed = parseGradeSection(cls.sclassName || '');
    const explicitGrade = cls.gradeName && cls.section ? cls.gradeName : null;
    const groupKey = explicitGrade
      ? `GRADE:${explicitGrade.toLowerCase()}`
      : parsed.section
        ? `GRADE:${parsed.grade}`
        : `SINGLE:${cls._id}`;

    if (!map.has(groupKey)) {
      map.set(groupKey, {
        key: groupKey,
        isGrouped: Boolean(explicitGrade || parsed.section),
        gradeLabel: explicitGrade || (parsed.section ? `Class ${parsed.grade}` : cls.sclassName),
        academicYear: cls.academicYear || '',
        medium: cls.medium || '',
        items: [],
      });
    }
    const grp = map.get(groupKey);
    if (!grp.academicYear && cls.academicYear) grp.academicYear = cls.academicYear;
    if (!grp.medium && cls.medium) grp.medium = cls.medium;
    grp.items.push(cls);
  }
  return Array.from(map.values()).map((grp) => ({
    ...grp,
    items: grp.items.sort((a, b) => String(a.sclassName).localeCompare(String(b.sclassName))),
  }));
};

const TableCellInput = ({ value, onChangeText, placeholder, keyboardType = 'default', style }) => (
  <View style={[styles.cellInputBox, style]}>
    <TextInput
      value={value}
      onChangeText={onChangeText}
      placeholder={placeholder}
      placeholderTextColor="#94A3B8"
      keyboardType={keyboardType}
      style={styles.cellInput}
    />
  </View>
);

const DashedAddButton = ({ label, onPress }) => (
  <TouchableOpacity style={styles.dashedBtn} onPress={onPress} activeOpacity={0.8}>
    <Ionicons name="add" size={15} color={COLORS.inkSoft} />
    <Text style={styles.dashedBtnText}>{label}</Text>
  </TouchableOpacity>
);

const SectionMultiSelectCell = ({ value, availableSections = [], onChange }) => {
  const [open, setOpen] = useState(false);

  const selectedList = useMemo(() => {
    const allowed = new Set(availableSections);
    return String(value || '')
      .split(',')
      .map((s) => s.trim().toUpperCase())
      .filter((s) => Boolean(s) && (allowed.size === 0 || allowed.has(s)));
  }, [value, availableSections]);

  const toggleSection = (sec) => {
    const has = selectedList.includes(sec);
    const next = has ? selectedList.filter((s) => s !== sec) : [...selectedList, sec];
    const ordered = availableSections.filter((s) => next.includes(s));
    const extras = next.filter((s) => !availableSections.includes(s));
    onChange([...ordered, ...extras].join(', '));
  };

  const allSelected =
    availableSections.length > 0 && availableSections.every((sec) => selectedList.includes(sec));

  return (
    <>
      <TouchableOpacity
        style={styles.cellSelectBox}
        onPress={() => setOpen(true)}
        activeOpacity={0.8}
      >
        <Text
          style={[styles.cellSelectText, selectedList.length === 0 && { color: '#94A3B8' }]}
          numberOfLines={1}
        >
          {selectedList.length > 0 ? selectedList.join(', ') : 'Select sections'}
        </Text>
        <Ionicons name="chevron-down" size={15} color={COLORS.muted} />
      </TouchableOpacity>

      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <TouchableOpacity style={styles.pickerBackdrop} activeOpacity={1} onPress={() => setOpen(false)}>
          <TouchableOpacity activeOpacity={1} onPress={() => {}} style={styles.pickerSheet}>
            <View style={styles.pickerHeader}>
              <View>
                <Text style={styles.pickerTitle}>Assign Subject Sections</Text>
                <Text style={styles.pickerSub}>
                  Choose one or more sections from step 2
                </Text>
              </View>
              <TouchableOpacity onPress={() => setOpen(false)} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="close" size={20} color={COLORS.ink} />
              </TouchableOpacity>
            </View>

            {availableSections.length === 0 ? (
              <Text style={styles.pickerEmptyText}>Add at least one section in step 2 first.</Text>
            ) : (
              <>
                <View style={styles.pickerActionRow}>
                  <TouchableOpacity
                    style={[styles.pickerQuickChip, allSelected && styles.pickerQuickChipActive]}
                    onPress={() => onChange(allSelected ? '' : availableSections.join(', '))}
                  >
                    <Ionicons
                      name={allSelected ? 'checkbox' : 'square-outline'}
                      size={16}
                      color={allSelected ? COLORS.skyDark : COLORS.inkSoft}
                    />
                    <Text style={[styles.pickerQuickText, allSelected && { color: COLORS.skyDark }]}>
                      {allSelected ? 'Clear all sections' : 'Select all sections'}
                    </Text>
                  </TouchableOpacity>
                </View>

                <FlatList
                  data={availableSections}
                  keyExtractor={(item) => item}
                  style={{ maxHeight: 260 }}
                  renderItem={({ item }) => {
                    const checked = selectedList.includes(item);
                    return (
                      <TouchableOpacity
                        style={[styles.pickerOptionRow, checked && styles.pickerOptionRowActive]}
                        onPress={() => toggleSection(item)}
                      >
                        <Text style={[styles.pickerOptionName, checked && styles.pickerOptionNameActive]}>
                          Section {item}
                        </Text>
                        <Ionicons
                          name={checked ? 'checkbox' : 'square-outline'}
                          size={19}
                          color={checked ? COLORS.sky : COLORS.muted}
                        />
                      </TouchableOpacity>
                    );
                  }}
                />
              </>
            )}

            <TouchableOpacity style={styles.pickerDoneBtn} onPress={() => setOpen(false)}>
              <Text style={styles.pickerDoneText}>Done</Text>
            </TouchableOpacity>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </>
  );
};

const AdminClassesSection = ({ adminId, classes, students = [], onReload }) => {
  const { isDesktop } = useResponsive();
  const [viewMode, setViewMode] = useState('list'); // list | form
  const [editingGroup, setEditingGroup] = useState(null);

  // 5-Card Wizard State
  const [className, setClassName] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [medium, setMedium] = useState('English');
  const [sections, setSections] = useState(DEFAULT_SECTIONS);
  const [subjects, setSubjects] = useState(DEFAULT_SUBJECTS);
  const [fees, setFees] = useState(DEFAULT_FEES);
  const [staff, setStaff] = useState(DEFAULT_STAFF);

  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);
  const [formError, setFormError] = useState('');

  // Directory + Multi-Delete State
  const [search, setSearch] = useState('');
  const [multiSelectMode, setMultiSelectMode] = useState(false);
  const [selectedClassIds, setSelectedClassIds] = useState([]);
  const [bulkDeleteConfirmOpen, setBulkDeleteConfirmOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const resetWizardForCreate = () => {
    setEditingGroup(null);
    setClassName('');
    setAcademicYear('2026-27');
    setMedium('English');
    setSections(DEFAULT_SECTIONS());
    setSubjects(DEFAULT_SUBJECTS());
    setFees(DEFAULT_FEES());
    setStaff(DEFAULT_STAFF());
    setFormError('');
    setViewMode('form');
  };

  const openEditWorkflow = (grp) => {
    const first = grp.items[0] || {};
    setEditingGroup(grp);
    setClassName(first.gradeName || grp.gradeLabel || '');
    setAcademicYear(first.academicYear || '2026-27');
    setMedium(first.medium || 'English');
    setSections(
      grp.items.map((item) => {
        const parsed = parseGradeSection(item.sclassName || '');
        return {
          _id: item._id,
          section: item.section || parsed.section || 'A',
          capacity: item.capacity || '40',
          room: item.room || '',
        };
      })
    );
    setSubjects(
      Array.isArray(first.subjectAllocations) && first.subjectAllocations.length > 0
        ? first.subjectAllocations.map((s) => ({ ...s }))
        : [{ subject: '', teacher: '', sections: 'A, B', periodsPerWeek: '5' }]
    );
    setFees(
      Array.isArray(first.feeStructure) && first.feeStructure.length > 0
        ? first.feeStructure.map((f) => ({ ...f }))
        : DEFAULT_FEES()
    );
    setStaff(
      Array.isArray(first.otherStaff) && first.otherStaff.length > 0
        ? first.otherStaff.map((st) => ({ ...st }))
        : DEFAULT_STAFF()
    );
    setFormError('');
    setViewMode('form');
  };

  const updateRow = (setter, idx, key, val) => {
    setter((prev) => prev.map((row, i) => (i === idx ? { ...row, [key]: val } : row)));
  };

  const removeRow = (setter, idx) => {
    setter((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSaveClass = async () => {
    setFormError('');
    if (!className.trim()) {
      setFormError('Enter a Class name (e.g. Class 6).');
      return;
    }

    const validSections = sections.filter((s) => String(s.section || '').trim() !== '');
    const cleanSubjects = subjects.filter((s) => String(s.subject || '').trim() !== '');
    const cleanFees = fees.filter((f) => String(f.feeType || '').trim() !== '');
    const cleanStaff = staff.filter((st) => String(st.role || '').trim() !== '');

    setSaving(true);
    try {
      if (!editingGroup) {
        const res = await api.post('/SclassSetup', {
          adminID: adminId,
          className: className.trim(),
          academicYear: academicYear.trim(),
          medium: medium.trim(),
          sections: validSections,
          subjects: cleanSubjects,
          feeStructure: cleanFees,
          otherStaff: cleanStaff,
        });
        if (res.data?.message) {
          setFormError(res.data.message);
          return;
        }
        const createdCount = Array.isArray(res.data?.created) ? res.data.created.length : 1;
        const subCount = res.data?.subjectsCreated || 0;
        setStatus({
          variant: 'success',
          text: `Saved ${className.trim()} (${createdCount} section(s)${subCount > 0 ? `, ${subCount} subject(s) added` : ''}).`,
        });
        setViewMode('list');
        await onReload();
      } else {
        const originalIds = editingGroup.items.map((i) => i._id);
        const keptIds = new Set(validSections.filter((s) => s._id).map((s) => s._id));
        const removedIds = originalIds.filter((id) => !keptIds.has(id));

        if (removedIds.length > 0) {
          await api.post('/Sclasses/BulkDelete', { adminID: adminId, classIds: removedIds });
        }

        const formatName = (secCode) => {
          const base = className.trim();
          if (!secCode) return base;
          return /^\d+$/.test(base) ? `${base}${secCode}` : `${base} - ${secCode}`;
        };

        for (const secRow of validSections) {
          const secCode = secRow.section.trim().toUpperCase();
          if (secRow._id) {
            const res = await api.put(`/Sclass/${secRow._id}`, {
              sclassName: formatName(secCode),
              gradeName: className.trim(),
              section: secCode,
              academicYear: academicYear.trim(),
              medium: medium.trim(),
              capacity: String(secRow.capacity || '').trim(),
              room: String(secRow.room || '').trim(),
              subjects: cleanSubjects,
              feeStructure: cleanFees,
              otherStaff: cleanStaff,
            });
            if (res.data?.message) {
              setFormError(res.data.message);
              return;
            }
          } else {
            await api.post('/SclassSetup', {
              adminID: adminId,
              className: className.trim(),
              academicYear: academicYear.trim(),
              medium: medium.trim(),
              sections: [secRow],
              subjects: cleanSubjects,
              feeStructure: cleanFees,
              otherStaff: cleanStaff,
            });
          }
        }

        setStatus({ variant: 'success', text: `Updated ${className.trim()} configuration.` });
        setViewMode('list');
        await onReload();
      }
    } catch (e) {
      setFormError('Could not save class setup. Check backend connection.');
    } finally {
      setSaving(false);
    }
  };

  const toggleClassIdSelection = (classId) => {
    setSelectedClassIds((prev) =>
      prev.includes(classId) ? prev.filter((id) => id !== classId) : [...prev, classId]
    );
  };

  const toggleGroupSelection = (groupItems) => {
    const groupIds = groupItems.map((item) => item._id);
    const allSelected = groupIds.every((id) => selectedClassIds.includes(id));
    if (allSelected) {
      setSelectedClassIds((prev) => prev.filter((id) => !groupIds.includes(id)));
    } else {
      setSelectedClassIds((prev) => Array.from(new Set([...prev, ...groupIds])));
    }
  };

  const confirmBulkDelete = async () => {
    if (selectedClassIds.length === 0) return;
    setDeleting(true);
    try {
      const res = await api.post('/Sclasses/BulkDelete', {
        adminID: adminId,
        classIds: selectedClassIds,
      });
      if (res.data?.message) {
        setStatus({ variant: 'warning', text: res.data.message });
      } else {
        setStatus({
          variant: 'success',
          text: `Deleted ${res.data?.deletedClassCount ?? selectedClassIds.length} class(es) and ${res.data?.deletedStudentCount ?? 0} related student(s).`,
        });
      }
      setSelectedClassIds([]);
      setMultiSelectMode(false);
      setBulkDeleteConfirmOpen(false);
      await onReload();
    } catch (e) {
      setStatus({ variant: 'error', text: 'Failed to delete selected classes.' });
      setBulkDeleteConfirmOpen(false);
    } finally {
      setDeleting(false);
    }
  };

  const confirmDeleteSingle = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/Sclass/${deleteTarget._id}`);
      setSelectedClassIds((prev) => prev.filter((id) => id !== deleteTarget._id));
      setStatus({ variant: 'info', text: `Removed ${deleteTarget.sclassName} and linked students.` });
      setDeleteTarget(null);
      await onReload();
    } catch (e) {
      setStatus({ variant: 'error', text: 'Failed to remove class.' });
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  };

  const groupedClasses = useMemo(() => {
    const groups = groupClasses(classes);
    const q = search.trim().toLowerCase();
    if (!q) return groups;
    return groups.filter(
      (g) =>
        g.gradeLabel.toLowerCase().includes(q) ||
        String(g.medium || '').toLowerCase().includes(q) ||
        g.items.some(
          (i) =>
            String(i.sclassName || '').toLowerCase().includes(q) ||
            String(i.classTeacher || '').toLowerCase().includes(q)
        )
    );
  }, [classes, search]);

  const availableSectionCodes = useMemo(() => {
    const seen = new Set();
    const list = [];
    for (const s of sections) {
      const code = String(s.section || '').trim().toUpperCase();
      if (code && !seen.has(code)) {
        seen.add(code);
        list.push(code);
      }
    }
    return list;
  }, [sections]);

  const affectedStudentsCount = useMemo(() => {
    if (selectedClassIds.length === 0) return 0;
    const idSet = new Set(selectedClassIds);
    return students.filter((s) => idSet.has(s.sclassName?._id || s.sclassName)).length;
  }, [selectedClassIds, students]);

  if (viewMode === 'form') {
    return (
      <View style={styles.wizardContainer}>
        <View style={styles.wizardHeader}>
          <Text style={styles.wizardTitle}>
            {editingGroup ? `Edit ${editingGroup.gradeLabel}` : 'Add class'}
          </Text>
          <TouchableOpacity style={styles.backListBtn} onPress={() => setViewMode('list')}>
            <Ionicons name="arrow-back" size={15} color={COLORS.inkSoft} />
            <Text style={styles.backListText}>All Classes</Text>
          </TouchableOpacity>
        </View>

        <StatusBanner message={formError} variant="error" onDismiss={() => setFormError('')} />

        {/* 1. Class details */}
        <View style={styles.stepCard}>
          <Text style={styles.stepHeading}>1. Class details</Text>
          <View style={isDesktop ? styles.grid3 : styles.stackGap}>
            <View style={styles.colItem}>
              <Text style={styles.colLabel}>Class name</Text>
              <TableCellInput value={className} onChangeText={setClassName} placeholder="Class 6" />
            </View>
            <View style={styles.colItem}>
              <Text style={styles.colLabel}>Academic year</Text>
              <TableCellInput value={academicYear} onChangeText={setAcademicYear} placeholder="2026-27" />
            </View>
            <View style={styles.colItem}>
              <Text style={styles.colLabel}>Medium</Text>
              <TableCellInput value={medium} onChangeText={setMedium} placeholder="English" />
            </View>
          </View>
        </View>

        {/* 2. Sections */}
        <View style={styles.stepCard}>
          <Text style={styles.stepHeading}>2. Sections</Text>
          {isDesktop && sections.length > 0 && (
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.colLabel, styles.colFlex]}>Section</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Capacity</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Room</Text>
              <View style={{ width: 28 }} />
            </View>
          )}
          <View style={{ gap: 8 }}>
            {sections.map((row, idx) => (
              <View key={idx} style={isDesktop ? styles.tableDataRow : styles.mobileRowCard}>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Section</Text>}
                  <TableCellInput
                    value={row.section}
                    onChangeText={(v) => updateRow(setSections, idx, 'section', v.toUpperCase())}
                    placeholder="A"
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Capacity</Text>}
                  <TableCellInput
                    value={row.capacity}
                    onChangeText={(v) => updateRow(setSections, idx, 'capacity', v)}
                    placeholder="40"
                    keyboardType="numeric"
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Room</Text>}
                  <TableCellInput
                    value={row.room}
                    onChangeText={(v) => updateRow(setSections, idx, 'room', v)}
                    placeholder="201"
                  />
                </View>
                {sections.length > 1 ? (
                  <TouchableOpacity onPress={() => removeRow(setSections, idx)} style={styles.rowRemoveBtn}>
                    <Ionicons name="close" size={15} color={COLORS.muted} />
                  </TouchableOpacity>
                ) : (
                  isDesktop && <View style={{ width: 28 }} />
                )}
              </View>
            ))}
          </View>
          <DashedAddButton
            label="Add section"
            onPress={() => {
              const nextChar = String.fromCharCode(65 + sections.length);
              const prevRoom = Number(sections[sections.length - 1]?.room || 200);
              setSections((prev) => [
                ...prev,
                {
                  _id: null,
                  section: nextChar,
                  capacity: '40',
                  room: Number.isNaN(prevRoom) ? '' : String(prevRoom + 1),
                },
              ]);
            }}
          />
        </View>

        {/* 3. Subjects */}
        <View style={styles.stepCard}>
          <Text style={styles.stepHeading}>3. Subjects</Text>
          {isDesktop && subjects.length > 0 && (
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.colLabel, styles.colFlex]}>Subject</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Sections</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Periods per week</Text>
              <View style={{ width: 28 }} />
            </View>
          )}
          <View style={{ gap: 8 }}>
            {subjects.map((row, idx) => (
              <View key={idx} style={isDesktop ? styles.tableDataRow : styles.mobileRowCard}>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Subject</Text>}
                  <TableCellInput
                    value={row.subject}
                    onChangeText={(v) => updateRow(setSubjects, idx, 'subject', v)}
                    placeholder="Mathematics"
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Sections</Text>}
                  <SectionMultiSelectCell
                    value={row.sections}
                    availableSections={availableSectionCodes}
                    onChange={(v) => updateRow(setSubjects, idx, 'sections', v)}
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Periods per week</Text>}
                  <TableCellInput
                    value={row.periodsPerWeek}
                    onChangeText={(v) => updateRow(setSubjects, idx, 'periodsPerWeek', v)}
                    placeholder="6"
                    keyboardType="numeric"
                  />
                </View>
                <TouchableOpacity onPress={() => removeRow(setSubjects, idx)} style={styles.rowRemoveBtn}>
                  <Ionicons name="close" size={15} color={COLORS.muted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <DashedAddButton
            label="Add subject"
            onPress={() =>
              setSubjects((prev) => [
                ...prev,
                { subject: '', sections: sections.map((s) => s.section).join(', '), periodsPerWeek: '5' },
              ])
            }
          />
        </View>

        {/* 4. Fee structure */}
        <View style={styles.stepCard}>
          <Text style={styles.stepHeading}>4. Fee structure</Text>
          {isDesktop && fees.length > 0 && (
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.colLabel, styles.colFlex]}>Fee type</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Amount (₹)</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Frequency</Text>
              <Text style={[styles.colLabel, styles.colFlex]}>Due date</Text>
              <View style={{ width: 28 }} />
            </View>
          )}
          <View style={{ gap: 8 }}>
            {fees.map((row, idx) => (
              <View key={idx} style={isDesktop ? styles.tableDataRow : styles.mobileRowCard}>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Fee type</Text>}
                  <TableCellInput
                    value={row.feeType}
                    onChangeText={(v) => updateRow(setFees, idx, 'feeType', v)}
                    placeholder="Tuition"
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Amount (₹)</Text>}
                  <TableCellInput
                    value={row.amount}
                    onChangeText={(v) => updateRow(setFees, idx, 'amount', v)}
                    placeholder="24,000"
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Frequency</Text>}
                  <TableCellInput
                    value={row.frequency}
                    onChangeText={(v) => updateRow(setFees, idx, 'frequency', v)}
                    placeholder="Yearly"
                  />
                </View>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Due date</Text>}
                  <TableCellInput
                    value={row.dueDate}
                    onChangeText={(v) => updateRow(setFees, idx, 'dueDate', v)}
                    placeholder="10 June"
                  />
                </View>
                <TouchableOpacity onPress={() => removeRow(setFees, idx)} style={styles.rowRemoveBtn}>
                  <Ionicons name="close" size={15} color={COLORS.muted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <DashedAddButton
            label="Add fee"
            onPress={() =>
              setFees((prev) => [...prev, { feeType: '', amount: '', frequency: 'Yearly', dueDate: '' }])
            }
          />
        </View>

        {/* 5. Other staff */}
        <View style={styles.stepCard}>
          <Text style={styles.stepHeading}>5. Other staff</Text>
          {isDesktop && staff.length > 0 && (
            <View style={styles.tableHeaderRow}>
              <Text style={[styles.colLabel, styles.colFlex]}>Role</Text>
              <View style={{ width: 28 }} />
            </View>
          )}
          <View style={{ gap: 8 }}>
            {staff.map((row, idx) => (
              <View key={idx} style={isDesktop ? styles.tableDataRow : styles.mobileRowCard}>
                <View style={styles.colFlex}>
                  {!isDesktop && <Text style={styles.colLabel}>Role</Text>}
                  <TableCellInput
                    value={row.role}
                    onChangeText={(v) => updateRow(setStaff, idx, 'role', v)}
                    placeholder="Coordinator"
                  />
                </View>
                <TouchableOpacity onPress={() => removeRow(setStaff, idx)} style={styles.rowRemoveBtn}>
                  <Ionicons name="close" size={15} color={COLORS.muted} />
                </TouchableOpacity>
              </View>
            ))}
          </View>
          <DashedAddButton
            label="Add role"
            onPress={() => setStaff((prev) => [...prev, { role: '' }])}
          />
        </View>

        {/* Footer actions */}
        <View style={styles.wizardFooter}>
          <TouchableOpacity
            style={styles.cancelOutlineBtn}
            onPress={() => setViewMode('list')}
            disabled={saving}
          >
            <Text style={styles.cancelOutlineText}>Cancel</Text>
          </TouchableOpacity>
          <PrimaryButton
            title="Save class"
            color={COLORS.sky}
            darkColor={COLORS.skyDark}
            loading={saving}
            onPress={handleSaveClass}
            style={{ minWidth: 140 }}
          />
        </View>
      </View>
    );
  }

  return (
    <View>
      <StatusBanner
        message={status?.text}
        variant={status?.variant || 'info'}
        onDismiss={() => setStatus(null)}
      />

      <DirectoryPanel
        title="Institution Class Structure"
        count={classes.length}
        emptyText={search ? 'No classes match your search.' : 'No classes configured yet. Click "+ Add class" to get started.'}
        rightSlot={
          <View style={styles.dirRightActions}>
            {classes.length > 0 && multiSelectMode && (
              <TouchableOpacity
                style={styles.selectAllBtn}
                onPress={() =>
                  setSelectedClassIds(
                    selectedClassIds.length === classes.length ? [] : classes.map((c) => c._id)
                  )
                }
              >
                <Text style={styles.selectAllText}>
                  {selectedClassIds.length === classes.length ? 'Clear All' : 'Select All'}
                </Text>
              </TouchableOpacity>
            )}
            {classes.length > 0 && (
              <TouchableOpacity
                style={[styles.multiToggleBtn, multiSelectMode && styles.multiToggleBtnActive]}
                onPress={() => {
                  setMultiSelectMode((v) => !v);
                  setSelectedClassIds([]);
                }}
              >
                <Ionicons
                  name={multiSelectMode ? 'close-circle-outline' : 'checkbox-outline'}
                  size={15}
                  color={multiSelectMode ? COLORS.coralDark : COLORS.inkSoft}
                />
                <Text style={[styles.multiToggleText, multiSelectMode && { color: COLORS.coralDark }]}>
                  {multiSelectMode ? 'Cancel' : 'Multi Delete'}
                </Text>
              </TouchableOpacity>
            )}
            <TouchableOpacity style={styles.addClassPrimaryBtn} onPress={resetWizardForCreate}>
              <Ionicons name="add" size={16} color="#FFFFFF" />
              <Text style={styles.addClassPrimaryText}>Add class</Text>
            </TouchableOpacity>
          </View>
        }
      >
        {multiSelectMode && (
          <View style={styles.bulkActionBar}>
            <View style={{ flex: 1 }}>
              <Text style={styles.bulkBarTitle}>
                {selectedClassIds.length === 0
                  ? 'Select classes or sections to delete along with their related students'
                  : `${selectedClassIds.length} class(es) selected · ${affectedStudentsCount} student(s) will also be removed`}
              </Text>
            </View>
            {selectedClassIds.length > 0 && (
              <TouchableOpacity
                style={styles.bulkDeleteBtn}
                onPress={() => setBulkDeleteConfirmOpen(true)}
                activeOpacity={0.85}
              >
                <Ionicons name="trash-outline" size={14} color="#FFF" />
                <Text style={styles.bulkDeleteText}>
                  Delete Selected ({selectedClassIds.length})
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {classes.length > 0 && (
          <SearchField value={search} onChangeText={setSearch} placeholder="Search classes, teachers, or medium..." />
        )}

        {groupedClasses.map((grp, idx) => {
          const groupIds = grp.items.map((i) => i._id);
          const allGroupSelected = groupIds.length > 0 && groupIds.every((id) => selectedClassIds.includes(id));
          const first = grp.items[0] || {};
          const subjCount = Array.isArray(first.subjectAllocations) ? first.subjectAllocations.length : 0;
          const feeCount = Array.isArray(first.feeStructure) ? first.feeStructure.length : 0;

          return (
            <View key={grp.key} style={[styles.groupRow, idx === 0 && { borderTopWidth: 0 }]}>
              <View style={styles.groupTopRow}>
                <TouchableOpacity
                  style={styles.groupLeft}
                  activeOpacity={multiSelectMode ? 0.75 : 1}
                  onPress={() => {
                    if (multiSelectMode) toggleGroupSelection(grp.items);
                  }}
                >
                  {multiSelectMode ? (
                    <Ionicons
                      name={allGroupSelected ? 'checkbox' : 'square-outline'}
                      size={20}
                      color={allGroupSelected ? COLORS.coralDark : COLORS.muted}
                    />
                  ) : (
                    <View style={[styles.rowIconBox, { backgroundColor: COLORS.skySoft }]}>
                      <Ionicons name="easel-outline" size={18} color={COLORS.sky} />
                    </View>
                  )}
                  <View style={{ flex: 1, minWidth: 0 }}>
                    <View style={styles.groupTitleRow}>
                      <Text style={styles.groupTitle}>{grp.gradeLabel}</Text>
                      {grp.academicYear ? (
                        <View style={styles.metaBadge}>
                          <Text style={styles.metaBadgeText}>{grp.academicYear}</Text>
                        </View>
                      ) : null}
                      {grp.medium ? (
                        <View style={[styles.metaBadge, { backgroundColor: COLORS.mintSoft }]}>
                          <Text style={[styles.metaBadgeText, { color: COLORS.mintDark }]}>{grp.medium}</Text>
                        </View>
                      ) : null}
                    </View>
                    <Text style={styles.groupSub}>
                      {grp.items.length} section{grp.items.length === 1 ? '' : 's'}
                      {subjCount > 0 ? ` · ${subjCount} subject(s)` : ''}
                      {feeCount > 0 ? ` · ${feeCount} fee rule(s)` : ''}
                    </Text>
                  </View>
                </TouchableOpacity>

                {!multiSelectMode && (
                  <View style={styles.groupActions}>
                    <TouchableOpacity
                      style={styles.manageBtn}
                      onPress={() => openEditWorkflow(grp)}
                      activeOpacity={0.8}
                    >
                      <Ionicons name="create-outline" size={14} color={COLORS.skyDark} />
                      <Text style={styles.manageBtnText}>Edit class</Text>
                    </TouchableOpacity>
                    {!grp.isGrouped && (
                      <TouchableOpacity style={styles.deleteBtn} onPress={() => setDeleteTarget(first)}>
                        <Ionicons name="trash-outline" size={15} color={COLORS.coralDark} />
                      </TouchableOpacity>
                    )}
                  </View>
                )}
              </View>

              <View style={[styles.groupSectionsWrap, multiSelectMode && { paddingLeft: 32 }]}>
                {grp.items.map((item) => {
                  const isChecked = selectedClassIds.includes(item._id);
                  const secMeta = [
                    item.room ? `Rm ${item.room}` : null,
                    item.capacity ? `Cap ${item.capacity}` : null,
                    item.classTeacher || null,
                  ]
                    .filter(Boolean)
                    .join(' · ');

                  if (multiSelectMode) {
                    return (
                      <TouchableOpacity
                        key={item._id}
                        style={[styles.dirSectionChip, isChecked && styles.dirSectionChipSelected]}
                        onPress={() => toggleClassIdSelection(item._id)}
                        activeOpacity={0.8}
                      >
                        <Ionicons
                          name={isChecked ? 'checkbox' : 'square-outline'}
                          size={15}
                          color={isChecked ? COLORS.coralDark : COLORS.muted}
                        />
                        <Text style={[styles.dirSectionText, isChecked && { color: COLORS.coralDark }]}>
                          {item.sclassName}
                        </Text>
                      </TouchableOpacity>
                    );
                  }

                  return (
                    <View key={item._id} style={styles.dirSectionChip}>
                      <TouchableOpacity onPress={() => openEditWorkflow(grp)}>
                        <Text style={styles.dirSectionText}>
                          {item.sclassName}
                          {secMeta ? <Text style={styles.dirSectionMeta}> ({secMeta})</Text> : null}
                        </Text>
                      </TouchableOpacity>
                      <TouchableOpacity
                        onPress={() => setDeleteTarget(item)}
                        style={styles.dirSectionRemove}
                        hitSlop={{ top: 6, bottom: 6, left: 6, right: 6 }}
                      >
                        <Ionicons name="close" size={12} color={COLORS.coralDark} />
                      </TouchableOpacity>
                    </View>
                  );
                })}
              </View>
            </View>
          );
        })}
      </DirectoryPanel>

      <ConfirmModal
        visible={Boolean(deleteTarget)}
        title={`Delete ${deleteTarget?.sclassName || 'Class'}?`}
        message="This removes the class section along with all students, teachers, subjects, and fee invoices linked to it."
        confirmLabel="Delete Class"
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteSingle}
      />

      <ConfirmModal
        visible={bulkDeleteConfirmOpen}
        title={`Delete ${selectedClassIds.length} Selected Class(es)?`}
        message={`This will permanently delete ${selectedClassIds.length} selected class(es) and ${affectedStudentsCount} related student(s), plus assigned teachers, subjects, and fees.`}
        confirmLabel={`Delete ${selectedClassIds.length} Classes`}
        loading={deleting}
        onCancel={() => setBulkDeleteConfirmOpen(false)}
        onConfirm={confirmBulkDelete}
      />
    </View>
  );
};

export default AdminClassesSection;

const styles = StyleSheet.create({
  wizardContainer: {
    maxWidth: 920,
    width: '100%',
    alignSelf: 'center',
    gap: 14,
  },
  wizardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  wizardTitle: { fontSize: 22, fontWeight: '700', color: COLORS.ink, letterSpacing: -0.3 },
  backListBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  backListText: { fontSize: 12.5, fontWeight: '600', color: COLORS.inkSoft },
  stepCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: COLORS.border,
    padding: 20,
    ...CARD_SHADOW,
  },
  stepHeading: { fontSize: 15, fontWeight: '700', color: COLORS.ink, marginBottom: 14 },
  grid3: { flexDirection: 'row', gap: 12 },
  stackGap: { gap: 10 },
  colItem: { flex: 1 },
  colLabel: { fontSize: 12, fontWeight: '500', color: COLORS.muted, marginBottom: 5 },
  tableHeaderRow: { flexDirection: 'row', gap: 10, marginBottom: 4, alignItems: 'center' },
  tableDataRow: { flexDirection: 'row', gap: 10, alignItems: 'center' },
  mobileRowCard: {
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  colFlex: { flex: 1, minWidth: 0 },
  cellInputBox: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 11,
    minHeight: 38,
    justifyContent: 'center',
  },
  cellInput: { fontSize: 13.5, color: COLORS.ink, fontWeight: '500', paddingVertical: 6 },
  cellSelectBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
    borderRadius: 8,
    paddingHorizontal: 11,
    minHeight: 38,
  },
  cellSelectText: { flex: 1, fontSize: 13.5, color: COLORS.ink, fontWeight: '500' },
  pickerBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  pickerSheet: {
    width: '100%',
    maxWidth: 420,
    alignSelf: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 16,
    borderWidth: 1,
    borderColor: COLORS.border,
    ...CARD_SHADOW,
  },
  pickerHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    marginBottom: 12,
    gap: 10,
  },
  pickerTitle: { fontSize: 16, fontWeight: '700', color: COLORS.ink },
  pickerSub: { fontSize: 12, color: COLORS.muted, marginTop: 2 },
  pickerActionRow: { marginBottom: 8 },
  pickerQuickChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 8,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  pickerQuickChipActive: { backgroundColor: COLORS.skySoft, borderColor: '#BFDBFE' },
  pickerQuickText: { fontSize: 13, fontWeight: '600', color: COLORS.inkSoft },
  pickerEmptyText: { fontSize: 13, color: COLORS.muted, textAlign: 'center', paddingVertical: 18 },
  pickerOptionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
    paddingVertical: 11,
    paddingHorizontal: 10,
    borderRadius: 9,
    borderBottomWidth: 1,
    borderBottomColor: '#F1F5F9',
  },
  pickerOptionRowActive: { backgroundColor: COLORS.skySoft },
  pickerOptionName: { fontSize: 13.5, fontWeight: '600', color: COLORS.ink },
  pickerOptionNameActive: { color: COLORS.skyDark, fontWeight: '700' },
  pickerDoneBtn: {
    marginTop: 12,
    backgroundColor: COLORS.sky,
    borderRadius: 9,
    paddingVertical: 10,
    alignItems: 'center',
  },
  pickerDoneText: { fontSize: 13.5, fontWeight: '700', color: '#FFFFFF' },
  rowRemoveBtn: {
    width: 28,
    height: 36,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dashedBtn: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 12,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: '#CBD5E1',
    backgroundColor: '#FFFFFF',
  },
  dashedBtnText: { fontSize: 12.5, fontWeight: '600', color: COLORS.inkSoft },
  wizardFooter: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 4,
    paddingBottom: 16,
  },
  cancelOutlineBtn: {
    paddingHorizontal: 18,
    minHeight: 44,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 10,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  cancelOutlineText: { fontSize: 13.5, fontWeight: '600', color: COLORS.inkSoft },
  dirRightActions: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  selectAllBtn: {
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 7,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  selectAllText: { fontSize: 12, fontWeight: '600', color: COLORS.inkSoft },
  multiToggleBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 8,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: COLORS.border,
  },
  multiToggleBtnActive: { backgroundColor: '#FEF2F2', borderColor: '#FECACA' },
  multiToggleText: { fontSize: 12, fontWeight: '600', color: COLORS.inkSoft },
  addClassPrimaryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.sky,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 8,
  },
  addClassPrimaryText: { fontSize: 12.5, fontWeight: '700', color: '#FFFFFF' },
  bulkActionBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
    gap: 10,
    backgroundColor: '#FEF2F2',
    borderBottomWidth: 1,
    borderBottomColor: '#FECACA',
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  bulkBarTitle: { fontSize: 12.5, fontWeight: '600', color: COLORS.coralDark },
  bulkDeleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: COLORS.coralDark,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
  },
  bulkDeleteText: { fontSize: 12, fontWeight: '700', color: '#FFFFFF' },
  groupRow: { paddingHorizontal: 16, paddingVertical: 15, borderTopWidth: 1, borderTopColor: '#F1F5F9', gap: 10 },
  groupTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
  groupLeft: { flexDirection: 'row', alignItems: 'center', gap: 12, flex: 1 },
  rowIconBox: { width: 38, height: 38, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  groupTitleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 8 },
  groupTitle: { fontSize: 15, fontWeight: '700', color: COLORS.ink },
  metaBadge: { backgroundColor: '#F1F5F9', paddingHorizontal: 7, paddingVertical: 2, borderRadius: 5 },
  metaBadgeText: { fontSize: 11, fontWeight: '700', color: COLORS.inkSoft },
  groupSub: { fontSize: 12, color: COLORS.muted, marginTop: 2, fontWeight: '500' },
  groupActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  manageBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: COLORS.skySoft,
    borderWidth: 1,
    borderColor: '#BFDBFE',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
  },
  manageBtnText: { fontSize: 12, fontWeight: '600', color: COLORS.skyDark },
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
  groupSectionsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, paddingLeft: 50 },
  dirSectionChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: COLORS.border,
    paddingLeft: 11,
    paddingRight: 7,
    paddingVertical: 5,
    borderRadius: 8,
  },
  dirSectionChipSelected: {
    backgroundColor: COLORS.coralSoft,
    borderColor: '#FCA5A5',
    paddingRight: 11,
  },
  dirSectionText: { fontSize: 12.5, fontWeight: '700', color: COLORS.ink },
  dirSectionMeta: { fontSize: 11.5, fontWeight: '500', color: COLORS.muted },
  dirSectionRemove: {
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
