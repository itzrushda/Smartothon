import * as XLSX from 'xlsx';

export const EVENT_FEES = {
  'Tech Battle': 50,
  'Blind Coding': 50,
  'Founder Arena': 100,
  'Palette of Pixels': 50,
  'Trail Hunt': 50,
  'IoT Workshop': 99,
};

export const SMARTOTHON_EVENTS = Object.keys(EVENT_FEES);

function sanitizeSheetName(name, usedNames) {
  const clean = (name || 'Other').replace(/[:\\/?*[\]]/g, '').trim().slice(0, 31) || 'Sheet';
  let candidate = clean;
  let counter = 2;
  while (usedNames.has(candidate)) {
    const suffix = ` (${counter})`;
    candidate = `${clean.slice(0, 31 - suffix.length)}${suffix}`;
    counter += 1;
  }
  usedNames.add(candidate);
  return candidate;
}

function autoFitColumns(rows, headers) {
  return headers.map((header) => {
    const maxDataLength = rows.reduce((max, row) => {
      const value = row[header] == null ? '' : String(row[header]);
      return Math.max(max, value.length);
    }, header.length);
    return { wch: Math.min(Math.max(maxDataLength + 4, 12), 42) };
  });
}

function autoFitMatrix(matrix) {
  const colCount = matrix.reduce((max, row) => Math.max(max, row.length), 0);
  return Array.from({ length: colCount }, (_, colIndex) => {
    const maxLen = matrix.reduce((max, row) => {
      const val = row[colIndex] == null ? '' : String(row[colIndex]);
      return Math.max(max, val.length);
    }, 10);
    return { wch: Math.min(Math.max(maxLen + 4, 12), 42) };
  });
}

function formatStatusLabel(status) {
  if (!status) return 'Pending';
  return status.charAt(0).toUpperCase() + status.slice(1);
}

function formatDate(value) {
  if (!value) return '—';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '—';
  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

function getCollegeName(reg) {
  return (reg.collegeName || reg.className || 'Unspecified College').trim() || 'Unspecified College';
}

function getCLDisplay(reg) {
  const name = reg.clName || reg.clId?.name || '';
  const username = reg.clUsername || reg.clId?.username || '';
  if (name && username && name !== username) return `${name} (@${username})`;
  return name || username || '—';
}

function buildStudentSheet(regs, headers, includeEventColumn) {
  const rows = regs.map((reg, index) => {
    const hasTeam = Array.isArray(reg.teamMembers) && reg.teamMembers.length > 1;
    const studentNameCell = hasTeam
      ? reg.teamMembers.map((m, idx) => `${idx + 1}. ${m.name}`).join(' | ')
      : reg.studentName || '—';
    const mobileCell = hasTeam
      ? reg.teamMembers.map((m) => m.mobileNumber).join(' | ')
      : reg.mobileNumber || reg.rollNo || '—';
    const classCell = hasTeam
      ? reg.teamMembers.map((m) => m.studentClass).join(' | ')
      : reg.studentClass || reg.className || '—';

    const row = {
      'Sr. No.': index + 1,
      'Student Name': studentNameCell,
      'Mobile No': mobileCell,
      Class: classCell,
      College: getCollegeName(reg),
      ...(includeEventColumn ? { Event: reg.event || '—' } : {}),
      'Fee (₹)': reg.paidAmount || reg.eventFee || EVENT_FEES[reg.event] || 50,
      'Registered By (CL)': getCLDisplay(reg),
      'Payment Screenshot': reg.paymentScreenshot ? 'Uploaded' : 'Not Uploaded',
      Status: formatStatusLabel(reg.status),
      'Submitted Date': formatDate(reg.submittedAt || reg.createdAt),
      Remarks: reg.rejectionReason || reg.rejectReason || '',
    };
    return row;
  });

  const ws = rows.length > 0
    ? XLSX.utils.json_to_sheet(rows, { header: headers })
    : XLSX.utils.aoa_to_sheet([
        headers,
        headers.map((_, idx) => (idx === 0 ? '—' : idx === 1 ? 'No students registered for this filter' : '')),
      ]);

  ws['!cols'] = autoFitColumns(rows, headers);
  return ws;
}

export function exportRegistrationsToExcel(registrations, statusMode = 'all') {
  const filtered = registrations.filter((reg) => {
    if (statusMode === 'approved') return reg.status === 'approved';
    if (statusMode === 'active') return reg.status !== 'rejected';
    return true;
  });

  const extraEvents = [...new Set(filtered.map((r) => r.event).filter(Boolean))]
    .filter((ev) => !SMARTOTHON_EVENTS.includes(ev));
  const eventList = [...SMARTOTHON_EVENTS, ...extraEvents];

  const collegeList = [...new Set(filtered.map(getCollegeName))]
    .sort((a, b) => a.localeCompare(b));

  const wb = XLSX.utils.book_new();
  const usedSheetNames = new Set();

  const eventHeaders = [
    'Sr. No.',
    'Student Name',
    'Mobile No',
    'Class',
    'College',
    'Fee (₹)',
    'Registered By (CL)',
    'Payment Screenshot',
    'Status',
    'Submitted Date',
    'Remarks',
  ];

  const collegeHeaders = [
    'Sr. No.',
    'Student Name',
    'Mobile No',
    'Class',
    'Event',
    'College',
    'Fee (₹)',
    'Registered By (CL)',
    'Payment Screenshot',
    'Status',
    'Submitted Date',
    'Remarks',
  ];

  // 1. Event-wise sheets (sorted by College -> Student Name)
  const eventSummaryRows = [];
  eventList.forEach((eventName) => {
    const eventRegs = filtered
      .filter((r) => r.event === eventName)
      .sort((a, b) =>
        getCollegeName(a).localeCompare(getCollegeName(b)) ||
        (a.studentName || '').localeCompare(b.studentName || '')
      );
    const allForEvent = registrations.filter((r) => r.event === eventName);
    const sheetName = sanitizeSheetName(eventName, usedSheetNames);
    XLSX.utils.book_append_sheet(wb, buildStudentSheet(eventRegs, eventHeaders, false), sheetName);

    eventSummaryRows.push([
      eventName,
      sheetName,
      eventRegs.length,
      allForEvent.filter((r) => r.status === 'approved').length,
      allForEvent.filter((r) => r.status === 'pending').length,
      allForEvent.filter((r) => r.status === 'rejected').length,
      allForEvent.length,
    ]);
  });

  // 2. College-wise sheets (one sheet per college, sorted by Event -> Student Name)
  const collegeSummaryRows = [];
  collegeList.forEach((collegeName) => {
    const collegeRegs = filtered
      .filter((r) => getCollegeName(r) === collegeName)
      .sort((a, b) =>
        (a.event || '').localeCompare(b.event || '') ||
        (a.studentName || '').localeCompare(b.studentName || '')
      );
    const allForCollege = registrations.filter((r) => getCollegeName(r) === collegeName);
    const sheetName = sanitizeSheetName(`CLG - ${collegeName}`, usedSheetNames);
    XLSX.utils.book_append_sheet(wb, buildStudentSheet(collegeRegs, collegeHeaders, true), sheetName);

    collegeSummaryRows.push([
      collegeName,
      sheetName,
      collegeRegs.length,
      allForCollege.filter((r) => r.status === 'approved').length,
      allForCollege.filter((r) => r.status === 'pending').length,
      allForCollege.filter((r) => r.status === 'rejected').length,
      allForCollege.length,
    ]);
  });

  // 3. Consolidated College-Wise All sheet (all colleges together, sorted by College -> Event -> Student)
  const allSortedByCollege = [...filtered].sort((a, b) =>
    getCollegeName(a).localeCompare(getCollegeName(b)) ||
    (a.event || '').localeCompare(b.event || '') ||
    (a.studentName || '').localeCompare(b.studentName || '')
  );
  XLSX.utils.book_append_sheet(
    wb,
    buildStudentSheet(allSortedByCollege, collegeHeaders, true),
    sanitizeSheetName('College-Wise All', usedSheetNames)
  );

  // 4. Combined Summary sheet (Event-wise + College-wise counts)
  const summaryMatrix = [
    ['EVENT-WISE SUMMARY'],
    ['Event Name', 'Sheet Tab', 'Exported Students', 'Approved', 'Pending', 'Rejected', 'Total Registered'],
    ...eventSummaryRows,
    [],
    ['COLLEGE-WISE SUMMARY'],
    ['College Name', 'Sheet Tab', 'Exported Students', 'Approved', 'Pending', 'Rejected', 'Total Registered'],
    ...(collegeSummaryRows.length > 0
      ? collegeSummaryRows
      : [['No colleges for this filter', '', 0, 0, 0, 0, 0]]),
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryMatrix);
  summarySheet['!cols'] = autoFitMatrix(summaryMatrix);
  XLSX.utils.book_append_sheet(wb, summarySheet, sanitizeSheetName('Summary', usedSheetNames));

  const dateStamp = new Date().toISOString().slice(0, 10);
  const modeLabel =
    statusMode === 'approved'
      ? 'Approved'
      : statusMode === 'active'
        ? 'Approved_Pending'
        : 'All_Students';

  const fileName = `Smartothon_Event_College_Sheets_${modeLabel}_${dateStamp}.xlsx`;
  XLSX.writeFile(wb, fileName);

  return {
    fileName,
    exportedCount: filtered.length,
    sheetCount: wb.SheetNames.length,
  };
}
