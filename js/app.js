/**
 * نظام متابعة استلام ملفات الطلاب الجدد — جامعة اللوتس
 * إدارة شؤون الطلاب
 * تصميم وتطوير عصري فائق البساطة والسرعة (Split-View System)
 * © 2026
 */

// القالب المنسق الافتراضي لرسالة الواتساب للطالب
const defaultWhatsAppTemplate = `*جامعة اللوتس — إدارة شؤون الطلاب* 🪷
━━━━━━━━━━━━━━━━━━━━━
عزيزي الطالب/الطالبة: *{name}*
كود الطالب: *{code}*
الكلية: *{faculty}*

تحية طيبة وبعد،،
نحيطكم علماً بضرورة سرعة استكمال ملف التقديم الخاص بكم بجامعة اللوتس.

📋 *المستندات المتبقية والناقصة في ملفكم:*
{missing}

📅 *آخر موعد لتسليم المستندات:*
يوم {deadline_day} الموافق {deadline_date}

⚠️ _يرجى التكرم بسرعة التوجه إلى إدارة شؤون الطلاب بمقر الجامعة لتسليم أصول المستندات المطلوبة في الموعد المحدد لتأكيد القيد._

مع تمنياتنا لكم بالتوفيق والنجاح الدائم 🎓✨`;

// القالب المنسق الافتراضي لرسالة الواتساب لولي الأمر
const defaultParentWhatsAppTemplate = `*جامعة اللوتس — إدارة شؤون الطلاب* 🪷
━━━━━━━━━━━━━━━━━━━━━
السيد ولي أمر الطالب/الطالبة: *{name}*
كود الطالب: *{code}*
الكلية: *{faculty}*

تحية طيبة وبعد،،
نحيط سيادتكم علماً بضرورة سرعة استكمال ملف التقديم الخاص بنجلكم/نجلتكم بجامعة اللوتس.

📋 *المستندات المتبقية والناقصة في ملف الطالب:*
{missing}

📅 *آخر موعد لتسليم المستندات:*
يوم {deadline_day} الموافق {deadline_date}

⚠️ _يرجى التكرم بسرعة تسليم أصول المستندات المطلوبة إلى إدارة شؤون الطلاب بمقر الجامعة في الموعد المحدد لتأكيد القيد._

شاكرين ومقدرين حسن تعاونكم وحرصكم الدائم 🎓✨`;

const defaultAppFileItems = [
  { id: "-P2YRDvkFYA99FGyQXfE", label: "أصل شهادة الثانوية العامة (أو ما يعادلها)", order: 1, required: true },
  { id: "-P2YRDwA_qiTn4d9-otH", label: "أصل شهادة الميلاد المميكنة حديثة", order: 2, required: true },
  { id: "-P2YRDwEu3aVD_TxG4GJ", label: "عدد 6 صور شخصية حديثة (4×6)", order: 3, required: true },
  { id: "-P2YRDwGd2Mgkug87Do6", label: "صورة بطاقة الرقم القومي للطالب", order: 4, required: true },
  { id: "-P2YRDwJ9sZGTUJ3mXsG", label: "صورة بطاقة الرقم القومي لولي الأمر", order: 5, required: true },
  { id: "-P2YRDwLOOUgf6HdKgas", label: "استمارة 2 جند للذكور - بطاقة 6 جند", order: 6, required: true }
];

// حالة التطبيق العامة (Application State)
const appState = {
  students: {},
  fileItems: [...defaultAppFileItems],
  whatsappTemplate: defaultWhatsAppTemplate,
  parentWhatsappTemplate: defaultParentWhatsAppTemplate,
  deadlineDay: "الخميس",
  deadlineDate: "15 أكتوبر 2026",
  facultyDeadlines: {},
  currentStudentId: null,
  cardDraftFiles: {},
  statusFilter: "all",
  searchQuery: "",
  missingItemFilter: "all",
  facultyFilter: "all",
  levelFilter: "all",
  enrollmentFilter: "all",
  certificateFilter: "all",
  filteredList: [],
  renderedCount: 0,
  chunkSize: 60,
  recentLogs: []
};

// فهرس البحث الفوري فائق السرعة في الذاكرة
let fastSearchIndex = [];

// مراجع عناصر DOM
const dom = {
  // الهيدر والإحصائيات
  statTotalCount: document.getElementById('stat-total-count'),
  statCompletedCount: document.getElementById('stat-completed-count'),
  statCompletedPercent: document.getElementById('stat-completed-percent'),
  statIncompleteCount: document.getElementById('stat-incomplete-count'),
  statIncompletePercent: document.getElementById('stat-incomplete-percent'),
  statEmptyCount: document.getElementById('stat-empty-count'),
  statEmptyPercent: document.getElementById('stat-empty-percent'),
  statMalesCount: document.getElementById('stat-males-count'),
  statMalesPercent: document.getElementById('stat-males-percent'),
  statFemalesCount: document.getElementById('stat-females-count'),
  statFemalesPercent: document.getElementById('stat-females-percent'),
  backupSystemBtn: document.getElementById('backup-system-btn'),
  exportExcelBtn: document.getElementById('export-excel-btn'),
  printReportBtn: document.getElementById('print-report-btn'),
  toggleViewBtn: document.getElementById('toggle-view-btn'),
  themeToggleBtn: document.getElementById('theme-toggle-btn'),
  themeIcon: document.getElementById('theme-icon'),

  // تبويبات التنقل الرئيسية
  tabNavReception: document.getElementById('tab-nav-reception'),
  tabNavReports: document.getElementById('tab-nav-reports'),
  viewReception: document.getElementById('view-reception'),
  viewReports: document.getElementById('view-reports'),

  // القائمة الرئيسية (Master Panel)
  studentSearchInput: document.getElementById('student-search-input'),
  searchClearBtn: document.getElementById('search-clear-btn'),
  quickChips: document.querySelectorAll('.quick-chip'),
  chipCountAll: document.getElementById('chip-count-all'),
  chipCountIncomplete: document.getElementById('chip-count-incomplete'),
  chipCountEmpty: document.getElementById('chip-count-empty'),
  chipCountCompleted: document.getElementById('chip-count-completed'),
  missingItemFilter: document.getElementById('user-wa-missing-item-filter'),
  facultyFilter: document.getElementById('user-wa-faculty-filter'),
  levelFilter: document.getElementById('user-wa-level-filter'),
  enrollmentFilter: document.getElementById('user-wa-enrollment-filter'),
  certificateFilter: document.getElementById('user-wa-certificate-filter'),
  resetFiltersBtn: document.getElementById('reset-filters-btn'),
  visibleStudentsCount: document.getElementById('visible-students-count'),
  filterActiveIndicator: document.getElementById('filter-active-indicator'),
  studentsMasterList: document.getElementById('students-master-list'),

  // مساحة فحص الملف (Detail Panel)
  noStudentPlaceholder: document.getElementById('no-student-placeholder'),
  studentWorkstationCard: document.getElementById('student-workstation-card'),
  cardAvatar: document.getElementById('card-avatar'),
  cardStudentName: document.getElementById('card-student-name'),
  cardStudentCurrentStatus: document.getElementById('card-student-current-status'),
  cardStudentGenderBadge: document.getElementById('card-student-gender-badge'),
  cardStudentCode: document.getElementById('card-student-code'),
  cardStudentFaculty: document.getElementById('card-student-faculty'),
  cardStudentNationalId: document.getElementById('card-student-national-id'),
  cardStudentDeadline: document.getElementById('card-student-deadline'),
  cardStudentPhone: document.getElementById('card-student-phone'),
  cardStudentLevel: document.getElementById('card-student-level'),
  cardStudentEnrollment: document.getElementById('card-student-enrollment'),
  cardStudentCertificate: document.getElementById('card-student-certificate'),
  cardParentPhone: document.getElementById('card-parent-phone'),
  wsStudentWaStatus: document.getElementById('ws-student-wa-status'),
  wsParentWaStatus: document.getElementById('ws-parent-wa-status'),
  undoStudentWaBtn: document.getElementById('undo-student-wa-btn'),
  undoParentWaBtn: document.getElementById('undo-parent-wa-btn'),
  openWaDirectBtn: document.getElementById('open-wa-direct-btn'),
  openParentWaDirectBtn: document.getElementById('open-parent-wa-direct-btn'),
  cardPrintReceiptBtn: document.getElementById('card-print-receipt-btn'),
  cardEditStudentBtn: document.getElementById('card-edit-student-btn'),
  cardDeleteStudentBtn: document.getElementById('card-delete-student-btn'),
  closeDetailBtn: document.getElementById('close-detail-btn'),
  cardCopyAllBtn: document.getElementById('card-copy-all-btn'),
  copyStudentNameBtn: document.getElementById('copy-student-name-btn'),
  copyStudentCodeBtn: document.getElementById('copy-student-code-btn'),
  copyStudentFacultyBtn: document.getElementById('copy-student-faculty-btn'),
  copyStudentNidBtn: document.getElementById('copy-student-nid-btn'),
  copyStudentPhoneBtn: document.getElementById('copy-student-phone-btn'),
  copyParentPhoneBtn: document.getElementById('copy-parent-phone-btn'),
  btnQuickAllDelivered: document.getElementById('btn-quick-all-delivered'),
  btnQuickAllMissing: document.getElementById('btn-quick-all-missing'),
  checklistSummaryCount: document.getElementById('checklist-summary-count'),
  dynamicChecklistGrid: document.getElementById('dynamic-checklist-grid'),
  overallStatusChip: document.getElementById('overall-status-chip'),
  autoSaveStatus: document.getElementById('auto-save-status'),
  forceSaveBtn: document.getElementById('force-save-btn'),
  resetNotReceivedBtn: document.getElementById('reset-not-received-btn'),

  // عناصر شاشة التقارير الشاملة
  reportPrintBtn: document.getElementById('report-print-btn'),
  reportPrintStatsBtn: document.getElementById('report-print-stats-btn'),
  reportExcelBtn: document.getElementById('report-excel-btn'),
  reportFacultyExcelBtn: document.getElementById('report-faculty-excel-btn'),
  reportResetFiltersBtn: document.getElementById('report-reset-filters-btn'),
  repFilterStatus: document.getElementById('rep-filter-status'),
  repFilterFaculty: document.getElementById('rep-filter-faculty'),
  repFilterLevel: document.getElementById('rep-filter-level'),
  repFilterEnrollment: document.getElementById('rep-filter-enrollment'),
  repFilterCertificate: document.getElementById('rep-filter-certificate'),
  repFilterGender: document.getElementById('rep-filter-gender'),
  repFilterMissingDoc: document.getElementById('rep-filter-missing-doc'),
  repFilterWhatsapp: document.getElementById('rep-filter-whatsapp'),
  repFilterSearch: document.getElementById('rep-filter-search'),
  repSearchClear: document.getElementById('rep-search-clear'),
  repActiveFilterSummary: document.getElementById('rep-active-filter-summary'),
  repKpiTotal: document.getElementById('rep-kpi-total'),
  repKpiCompleted: document.getElementById('rep-kpi-completed'),
  repKpiCompletedBar: document.getElementById('rep-kpi-completed-bar'),
  repKpiCompletedPct: document.getElementById('rep-kpi-completed-pct'),
  repKpiIncomplete: document.getElementById('rep-kpi-incomplete'),
  repKpiIncompleteBar: document.getElementById('rep-kpi-incomplete-bar'),
  repKpiIncompletePct: document.getElementById('rep-kpi-incomplete-pct'),
  repKpiEmpty: document.getElementById('rep-kpi-empty'),
  repKpiEmptyBar: document.getElementById('rep-kpi-empty-bar'),
  repKpiEmptyPct: document.getElementById('rep-kpi-empty-pct'),
  repKpiMales: document.getElementById('rep-kpi-males'),
  repKpiMalesBar: document.getElementById('rep-kpi-males-bar'),
  repKpiMalesPct: document.getElementById('rep-kpi-males-pct'),
  repKpiFemales: document.getElementById('rep-kpi-females'),
  repKpiFemalesBar: document.getElementById('rep-kpi-females-bar'),
  repKpiFemalesPct: document.getElementById('rep-kpi-females-pct'),
  repKpiRate: document.getElementById('rep-kpi-rate'),
  repKpiRateBar: document.getElementById('rep-kpi-rate-bar'),
  repFacultyCountBadge: document.getElementById('rep-faculty-count-badge'),
  facultyStatsMainTable: document.getElementById('faculty-stats-main-table'),
  facultyStatsTableBody: document.getElementById('faculty-stats-table-body'),
  facultyStatsTableFoot: document.getElementById('faculty-stats-table-foot'),
  repPrintFacultyTableBtn: document.getElementById('rep-print-faculty-table-btn'),
  repExportFacultyTableBtn: document.getElementById('rep-export-faculty-table-btn'),
  repMissingDocsBreakdown: document.getElementById('rep-missing-docs-breakdown'),
  repTableCount: document.getElementById('rep-table-count'),
  reportTableBody: document.getElementById('report-table-body'),

  // النوافذ المنبثقة (Modals)
  settingsModal: document.getElementById('settings-modal'),
  settingsFileItemsList: document.getElementById('settings-file-items-list'),
  addFileItemForm: document.getElementById('add-file-item-form'),
  newItemLabel: document.getElementById('new-item-label'),
  newItemRequired: document.getElementById('new-item-required'),
  deadlineDayInput: document.getElementById('deadline-day-input'),
  deadlineDateInput: document.getElementById('deadline-date-input'),
  saveDeadlineBtn: document.getElementById('save-deadline-btn'),
  facultyDeadlinesSettingsContainer: document.getElementById('faculty-deadlines-settings-container'),
  facultyDeadlineSelect: document.getElementById('faculty-deadline-select'),
  facultyDeadlineDayInput: document.getElementById('faculty-deadline-day-input'),
  facultyDeadlineDateInput: document.getElementById('faculty-deadline-date-input'),
  saveSingleFacultyDeadlineBtn: document.getElementById('save-single-faculty-deadline-btn'),
  facultyDeadlinesTableBody: document.getElementById('faculty-deadlines-table-body'),
  saveAllFacultyDeadlinesBtn: document.getElementById('save-all-faculty-deadlines-btn'),
  tabTemplateStudentBtn: document.getElementById('tab-template-student-btn'),
  tabTemplateParentBtn: document.getElementById('tab-template-parent-btn'),
  templateStudentBox: document.getElementById('template-student-box'),
  templateParentBox: document.getElementById('template-parent-box'),
  waTemplateInput: document.getElementById('wa-template-input'),
  saveWaTemplateBtn: document.getElementById('save-wa-template-btn'),
  previewWaTemplateBtn: document.getElementById('preview-wa-template-btn'),
  resetStudentWaTemplateBtn: document.getElementById('reset-student-wa-template-btn'),
  parentWaTemplateInput: document.getElementById('parent-wa-template-input'),
  saveParentWaTemplateBtn: document.getElementById('save-parent-wa-template-btn'),
  previewParentWaTemplateBtn: document.getElementById('preview-parent-wa-template-btn'),
  resetParentWaTemplateBtn: document.getElementById('reset-parent-wa-template-btn'),
  waPreviewContainer: document.getElementById('wa-preview-container'),
  openAddStudentModalBtn: document.getElementById('open-add-student-modal-btn'),
  excelImportFile: document.getElementById('excel-import-file'),
  downloadExcelTemplateBtn: document.getElementById('download-excel-template-btn'),
  userExportExcelBtn: document.getElementById('user-export-excel-btn'),
  modalBackupSystemBtn: document.getElementById('modal-backup-system-btn'),
  activityLogsContainer: document.getElementById('activity-logs-container'),

  // مودال إضافة / تعديل طالب
  addStudentModal: document.getElementById('add-student-modal'),
  studentModalTitle: document.getElementById('student-modal-title'),
  studentForm: document.getElementById('student-form'),
  studentFormId: document.getElementById('student-form-id'),
  formStudentName: document.getElementById('form-student-name'),
  formStudentCode: document.getElementById('form-student-code'),
  formStudentFaculty: document.getElementById('form-student-faculty'),
  formStudentNationalId: document.getElementById('form-student-national-id'),
  formStudentGender: document.getElementById('form-student-gender'),
  formStudentPhone: document.getElementById('form-student-phone'),
  formParentPhone: document.getElementById('form-parent-phone'),
  formStudentLevel: document.getElementById('form-student-level'),
  formStudentEnrollment: document.getElementById('form-student-enrollment'),
  formStudentCertificate: document.getElementById('form-student-certificate'),
  importLevelSelect: document.getElementById('import-level-select'),
  importFacultySelect: document.getElementById('import-faculty-select'),
  importSkipDuplicates: document.getElementById('import-skip-duplicates'),

  // الحاويات
  toastContainer: document.getElementById('toast-container'),
  printArea: document.getElementById('print-area')
};

// ==========================================
// 1. الدوال المساعدة (Utilities)
// ==========================================

function debounce(func, wait) {
  let timeout;
  return function(...args) {
    clearTimeout(timeout);
    timeout = setTimeout(() => func.apply(this, args), wait);
  };
}

function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function convertArabicNumeralsToLatin(str) {
  if (!str) return '';
  const arabicNumerals = ['٠','١','٢','٣','٤','٥','٦','٧','٨','٩'];
  return String(str).replace(/[٠-٩]/g, d => arabicNumerals.indexOf(d));
}

function normalizeArabicForSearch(text) {
  if (!text) return '';
  let str = convertArabicNumeralsToLatin(String(text).toLowerCase().trim());
  str = str.replace(/[إأآا]/g, 'ا');
  str = str.replace(/ة/g, 'ه');
  str = str.replace(/ى/g, 'ي');
  str = str.replace(/[\u064B-\u065F\u0670]/g, ''); // إزالة التشكيل
  str = str.replace(/[-_.\s/\\,]/g, ' ');
  return str.replace(/\s+/g, ' ').trim();
}

// دالة تحديد واستنتاج نوع الطالب (ذكر / أنثى) بدقة بالغة
function getStudentGender(student) {
  if (!student) return 'unspecified';
  if (student.gender) {
    const g = String(student.gender).trim().toLowerCase();
    if (g === 'ذكر' || g === 'male' || g === 'm' || g === 'بنين' || g === 'ولد') return 'male';
    if (g === 'أنثى' || g === 'انثى' || g === 'female' || g === 'f' || g === 'بنات' || g === 'بنت') return 'female';
  }
  // استنتاج آلي من الرقم القومي المصري (14 رقم):
  // الرقم الـ 13 (الخانة الثانية من اليمين، خانة العشرات لمسلسل الميلاد):
  // فردي (1, 3, 5, 7, 9) => ذكر
  // زوجي (0, 2, 4, 6, 8) => أنثى
  const nid = convertArabicNumeralsToLatin(String(student.nationalId || '')).replace(/\D/g, '');
  if (nid.length === 14) {
    const digit13 = parseInt(nid.charAt(12), 10);
    if (!isNaN(digit13)) {
      return (digit13 % 2 !== 0) ? 'male' : 'female';
    }
  }
  return 'unspecified';
}

function getStudentGenderInfo(student) {
  const g = getStudentGender(student);
  if (g === 'male') {
    return { key: 'male', label: 'ذكر', icon: '👨', badgeClass: 'male' };
  } else if (g === 'female') {
    return { key: 'female', label: 'أنثى', icon: '👩', badgeClass: 'female' };
  }
  return { key: 'unspecified', label: 'غير محدد', icon: '👤', badgeClass: 'unspecified' };
}

function formatEgyptianPhone(phone) {
  if (!phone) return null;
  let digits = convertArabicNumeralsToLatin(phone).replace(/\D/g, '');
  if (digits.startsWith('0020')) digits = digits.substring(2);
  else if (digits.startsWith('20')) { /* تمام */ }
  else if (digits.startsWith('01') && digits.length === 11) digits = '2' + digits;
  else if (digits.startsWith('1') && digits.length === 10) digits = '20' + digits;
  if (digits.length === 12 && digits.startsWith('201')) return digits;
  return null;
}

function showToast(message, type = 'info') {
  if (!dom.toastContainer) return;
  const icons = { success: '✅', warning: '⚠️', error: '❌', info: 'ℹ️' };
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.innerHTML = `<span>${icons[type] || 'ℹ️'}</span><span>${escapeHtml(message)}</span>`;
  dom.toastContainer.appendChild(toast);
  setTimeout(() => {
    toast.style.opacity = '0';
    toast.style.transform = 'translateY(10px)';
    toast.style.transition = 'all 0.3s ease';
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

function logActivity(subject, action) {
  const logItem = {
    id: Date.now(),
    time: new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' }),
    subject,
    action
  };
  appState.recentLogs.unshift(logItem);
  if (appState.recentLogs.length > 20) appState.recentLogs.pop();
  renderActivityLogs();
}

function renderActivityLogs() {
  if (!dom.activityLogsContainer) return;
  if (appState.recentLogs.length === 0) {
    dom.activityLogsContainer.innerHTML = '<div style="color: var(--text-muted); font-size: 0.82rem; padding: 0.5rem;">لا توجد نشاطات مسجلة حالياً.</div>';
    return;
  }
  dom.activityLogsContainer.innerHTML = appState.recentLogs.map(log => `
    <div style="display: flex; justify-content: space-between; padding: 0.4rem 0.6rem; border-bottom: 1px solid var(--border-color); font-size: 0.8rem;">
      <div><strong>${escapeHtml(log.subject)}</strong>: ${escapeHtml(log.action)}</div>
      <span style="color: var(--text-muted); font-size: 0.72rem;">${log.time}</span>
    </div>
  `).join('');
}

// قائمة الكليات القياسية المعتمدة بجامعة اللوتس
const standardFacultiesList = [
  "طب الفم والأسنان",
  "العلاج الطبيعي",
  "الهندسة",
  "الحاسبات والمعلومات والذكاء الاصطناعي",
  "الصيدلة",
  "التمريض",
  "تكنولوجيا العلوم الصحية التطبيقية",
  "الادارة والاقتصاد والعلوم السياسية"
];

// ==========================================
// الفرق الدراسية وحالة القيد ونوع الشهادة
// ==========================================

// قائمة الفرق الدراسية القياسية بالجامعة
const standardLevelsList = [
  "الفرقة الأولى",
  "الفرقة الثانية",
  "الفرقة الثالثة",
  "الفرقة الرابعة",
  "الفرقة الخامسة",
  "الفرقة السادسة"
];

// الفرقة الافتراضية لأي طالب مسجل قبل إضافة حقل الفرقة (الداتا القديمة = الفرقة الأولى)
const defaultStudentLevel = "الفرقة الأولى";

// اقتراحات حالة القيد (الحقل حر ويقبل أي قيمة موجودة في الكشوف)
const enrollmentStatusSuggestions = ["مقيد", "انقطاع عن فصول", "ايقاف قيد", "خريج", "محول", "منسحب"];

// اقتراحات نوع الشهادة (المؤهل الدراسي)
const certificateTypeSuggestions = [
  "ثانوية عامة حديثة",
  "ثانوية عامة وما يعادلها",
  "ثانوية أزهرية",
  "الدبلومة الأمريكية",
  "ثانوية سعودية",
  "مؤهل فوق المتوسط"
];

// تحويل أي نص يدل على الفرقة إلى الاسم القياسي (الفرقة الأولى / الثانية ...)
function normalizeLevelName(raw) {
  if (raw === null || raw === undefined) return '';
  const t = normalizeArabicForSearch(raw);
  if (!t) return '';
  if (/اول/.test(t)) return standardLevelsList[0];
  if (/ثاني|تاني/.test(t)) return standardLevelsList[1];
  if (/ثالث|تالت/.test(t)) return standardLevelsList[2];
  if (/رابع/.test(t)) return standardLevelsList[3];
  if (/خامس/.test(t)) return standardLevelsList[4];
  if (/سادس/.test(t)) return standardLevelsList[5];
  const m = t.match(/(^|\s)([1-6])(\s|$)/);
  if (m) return standardLevelsList[parseInt(m[2], 10) - 1];
  return '';
}

// الفرقة المسجلة للطالب — والطلاب القدامى (بدون حقل فرقة) يعتبرون الفرقة الأولى
function getStudentLevel(student) {
  if (!student) return defaultStudentLevel;
  const normalized = normalizeLevelName(student.level);
  if (normalized) return normalized;
  const raw = student.level ? String(student.level).trim() : '';
  return raw || defaultStudentLevel;
}

// ترتيب قائمة الفرق حسب التسلسل الدراسي
function sortLevelsList(levels) {
  const list = Array.isArray(levels) ? levels : [];
  const known = standardLevelsList.filter(l => list.includes(l));
  const extra = list.filter(l => l && !standardLevelsList.includes(l)).sort();
  return known.concat(extra);
}

// وصف حالة القيد للعرض
function getEnrollmentStatusInfo(status) {
  const raw = status ? String(status).trim() : '';
  if (!raw) return { label: 'غير مسجلة', badgeClass: 'unspecified', isActive: false };
  const t = normalizeArabicForSearch(raw);
  const isActive = t === 'مقيد' || t.startsWith('مقيد');
  return { label: raw, badgeClass: isActive ? 'ok' : 'warn', isActive };
}

// استنتاج الكلية من اسم الملف أو أي نص (كشوف الفرقة الثانية لا تحتوي عمود كلية)
function detectFacultyFromText(text) {
  const t = normalizeArabicForSearch(text);
  if (!t) return '';
  const rules = [
    { keys: ['اسنان'], faculty: 'طب الفم والأسنان' },
    { keys: ['علاج طبيعي', 'علاج'], faculty: 'العلاج الطبيعي' },
    { keys: ['هندسه'], faculty: 'الهندسة' },
    { keys: ['حاسبات'], faculty: 'الحاسبات والمعلومات والذكاء الاصطناعي' },
    { keys: ['صيدله'], faculty: 'الصيدلة' },
    { keys: ['تمريض'], faculty: 'التمريض' },
    { keys: ['علوم صحيه'], faculty: 'تكنولوجيا العلوم الصحية التطبيقية' },
    { keys: ['اداره', 'اقتصاد'], faculty: 'الادارة والاقتصاد والعلوم السياسية' }
  ];
  for (let i = 0; i < rules.length; i++) {
    if (rules[i].keys.some(k => t.includes(normalizeArabicForSearch(k)))) return rules[i].faculty;
  }
  return '';
}

// نص البحث الموحد للطالب (الاسم والكود والرقم القومي والهواتف والكلية والفرقة وحالة القيد ونوع الشهادة)
function buildStudentSearchText(s, faculty) {
  return normalizeArabicForSearch(
    `${s.name || ''} ${s.code || ''} ${s.nationalId || ''} ${s.phone || ''} ${s.parentPhone || ''} ` +
    `${faculty || ''} ${getStudentLevel(s)} ${s.enrollmentStatus || ''} ${s.certificateType || ''}`
  );
}

// دالة توحيد وتطبيع اسم الكلية للبحث والمقارنة
function normalizeFacultyKey(name) {
  if (!name) return '';
  let str = String(name).trim();
  str = str.replace(/^كلية\s+/, '');
  str = str.replace(/[أإآ]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
  return str.trim();
}

// دالة جلب موعد التسليم الخاص بالكلية أو الموعد العام كبديل
function getFacultyDeadline(facultyName) {
  const defaultDay = appState.deadlineDay || 'الخميس';
  const defaultDate = appState.deadlineDate || '15 أكتوبر 2026';

  if (!facultyName || !appState.facultyDeadlines) {
    return { day: defaultDay, date: defaultDate, isCustom: false };
  }

  const rawFaculty = String(facultyName).trim();

  // 1. مطابقة مباشرة
  if (appState.facultyDeadlines[rawFaculty]) {
    const fd = appState.facultyDeadlines[rawFaculty];
    if (fd && (fd.day || fd.date)) {
      return {
        day: fd.day ? String(fd.day).trim() : defaultDay,
        date: fd.date ? String(fd.date).trim() : defaultDate,
        isCustom: true
      };
    }
  }

  // 2. مطابقة مع إضافة أو حذف كلمة "كلية"
  const withKoleya = rawFaculty.startsWith('كلية') ? rawFaculty : `كلية ${rawFaculty}`;
  const withoutKoleya = rawFaculty.replace(/^كلية\s+/, '');

  if (appState.facultyDeadlines[withKoleya]) {
    const fd = appState.facultyDeadlines[withKoleya];
    if (fd && (fd.day || fd.date)) {
      return {
        day: fd.day ? String(fd.day).trim() : defaultDay,
        date: fd.date ? String(fd.date).trim() : defaultDate,
        isCustom: true
      };
    }
  }

  if (appState.facultyDeadlines[withoutKoleya]) {
    const fd = appState.facultyDeadlines[withoutKoleya];
    if (fd && (fd.day || fd.date)) {
      return {
        day: fd.day ? String(fd.day).trim() : defaultDay,
        date: fd.date ? String(fd.date).trim() : defaultDate,
        isCustom: true
      };
    }
  }

  // 3. مطابقة مفتاح مطبع
  const targetNorm = normalizeFacultyKey(rawFaculty);
  for (const [key, fd] of Object.entries(appState.facultyDeadlines)) {
    if (normalizeFacultyKey(key) === targetNorm && fd && (fd.day || fd.date)) {
      return {
        day: fd.day ? String(fd.day).trim() : defaultDay,
        date: fd.date ? String(fd.date).trim() : defaultDate,
        isCustom: true
      };
    }
  }

  return { day: defaultDay, date: defaultDate, isCustom: false };
}

// دالة جلب قائمة كل الكليات المعروفة في النظام
function getAllKnownFaculties() {
  const set = new Set(standardFacultiesList);
  if (appState.students) {
    Object.values(appState.students).forEach(s => {
      if (s && s.faculty && s.faculty.trim()) {
        const clean = s.faculty.trim().replace(/^كلية\s+/, '');
        set.add(clean);
      }
    });
  }
  if (appState.facultyDeadlines) {
    Object.keys(appState.facultyDeadlines).forEach(k => {
      if (k && k.trim()) {
        const clean = k.trim().replace(/^كلية\s+/, '');
        set.add(clean);
      }
    });
  }
  return Array.from(set).sort();
}

// ==========================================
// 2. منطق حساب حالة الطالب (Status Calculator)
// ==========================================

function calculateStudentStatus(student, fileItems = appState.fileItems) {
  if (!student) {
    return { status: 'empty', missingCount: 0, missingItems: [], missingItemIds: [], deliveredCount: 0, totalRequired: 0, totalItems: 0 };
  }

  const requiredItems = fileItems.filter(i => i.required);
  const files = student.files || {};

  // 1. إذا لم يُعتمد استلام الملف بعد
  if (student.received !== true) {
    return {
      status: 'empty',
      statusLabel: 'لم يسلّم بعد ⚪',
      badgeClass: 'empty',
      missingCount: requiredItems.length,
      missingItems: requiredItems.map(i => i.label),
      missingItemIds: requiredItems.map(i => i.id),
      deliveredCount: 0,
      totalRequired: requiredItems.length,
      totalItems: fileItems.length
    };
  }

  // 2. إذا تم استلام واعتماد الملف
  let missingCount = 0;
  let totalRequired = 0;
  const missingItems = [];
  const missingItemIds = [];
  let deliveredCount = 0;

  fileItems.forEach(item => {
    const isMissing = !!files[item.id]; // true = ناقص
    if (isMissing) {
      if (item.required) {
        missingCount++;
        missingItems.push(item.label);
      } else {
        missingItems.push(item.label + ' (اختياري)');
      }
      missingItemIds.push(item.id);
    } else {
      deliveredCount++;
    }

    if (item.required) totalRequired++;
  });

  const isCompleted = missingCount === 0;
  return {
    status: isCompleted ? 'completed' : 'incomplete',
    statusLabel: isCompleted ? 'مكتمل ✅' : `ناقص (${missingCount}) ⚠️`,
    badgeClass: isCompleted ? 'complete' : 'incomplete',
    missingCount,
    missingItems,
    missingItemIds,
    deliveredCount,
    totalRequired,
    totalItems: fileItems.length
  };
}

// ==========================================
// 3. التخزين المحلي فائق السرعة وبناء الفهرس اللحظي
// ==========================================

const CACHE_KEYS = {
  STUDENTS: 'lotus_students_cache_v2',
  FILE_ITEMS: 'lotus_files_cache_v2',
  FACULTY_DEADLINES: 'lotus_deadlines_cache_v2'
};

let _cacheDebounceTimer = null;

// حفظ فوري أو مجدول بالذاكرة المحلية لسرعة استجابة خارقة
function saveLocalCache(immediate = false) {
  const doSave = () => {
    try {
      if (appState.students && typeof appState.students === 'object') {
        localStorage.setItem(CACHE_KEYS.STUDENTS, JSON.stringify(appState.students));
      }
      if (appState.fileItems && appState.fileItems.length > 0) {
        localStorage.setItem(CACHE_KEYS.FILE_ITEMS, JSON.stringify(appState.fileItems));
      }
      if (appState.facultyDeadlines && typeof appState.facultyDeadlines === 'object') {
        localStorage.setItem(CACHE_KEYS.FACULTY_DEADLINES, JSON.stringify(appState.facultyDeadlines));
      }
    } catch (e) {
      console.warn('Cache save note:', e);
    }
  };

  if (immediate) {
    if (_cacheDebounceTimer) clearTimeout(_cacheDebounceTimer);
    doSave();
  } else {
    if (_cacheDebounceTimer) clearTimeout(_cacheDebounceTimer);
    _cacheDebounceTimer = setTimeout(doSave, 350);
  }
}

// تحميل فوري للبيانات من الذاكرة المحلية قبل أو أثناء اتصال Firebase (0ms Hydration)
function loadInstantLocalCache() {
  try {
    const rawFiles = localStorage.getItem(CACHE_KEYS.FILE_ITEMS);
    const rawDeadlines = localStorage.getItem(CACHE_KEYS.FACULTY_DEADLINES);
    const rawStudents = localStorage.getItem(CACHE_KEYS.STUDENTS);

    if (rawFiles) {
      const files = JSON.parse(rawFiles);
      if (Array.isArray(files) && files.length > 0) {
        appState.fileItems = files;
      }
    }

    if (rawDeadlines) {
      const dls = JSON.parse(rawDeadlines);
      if (dls && typeof dls === 'object') {
        appState.facultyDeadlines = dls;
      }
    }

    if (rawStudents) {
      const parsed = JSON.parse(rawStudents);
      if (parsed && typeof parsed === 'object' && Object.keys(parsed).length > 0) {
        appState.students = parsed;
        appState._hasLoadedOnce = true;
        appState._hasRenderedInitialList = true;
        rebuildFastSearchIndex();
      }
    }
  } catch (err) {
    console.warn('Local cache load note:', err);
  }
}

// تحديث عدادات شريط الهيدر والفلاتر السريعة بسرعة فائقة (< 1ms)
// الطلاب داخل نطاق الفلترة الحالي (الفرقة + الكلية) — أساس كل العدادات والإحصائيات
function getScopedIndex() {
  const level = appState.levelFilter || 'all';
  const faculty = appState.facultyFilter || 'all';
  const enrollment = appState.enrollmentFilter || 'all';
  const certificate = appState.certificateFilter || 'all';
  if (level === 'all' && faculty === 'all' && enrollment === 'all' && certificate === 'all') return fastSearchIndex;
  return fastSearchIndex.filter(item =>
    (level === 'all' || item.level === level) &&
    (faculty === 'all' || item.faculty === faculty) &&
    (enrollment === 'all' || (item.enrollmentStatus || '') === enrollment) &&
    (certificate === 'all' || (item.certificateType || '') === certificate)
  );
}

function updateHeaderStatsFromIndex() {
  const scoped = getScopedIndex();
  const total = scoped.length;
  let completedCount = 0;
  let incompleteCount = 0;
  let emptyCount = 0;
  let malesCount = 0;
  let femalesCount = 0;

  for (let i = 0; i < total; i++) {
    const item = scoped[i];
    const st = item.status;
    if (st === 'completed') completedCount++;
    else if (st === 'incomplete') incompleteCount++;
    else emptyCount++;

    if (item.gender === 'male') malesCount++;
    else if (item.gender === 'female') femalesCount++;
  }

  // تحديث عدادات شريط الهيدر
  if (dom.statTotalCount) dom.statTotalCount.textContent = total.toLocaleString();
  if (dom.statCompletedCount) dom.statCompletedCount.textContent = completedCount.toLocaleString();
  if (dom.statIncompleteCount) dom.statIncompleteCount.textContent = incompleteCount.toLocaleString();
  if (dom.statEmptyCount) dom.statEmptyCount.textContent = emptyCount.toLocaleString();
  if (dom.statMalesCount) dom.statMalesCount.textContent = malesCount.toLocaleString();
  if (dom.statFemalesCount) dom.statFemalesCount.textContent = femalesCount.toLocaleString();

  const cPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const iPct = total > 0 ? Math.round((incompleteCount / total) * 100) : 0;
  const ePct = total > 0 ? Math.round((emptyCount / total) * 100) : 0;
  const mPct = total > 0 ? Math.round((malesCount / total) * 100) : 0;
  const fPct = total > 0 ? Math.round((femalesCount / total) * 100) : 0;

  if (dom.statCompletedPercent) dom.statCompletedPercent.textContent = `${cPct}%`;
  if (dom.statIncompletePercent) dom.statIncompletePercent.textContent = `${iPct}%`;
  if (dom.statEmptyPercent) dom.statEmptyPercent.textContent = `${ePct}%`;
  if (dom.statMalesPercent) dom.statMalesPercent.textContent = `${mPct}%`;
  if (dom.statFemalesPercent) dom.statFemalesPercent.textContent = `${fPct}%`;

  // تحديث عدادات الفلاتر السريعة (Chips)
  if (dom.chipCountAll) dom.chipCountAll.textContent = total;
  if (dom.chipCountIncomplete) dom.chipCountIncomplete.textContent = incompleteCount;
  if (dom.chipCountEmpty) dom.chipCountEmpty.textContent = emptyCount;
  if (dom.chipCountCompleted) dom.chipCountCompleted.textContent = completedCount;
}

// تحديث بطاقة الطالب في القائمة الرئيسية مباشرة في الـ DOM دون إعادة رسم القائمة
function updateMasterStudentCardInDOM(studentId) {
  if (!dom.studentsMasterList) return;
  const card = dom.studentsMasterList.querySelector(`.student-list-item[data-id="${studentId}"]`);
  if (!card) return;

  const s = appState.students[studentId];
  if (!s) return;

  const { statusLabel, badgeClass } = calculateStudentStatus(s);
  const isSelected = studentId === appState.currentStudentId;

  card.className = `student-list-item status-${badgeClass} ${isSelected ? 'selected' : ''}`;
  const badgeEl = card.querySelector('.sli-badge-status');
  if (badgeEl) {
    badgeEl.className = `sli-badge-status ${badgeClass}`;
    badgeEl.textContent = statusLabel;
  }
  const nameEl = card.querySelector('.sli-name');
  if (nameEl) {
    nameEl.textContent = s.name || 'بدون اسم';
  }
  const codeEl = card.querySelector('.sli-code');
  if (codeEl) {
    codeEl.textContent = `📌 ${s.code || '---'}`;
  }
}

// تحديث بيانات طالب واحد في الفهرس والواجهة فورياً وبسرعة خاطفة (< 1ms) دون إعادة التمرير للأول
function quickUpdateStudentInIndex(studentId) {
  const s = appState.students[studentId];
  if (!s) return;

  const { status, statusLabel, badgeClass, missingCount, missingItems, missingItemIds } = calculateStudentStatus(s);

  // تحديث السجل داخل فهرس البحث السريع
  const idx = fastSearchIndex.findIndex(item => item.id === studentId);
  if (idx !== -1) {
    const item = fastSearchIndex[idx];
    item.student = s;
    item.status = status;
    item.statusLabel = statusLabel;
    item.badgeClass = badgeClass;
    item.missingCount = missingCount;
    item.missingItems = missingItems;
    item.missingItemIds = missingItemIds;
    item.gender = getStudentGender(s);
    item.genderInfo = getStudentGenderInfo(s);
    item.whatsappSent = !!s.whatsappSent;
    item.parentWhatsappSent = !!s.parentWhatsappSent;
  }

  // تحديث بيانات الطالب داخل قائمة العرض المفلترة الحالية حتى تظل بياناته دقيقة عند التمرير
  if (appState.filteredList && appState.filteredList.length > 0) {
    const fItem = appState.filteredList.find(item => item.id === studentId);
    if (fItem) {
      fItem.student = s;
      fItem.status = status;
      fItem.statusLabel = statusLabel;
      fItem.badgeClass = badgeClass;
      fItem.missingCount = missingCount;
      fItem.missingItems = missingItems;
      fItem.missingItemIds = missingItemIds;
      fItem.gender = getStudentGender(s);
      fItem.genderInfo = getStudentGenderInfo(s);
      fItem.whatsappSent = !!s.whatsappSent;
      fItem.parentWhatsappSent = !!s.parentWhatsappSent;
    }
  }

  // تحديث فوري فائق السرعة للعدادات العلوية
  updateHeaderStatsFromIndex();

  // تحديث بطاقة الطالب في القائمة مباشرة دون إعادة بناء القائمة أو فقدان موضع التمرير إطلاقاً
  updateMasterStudentCardInDOM(studentId);

  // تسجيل وقت الحفظ ومعرف الطالب لمنع المزامنة السحابية من إعادة رسم القائمة ومسح موضع المستخدم
  appState._lastLocalSaveStudentId = studentId;
  appState._lastLocalSaveTime = Date.now();

  // حفظ فوري في الكاش المحلي للمتصفح
  saveLocalCache(true);

  // تحديث التقارير فقط إذا كانت شاشة التقارير معروضة
  if (appReportsState.isReportsViewActive && typeof applyReportsFilters === 'function') {
    applyReportsFilters();
  } else {
    appReportsState.isDirty = true;
  }
}

// مفتاح ترتيب رقمي بكود الطالب: 999 قبل 10000، والطلاب بدون كود في الآخر
function getStudentCodeNumber(student) {
  if (!student) return Number.MAX_SAFE_INTEGER;
  const raw = convertArabicNumeralsToLatin(String(student.code || '')).trim();
  const digits = raw.replace(/\D/g, '');
  if (!digits) return Number.MAX_SAFE_INTEGER;
  const n = Number(digits);
  return isNaN(n) ? Number.MAX_SAFE_INTEGER : n;
}

// مقارنة عنصري فهرس بكود الطالب تصاعدياً (رقمياً لا نصياً)
function compareByStudentCode(a, b) {
  const sa = (a && a.student) ? a.student : (a || {});
  const sb = (b && b.student) ? b.student : (b || {});
  const na = getStudentCodeNumber(sa);
  const nb = getStudentCodeNumber(sb);
  if (na !== nb) return na - nb;
  const ca = String(sa.code || '');
  const cb = String(sb.code || '');
  if (ca !== cb) return ca.localeCompare(cb, 'ar');
  return String(sa.name || '').localeCompare(String(sb.name || ''), 'ar');
}

function rebuildFastSearchIndex(options = {}) {
  const students = appState.students || {};
  const entries = Object.entries(students);
  const total = entries.length;

  fastSearchIndex = new Array(total);
  const facultiesSet = new Set();
  const levelsSet = new Set();

  for (let i = 0; i < total; i++) {
    const [id, s] = entries[i];
    const { status, statusLabel, badgeClass, missingCount, missingItems, missingItemIds } = calculateStudentStatus(s);

    const faculty = (s.faculty || '').trim();
    if (faculty) facultiesSet.add(faculty);
    levelsSet.add(getStudentLevel(s));

    // تسريع الفهرسة بحفظ النصوص المعالجة مسبقاً على كائن الطالب
    if (!s._normText) {
      s._normText = buildStudentSearchText(s, faculty);
    }
    if (!s._digitsOnly) {
      s._digitsOnly = convertArabicNumeralsToLatin(`${s.code || ''} ${s.nationalId || ''} ${s.phone || ''} ${s.parentPhone || ''}`).replace(/\D/g, '');
    }

    const gender = getStudentGender(s);
    const genderInfo = getStudentGenderInfo(s);

    fastSearchIndex[i] = {
      id,
      student: s,
      status,
      statusLabel,
      badgeClass,
      missingCount,
      missingItems,
      missingItemIds,
      faculty,
      level: getStudentLevel(s),
      enrollmentStatus: (s.enrollmentStatus || '').trim(),
      certificateType: (s.certificateType || '').trim(),
      gender,
      genderInfo,
      whatsappSent: !!s.whatsappSent,
      parentWhatsappSent: !!s.parentWhatsappSent,
      normText: s._normText,
      digitsOnly: s._digitsOnly
    };
  }

  // ترتيب الطلاب بكود الطالب تصاعدياً (رقمياً) — القائمة والتصدير والطباعة كلهم على نفس الترتيب
  fastSearchIndex.sort(compareByStudentCode);

  // تحديث عدادات شريط الهيدر والفلاتر السريعة
  updateHeaderStatsFromIndex();

  // تحديث قائمة الكليات في الفلتر وشاشة التقارير
  const sortedFaculties = Array.from(facultiesSet).sort();
  populateFacultyFilter(sortedFaculties);
  populateReportsFacultyFilter(sortedFaculties);

  // تحديث قائمة الفرق الدراسية في فلتر المراجعة وشاشة التقارير
  const sortedLevels = sortLevelsList(Array.from(levelsSet));
  populateLevelFilter(sortedLevels);
  populateReportsLevelFilter(sortedLevels);

  // تحديث قوائم حالة القيد ونوع الشهادة في شاشة المراجعة من البيانات الفعلية
  if (typeof populateMasterEnrollmentFilter === 'function') populateMasterEnrollmentFilter();
  if (typeof populateMasterCertificateFilter === 'function') populateMasterCertificateFilter();

  // تحديث قوائم حالة القيد ونوع الشهادة في التقارير من البيانات الفعلية
  if (typeof populateReportsEnrollmentFilter === 'function') populateReportsEnrollmentFilter();
  if (typeof populateReportsCertificateFilter === 'function') populateReportsCertificateFilter();

  // إعادة تطبيق الفلترة على القائمة مع الحفاظ على الخيارات المحددة
  applyMasterFilters(options);

  // شاشة التقارير: لا يتم بناؤها إلا إذا كان المستخدم يتصفحها فعلياً لتوفير المعالج والـ DOM
  if (appReportsState.isReportsViewActive && typeof applyReportsFilters === 'function') {
    applyReportsFilters();
  } else {
    appReportsState.isDirty = true;
  }
}

// تحديث الفهرس في الذاكرة وتحديث البطاقات المعروضة مباشرة دون تدمير الـ DOM أو فقدان موضع التمرير
function refreshIndexInMemoryWithoutRebuildingDOM() {
  const students = appState.students || {};
  const entries = Object.entries(students);
  const total = entries.length;

  fastSearchIndex = new Array(total);
  const facultiesSet = new Set();

  for (let i = 0; i < total; i++) {
    const [id, s] = entries[i];
    const { status, statusLabel, badgeClass, missingCount, missingItems, missingItemIds } = calculateStudentStatus(s);

    const faculty = (s.faculty || '').trim();
    if (faculty) facultiesSet.add(faculty);

    if (!s._normText) {
      s._normText = buildStudentSearchText(s, faculty);
    }
    if (!s._digitsOnly) {
      s._digitsOnly = convertArabicNumeralsToLatin(`${s.code || ''} ${s.nationalId || ''} ${s.phone || ''} ${s.parentPhone || ''}`).replace(/\D/g, '');
    }

    const gender = getStudentGender(s);
    const genderInfo = getStudentGenderInfo(s);

    fastSearchIndex[i] = {
      id,
      student: s,
      status,
      statusLabel,
      badgeClass,
      missingCount,
      missingItems,
      missingItemIds,
      faculty,
      level: getStudentLevel(s),
      enrollmentStatus: (s.enrollmentStatus || '').trim(),
      certificateType: (s.certificateType || '').trim(),
      gender,
      genderInfo,
      whatsappSent: !!s.whatsappSent,
      parentWhatsappSent: !!s.parentWhatsappSent,
      normText: s._normText,
      digitsOnly: s._digitsOnly
    };
  }

  // ترتيب الطلاب بكود الطالب تصاعدياً (رقمياً) — القائمة والتصدير والطباعة كلهم على نفس الترتيب
  fastSearchIndex.sort(compareByStudentCode);

  // تحديث عدادات شريط الهيدر والفلاتر السريعة
  updateHeaderStatsFromIndex();

  // تحديث قوائم حالة القيد ونوع الشهادة لو تغيّرت بياناتها (إضافة/تعديل طالب)
  const prevEnrollFilter = appState.enrollmentFilter;
  const prevCertFilter = appState.certificateFilter;
  if (typeof populateMasterEnrollmentFilter === 'function') populateMasterEnrollmentFilter();
  if (typeof populateMasterCertificateFilter === 'function') populateMasterCertificateFilter();
  if (prevEnrollFilter !== appState.enrollmentFilter || prevCertFilter !== appState.certificateFilter) {
    applyMasterFilters({ preserveScroll: true, maintainCount: true, keepSelection: true });
  }

  // تحديث بطاقات الطلاب المعروضة حالياً في القائمة مباشرة دون أي وميض أو تدمير للـ DOM
  if (dom.studentsMasterList) {
    const renderedCards = dom.studentsMasterList.querySelectorAll('.student-list-item');
    renderedCards.forEach(card => {
      const id = card.dataset.id;
      if (id) updateMasterStudentCardInDOM(id);
    });
  }

  // تحديث التقارير إذا كانت نشطة
  if (appReportsState.isReportsViewActive && typeof applyReportsFilters === 'function') {
    applyReportsFilters();
  } else {
    appReportsState.isDirty = true;
  }
}

function populateLevelFilter(levels) {
  if (!dom.levelFilter) return;
  const currentVal = dom.levelFilter.value || 'all';
  const list = sortLevelsList(Array.isArray(levels) && levels.length ? levels : standardLevelsList);
  dom.levelFilter.innerHTML = '<option value="all">🎓 كل الفرق (عرض جميع الفرق)</option>' +
    list.map(l => `<option value="${escapeHtml(l)}">🎓 ${escapeHtml(l)}</option>`).join('');
  if (list.includes(currentVal)) {
    dom.levelFilter.value = currentVal;
  } else {
    dom.levelFilter.value = 'all';
  }
}

function populateReportsLevelFilter(levels) {
  if (!dom.repFilterLevel) return;
  const currentVal = dom.repFilterLevel.value || 'all';
  const list = sortLevelsList(Array.isArray(levels) && levels.length ? levels : standardLevelsList);
  dom.repFilterLevel.innerHTML = '<option value="all">🎓 كل الفرق</option>' +
    list.map(l => `<option value="${escapeHtml(l)}">🎓 ${escapeHtml(l)}</option>`).join('');
  if (list.includes(currentVal)) {
    dom.repFilterLevel.value = currentVal;
  } else {
    dom.repFilterLevel.value = 'all';
  }
}

// قائمة الكليات داخل الفرقة المختارة فقط
function refreshFacultyFilterForLevel() {
  const level = appState.levelFilter || 'all';
  const set = new Set();
  fastSearchIndex.forEach(item => {
    if (level !== 'all' && item.level !== level) return;
    if (item.faculty) set.add(item.faculty);
  });
  populateFacultyFilter(Array.from(set).sort());
}

function refreshReportsFacultyFilterForLevel() {
  const level = appReportsState.levelFilter || 'all';
  const set = new Set();
  fastSearchIndex.forEach(item => {
    if (level !== 'all' && item.level !== level) return;
    if (item.faculty) set.add(item.faculty);
  });
  populateReportsFacultyFilter(Array.from(set).sort());
}

function populateFacultyFilter(faculties) {
  if (!dom.facultyFilter) return;
  const currentVal = dom.facultyFilter.value;
  dom.facultyFilter.innerHTML = '<option value="all">🏛️ كل الكليات (عرض جميع الكليات)</option>' +
    faculties.map(f => {
      const clean = String(f || '').trim();
      const label = clean.startsWith('كلية') ? clean : `كلية ${clean}`;
      return `<option value="${escapeHtml(clean)}" title="${escapeHtml(label)}">🏛️ ${escapeHtml(label)}</option>`;
    }).join('');
  if (faculties.includes(currentVal)) {
    dom.facultyFilter.value = currentVal;
  } else {
    dom.facultyFilter.value = 'all';
  }
}

// فلتر حالة القيد في شاشة المراجعة — القيم تُبنى من البيانات الفعلية (نفس أسلوب شاشة التقارير)
function populateMasterEnrollmentFilter() {
  if (!dom.enrollmentFilter) return;
  const curr = dom.enrollmentFilter.value || 'all';
  const values = new Set();
  (fastSearchIndex || []).forEach(item => {
    const v = (item.enrollmentStatus || (item.student && item.student.enrollmentStatus) || '').trim();
    if (v) values.add(v);
  });
  const list = Array.from(values).sort();
  dom.enrollmentFilter.innerHTML = '<option value="all">🏷️ كل حالات القيد (عرض جميع الحالات)</option>' +
    list.map(v => `<option value="${escapeHtml(v)}">🏷️ ${escapeHtml(v)}</option>`).join('');
  dom.enrollmentFilter.value = list.includes(curr) ? curr : 'all';
  appState.enrollmentFilter = dom.enrollmentFilter.value;
}

// فلتر نوع الشهادة الثانوية في شاشة المراجعة — القيم تُبنى من البيانات الفعلية
function populateMasterCertificateFilter() {
  if (!dom.certificateFilter) return;
  const curr = dom.certificateFilter.value || 'all';
  const values = new Set();
  (fastSearchIndex || []).forEach(item => {
    const v = (item.certificateType || (item.student && item.student.certificateType) || '').trim();
    if (v) values.add(v);
  });
  const list = Array.from(values).sort();
  dom.certificateFilter.innerHTML = '<option value="all">🎖️ كل الشهادات (عرض جميع الشهادات)</option>' +
    list.map(v => `<option value="${escapeHtml(v)}">🎖️ ${escapeHtml(v)}</option>`).join('');
  dom.certificateFilter.value = list.includes(curr) ? curr : 'all';
  appState.certificateFilter = dom.certificateFilter.value;
}

function populateMissingItemsFilter() {
  if (dom.missingItemFilter) {
    const currentVal = dom.missingItemFilter.value;
    dom.missingItemFilter.innerHTML = '<option value="all">📋 كل المستندات (بدون تقييد بنقص)</option>' +
      appState.fileItems.map(item => `<option value="${item.id}">⚠️ ناقص: ${escapeHtml(item.label)}</option>`).join('');
    if (currentVal && currentVal !== 'all') {
      dom.missingItemFilter.value = currentVal;
    }
  }
  populateReportsMissingDocsFilter();
  populateReportsEnrollmentFilter();
  populateReportsCertificateFilter();
}

// ==========================================
// 4. محرك البحث والفلترة وقائمة الطلاب (Master Panel)
// ==========================================

// تغيير فلتر أو بحث من المستخدم: نبدأ من أول نتيجة بدل الحفاظ على موضع تمرير قديم
function applyMasterFiltersFromFilterChange() {
  appState._resetListScroll = true;
  try {
    applyMasterFilters();
  } finally {
    appState._resetListScroll = false;
  }
}

function applyMasterFilters(options = {}) {
  const { preserveScroll = false, maintainCount = false, keepSelection = true } = options;
  // موضع التمرير بيتسجل دايماً (مش بس لما preserveScroll) عشان القائمة ما تقفزش لفوق بعد أي إعادة بناء.
  // الاستثناء الوحيد: لما المستخدم نفسه يغيّر فلتر أو يبحث، ساعتها نبدأ من أول القائمة.
  const prevScrollTop = (!appState._resetListScroll && dom.studentsMasterList) ? dom.studentsMasterList.scrollTop : 0;
  const prevPageScroll = window.scrollY || document.documentElement.scrollTop || 0;
  const prevRenderedCount = appState.renderedCount;
  const prevSelectedId = appState.currentStudentId;
  const prevSelectedIndex = (appState.filteredList || []).findIndex(item => item.id === prevSelectedId);

  const query = appState.searchQuery;
  const status = appState.statusFilter;
  const faculty = appState.facultyFilter;
  const level = appState.levelFilter;
  const missingItem = appState.missingItemFilter;
  const enrollment = appState.enrollmentFilter || 'all';
  const certificate = appState.certificateFilter || 'all';

  const cleanDigits = convertArabicNumeralsToLatin(query).replace(/\D/g, '');
  const isPureDigits = cleanDigits.length > 0 && /^\d+$/.test(convertArabicNumeralsToLatin(query).trim());
  const normQuery = normalizeArabicForSearch(query);
  const queryTokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];

  const total = fastSearchIndex.length;
  const filtered = [];

  for (let i = 0; i < total; i++) {
    const item = fastSearchIndex[i];

    // فلتر الحالة (الكل / ناقص / لم يسلّم / مكتمل)
    if (status !== 'all' && item.status !== status) continue;

    // فلتر الكلية
    if (faculty !== 'all' && item.faculty !== faculty) continue;

    // فلتر الفرقة الدراسية
    if (level !== 'all' && item.level !== level) continue;

    // فلتر حالة القيد
    if (enrollment !== 'all' && (item.enrollmentStatus || '') !== enrollment) continue;

    // فلتر نوع الشهادة الثانوية
    if (certificate !== 'all' && (item.certificateType || '') !== certificate) continue;

    // فلتر المستند الناقص
    if (missingItem !== 'all') {
      if (!item.missingItemIds || !item.missingItemIds.includes(missingItem)) continue;
    }

    // فلتر البحث النصي أو الرقمي
    if (query) {
      if (isPureDigits) {
        if (!item.digitsOnly.includes(cleanDigits)) continue;
      } else {
        let matchesAll = true;
        for (let t = 0; t < queryTokens.length; t++) {
          if (!item.normText.includes(queryTokens[t])) {
            matchesAll = false;
            break;
          }
        }
        if (!matchesAll) continue;
      }
    }

    filtered.push(item);
  }

  // ترتيب النتيجة بكود الطالب تصاعدياً
  filtered.sort(compareByStudentCode);

  appState.filteredList = filtered;
  appState.renderedCount = 0;

  // تحديث شريط عدد المعروض
  if (dom.visibleStudentsCount) {
    dom.visibleStudentsCount.textContent = filtered.length.toLocaleString();
  }

  const isFilteredActive = status !== 'all' || faculty !== 'all' || level !== 'all' || missingItem !== 'all' ||
    enrollment !== 'all' || certificate !== 'all' || !!query;
  if (dom.filterActiveIndicator) {
    dom.filterActiveIndicator.style.display = isFilteredActive ? 'inline-block' : 'none';
  }

  // تفريغ القائمة وإعادة بنائها
  if (dom.studentsMasterList) {
    dom.studentsMasterList.innerHTML = '';
    const initialBatch = (preserveScroll && maintainCount && prevRenderedCount > 0)
      ? Math.min(prevRenderedCount, filtered.length)
      : Math.min(appState.chunkSize, filtered.length);
    renderMoreMasterStudents(initialBatch);

    // إرجاع نفس موضع التمرير: نحمّل بطاقات إضافية لحد ما الموضع القديم يبقى متاح
    if (prevScrollTop > 0) {
      let guard = 0;
      while (appState.renderedCount < filtered.length &&
             (dom.studentsMasterList.scrollHeight - dom.studentsMasterList.clientHeight) < prevScrollTop &&
             guard < 80) {
        renderMoreMasterStudents();
        guard++;
      }
    }
  }

  // الحفاظ على الطالب المختار أو اختيار أول طالب تلقائياً
  if (prevSelectedId && filtered.some(item => item.id === prevSelectedId)) {
    if (dom.studentsMasterList) {
      const el = dom.studentsMasterList.querySelector(`.student-list-item[data-id="${prevSelectedId}"]`);
      if (el) el.classList.add('selected');
    }
  } else if (!keepSelection || !appState.currentStudentId || !filtered.some(item => item.id === appState.currentStudentId)) {
    // لو الطالب المفتوح حالياً خارج نتيجة الفلترة: لو ده تحديث بيانات (مش تغيير فلتر) ننزل على اللي تحته
    // بنفس الترتيب بدل ما نرجع لأول واحد، ولو المستخدم هو اللي غيّر الفلتر نبدأ من أول طالب مطابق
    if (filtered.length > 0) {
      const fallbackIndex = (preserveScroll && prevSelectedIndex >= 0)
        ? Math.min(prevSelectedIndex, filtered.length - 1)
        : 0;
      selectStudent(filtered[fallbackIndex].id);
    } else {
      appState.currentStudentId = null;
      renderStudentDetailWorkstation();
    }
  }

  // ضبط نهائي لموضع التمرير بعد كل خطوات إعادة الرسم (يمنع أي قفزة للأعلى أو للأسفل)
  if (dom.studentsMasterList) {
    dom.studentsMasterList.scrollTop = prevScrollTop;
  }
  if (prevPageScroll > 0) {
    window.scrollTo(0, prevPageScroll);
  }
}

// عرض دفعات من الطلاب لسلاسة التمرير والسرعة الفائقة
function renderMoreMasterStudents(customBatchSize) {
  if (!dom.studentsMasterList) return;
  const list = appState.filteredList;
  const start = appState.renderedCount;
  const batchSize = customBatchSize || appState.chunkSize;
  const end = Math.min(start + batchSize, list.length);

  if (start === 0 && list.length === 0) {
    dom.studentsMasterList.innerHTML = `
      <div style="text-align: center; padding: 2.5rem 1rem; color: var(--text-muted);">
        <div style="font-size: 2rem; margin-bottom: 0.5rem;">🔍</div>
        <p style="font-size: 0.9rem; font-weight: 700;">لا يوجد طلاب مطابقون لمعايير البحث والفلترة</p>
      </div>
    `;
    return;
  }

  if (start >= list.length) return;

  const fragment = document.createDocumentFragment();

  for (let i = start; i < end; i++) {
    const item = list[i];
    const s = item.student;
    const isSelected = item.id === appState.currentStudentId;

    const el = document.createElement('div');
    el.className = `student-list-item status-${item.badgeClass} ${isSelected ? 'selected' : ''}`;
    el.dataset.id = item.id;
    el.innerHTML = `
      <div class="sli-info">
        <span class="sli-name">${escapeHtml(s.name || 'بدون اسم')}</span>
        <div class="sli-meta">
          <span class="sli-code">📌 ${escapeHtml(s.code || '---')}</span>
          <span>•</span>
          <span>${escapeHtml(s.faculty || '---')}</span>
        </div>
        <div class="sli-meta sli-extra-meta">
          <span class="sli-level">🎓 ${escapeHtml(item.level || defaultStudentLevel)}</span>
          <span>•</span>
          <span class="sli-enroll ${item.enrollmentStatus ? getEnrollmentStatusInfo(item.enrollmentStatus).badgeClass : 'unspecified'}">${escapeHtml(item.enrollmentStatus || 'حالة القيد غير مسجلة')}</span>
        </div>
      </div>
      <div>
        <span class="sli-badge-status ${item.badgeClass}">${item.statusLabel}</span>
      </div>
    `;

    el.onclick = () => {
      selectStudent(item.id);
    };

    fragment.appendChild(el);
  }

  dom.studentsMasterList.appendChild(fragment);
  appState.renderedCount = end;
}

// مراقبة التمرير اللانهائي في قائمة الطلاب
if (dom.studentsMasterList) {
  dom.studentsMasterList.addEventListener('scroll', () => {
    const { scrollTop, scrollHeight, clientHeight } = dom.studentsMasterList;
    if (scrollTop + clientHeight >= scrollHeight - 80) {
      renderMoreMasterStudents();
    }
  });
}

// ==========================================
// 5. مساحة فحص واستلام الملف (Detail Workstation)
// ==========================================

function selectStudent(studentId) {
  if (!studentId || !appState.students[studentId]) return;

  appState.currentStudentId = studentId;
  const student = appState.students[studentId];

  // تمييز العنصر المختار في القائمة
  document.querySelectorAll('.student-list-item').forEach(el => {
    el.classList.toggle('selected', el.dataset.id === studentId);
  });

  // تهيئة المسودة المحلية للأوراق
  // المطلوب: الافتراضي أن كل الأوراق مستلمة (مسلّم ✅)، وعند النقر على أي ورقة تصبح هي الناقصة ⚠️
  if (student.received === true) {
    appState.cardDraftFiles = { ...(student.files || {}) };
  } else {
    // الطالب الجديد/غير المعتمد: يبدأ كـ مستلم بالكامل {} وبمجرد النقر على أي ورقة تصبح ناقصة
    appState.cardDraftFiles = {};
  }

  renderStudentDetailWorkstation();
}

function renderStudentDetailWorkstation() {
  if (!appState.currentStudentId) {
    if (dom.noStudentPlaceholder) dom.noStudentPlaceholder.style.display = 'block';
    if (dom.studentWorkstationCard) dom.studentWorkstationCard.style.display = 'none';
    return;
  }

  const student = appState.students[appState.currentStudentId];
  if (!student) return;

  if (dom.noStudentPlaceholder) dom.noStudentPlaceholder.style.display = 'none';
  if (dom.studentWorkstationCard) dom.studentWorkstationCard.style.display = 'flex';

  // 1. البيانات الشخصية
  dom.cardStudentName.textContent = student.name || 'بدون اسم';
  dom.cardStudentCode.textContent = student.code || '---';
  dom.cardStudentFaculty.textContent = student.faculty || '---';
  dom.cardStudentNationalId.textContent = student.nationalId || '---';
  dom.cardStudentPhone.textContent = student.phone || '---';
  dom.cardParentPhone.textContent = student.parentPhone || '---';

  // الفرقة الدراسية وحالة القيد ونوع الشهادة
  const levelLabel = getStudentLevel(student);
  const enrollInfo = getEnrollmentStatusInfo(student.enrollmentStatus);
  if (dom.cardStudentLevel) dom.cardStudentLevel.textContent = levelLabel;
  if (dom.cardStudentEnrollment) {
    dom.cardStudentEnrollment.textContent = enrollInfo.label;
    dom.cardStudentEnrollment.style.color = enrollInfo.isActive ? 'var(--success-color)' : '#b45309';
  }
  if (dom.cardStudentCertificate) dom.cardStudentCertificate.textContent = student.certificateType || '---';

  // تحديد الأفاتار وشارة النوع
  const gInfo = getStudentGenderInfo(student);
  if (dom.cardAvatar) {
    dom.cardAvatar.textContent = (gInfo.key === 'female' ? '👩' : (gInfo.key === 'male' ? '👨' : '🎓'));
  }
  if (dom.cardStudentGenderBadge) {
    dom.cardStudentGenderBadge.style.display = 'inline-flex';
    dom.cardStudentGenderBadge.className = `status-pill gender-badge ${gInfo.badgeClass}`;
    dom.cardStudentGenderBadge.textContent = `${gInfo.icon} ${gInfo.label}`;
  }

  // موعد تسليم الكلية المخصص أو العام
  if (dom.cardStudentDeadline) {
    const deadline = getFacultyDeadline(student.faculty);
    dom.cardStudentDeadline.innerHTML = `
      <div class="deadline-val-wrap">
        <span class="deadline-day-pill">${escapeHtml(deadline.day)} (${escapeHtml(deadline.date)})</span>
        ${deadline.isCustom 
          ? '<span class="deadline-badge-type custom" title="موعد خاص بالكلية">🎯 مخصص</span>' 
          : '<span class="deadline-badge-type general" title="موعد عام لكافة الكليات">🌐 عام</span>'
        }
      </div>
    `;
  }

  // حالات الواتساب مع أزرار التراجع
  if (dom.wsStudentWaStatus) {
    dom.wsStudentWaStatus.textContent = student.whatsappSent ? 'تم الإرسال ✓' : 'لم يُرسل بعد';
    dom.wsStudentWaStatus.style.color = student.whatsappSent ? 'var(--success-color)' : 'var(--text-muted)';
  }
  if (dom.undoStudentWaBtn) {
    dom.undoStudentWaBtn.style.display = student.whatsappSent ? 'inline-flex' : 'none';
  }

  if (dom.wsParentWaStatus) {
    dom.wsParentWaStatus.textContent = student.parentWhatsappSent ? 'تم الإرسال ✓' : 'لم يُرسل بعد';
    dom.wsParentWaStatus.style.color = student.parentWhatsappSent ? 'var(--wa-parent-color)' : 'var(--text-muted)';
  }
  if (dom.undoParentWaBtn) {
    dom.undoParentWaBtn.style.display = student.parentWhatsappSent ? 'inline-flex' : 'none';
  }

  // 2. بناء قائمة المستندات التفاعلية
  dom.dynamicChecklistGrid.innerHTML = appState.fileItems.map(item => {
    const isMissing = !!appState.cardDraftFiles[item.id];
    return `
      <div class="checklist-item ${isMissing ? 'is-missing' : 'is-delivered'}" data-item-id="${item.id}">
        <div class="item-right-label">
          <span class="item-doc-icon">${isMissing ? '⚠️' : '📄'}</span>
          <div class="item-doc-details">
            <span class="doc-name">${escapeHtml(item.label)}</span>
            ${item.required ? '<span class="required-badge">إلزامي</span>' : ''}
          </div>
        </div>
        <div class="item-status-wrap">
          <button type="button" class="doc-status-badge ${isMissing ? 'missing' : 'delivered'}" title="انقر للتبديل بين مستلم وناقص">
            ${isMissing ? '⚠️ ناقص' : '✅ مُستلَم'}
          </button>
        </div>
      </div>
    `;
  }).join('');

  updateWorkstationDraftUI();
}

// تحديث مؤشرات وأزرار بطاقة الفحص لحظياً
function updateWorkstationDraftUI() {
  if (!appState.currentStudentId) return;
  const student = appState.students[appState.currentStudentId];
  if (!student) return;

  let draftMissingCount = 0;
  appState.fileItems.forEach(item => {
    if (appState.cardDraftFiles[item.id]) {
      draftMissingCount++;
    }
  });

  const totalItems = appState.fileItems.length;
  const draftDeliveredCount = totalItems - draftMissingCount;

  // 1. شريط ملخص الأعداد
  if (dom.checklistSummaryCount) {
    dom.checklistSummaryCount.innerHTML = `
      <span class="pill-delivered">
        <span>📥 المستندات المستلمة:</span>
        <strong class="pill-num">${draftDeliveredCount}</strong>
      </span>
      <span style="color: var(--border-color);">|</span>
      <span class="pill-missing">
        <span>${draftMissingCount > 0 ? '⚠️' : '✅'} المستندات الناقصة:</span>
        <strong class="pill-num">${draftMissingCount}</strong>
      </span>
    `;
  }

  // 2. شارة الحالة المحفوظة والمعتمدة
  if (dom.cardStudentCurrentStatus) {
    const { status, statusLabel, badgeClass } = calculateStudentStatus(student);
    dom.cardStudentCurrentStatus.className = `status-pill ${badgeClass}`;
    dom.cardStudentCurrentStatus.textContent = statusLabel;
  }

  // 3. شارة مسودة الحفظ الحالية
  if (dom.overallStatusChip) {
    if (student.received === true) {
      if (draftMissingCount === 0) {
        dom.overallStatusChip.className = 'status-chip complete';
        dom.overallStatusChip.textContent = '✅ ملف كامل ومستوفى (محفوظ في النظام)';
      } else {
        dom.overallStatusChip.className = 'status-chip incomplete';
        dom.overallStatusChip.textContent = `⚠️ ملف ناقص — به (${draftMissingCount}) مستندات ناقصة (محفوظ في النظام)`;
      }
    } else {
      if (draftMissingCount === 0) {
        dom.overallStatusChip.className = 'status-chip complete';
        dom.overallStatusChip.textContent = '✨ سيتم حفظ الملف كـ: مكتمل بالكامل ✅ (اضغط زر الحفظ)';
      } else {
        dom.overallStatusChip.className = 'status-chip incomplete';
        dom.overallStatusChip.textContent = `⚠️ سيتم حفظ الملف كـ: ملف ناقص (${draftMissingCount} مستند) (اضغط زر الحفظ)`;
      }
    }
  }

  // 4. زر الحفظ الرئيسي
  if (dom.forceSaveBtn) {
    if (draftMissingCount === 0) {
      dom.forceSaveBtn.className = 'btn btn-success btn-save';
      dom.forceSaveBtn.innerHTML = '<span>💾 حفظ وتأكيد الاستلام (مكتمل بالكامل ✅)</span>';
    } else {
      dom.forceSaveBtn.className = 'btn btn-warning btn-save';
      dom.forceSaveBtn.innerHTML = `<span>💾 حفظ وتأكيد الاستلام (ملف ناقص ⚠️ - ${draftMissingCount} مستند)</span>`;
    }
  }
}

// التفاعل مع عناصر المستندات لتبديل الحالة بنقرة واحدة
if (dom.dynamicChecklistGrid) {
  dom.dynamicChecklistGrid.addEventListener('click', (e) => {
    const row = e.target.closest('.checklist-item');
    if (!row || !appState.currentStudentId) return;

    const itemId = row.dataset.itemId;
    const isCurrentlyMissing = !!appState.cardDraftFiles[itemId];
    const newMissing = !isCurrentlyMissing;

    if (newMissing) {
      appState.cardDraftFiles[itemId] = true;
    } else {
      delete appState.cardDraftFiles[itemId];
    }

    row.classList.toggle('is-missing', newMissing);
    row.classList.toggle('is-delivered', !newMissing);

    const badgeBtn = row.querySelector('.doc-status-badge');
    if (badgeBtn) {
      badgeBtn.className = `doc-status-badge ${newMissing ? 'missing' : 'delivered'}`;
      badgeBtn.textContent = newMissing ? '⚠️ ناقص' : '✅ مُستلَم';
    }

    const iconSpan = row.querySelector('.item-doc-icon');
    if (iconSpan) {
      iconSpan.textContent = newMissing ? '⚠️' : '📄';
    }

    updateWorkstationDraftUI();
  });
}

// زر استلام كل الأوراق بنقرة واحدة
if (dom.btnQuickAllDelivered) {
  dom.btnQuickAllDelivered.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    appState.cardDraftFiles = {};
    renderStudentDetailWorkstation();
    showToast('تم تحديد جميع المستندات كـ مستلمة بالكامل ✅ — اضغط زر الحفظ للتأكيد', 'info');
  });
}

// زر كل الأوراق ناقصة بنقرة واحدة
if (dom.btnQuickAllMissing) {
  dom.btnQuickAllMissing.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    appState.cardDraftFiles = {};
    appState.fileItems.forEach(item => {
      appState.cardDraftFiles[item.id] = true;
    });
    renderStudentDetailWorkstation();
    showToast('تم تحديد جميع المستندات كـ ناقصة ⚠️ — اضغط زر الحفظ للتأكيد', 'info');
  });
}

// زر حفظ وتأكيد حالة الملف رسمياً (تحديث فوري فائق السرعة 0ms)
if (dom.forceSaveBtn) {
  dom.forceSaveBtn.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    const studentId = appState.currentStudentId;
    const student = appState.students[studentId];
    if (!student) return;

    const draftFiles = { ...(appState.cardDraftFiles || {}) };
    let missingCount = 0;
    const missingNames = [];

    appState.fileItems.forEach(item => {
      if (draftFiles[item.id]) {
        missingCount++;
        missingNames.push(item.label);
      }
    });

    const isCompleted = missingCount === 0;

    // === 1. التحديث الفوري اللحظي في الذاكرة والكاش والواجهة (0ms Optimistic Update) ===
    student.received = true;
    student.files = draftFiles;
    student.reviewedAt = Date.now();

    quickUpdateStudentInIndex(studentId);
    renderStudentDetailWorkstation();

    dom.autoSaveStatus.innerHTML = '<span style="color: var(--success-color);">✅ تم الحفظ والاعتماد فوريّاً</span>';

    if (isCompleted) {
      showToast(`✅ تم حفظ ملف الطالب (${student.name || ''}) بنجاح — الملف مكتمل 100%`, 'success');
      logActivity(student.name || 'طالب', 'حفظ استلام الملف كاملاً (مكتمل ✅)');
    } else {
      showToast(`⚠️ تم حفظ ملف الطالب (${student.name || ''}) — ملف ناقص (${missingCount} مستند)`, 'warning');
      logActivity(student.name || 'طالب', `حفظ استلام الملف كناقص ⚠️ (${missingNames.join('، ')})`);
    }

    // === 2. المزامنة السحابية مع Firebase في الخلفية دون تعطيل واجهة المستخدم ===
    const updates = {};
    updates[`students/${studentId}/received`] = true;
    updates[`students/${studentId}/files`] = draftFiles;
    updates[`students/${studentId}/reviewedAt`] = student.reviewedAt;

    db.ref().update(updates).catch(err => {
      console.error('Firebase save error:', err);
      dom.autoSaveStatus.innerHTML = '<span style="color: var(--danger-color);">❌ تنبيه: تعذر الحفظ السحابي</span>';
      showToast('حدث خطأ أثناء المزامنة السحابية: ' + err.message, 'error');
    });
  });
}

// زر إعادة التعيين كـ لم يسلّم بعد (تحديث فوري فائق السرعة 0ms)
if (dom.resetNotReceivedBtn) {
  dom.resetNotReceivedBtn.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    const studentId = appState.currentStudentId;
    const student = appState.students[studentId];
    if (!student) return;

    if (!confirm(`هل أنت متأكد من رغبتك في إعادة تعيين ملف الطالب:\n"${student.name || ''}" إلى (لم يسلّم بعد ⚪)؟`)) {
      return;
    }

    // === 1. التحديث الفوري اللحظي (0ms Optimistic Update) ===
    student.received = false;
    student.files = {};
    student.reviewedAt = null;
    appState.cardDraftFiles = {};

    quickUpdateStudentInIndex(studentId);
    renderStudentDetailWorkstation();

    showToast(`تمت إعادة تعيين ملف الطالب (${student.name || ''}) إلى: لم يسلّم بعد ⚪`, 'info');
    logActivity(student.name || 'طالب', 'إعادة تعيين الملف إلى لم يسلّم بعد ⚪');

    // === 2. المزامنة السحابية في الخلفية ===
    const updates = {};
    updates[`students/${studentId}/received`] = false;
    updates[`students/${studentId}/files`] = null;
    updates[`students/${studentId}/reviewedAt`] = null;

    db.ref().update(updates).catch(err => {
      console.error('Firebase reset error:', err);
      showToast('حدث خطأ أثناء إعادة التعيين السحابية: ' + err.message, 'error');
    });
  });
}

// زر إغلاق بطاقة الفحص
if (dom.closeDetailBtn) {
  dom.closeDetailBtn.addEventListener('click', () => {
    appState.currentStudentId = null;
    renderStudentDetailWorkstation();
    document.querySelectorAll('.student-list-item').forEach(el => el.classList.remove('selected'));
  });
}

// زر إرسال واتساب الطالب المباشر
if (dom.openWaDirectBtn) {
  dom.openWaDirectBtn.addEventListener('click', () => {
    if (appState.currentStudentId) {
      sendStudentWhatsapp(appState.currentStudentId);
    }
  });
}

// زر إرسال واتساب ولي الأمر المباشر
if (dom.openParentWaDirectBtn) {
  dom.openParentWaDirectBtn.addEventListener('click', () => {
    if (appState.currentStudentId) {
      sendParentWhatsapp(appState.currentStudentId);
    }
  });
}

// زر تعديل بيانات الطالب
if (dom.cardEditStudentBtn) {
  dom.cardEditStudentBtn.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    openEditStudentModal(appState.currentStudentId);
  });
}

// زر حذف الطالب
if (dom.cardDeleteStudentBtn) {
  dom.cardDeleteStudentBtn.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    confirmDeleteStudent(appState.currentStudentId);
  });
}

// زر طباعة إيصال استلام الطالب
if (dom.cardPrintReceiptBtn) {
  dom.cardPrintReceiptBtn.addEventListener('click', () => {
    if (!appState.currentStudentId) return;
    printStudentReceiptCleanly(appState.currentStudentId);
  });
}

// ==========================================
// 5.1 دوال وأدوات نسخ بيانات الطالب بدون أي فقد
// ==========================================

async function copyToClipboardSafe(text, label = 'البيانات', targetElement = null) {
  if (!text || text === '---' || text === '-' || text === 'بدون اسم') {
    showToast(`لا توجد بيانات مسجلة لـ ${label} للنسخ`, 'warning');
    return false;
  }

  // تنظيف النص وضمان عدم فقد أي أرقام أو حروف مع الحفاظ على الأصفار البادئة
  const cleanText = String(text).trim();

  let copied = false;
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(cleanText);
      copied = true;
    } catch (e) {
      console.warn('Clipboard API error, falling back:', e);
    }
  }

  if (!copied) {
    try {
      const el = document.createElement('textarea');
      el.value = cleanText;
      el.setAttribute('readonly', '');
      el.style.position = 'fixed';
      el.style.top = '-9999px';
      el.style.left = '-9999px';
      el.style.opacity = '0';
      document.body.appendChild(el);
      el.select();
      el.setSelectionRange(0, 99999);
      copied = document.execCommand('copy');
      document.body.removeChild(el);
    } catch (err) {
      console.error('execCommand copy failed:', err);
    }
  }

  if (copied) {
    if (targetElement) {
      targetElement.classList.remove('copy-flash');
      void targetElement.offsetWidth;
      targetElement.classList.add('copy-flash');
      setTimeout(() => targetElement.classList.remove('copy-flash'), 500);
    }
    const preview = cleanText.length > 35 ? cleanText.slice(0, 35) + '...' : cleanText;
    showToast(`تم نسخ ${label} بنجاح: ${preview}`, 'success');
    return true;
  } else {
    showToast(`تعذر نسخ ${label} تلقائياً، يرجى نسخه يدوياً`, 'error');
    return false;
  }
}

function copyCurrentStudentField(field, targetEl = null) {
  if (!appState.currentStudentId) {
    showToast('يرجى اختيار طالب أولاً', 'warning');
    return;
  }
  const student = appState.students[appState.currentStudentId];
  if (!student) return;

  const fieldMap = {
    name: { val: student.name, label: 'اسم الطالب' },
    code: { val: student.code, label: 'كود الطالب' },
    faculty: { val: student.faculty, label: 'كلية الطالب' },
    level: { val: getStudentLevel(student), label: 'الفرقة الدراسية' },
    enrollmentStatus: { val: student.enrollmentStatus, label: 'حالة القيد' },
    certificateType: { val: student.certificateType, label: 'نوع الشهادة' },
    nationalId: { val: student.nationalId, label: 'الرقم القومي (14 رقم)' },
    phone: { val: student.phone, label: 'رقم هاتف الطالب' },
    parentPhone: { val: student.parentPhone, label: 'رقم هاتف ولي الأمر' }
  };

  const item = fieldMap[field];
  if (item) {
    copyToClipboardSafe(item.val, item.label, targetEl);
  }
}

function copyCurrentStudentAllData() {
  if (!appState.currentStudentId) {
    showToast('يرجى اختيار طالب أولاً لنسخ بياناته', 'warning');
    return;
  }
  const student = appState.students[appState.currentStudentId];
  if (!student) {
    showToast('بيانات الطالب غير متوفرة', 'error');
    return;
  }

  const deadline = getFacultyDeadline(student.faculty);
  const statusLabel = student.received === true 
    ? (Object.keys(student.files || {}).length > 0 ? '🟡 ملف ناقص' : '🟢 ملف مكتمل') 
    : '⚪ لم يسلّم بعد';

  const fullDataText = [
    `🎓 بيانات الطالب — جامعة اللوتس`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    `• اسم الطالب: ${student.name || 'غير مسجل'}`,
    `• كود الطالب: ${student.code || 'غير مسجل'}`,
    `• الرقم القومي: ${student.nationalId || 'غير مسجل'}`,
    `• الكلية: ${student.faculty || 'غير محددة'}`,
    `• الفرقة الدراسية: ${getStudentLevel(student)}`,
    `• حالة القيد: ${(student.enrollmentStatus || 'غير مسجلة')}`,
    `• نوع الشهادة: ${(student.certificateType || 'غير مسجل')}`,
    `• هاتف الطالب: ${student.phone || 'غير مسجل'}`,
    `• هاتف ولي الأمر: ${student.parentPhone || 'غير مسجل'}`,
    `• موعد تسليم الكلية: ${deadline.day} (${deadline.date})`,
    `• حالة استلام الملف: ${statusLabel}`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  ].join('\n');

  copyToClipboardSafe(fullDataText, 'كافة بيانات الطالب الأساسية', dom.cardCopyAllBtn);
}

function copyStudentFieldById(studentId, field, event = null) {
  if (event) event.stopPropagation();
  const student = appState.students[studentId];
  if (!student) return;

  const targetEl = event ? event.currentTarget : null;
  const fieldMap = {
    name: { val: student.name, label: 'اسم الطالب' },
    code: { val: student.code, label: 'كود الطالب' },
    nationalId: { val: student.nationalId, label: 'الرقم القومي' },
    faculty: { val: student.faculty, label: 'الكلية' }
  };
  const item = fieldMap[field];
  if (item) {
    copyToClipboardSafe(item.val, item.label, targetEl);
  }
}

function copyStudentFullProfile(studentId, event = null) {
  if (event) event.stopPropagation();
  const student = appState.students[studentId];
  if (!student) return;

  const deadline = getFacultyDeadline(student.faculty);
  const statusLabel = student.received === true 
    ? (Object.keys(student.files || {}).length > 0 ? '🟡 ملف ناقص' : '🟢 ملف مكتمل') 
    : '⚪ لم يسلّم بعد';

  const fullDataText = [
    `🎓 بيانات الطالب — جامعة اللوتس`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`,
    `• اسم الطالب: ${student.name || 'غير مسجل'}`,
    `• كود الطالب: ${student.code || 'غير مسجل'}`,
    `• الرقم القومي: ${student.nationalId || 'غير مسجل'}`,
    `• الكلية: ${student.faculty || 'غير محددة'}`,
    `• الفرقة الدراسية: ${getStudentLevel(student)}`,
    `• حالة القيد: ${(student.enrollmentStatus || 'غير مسجلة')}`,
    `• نوع الشهادة: ${(student.certificateType || 'غير مسجل')}`,
    `• هاتف الطالب: ${student.phone || 'غير مسجل'}`,
    `• هاتف ولي الأمر: ${student.parentPhone || 'غير مسجل'}`,
    `• موعد تسليم الكلية: ${deadline.day} (${deadline.date})`,
    `• حالة استلام الملف: ${statusLabel}`,
    `━━━━━━━━━━━━━━━━━━━━━━━━━━━━`
  ].join('\n');

  const targetEl = event ? event.currentTarget : null;
  copyToClipboardSafe(fullDataText, `بيانات الطالب (${student.name || ''})`, targetEl);
}

// تصدير الدوال للاستخدام العام
window.copyToClipboardSafe = copyToClipboardSafe;
window.copyStudentFieldById = copyStudentFieldById;
window.copyStudentFullProfile = copyStudentFullProfile;

// ربط أحداث أزرار النسخ في محطة فحص واستلام الطالب
if (dom.cardCopyAllBtn) {
  dom.cardCopyAllBtn.addEventListener('click', copyCurrentStudentAllData);
}

if (dom.copyStudentNameBtn) {
  dom.copyStudentNameBtn.addEventListener('click', () => copyCurrentStudentField('name', dom.cardStudentName));
}
if (dom.cardStudentName) {
  dom.cardStudentName.addEventListener('click', () => copyCurrentStudentField('name', dom.cardStudentName));
}

if (dom.copyStudentCodeBtn) {
  dom.copyStudentCodeBtn.addEventListener('click', () => copyCurrentStudentField('code', dom.cardStudentCode));
}
if (dom.cardStudentCode) {
  dom.cardStudentCode.addEventListener('click', () => copyCurrentStudentField('code', dom.cardStudentCode));
}

if (dom.copyStudentFacultyBtn) {
  dom.copyStudentFacultyBtn.addEventListener('click', () => copyCurrentStudentField('faculty', dom.cardStudentFaculty));
}
if (dom.cardStudentFaculty) {
  dom.cardStudentFaculty.addEventListener('click', () => copyCurrentStudentField('faculty', dom.cardStudentFaculty));
}

if (dom.copyStudentNidBtn) {
  dom.copyStudentNidBtn.addEventListener('click', () => copyCurrentStudentField('nationalId', dom.cardStudentNationalId));
}
if (dom.cardStudentNationalId) {
  dom.cardStudentNationalId.addEventListener('click', () => copyCurrentStudentField('nationalId', dom.cardStudentNationalId));
}

if (dom.copyStudentPhoneBtn) {
  dom.copyStudentPhoneBtn.addEventListener('click', () => copyCurrentStudentField('phone', dom.cardStudentPhone));
}
if (dom.cardStudentPhone) {
  dom.cardStudentPhone.addEventListener('click', () => copyCurrentStudentField('phone', dom.cardStudentPhone));
}

if (dom.copyParentPhoneBtn) {
  dom.copyParentPhoneBtn.addEventListener('click', () => copyCurrentStudentField('parentPhone', dom.cardParentPhone));
}
if (dom.cardParentPhone) {
  dom.cardParentPhone.addEventListener('click', () => copyCurrentStudentField('parentPhone', dom.cardParentPhone));
}

// ==========================================
// 6. دوال إرسال رسائل الواتساب المنسقة
// ==========================================

function sendStudentWhatsapp(studentId) {
  const student = appState.students[studentId];
  if (!student) return null;

  const { missingItems } = calculateStudentStatus(student);
  const formattedPhone = formatEgyptianPhone(student.phone);

  if (!formattedPhone) {
    showToast(`رقم هاتف الطالب (${student.name || ''}) غير مسجل أو غير صحيح`, 'error');
    return null;
  }

  const missingStr = missingItems.length > 0 
    ? missingItems.map(item => `• ${item}`).join('\n') 
    : '• لا توجد مستندات ناقصة (الملف مكتمل بالكامل ✅)';

  const deadline = getFacultyDeadline(student.faculty);

  let msg = appState.whatsappTemplate || defaultWhatsAppTemplate;
  msg = msg.replace(/{name}/g, student.name || 'عزيزي الطالب');
  msg = msg.replace(/{code}/g, student.code || '---');
  msg = msg.replace(/{faculty}/g, student.faculty || 'جامعة اللوتس');
  msg = msg.replace(/{missing}/g, missingStr);
  msg = msg.replace(/{deadline_day}/g, deadline.day);
  msg = msg.replace(/{deadline_date}/g, deadline.date);

  const encodedMsg = encodeURIComponent(msg);
  const waUrl = `https://wa.me/${formattedPhone}?text=${encodedMsg}`;

  let win = null;
  try {
    win = window.open(waUrl, '_blank');
  } catch (e) {
    console.error('Error opening WhatsApp tab', e);
  }

  student.whatsappSent = true;
  db.ref(`students/${studentId}/whatsappSent`).set(true).then(() => {
    showToast(`تم فتح محادثة واتساب للطالب: ${student.name}`, 'success');
    logActivity(student.name, 'إرسال تذكير واتساب للطالب');
    if (dom.wsStudentWaStatus) {
      dom.wsStudentWaStatus.textContent = 'تم الإرسال ✓';
      dom.wsStudentWaStatus.style.color = 'var(--success-color)';
    }
    if (dom.undoStudentWaBtn) {
      dom.undoStudentWaBtn.style.display = 'inline-flex';
    }
    quickUpdateStudentInIndex(studentId);
    if (typeof applyReportsFilters === 'function') {
      applyReportsFilters();
    }
  });

  return win;
}

function sendParentWhatsapp(studentId) {
  const student = appState.students[studentId];
  if (!student) return null;

  const { missingItems } = calculateStudentStatus(student);
  const formattedPhone = formatEgyptianPhone(student.parentPhone);

  if (!formattedPhone) {
    showToast(`رقم هاتف ولي أمر الطالب (${student.name || ''}) غير مسجل أو غير صحيح`, 'error');
    return null;
  }

  const missingStr = missingItems.length > 0 
    ? missingItems.map(item => `• ${item}`).join('\n') 
    : '• لا توجد مستندات ناقصة (الملف مكتمل بالكامل ✅)';

  const parentDeadline = getFacultyDeadline(student.faculty);

  let msg = appState.parentWhatsappTemplate || defaultParentWhatsAppTemplate;
  msg = msg.replace(/{name}/g, student.name || 'الطالب');
  msg = msg.replace(/{code}/g, student.code || '---');
  msg = msg.replace(/{faculty}/g, student.faculty || 'جامعة اللوتس');
  msg = msg.replace(/{missing}/g, missingStr);
  msg = msg.replace(/{deadline_day}/g, parentDeadline.day);
  msg = msg.replace(/{deadline_date}/g, parentDeadline.date);

  const encodedMsg = encodeURIComponent(msg);
  const waUrl = `https://wa.me/${formattedPhone}?text=${encodedMsg}`;

  let win = null;
  try {
    win = window.open(waUrl, '_blank');
  } catch (e) {
    console.error('Error opening parent WhatsApp tab', e);
  }

  student.parentWhatsappSent = true;
  db.ref(`students/${studentId}/parentWhatsappSent`).set(true).then(() => {
    showToast(`تم فتح محادثة واتساب لولي أمر الطالب: ${student.name}`, 'success');
    logActivity(student.name, 'إرسال تذكير واتساب لولي الأمر');
    if (dom.wsParentWaStatus) {
      dom.wsParentWaStatus.textContent = 'تم الإرسال ✓';
      dom.wsParentWaStatus.style.color = 'var(--wa-parent-color)';
    }
    if (dom.undoParentWaBtn) {
      dom.undoParentWaBtn.style.display = 'inline-flex';
    }
    quickUpdateStudentInIndex(studentId);
    if (typeof applyReportsFilters === 'function') {
      applyReportsFilters();
    }
  });

  return win;
}

// دالة التراجع عن إرسال واتساب الطالب
function undoStudentWhatsapp(studentId) {
  const student = appState.students[studentId];
  if (!student) return;

  student.whatsappSent = false;
  db.ref(`students/${studentId}/whatsappSent`).set(false).then(() => {
    showToast(`تم التراجع عن إرسال الواتساب للطالب: ${student.name || ''}`, 'info');
    logActivity(student.name || 'طالب', 'تراجع: إلغاء حالة إرسال الواتساب للطالب');
    if (appState.currentStudentId === studentId) {
      if (dom.wsStudentWaStatus) {
        dom.wsStudentWaStatus.textContent = 'لم يُرسل بعد';
        dom.wsStudentWaStatus.style.color = 'var(--text-muted)';
      }
      if (dom.undoStudentWaBtn) {
        dom.undoStudentWaBtn.style.display = 'none';
      }
    }
    quickUpdateStudentInIndex(studentId);
    if (typeof applyReportsFilters === 'function') {
      applyReportsFilters();
    }
  }).catch(err => {
    showToast('فشل التراجع عن الإرسال: ' + err.message, 'error');
  });
}

// دالة التراجع عن إرسال واتساب ولي الأمر
function undoParentWhatsapp(studentId) {
  const student = appState.students[studentId];
  if (!student) return;

  student.parentWhatsappSent = false;
  db.ref(`students/${studentId}/parentWhatsappSent`).set(false).then(() => {
    showToast(`تم التراجع عن إرسال الواتساب لولي أمر الطالب: ${student.name || ''}`, 'info');
    logActivity(student.name || 'طالب', 'تراجع: إلغاء حالة إرسال الواتساب لولي الأمر');
    if (appState.currentStudentId === studentId) {
      if (dom.wsParentWaStatus) {
        dom.wsParentWaStatus.textContent = 'لم يُرسل بعد';
        dom.wsParentWaStatus.style.color = 'var(--text-muted)';
      }
      if (dom.undoParentWaBtn) {
        dom.undoParentWaBtn.style.display = 'none';
      }
    }
    quickUpdateStudentInIndex(studentId);
    if (typeof applyReportsFilters === 'function') {
      applyReportsFilters();
    }
  }).catch(err => {
    showToast('فشل التراجع عن الإرسال: ' + err.message, 'error');
  });
}

// ربط أزرار التراجع في شاشة فحص الطالب
if (dom.undoStudentWaBtn) {
  dom.undoStudentWaBtn.addEventListener('click', () => {
    if (appState.currentStudentId) {
      undoStudentWhatsapp(appState.currentStudentId);
    }
  });
}

if (dom.undoParentWaBtn) {
  dom.undoParentWaBtn.addEventListener('click', () => {
    if (appState.currentStudentId) {
      undoParentWhatsapp(appState.currentStudentId);
    }
  });
}

window.undoStudentWhatsapp = undoStudentWhatsapp;
window.undoParentWhatsapp = undoParentWhatsapp;
window.sendStudentWhatsapp = sendStudentWhatsapp;
window.sendParentWhatsapp = sendParentWhatsapp;

// ==========================================
// 7. إدارة وتعديل وحذف الطلاب
// ==========================================

function openEditStudentModal(studentId) {
  const student = appState.students[studentId];
  if (!student) return;

  dom.studentFormId.value = studentId;
  dom.formStudentName.value = student.name || '';
  dom.formStudentCode.value = student.code || '';
  dom.formStudentFaculty.value = student.faculty || '';
  dom.formStudentNationalId.value = student.nationalId || '';
  dom.formStudentPhone.value = student.phone || '';
  dom.formParentPhone.value = student.parentPhone || '';
  if (dom.formStudentGender) {
    dom.formStudentGender.value = student.gender || 'auto';
  }
  if (dom.formStudentLevel) dom.formStudentLevel.value = getStudentLevel(student);
  if (dom.formStudentEnrollment) dom.formStudentEnrollment.value = student.enrollmentStatus || '';
  if (dom.formStudentCertificate) dom.formStudentCertificate.value = student.certificateType || '';

  dom.studentModalTitle.textContent = '✏️ تعديل بيانات الطالب وولي الأمر';
  openModal('add-student-modal');
}

function confirmDeleteStudent(studentId) {
  const student = appState.students[studentId];
  if (!student) return;
  const sName = student.name || 'هذا الطالب';
  const sCode = student.code ? ` (كود: ${student.code})` : '';

  if (confirm(`هل أنت متأكد من رغبتك في حذف الطالب:\n"${sName}"${sCode} نهائياً من النظام؟\n\n⚠️ تحذير: سيتم حذف كافة سجلات هذا الطالب ولن يمكن التراجع عن هذا الإجراء.`)) {
    db.ref(`students/${studentId}`).remove().then(() => {
      showToast(`تم حذف الطالب (${sName}) نهائياً بنجاح`, 'info');
      logActivity(sName, 'حذف الطالب وسجلاته نهائياً من النظام');
      if (appState.currentStudentId === studentId) {
        appState.currentStudentId = null;
        renderStudentDetailWorkstation();
      }
    }).catch(err => {
      showToast('حدث خطأ أثناء حذف الطالب: ' + err.message, 'error');
    });
  }
}

// حفظ نموذج الطالب (إضافة جديدة أو تعديل)
if (dom.studentForm) {
  dom.studentForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const id = dom.studentFormId.value.trim();
    const genderVal = dom.formStudentGender ? dom.formStudentGender.value : 'auto';
    const studentData = {
      name: dom.formStudentName.value.trim(),
      code: dom.formStudentCode.value.trim(),
      faculty: dom.formStudentFaculty.value.trim(),
      nationalId: dom.formStudentNationalId.value.trim(),
      phone: dom.formStudentPhone.value.trim(),
      parentPhone: dom.formParentPhone.value.trim(),
      level: dom.formStudentLevel ? (dom.formStudentLevel.value || defaultStudentLevel) : defaultStudentLevel,
      enrollmentStatus: dom.formStudentEnrollment ? dom.formStudentEnrollment.value.trim() : '',
      certificateType: dom.formStudentCertificate ? dom.formStudentCertificate.value.trim() : '',
      gender: genderVal
    };

    if (id) {
      // تعديل
      db.ref(`students/${id}`).update(studentData).then(() => {
        showToast(`تم تحديث بيانات الطالب (${studentData.name}) بنجاح`, 'success');
        closeModal('add-student-modal');
        if (appState.currentStudentId === id) {
          Object.assign(appState.students[id], studentData);
          renderStudentDetailWorkstation();
        }
      }).catch(err => {
        showToast('فشل تحديث بيانات الطالب: ' + err.message, 'error');
      });
    } else {
      // إضافة جديد
      const newRef = db.ref('students').push();
      studentData.received = false;
      studentData.createdAt = Date.now();
      newRef.set(studentData).then(() => {
        showToast(`تمت إضافة الطالب (${studentData.name}) بنجاح`, 'success');
        closeModal('add-student-modal');
        selectStudent(newRef.key);
      }).catch(err => {
        showToast('فشل إضافة الطالب: ' + err.message, 'error');
      });
    }
  });
}

// ==========================================
// 8. تصدير Excel وطباعة التقارير والإيصالات
// ==========================================

function exportFilteredStudentsToExcel() {
  const list = appState.filteredList;
  if (!list || list.length === 0) {
    showToast('لا توجد بيانات طلاب مطابقة للتصدير', 'warning');
    return;
  }

  const exportData = list.map((item, idx) => {
    const s = item.student;
    const gInfo = item.genderInfo || getStudentGenderInfo(s);
    const row = {
      "م": idx + 1,
      "كود الطالب": s.code || '',
      "الاسم الكامل": s.name || '',
      "النوع": gInfo.label,
      "الكلية": s.faculty || '',
      "الفرقة الدراسية": getStudentLevel(s),
      "حالة القيد": s.enrollmentStatus || '',
      "نوع الشهادة": s.certificateType || '',
      "الرقم القومي": s.nationalId || '',
      "رقم هاتف الطالب": s.phone || '',
      "رقم هاتف ولي الأمر": s.parentPhone || '',
      "حالة استلام الملف": item.statusLabel,
      "المستندات الناقصة": item.missingItems.join('، ') || 'لا توجد نواقص'
    };

    // أعمدة المستندات التفصيلية
    appState.fileItems.forEach(doc => {
      const isMissing = s.received === true && !!(s.files && s.files[doc.id]);
      const isDelivered = s.received === true && !isMissing;
      row[doc.label] = isDelivered ? "مستلم ✓" : (isMissing ? "ناقص ⚠️" : "لم يسلّم");
    });

    return row;
  });

  const ws = XLSX.utils.json_to_sheet(exportData);
  protectExcelTextColumns(ws);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "كشف الطلاب");

  const todayStr = new Date().toISOString().slice(0, 10);
  const filename = `كشف_الطلاب_جامعة_اللوتس_${todayStr}.xlsx`;
  XLSX.writeFile(wb, filename);
  showToast(`تم تصدير ملف Excel بنجاح (${list.length} طالب)`, 'success');
}

// دالة لحماية الأرقام القومية وأرقام الهواتف والأكواد من التحول إلى ترميز علمي أو فقدان الصفر البادئ في Excel
function protectExcelTextColumns(ws) {
  if (!ws || !ws['!ref']) return;
  const range = XLSX.utils.decode_range(ws['!ref']);
  for (let R = range.s.r; R <= range.e.r; ++R) {
    for (let C = range.s.c; C <= range.e.c; ++C) {
      const cellAddress = XLSX.utils.encode_cell({ r: R, c: C });
      const cell = ws[cellAddress];
      if (cell && cell.v !== undefined && cell.v !== null) {
        const strVal = String(cell.v).trim();
        if (R > 0 && (/^0\d+$/.test(strVal) || /^\d{7,}$/.test(strVal))) {
          cell.t = 's';
          cell.v = strVal;
          cell.z = '@';
        }
      }
    }
  }
}

// تصدير نسخة احتياطية شاملة للنظام (Full JSON System Backup)
function exportFullSystemBackup() {
  const now = new Date();
  const dateStr = now.toISOString().slice(0, 10);
  const timeStr = now.toTimeString().slice(0, 5).replace(':', '-');
  const filename = `نسخة_احتياطية_شؤون_الطلاب_${dateStr}_${timeStr}.json`;

  const totalCount = Object.keys(appState.students || {}).length;

  const backupPackage = {
    system: "نظام متابعة استلام ملفات الطلاب الجدد — جامعة اللوتس",
    version: "2026.3.5",
    exportedAt: now.toISOString(),
    exportedAtReadable: now.toLocaleString('ar-EG'),
    totalStudents: totalCount,
    data: {
      students: appState.students || {},
      settings: {
        fileItems: appState.fileItems || [],
        deadlineDay: appState.deadlineDay || 'الخميس',
        deadlineDate: appState.deadlineDate || '15 أكتوبر 2026',
        facultyDeadlines: appState.facultyDeadlines || {},
        whatsappTemplate: appState.whatsappTemplate || '',
        parentWhatsappTemplate: appState.parentWhatsappTemplate || ''
      },
      recentLogs: appState.recentLogs || []
    }
  };

  try {
    const jsonStr = JSON.stringify(backupPackage, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast(`✅ تم تصدير وتحميل النسخة الاحتياطية الشاملة بنجاح (${totalCount} طالب)`, 'success');
    logActivity('النسخ الاحتياطي', `تصدير نسخة احتياطية شاملة للنظام (${totalCount} طالب)`);
  } catch (err) {
    showToast('حدث خطأ أثناء تصدير النسخة الاحتياطية: ' + err.message, 'error');
  }
}

if (dom.backupSystemBtn) {
  dom.backupSystemBtn.addEventListener('click', exportFullSystemBackup);
}

if (dom.modalBackupSystemBtn) {
  dom.modalBackupSystemBtn.addEventListener('click', exportFullSystemBackup);
}

if (dom.exportExcelBtn) {
  dom.exportExcelBtn.addEventListener('click', () => {
    const isReportsView = dom.viewReports && dom.viewReports.style.display !== 'none';
    if (isReportsView) {
      exportReportsToExcel();
    } else {
      exportFilteredStudentsToExcel();
    }
  });
}

if (dom.userExportExcelBtn) {
  dom.userExportExcelBtn.addEventListener('click', () => {
    // تصدير كل الطلاب: نصفّر كل الفلاتر (بما فيها حالة القيد ونوع الشهادة والفرقة) قبل التصدير
    appState.statusFilter = 'all';
    appState.facultyFilter = 'all';
    appState.levelFilter = 'all';
    appState.missingItemFilter = 'all';
    appState.enrollmentFilter = 'all';
    appState.certificateFilter = 'all';
    appState.searchQuery = '';
    dom.quickChips.forEach(c => c.classList.toggle('active', c.dataset.status === 'all'));
    if (dom.studentSearchInput) dom.studentSearchInput.value = '';
    if (dom.searchClearBtn) dom.searchClearBtn.style.display = 'none';
    if (dom.missingItemFilter) dom.missingItemFilter.value = 'all';
    if (dom.facultyFilter) dom.facultyFilter.value = 'all';
    if (dom.levelFilter) dom.levelFilter.value = 'all';
    if (dom.enrollmentFilter) dom.enrollmentFilter.value = 'all';
    if (dom.certificateFilter) dom.certificateFilter.value = 'all';
    updateHeaderStatsFromIndex();
    applyMasterFiltersFromFilterChange();
    exportFilteredStudentsToExcel();
  });
}

// ==========================================
// 8. نظام الطباعة المنسق المحكم والتقارير الرسمية
// ==========================================

// دالة توليد وطباعة الكشف الرسمي المنسق
function printFilteredStudentsCleanly() {
  printFilteredReportCleanly();
}

function printFilteredReportCleanly() {
  const isReportsView = dom.viewReports && dom.viewReports.style.display !== 'none';
  const list = isReportsView 
    ? (appReportsState.filteredStudents || [])
    : (appState.filteredList && appState.filteredList.length > 0 ? appState.filteredList : []);

  if (!list || list.length === 0) {
    showToast('لا توجد بيانات طلاب مطابقة للطباعة بناءً على الفلاتر المحددة', 'warning');
    return;
  }

  const printArea = dom.printArea;
  const todayStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

  // تحديد مسميات الفلاتر النشطة بدقة
  let statusText = 'كافة الحالات';
  const activeStatus = isReportsView ? appReportsState.statusFilter : appState.statusFilter;
  if (activeStatus === 'completed') statusText = 'الملفات المكتملة 100% فقط ✅';
  else if (activeStatus === 'incomplete') statusText = 'الملفات التي بها نواقص مستندات ⚠️';
  else if (activeStatus === 'empty') statusText = 'الطلاب الذين لم يسلّموا بعد ⚪';

  const activeFaculty = isReportsView ? appReportsState.facultyFilter : appState.facultyFilter;
  const facultyText = activeFaculty === 'all' ? 'جميع كليات الجامعة' : activeFaculty;

  const activeLevel = isReportsView ? (appReportsState.levelFilter || 'all') : (appState.levelFilter || 'all');
  const enrollFilterValue = isReportsView
    ? (appReportsState.enrollmentFilter || 'all')
    : (appState.enrollmentFilter || 'all');
  const certFilterValue = isReportsView
    ? (appReportsState.certificateFilter || 'all')
    : (appState.certificateFilter || 'all');
  const activeEnroll = (enrollFilterValue && enrollFilterValue !== 'all') ? enrollFilterValue : 'كل حالات القيد';
  const activeCert = (certFilterValue && certFilterValue !== 'all') ? certFilterValue : 'كل الشهادات';
  const levelText = activeLevel === 'all' ? 'كل الفرق' : activeLevel;

  let missingDocText = 'جميع المستندات';
  const activeMissing = isReportsView ? appReportsState.missingDocFilter : appState.missingItemFilter;
  if (activeMissing !== 'all') {
    const item = appState.fileItems.find(i => i.id === activeMissing);
    if (item) missingDocText = item.label;
  }

  const activeGender = isReportsView ? (appReportsState.genderFilter || 'all') : 'all';
  const genderText = activeGender === 'male' ? 'الذكور (بنين) 👨' : (activeGender === 'female' ? 'الإناث (بنات) 👩' : 'الكل (بنين وبنات)');

  let extraFilterPill = '';
  if (isReportsView) {
    const extraParts = [];
    if (appReportsState.whatsappFilter && appReportsState.whatsappFilter !== 'all') {
      const waLabels = {
        'student_sent': 'تم إرسال واتساب الطالب',
        'student_not_sent': 'لم يُرسل واتساب الطالب',
        'parent_sent': 'تم إرسال واتساب ولي الأمر',
        'parent_not_sent': 'لم يُرسل واتساب ولي الأمر'
      };
      extraParts.push(`💬 المراسلة: ${waLabels[appReportsState.whatsappFilter] || appReportsState.whatsappFilter}`);
    }
    if (appReportsState.searchQuery) {
      extraParts.push(`🔍 بحث: "${appReportsState.searchQuery}"`);
    }
    if (extraParts.length > 0) {
      extraFilterPill = `<div class="p-filter-pill"><strong>معايير إضافية:</strong> ${escapeHtml(extraParts.join(' | '))}</div>`;
    }
  }

  // حساب الأعداد الإحصائية للكشف
  let cCount = 0, iCount = 0, eCount = 0, mCount = 0, fCount = 0;
  list.forEach(item => {
    if (item.status === 'completed') cCount++;
    else if (item.status === 'incomplete') iCount++;
    else eCount++;

    if (item.gender === 'male') mCount++;
    else if (item.gender === 'female') fCount++;
  });

  const reportMainTitle = isReportsView 
    ? 'كشف حصر وتقارير ملفات الطلاب — الفلترة الشاملة' 
    : 'كشف حصر ومتابعة استلام ملفات الطلاب الجدد';

  const rowsHtml = list.map((item, idx) => {
    const s = item.student;
    const missingStr = item.missingItems && item.missingItems.length > 0 
      ? item.missingItems.join('، ') 
      : (item.status === 'completed' ? 'مستوفى بالكامل 100% ✓' : 'لم يُسلّم الملف بعد');
    
    return `
      <tr>
        <td style="text-align: center; font-weight: bold;">${idx + 1}</td>
        <td style="text-align: center; font-weight: bold; font-family: monospace;">${escapeHtml(s.code || '-')}</td>
        <td style="font-weight: bold;">${escapeHtml(s.name || '-')}</td>
        <td>${escapeHtml(s.faculty || '-')}</td>
        <td style="text-align: center; font-family: monospace;">${escapeHtml(s.nationalId || '-')}</td>
        <td style="text-align: center; font-weight: bold;">${item.genderInfo ? item.genderInfo.label : '-'}</td>
        <td style="text-align: center; font-weight: bold;">${item.statusLabel}</td>
        <td style="font-size: 8pt;">${escapeHtml(missingStr)}</td>
        <td dir="ltr" style="text-align: right; font-family: monospace;">${escapeHtml(s.phone || '-')}</td>
        <td dir="ltr" style="text-align: right; font-family: monospace;">${escapeHtml(s.parentPhone || '-')}</td>
        <td style="text-align: center; color: #94a3b8;">................</td>
      </tr>
    `;
  }).join('');

  printArea.innerHTML = `
    <style>
      @page {
        size: A4 landscape;
        margin: 6mm 8mm 6mm 8mm;
      }
    </style>
    <div class="official-print-document">
      <!-- ترويسة التقرير الرسمية -->
      <div class="print-official-header">
        <div class="p-header-right">
          <div class="p-gov-title">جمهورية مصر العربية</div>
          <div class="p-min-title">وزارة التعليم العالي والبحث العلمي</div>
          <div class="p-univ-title">جامعة اللوتس — Lotus University</div>
          <div class="p-dept-title">الإدارة العامة لشؤون الطلاب والتعليم</div>
        </div>
        <div class="p-header-center">
          <img src="assets/lotus_logo.png" alt="شعار جامعة اللوتس" class="p-lotus-logo-img">
          <h1 class="p-report-main-title">${reportMainTitle}</h1>
          <div class="p-academic-year">العام الجامعي 2026 / 2027</div>
        </div>
        <div class="p-header-left">
          <div class="p-meta-line">تاريخ الطباعة: <strong>${todayStr}</strong></div>
          <div class="p-meta-line">وقت الإصدار: <strong>${timeStr}</strong></div>
          <div class="p-meta-line">إجمالي الكشف: <strong>${list.length} طالب</strong></div>
          <div class="p-meta-engineer">إشراف وتصميم: <strong>م. بولس سمير</strong></div>
        </div>
      </div>

      <!-- محددات التقرير والإحصائية بناءً على الفلاتر النشطة -->
      <div class="print-filter-summary-box">
        <div class="p-filter-pill"><strong>🏛️ الكلية:</strong> ${escapeHtml(facultyText)}</div>
        <div class="p-filter-pill"><strong>🎓 الفرقة:</strong> ${escapeHtml(levelText)}</div>
        <div class="p-filter-pill"><strong>🏷️ حالة القيد:</strong> ${escapeHtml(activeEnroll)}</div>
        <div class="p-filter-pill"><strong>🎖️ نوع الشهادة:</strong> ${escapeHtml(activeCert)}</div>
        <div class="p-filter-pill"><strong>👥 النوع:</strong> ${escapeHtml(genderText)}</div>
        <div class="p-filter-pill"><strong>📁 حالة الملف:</strong> ${escapeHtml(statusText)}</div>
        <div class="p-filter-pill"><strong>📋 المستند الناقص:</strong> ${escapeHtml(missingDocText)}</div>
        ${extraFilterPill}
        <div class="p-filter-stats">
          <span>مكتمل: <strong>${cCount}</strong></span> |
          <span>ناقص: <strong>${iCount}</strong></span> |
          <span>لم يسلّم: <strong>${eCount}</strong></span> |
          <span>ذكور: <strong>${mCount}</strong></span> |
          <span>إناث: <strong>${fCount}</strong></span>
        </div>
      </div>

      <!-- جدول البيانات الرسمي المطبوع -->
      <table class="print-official-table">
        <thead>
          <tr>
            <th style="width: 30px;">م</th>
            <th style="width: 75px;">الكود</th>
            <th style="width: 175px;">اسم الطالب</th>
            <th style="width: 110px;">الكلية</th>
            <th style="width: 120px;">الرقم القومي</th>
            <th style="width: 65px;">النوع</th>
            <th style="width: 80px;">حالة الملف</th>
            <th>المستندات الناقصة</th>
            <th style="width: 95px;">هاتف الطالب</th>
            <th style="width: 95px;">هاتف ولي الأمر</th>
            <th style="width: 75px;">توقيع الموظف</th>
          </tr>
        </thead>
        <tbody>
          ${rowsHtml}
        </tbody>
      </table>

      <!-- كتلة التوقيعات والاعتماد الرسمي -->
      <div class="print-signatures-section">
        <div class="p-sig-box">
          <div class="p-sig-title">إعداد ومراجعة المنظومة</div>
          <div class="p-sig-name">م. بولس سمير</div>
          <div class="p-sig-dots">..............................</div>
        </div>
        <div class="p-sig-box">
          <div class="p-sig-title">الموظف المختص بالاستلام</div>
          <div class="p-sig-dots" style="margin-top: 18px;">..............................</div>
        </div>
        <div class="p-sig-box">
          <div class="p-sig-title">رئيس قسم شؤون الطلاب</div>
          <div class="p-sig-dots" style="margin-top: 18px;">..............................</div>
        </div>
        <div class="p-sig-box">
          <div class="p-sig-title">يعتمد، مدير عام إدارة شؤون الطلاب</div>
          <div class="p-sig-dots" style="margin-top: 18px;">..............................</div>
        </div>
      </div>

      <!-- تذييل التقرير الرسمي -->
      <div class="print-official-footer">
        <span>منظومة متابعة استلام ملفات الطلاب الجدد — جامعة اللوتس</span>
        <span>•</span>
        <span>تصميم وتطوير: <strong>المهندس بولس سمير (Eng. Boles Samir)</strong> © 2026</span>
      </div>
    </div>
  `;

  window.onafterprint = () => {
    printArea.innerHTML = '';
  };

  window.print();
}

if (dom.printReportBtn) {
  dom.printReportBtn.addEventListener('click', printFilteredStudentsCleanly);
}

// طباعة إيصال استلام ملف رسمي للطالب
function printStudentReceiptCleanly(studentId) {
  const student = appState.students[studentId];
  if (!student) return;

  const { status, missingItems } = calculateStudentStatus(student);
  const isComplete = status === 'completed';
  const todayStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

  const deliveredList = [];
  const missingList = [];

  appState.fileItems.forEach(item => {
    const isMissing = !!(student.files && student.files[item.id]);
    if (student.received === true && !isMissing) {
      deliveredList.push(item.label);
    } else {
      missingList.push(item.label);
    }
  });

  const printArea = dom.printArea;
  printArea.innerHTML = `
    <style>
      @page {
        size: A4 portrait;
        margin: 8mm 12mm;
      }
    </style>
    <div class="official-print-receipt">
      <div style="border: 2px solid #0f172a; padding: 1.5rem; margin-bottom: 1.5rem; border-radius: 6px;">
        <div style="display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #0f172a; padding-bottom: 0.75rem; margin-bottom: 1rem;">
          <div style="display: flex; align-items: center; gap: 0.85rem;">
            <img src="assets/lotus_logo.png" alt="شعار جامعة اللوتس" style="height: 48px; object-fit: contain;">
            <div>
              <h2 style="font-size: 1.3rem; font-weight: 900; margin: 0; color: #0f172a;">جامعة اللوتس — إدارة شؤون الطلاب</h2>
              <p style="font-size: 0.9rem; margin: 0.2rem 0 0; color: #334155;">إيصال استلام ملف طالب جديد (نسخة الطالب / الأصل)</p>
            </div>
          </div>
          <div style="text-align: left; font-size: 0.8rem;">
            <div>التاريخ: <strong>${todayStr}</strong></div>
            <div>الوقت: <strong>${timeStr}</strong></div>
            <div style="color: #1e3a8a; font-weight: bold; margin-top: 2px;">إشراف وتصميم: م. بولس سمير</div>
          </div>
        </div>

        <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 0.75rem; background: #f8fafc; padding: 0.75rem; border: 1px solid #cbd5e1; border-radius: 4px; margin-bottom: 1rem; font-size: 0.88rem;">
          <div>اسم الطالب: <strong>${escapeHtml(student.name || '-')}</strong></div>
          <div>كود الطالب: <strong style="font-family: monospace;">${escapeHtml(student.code || '-')}</strong></div>
          <div>الكلية: <strong>${escapeHtml(student.faculty || '-')}</strong></div>
          <div>الرقم القومي: <strong style="font-family: monospace;">${escapeHtml(student.nationalId || '-')}</strong></div>
          <div>هاتف الطالب: <strong dir="ltr">${escapeHtml(student.phone || '-')}</strong></div>
          <div>هاتف ولي الأمر: <strong dir="ltr">${escapeHtml(student.parentPhone || '-')}</strong></div>
        </div>

        <div style="margin-bottom: 1rem;">
          <div style="font-weight: 800; font-size: 0.95rem; margin-bottom: 0.5rem; color: #059669;">
            ✅ المستندات التي تم استلامها وإيداعها بالملف:
          </div>
          <ul style="margin: 0; padding-right: 1.5rem; font-size: 0.85rem; line-height: 1.6;">
            ${deliveredList.length > 0 ? deliveredList.map(item => `<li>${escapeHtml(item)}</li>`).join('') : '<li>لم يتم تسليم أي مستندات حتى الآن.</li>'}
          </ul>
        </div>

        <div style="margin-bottom: 1.25rem;">
          <div style="font-weight: 800; font-size: 0.95rem; margin-bottom: 0.5rem; color: ${isComplete ? '#059669' : '#dc2626'};">
            ${isComplete ? '🎉 حالة الملف: مكتمل ومستوفى بالكامل ولا توجد أي نواقص.' : '⚠️ المستندات المتبقية والناقصة والمطلوب سرعة تسليمها:'}
          </div>
          ${missingList.length > 0 ? `
            <ul style="margin: 0; padding-right: 1.5rem; font-size: 0.85rem; line-height: 1.6; color: #b91c1c;">
              ${missingList.map(item => `<li><strong>${escapeHtml(item)}</strong></li>`).join('')}
            </ul>
            <div style="margin-top: 0.5rem; font-size: 0.82rem; background: #fffbeb; border: 1px solid #fde68a; padding: 0.5rem; border-radius: 4px; color: #92400e;">
              ⏰ <strong>تنبيه هام:</strong> يرجى سرعة استكمال النواقص الموضحة أعلاه في موعد أقصاه <strong>يوم ${getFacultyDeadline(student.faculty).day} الموافق ${getFacultyDeadline(student.faculty).date}</strong>.
            </div>
          ` : ''}
        </div>

        <div style="display: flex; justify-content: space-between; margin-top: 1.5rem; padding-top: 0.75rem; border-top: 1px dashed #cbd5e1; font-size: 0.85rem; font-weight: bold;">
          <div>توقيع الطالب / المستلم: ....................</div>
          <div>الموظف المختص بشؤون الطلاب: ....................</div>
          <div>خاتم الإدارة: [ .................... ]</div>
        </div>
      </div>
    </div>
  `;

  window.onafterprint = () => {
    printArea.innerHTML = '';
  };

  window.print();
}

window.printStudentReceiptCleanly = printStudentReceiptCleanly;
window.printFilteredReportCleanly = printFilteredReportCleanly;

// ==========================================
// 9. منظومة التقارير الشاملة والإحصائيات (Reports Engine)
// ==========================================

const appReportsState = {
  statusFilter: 'all',
  facultyFilter: 'all',
  levelFilter: 'all',
  enrollmentFilter: 'all',
  certificateFilter: 'all',
  genderFilter: 'all',
  missingDocFilter: 'all',
  whatsappFilter: 'all',
  searchQuery: '',
  filteredStudents: []
};

function switchMainView(viewName) {
  if (viewName === 'reports') {
    if (dom.viewReception) dom.viewReception.style.display = 'none';
    if (dom.viewReports) dom.viewReports.style.display = 'block';
    if (dom.tabNavReception) dom.tabNavReception.classList.remove('active');
    if (dom.tabNavReports) dom.tabNavReports.classList.add('active');
    applyReportsFilters();
  } else {
    if (dom.viewReception) dom.viewReception.style.display = 'flex';
    if (dom.viewReports) dom.viewReports.style.display = 'none';
    if (dom.tabNavReception) dom.tabNavReception.classList.add('active');
    if (dom.tabNavReports) dom.tabNavReports.classList.remove('active');
    if (appState.currentStudentId) {
      renderStudentDetailWorkstation();
    }
  }
}

if (dom.tabNavReception) {
  dom.tabNavReception.addEventListener('click', () => switchMainView('reception'));
}

if (dom.tabNavReports) {
  dom.tabNavReports.addEventListener('click', () => switchMainView('reports'));
}

window.openStudentInWorkstation = function(studentId) {
  switchMainView('reception');
  selectStudent(studentId);
};

function populateReportsFacultyFilter(faculties) {
  if (!dom.repFilterFaculty) return;
  const curr = dom.repFilterFaculty.value || 'all';
  dom.repFilterFaculty.innerHTML = '<option value="all">🏛️ كل الكليات (عرض جميع الكليات)</option>' +
    faculties.map(f => {
      const clean = String(f || '').trim();
      const label = clean.startsWith('كلية') ? clean : `كلية ${clean}`;
      return `<option value="${escapeHtml(clean)}" title="${escapeHtml(label)}">🏛️ ${escapeHtml(label)}</option>`;
    }).join('');
  if (faculties.includes(curr)) {
    dom.repFilterFaculty.value = curr;
  } else {
    dom.repFilterFaculty.value = 'all';
  }
}

// فلتر حالة القيد — القيم تُبنى من البيانات الفعلية
function populateReportsEnrollmentFilter() {
  if (!dom.repFilterEnrollment) return;
  const curr = dom.repFilterEnrollment.value || 'all';
  const values = new Set();
  (fastSearchIndex || []).forEach(item => {
    const v = (item.student.enrollmentStatus || '').trim();
    if (v) values.add(v);
  });
  dom.repFilterEnrollment.innerHTML = '<option value="all">📌 كل حالات القيد</option>' +
    Array.from(values).sort().map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  dom.repFilterEnrollment.value = values.has(curr) ? curr : 'all';
  appReportsState.enrollmentFilter = dom.repFilterEnrollment.value;
}

// فلتر نوع الشهادة (المؤهل الدراسي) — القيم تُبنى من البيانات الفعلية
function populateReportsCertificateFilter() {
  if (!dom.repFilterCertificate) return;
  const curr = dom.repFilterCertificate.value || 'all';
  const values = new Set();
  (fastSearchIndex || []).forEach(item => {
    const v = (item.student.certificateType || '').trim();
    if (v) values.add(v);
  });
  dom.repFilterCertificate.innerHTML = '<option value="all">🎓 كل الشهادات</option>' +
    Array.from(values).sort().map(v => `<option value="${escapeHtml(v)}">${escapeHtml(v)}</option>`).join('');
  dom.repFilterCertificate.value = values.has(curr) ? curr : 'all';
  appReportsState.certificateFilter = dom.repFilterCertificate.value;
}

function populateReportsMissingDocsFilter() {
  if (!dom.repFilterMissingDoc) return;
  const curr = dom.repFilterMissingDoc.value || 'all';
  dom.repFilterMissingDoc.innerHTML = '<option value="all">📋 كل المستندات (بدون تقييد بنقص محدد)</option>' +
    appState.fileItems.map(item => `<option value="${item.id}">⚠️ ناقص: ${escapeHtml(item.label)}</option>`).join('');
  if (curr && curr !== 'all') {
    dom.repFilterMissingDoc.value = curr;
  }
}

function renderActiveFilterTag() {
  if (!dom.repActiveFilterSummary) return;
  const parts = [];
  if (appReportsState.statusFilter !== 'all') {
    const sMap = { completed: 'مكتمل ✅', incomplete: 'ناقص ⚠️', empty: 'لم يسلّم ⚪' };
    parts.push(`حالة: ${sMap[appReportsState.statusFilter] || appReportsState.statusFilter}`);
  }
  if (appReportsState.facultyFilter !== 'all') {
    parts.push(`كلية: ${appReportsState.facultyFilter}`);
  }
  if (appReportsState.levelFilter && appReportsState.levelFilter !== 'all') {
    parts.push(`فرقة: ${appReportsState.levelFilter}`);
  }
  if (appReportsState.enrollmentFilter && appReportsState.enrollmentFilter !== 'all') {
    parts.push(`قيد: ${appReportsState.enrollmentFilter}`);
  }
  if (appReportsState.certificateFilter && appReportsState.certificateFilter !== 'all') {
    parts.push(`شهادة: ${appReportsState.certificateFilter}`);
  }
  if (appReportsState.genderFilter && appReportsState.genderFilter !== 'all') {
    parts.push(`النوع: ${appReportsState.genderFilter === 'male' ? 'ذكور 👨' : 'إناث 👩'}`);
  }
  if (appReportsState.missingDocFilter !== 'all') {
    const itm = appState.fileItems.find(i => i.id === appReportsState.missingDocFilter);
    parts.push(`نقص: ${itm ? itm.label : 'مستند'}`);
  }
  if (appReportsState.whatsappFilter !== 'all') {
    parts.push(`واتساب مفلتر`);
  }
  if (appReportsState.searchQuery) {
    parts.push(`بحث: "${appReportsState.searchQuery}"`);
  }

  dom.repActiveFilterSummary.textContent = parts.length > 0 ? parts.join(' | ') : 'عرض الكل بدون فلترة';
}

function renderMissingDocsBreakdown(countMap) {
  if (!dom.repMissingDocsBreakdown) return;
  dom.repMissingDocsBreakdown.innerHTML = appState.fileItems.map(item => {
    const count = countMap[item.id] || 0;
    const isActive = appReportsState.missingDocFilter === item.id;
    return `
      <button type="button" class="rb-chip ${isActive ? 'active' : ''}" data-doc-id="${item.id}" title="تصفية الطلاب الذين ينقصهم هذا المستند">
        <span>⚠️ ${escapeHtml(item.label)}</span>
        <span class="rb-chip-count">${count}</span>
      </button>
    `;
  }).join('');

  // تفاعل النقر على الشرائح لفلترة فورية
  dom.repMissingDocsBreakdown.querySelectorAll('.rb-chip').forEach(btn => {
    btn.addEventListener('click', () => {
      const docId = btn.dataset.docId;
      if (appReportsState.missingDocFilter === docId) {
        appReportsState.missingDocFilter = 'all';
      } else {
        appReportsState.missingDocFilter = docId;
      }
      if (dom.repFilterMissingDoc) {
        dom.repFilterMissingDoc.value = appReportsState.missingDocFilter;
      }
      applyReportsFilters();
    });
  });
}

// حساب إحصائيات الكليات المجمعة والنوع ونسب الإنجاز
function calculateFacultyStatistics(targetFaculty = null, filters = null) {
  if (!fastSearchIndex) return { list: [], totalAll: 0, completedAll: 0, incompleteAll: 0, emptyAll: 0, malesAll: 0, femalesAll: 0, rateAll: 0 };

  const facultiesMap = {};
  let totalAll = 0;
  let completedAll = 0;
  let incompleteAll = 0;
  let emptyAll = 0;
  let malesAll = 0;
  let femalesAll = 0;

  // نطاق الفلترة: يلتزم بكل الفلاتر المختارة في صفحة التقارير
  let scope;
  if (typeof filters === 'string') {
    scope = { level: filters };
  } else if (filters && typeof filters === 'object') {
    scope = filters;
  } else {
    scope = {
      level: appReportsState.levelFilter,
      faculty: appReportsState.facultyFilter,
      enrollment: appReportsState.enrollmentFilter,
      certificate: appReportsState.certificateFilter,
      status: appReportsState.statusFilter,
      gender: appReportsState.genderFilter,
      missingDoc: appReportsState.missingDocFilter
    };
  }

  const levelScope = scope.level || 'all';
  const facultyScope = (targetFaculty && targetFaculty !== 'all') ? targetFaculty : (scope.faculty || 'all');

  for (let i = 0; i < fastSearchIndex.length; i++) {
    const item = fastSearchIndex[i];

    if (levelScope !== 'all' && item.level !== levelScope) {
      continue;
    }

    if (scope.enrollment && scope.enrollment !== 'all' && (item.student.enrollmentStatus || '') !== scope.enrollment) {
      continue;
    }

    if (scope.certificate && scope.certificate !== 'all' && (item.student.certificateType || '') !== scope.certificate) {
      continue;
    }

    if (scope.status && scope.status !== 'all' && item.status !== scope.status) {
      continue;
    }

    if (scope.gender && scope.gender !== 'all' && item.gender !== scope.gender) {
      continue;
    }

    if (scope.missingDoc && scope.missingDoc !== 'all' && !(item.missingItemIds || []).includes(scope.missingDoc)) {
      continue;
    }

    const rawF = (item.faculty || '').trim();
    const fName = rawF || 'غير محدد';

    if (facultyScope !== 'all' && rawF !== facultyScope) {
      continue;
    }

    if (!facultiesMap[fName]) {
      facultiesMap[fName] = {
        name: fName,
        total: 0,
        completed: 0,
        incomplete: 0,
        empty: 0,
        males: 0,
        females: 0,
        rate: 0
      };
    }

    facultiesMap[fName].total++;
    totalAll++;

    if (item.status === 'completed') {
      facultiesMap[fName].completed++;
      completedAll++;
    } else if (item.status === 'incomplete') {
      facultiesMap[fName].incomplete++;
      incompleteAll++;
    } else {
      facultiesMap[fName].empty++;
      emptyAll++;
    }

    if (item.gender === 'male') {
      facultiesMap[fName].males++;
      malesAll++;
    } else if (item.gender === 'female') {
      facultiesMap[fName].females++;
      femalesAll++;
    }
  }

  const list = Object.values(facultiesMap).sort((a, b) => b.total - a.total);
  list.forEach(f => {
    f.rate = f.total > 0 ? Math.round((f.completed / f.total) * 100) : 0;
  });

  const rateAll = totalAll > 0 ? Math.round((completedAll / totalAll) * 100) : 0;

  return {
    list,
    totalAll,
    completedAll,
    incompleteAll,
    emptyAll,
    malesAll,
    femalesAll,
    rateAll
  };
}

// رسم وبناء جدول إحصائيات الكليات المجمعة
function renderFacultyStatisticsTable() {
  if (!dom.facultyStatsTableBody) return;
  const stats = calculateFacultyStatistics(null, appReportsState.levelFilter);

  if (dom.repFacultyCountBadge) {
    dom.repFacultyCountBadge.textContent = `${stats.list.length} كليات`;
  }

  if (stats.list.length === 0) {
    dom.facultyStatsTableBody.innerHTML = `
      <tr>
        <td colspan="10" style="text-align: center; padding: 2rem 1rem; color: var(--text-muted);">
          لا توجد بيانات كليات مسجلة حالياً
        </td>
      </tr>
    `;
    if (dom.facultyStatsTableFoot) dom.facultyStatsTableFoot.innerHTML = '';
    return;
  }

  const activeFac = appReportsState.facultyFilter;

  dom.facultyStatsTableBody.innerHTML = stats.list.map((f, idx) => {
    const isRowActive = activeFac === f.name;
    const mPct = f.total > 0 ? Math.round((f.males / f.total) * 100) : 0;
    const fPct = f.total > 0 ? Math.round((f.females / f.total) * 100) : 0;
    const rateLevel = f.rate >= 70 ? 'high' : (f.rate >= 35 ? 'mid' : 'low');

    return `
      <tr class="${isRowActive ? 'active-faculty-row' : ''}">
        <td style="text-align: center; font-weight: bold; color: var(--text-muted);">${idx + 1}</td>
        <td style="font-weight: 800; color: var(--text-main);">
          🏛️ ${escapeHtml(f.name)}
        </td>
        <td style="text-align: center; font-weight: 800; font-size: 0.95rem;">${f.total.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 800; color: #059669;">
          🟢 ${f.completed.toLocaleString()}
        </td>
        <td style="text-align: center; font-weight: 800; color: #d97706;">
          🟡 ${f.incomplete.toLocaleString()}
        </td>
        <td style="text-align: center; font-weight: 800; color: #64748b;">
          ⚪ ${f.empty.toLocaleString()}
        </td>
        <td style="text-align: center;">
          <span class="gender-badge male" title="${f.males} طالب (${mPct}%)">👨 ${f.males} <small>(${mPct}%)</small></span>
        </td>
        <td style="text-align: center;">
          <span class="gender-badge female" title="${f.females} طالبة (${fPct}%)">👩 ${f.females} <small>(${fPct}%)</small></span>
        </td>
        <td>
          <div class="fac-rate-cell" title="نسبة الإنجاز: ${f.rate}%">
            <div class="fac-prog-track">
              <div class="fac-prog-fill ${rateLevel}" style="width: ${f.rate}%;"></div>
            </div>
            <span class="fac-rate-val">${f.rate}%</span>
          </div>
        </td>
        <td style="text-align: center;">
          <div class="fac-action-btns">
            <button type="button" class="btn-fac-action" onclick="filterReportByFaculty('${escapeHtml(f.name)}')" title="تصفية كشف الطلاب لهذه الكلية">
              🔍 عرض
            </button>
            <button type="button" class="btn-fac-action print" onclick="printFacultyStatisticsReportCleanly('${escapeHtml(f.name)}')" title="طباعة تقرير خاص بهذه الكلية">
              🖨️ طباعة
            </button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  if (dom.facultyStatsTableFoot) {
    const totalRateLevel = stats.rateAll >= 70 ? 'high' : (stats.rateAll >= 35 ? 'mid' : 'low');
    const totalMPct = stats.totalAll > 0 ? Math.round((stats.malesAll / stats.totalAll) * 100) : 0;
    const totalFPct = stats.totalAll > 0 ? Math.round((stats.femalesAll / stats.totalAll) * 100) : 0;

    dom.facultyStatsTableFoot.innerHTML = `
      <tr>
        <td style="text-align: center; font-weight: 900;">-</td>
        <td class="total-title">🏛️ الإجمالي العام لكافة كليات الجامعة</td>
        <td style="text-align: center; font-weight: 900; font-size: 1rem;">${stats.totalAll.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 900;" class="total-completed">🟢 ${stats.completedAll.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 900;" class="total-incomplete">🟡 ${stats.incompleteAll.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 900;" class="total-empty">⚪ ${stats.emptyAll.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 900;" class="total-males">👨 ${stats.malesAll.toLocaleString()} <small>(${totalMPct}%)</small></td>
        <td style="text-align: center; font-weight: 900;" class="total-females">👩 ${stats.femalesAll.toLocaleString()} <small>(${totalFPct}%)</small></td>
        <td style="text-align: center; font-weight: 900;">
          <div class="fac-rate-cell" style="justify-content: center;">
            <div class="fac-prog-track" style="background: rgba(255,255,255,0.25);">
              <div class="fac-prog-fill ${totalRateLevel}" style="width: ${stats.rateAll}%;"></div>
            </div>
            <span class="fac-rate-val" style="color: #ffffff;">${stats.rateAll}%</span>
          </div>
        </td>
        <td style="text-align: center;">
          <button type="button" class="btn-fac-action print" onclick="printFacultyStatisticsReportCleanly()" title="طباعة التقرير الشامل المجمع لكافة كليات الجامعة">
            🖨️ طباعة الشامل
          </button>
        </td>
      </tr>
    `;
  }
}

window.filterReportByFaculty = function(facultyName) {
  if (appReportsState.facultyFilter === facultyName) {
    appReportsState.facultyFilter = 'all';
  } else {
    appReportsState.facultyFilter = facultyName;
  }
  if (dom.repFilterFaculty) {
    dom.repFilterFaculty.value = appReportsState.facultyFilter;
  }
  applyReportsFilters();
  const tableEl = document.getElementById('report-main-table');
  if (tableEl) {
    tableEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
};
function applyReportsFilters() {
  if (!fastSearchIndex) return;

  const status = appReportsState.statusFilter;
  const faculty = appReportsState.facultyFilter;
  const level = appReportsState.levelFilter || 'all';
  const gender = appReportsState.genderFilter || 'all';
  const enrollment = appReportsState.enrollmentFilter || 'all';
  const certificate = appReportsState.certificateFilter || 'all';
  const missingDoc = appReportsState.missingDocFilter;
  const whatsapp = appReportsState.whatsappFilter;
  const query = appReportsState.searchQuery;

  const normQuery = normalizeArabicForSearch(query);
  const cleanDigits = convertArabicNumeralsToLatin(query).replace(/\D/g, '');
  const tokens = normQuery ? normQuery.split(/\s+/).filter(Boolean) : [];

  let completedCount = 0;
  let incompleteCount = 0;
  let emptyCount = 0;
  let malesCount = 0;
  let femalesCount = 0;

  const missingDocsCountMap = {};
  appState.fileItems.forEach(item => {
    missingDocsCountMap[item.id] = 0;
  });

  const matched = [];

  for (let i = 0; i < fastSearchIndex.length; i++) {
    const item = fastSearchIndex[i];
    const s = item.student;

    // 1. فلتر حالة الملف
    if (status !== 'all' && item.status !== status) {
      continue;
    }

    // 2. فلتر الكلية
    if (faculty !== 'all' && item.faculty !== faculty) {
      continue;
    }

    // 2-ب. فلتر الفرقة الدراسية
    if (level !== 'all' && item.level !== level) {
      continue;
    }

    // 2-ج. فلتر حالة القيد
    if (enrollment !== 'all' && (s.enrollmentStatus || '') !== enrollment) {
      continue;
    }

    // 2-د. فلتر نوع الشهادة
    if (certificate !== 'all' && (s.certificateType || '') !== certificate) {
      continue;
    }

    // 3. فلتر النوع (الذكور / الإناث)
    if (gender !== 'all' && item.gender !== gender) {
      continue;
    }

    // 4. فلتر المستند الناقص
    if (missingDoc !== 'all') {
      const isMissingThisDoc = item.missingItemIds && item.missingItemIds.includes(missingDoc);
      if (!isMissingThisDoc) continue;
    }

    // 5. فلتر الواتساب
    if (whatsapp === 'student_sent' && !s.whatsappSent) continue;
    if (whatsapp === 'student_not_sent' && s.whatsappSent) continue;
    if (whatsapp === 'parent_sent' && !s.parentWhatsappSent) continue;
    if (whatsapp === 'parent_not_sent' && s.parentWhatsappSent) continue;

    // 6. فلتر البحث الحر
    if (tokens.length > 0) {
      if (cleanDigits && cleanDigits.length >= 3 && item.digitsOnly && item.digitsOnly.includes(cleanDigits)) {
        // مطابقة أرقام
      } else {
        const itemText = item.normText || '';
        const match = tokens.every(tok => itemText.includes(tok));
        if (!match) continue;
      }
    }

    matched.push(item);

    if (item.status === 'completed') completedCount++;
    else if (item.status === 'incomplete') incompleteCount++;
    else emptyCount++;

    if (item.gender === 'male') malesCount++;
    else if (item.gender === 'female') femalesCount++;

    if (item.missingItemIds) {
      item.missingItemIds.forEach(docId => {
        if (missingDocsCountMap[docId] !== undefined) {
          missingDocsCountMap[docId]++;
        }
      });
    }
  }

  appReportsState.filteredStudents = matched;

  // تحديث كروت المؤشرات
  const total = matched.length;
  if (dom.repKpiTotal) dom.repKpiTotal.textContent = total.toLocaleString();
  if (dom.repKpiCompleted) dom.repKpiCompleted.textContent = completedCount.toLocaleString();
  if (dom.repKpiIncomplete) dom.repKpiIncomplete.textContent = incompleteCount.toLocaleString();
  if (dom.repKpiEmpty) dom.repKpiEmpty.textContent = emptyCount.toLocaleString();
  if (dom.repKpiMales) dom.repKpiMales.textContent = malesCount.toLocaleString();
  if (dom.repKpiFemales) dom.repKpiFemales.textContent = femalesCount.toLocaleString();

  const cPct = total > 0 ? Math.round((completedCount / total) * 100) : 0;
  const iPct = total > 0 ? Math.round((incompleteCount / total) * 100) : 0;
  const ePct = total > 0 ? Math.round((emptyCount / total) * 100) : 0;
  const mPct = total > 0 ? Math.round((malesCount / total) * 100) : 0;
  const fPct = total > 0 ? Math.round((femalesCount / total) * 100) : 0;

  if (dom.repKpiCompletedPct) dom.repKpiCompletedPct.textContent = `${cPct}% من الإجمالي`;
  if (dom.repKpiIncompletePct) dom.repKpiIncompletePct.textContent = `${iPct}% من الإجمالي`;
  if (dom.repKpiEmptyPct) dom.repKpiEmptyPct.textContent = `${ePct}% من الإجمالي`;
  if (dom.repKpiMalesPct) dom.repKpiMalesPct.textContent = `${mPct}% من الإجمالي`;
  if (dom.repKpiFemalesPct) dom.repKpiFemalesPct.textContent = `${fPct}% من الإجمالي`;

  if (dom.repKpiCompletedBar) dom.repKpiCompletedBar.style.width = `${cPct}%`;
  if (dom.repKpiIncompleteBar) dom.repKpiIncompleteBar.style.width = `${iPct}%`;
  if (dom.repKpiEmptyBar) dom.repKpiEmptyBar.style.width = `${ePct}%`;
  if (dom.repKpiMalesBar) dom.repKpiMalesBar.style.width = `${mPct}%`;
  if (dom.repKpiFemalesBar) dom.repKpiFemalesBar.style.width = `${fPct}%`;

  if (dom.repKpiRate) dom.repKpiRate.textContent = `${cPct}%`;
  if (dom.repKpiRateBar) dom.repKpiRateBar.style.width = `${cPct}%`;

  // تحديث شريحة النواقص التفاعلية
  renderMissingDocsBreakdown(missingDocsCountMap);

  // تحديث وسام الفلتر النشط
  renderActiveFilterTag();

  // بناء وتحديث جدول إحصائيات الكليات المجمعة
  renderFacultyStatisticsTable();

  // بناء الجدول المنسق للطلاب
  renderReportsTable();
}

function renderReportsTable() {
  if (!dom.reportTableBody) return;
  const list = appReportsState.filteredStudents;
  if (dom.repTableCount) dom.repTableCount.textContent = list.length.toLocaleString();

  if (list.length === 0) {
    dom.reportTableBody.innerHTML = `
      <tr>
        <td colspan="12" style="text-align: center; padding: 3rem 1rem; color: var(--text-muted);">
          <div style="font-size: 2.2rem; margin-bottom: 0.5rem;">🔍</div>
          <div style="font-weight: 700; font-size: 1rem;">لا توجد سجلات مطابقة لمعايير الفلترة المحددة</div>
          <p style="font-size: 0.85rem; margin-top: 0.25rem;">جرب تغيير خيارات الفلترة أو تفريغ البحث</p>
        </td>
      </tr>
    `;
    return;
  }

  const displayRows = list.slice(0, 400);
  const rowsHtml = displayRows.map((item, idx) => {
    const s = item.student;
    const gInfo = item.genderInfo || getStudentGenderInfo(s);
    
    // شارة الحالة
    let statusBadgeHtml = '';
    if (item.status === 'completed') {
      statusBadgeHtml = '<span class="badge-pill complete">🟢 مكتمل</span>';
    } else if (item.status === 'incomplete') {
      statusBadgeHtml = `<span class="badge-pill missing-item">🟡 ناقص (${item.missingCount})</span>`;
    } else {
      statusBadgeHtml = '<span class="badge-pill empty">⚪ لم يسلّم</span>';
    }

    // شارات النواقص
    let missingBadgesHtml = '';
    if (item.status === 'completed') {
      missingBadgesHtml = '<span class="badge-pill complete">✅ مستوفى بالكامل 100%</span>';
    } else if (item.status === 'empty') {
      missingBadgesHtml = '<span class="badge-pill empty">⚪ لم يُستلم الملف بعد</span>';
    } else {
      missingBadgesHtml = item.missingItems.map(label => `<span class="badge-pill missing-item">⚠️ ${escapeHtml(label)}</span>`).join(' ');
    }

    // خلية واتساب الطالب مع زر التراجع
    const studentWaCell = `
      <div class="table-wa-cell">
        <span class="cell-phone" dir="ltr">${escapeHtml(s.phone || '---')}</span>
        <div class="cell-wa-actions">
          ${s.whatsappSent ? `
            <span class="cell-wa-tag sent">تم الإرسال ✓</span>
            <button type="button" class="btn-table-undo" onclick="undoStudentWhatsapp('${item.id}')" title="تراجع: إلغاء تم الإرسال">↩️ تراجع</button>
          ` : `
            <span class="cell-wa-tag not-sent">لم يُرسل</span>
            ${s.phone ? `<button type="button" class="btn-table-send" onclick="sendStudentWhatsapp('${item.id}')" title="إرسال واتساب للطالب">📱 إرسال</button>` : ''}
          `}
        </div>
      </div>
    `;

    // خلية واتساب ولي الأمر مع زر التراجع
    const parentWaCell = `
      <div class="table-wa-cell">
        <span class="cell-phone" dir="ltr">${escapeHtml(s.parentPhone || '---')}</span>
        <div class="cell-wa-actions">
          ${s.parentWhatsappSent ? `
            <span class="cell-wa-tag sent-parent">تم الإرسال ✓</span>
            <button type="button" class="btn-table-undo" onclick="undoParentWhatsapp('${item.id}')" title="تراجع: إلغاء تم الإرسال">↩️ تراجع</button>
          ` : `
            <span class="cell-wa-tag not-sent">لم يُرسل</span>
            ${s.parentPhone ? `<button type="button" class="btn-table-send-parent" onclick="sendParentWhatsapp('${item.id}')" title="إرسال واتساب لولي الأمر">👨‍👩‍👦 إرسال</button>` : ''}
          `}
        </div>
      </div>
    `;

    return `
      <tr>
        <td style="text-align: center; font-weight: bold; color: var(--text-muted);">${idx + 1}</td>
        <td style="text-align: center; font-weight: bold; font-family: monospace;">
          <span class="table-copyable-val" onclick="copyStudentFieldById('${item.id}', 'code', event)" title="انقر لنسخ كود الطالب">${escapeHtml(s.code || '-')} <span class="table-copy-icon">📋</span></span>
        </td>
        <td style="font-weight: 700;">
          <span class="table-copyable-val" onclick="copyStudentFieldById('${item.id}', 'name', event)" title="انقر لنسخ اسم الطالب">${escapeHtml(s.name || 'بدون اسم')} <span class="table-copy-icon">📋</span></span>
        </td>
        <td>${escapeHtml(s.faculty || '-')}</td>
        <td style="text-align: center; font-size: 0.78rem; line-height: 1.6;">
          <div style="font-weight: 700;">🎓 ${escapeHtml(item.level || defaultStudentLevel)}</div>
          <div style="color: ${getEnrollmentStatusInfo(s.enrollmentStatus).isActive ? '#047857' : '#b45309'};">${escapeHtml(s.enrollmentStatus || 'غير مسجلة')}</div>
          ${s.certificateType ? `<div style="color: var(--text-muted); font-size: 0.72rem;">${escapeHtml(s.certificateType)}</div>` : ''}
        </td>
        <td style="text-align: center; font-family: monospace;">
          <span class="table-copyable-val" onclick="copyStudentFieldById('${item.id}', 'nationalId', event)" title="انقر لنسخ الرقم القومي">${escapeHtml(s.nationalId || '-')} <span class="table-copy-icon">📋</span></span>
        </td>
        <td style="text-align: center;">
          <span class="gender-badge ${gInfo ? gInfo.badgeClass : 'unspecified'}">
            ${gInfo ? `${gInfo.icon} ${gInfo.label}` : '-'}
          </span>
        </td>
        <td style="text-align: center;">${statusBadgeHtml}</td>
        <td>${missingBadgesHtml}</td>
        <td>${studentWaCell}</td>
        <td>${parentWaCell}</td>
        <td style="text-align: center;">
          <div class="table-actions-cell">
            <button type="button" class="btn-table-action" onclick="copyStudentFullProfile('${item.id}', event)" title="نسخ كافة بيانات هذا الطالب الأساسية">📋 نسخ</button>
            <button type="button" class="btn-table-action" onclick="openStudentInWorkstation('${item.id}')" title="فحص واستلام ملف هذا الطالب في شاشة العمل">🔍 فحص</button>
            <button type="button" class="btn-table-action" onclick="printStudentReceiptCleanly('${item.id}')" title="طباعة إيصال استلام رسمي للطالب">🖨️ إيصال</button>
          </div>
        </td>
      </tr>
    `;
  }).join('');

  dom.reportTableBody.innerHTML = rowsHtml;
}

// تصدير بيانات التقرير المفلترة إلى Excel
function exportReportsToExcel() {
  const list = appReportsState.filteredStudents;
  if (!list || list.length === 0) {
    showToast('لا توجد بيانات طلاب مطابقة للتصدير بالتقرير', 'warning');
    return;
  }

  const exportData = list.map((item, idx) => {
    const s = item.student;
    const gInfo = item.genderInfo || getStudentGenderInfo(s);
    const row = {
      "م": idx + 1,
      "كود الطالب": s.code || '',
      "الاسم الكامل": s.name || '',
      "الكلية": s.faculty || '',
      "الفرقة الدراسية": getStudentLevel(s),
      "حالة القيد": s.enrollmentStatus || '',
      "نوع الشهادة": s.certificateType || '',
      "الرقم القومي": s.nationalId || '',
      "النوع (الجنس)": gInfo ? gInfo.label : '',
      "رقم هاتف الطالب": s.phone || '',
      "رقم هاتف ولي الأمر": s.parentPhone || '',
      "حالة استلام الملف": item.statusLabel,
      "المستندات الناقصة": item.missingItems.join('، ') || 'مكتمل بالكامل',
      "مراسلة الطالب": s.whatsappSent ? "تم الإرسال ✓" : "لم يُرسل",
      "مراسلة ولي الأمر": s.parentWhatsappSent ? "تم الإرسال ✓" : "لم يُرسل"
    };

    appState.fileItems.forEach(doc => {
      const isMissing = s.received === true && !!(s.files && s.files[doc.id]);
      const isDelivered = s.received === true && !isMissing;
      row[doc.label] = isDelivered ? "مستلم ✓" : (isMissing ? "ناقص ⚠️" : "لم يسلّم");
    });

    return row;
  });

  const ws = XLSX.utils.json_to_sheet(exportData);
  protectExcelTextColumns(ws);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "تقرير_شامل_الطلاب");

  const todayStr = new Date().toISOString().slice(0, 10);
  const filename = `تقرير_ملفات_الطلاب_جامعة_اللوتس_${todayStr}.xlsx`;
  XLSX.writeFile(wb, filename);
  showToast(`تم تصدير تقرير Excel بنجاح (${list.length} طالب)`, 'success');
}

// تصدير جدول إحصائيات الكليات والنوع إلى ملف Excel
function exportFacultyStatisticsToExcel() {
  const stats = calculateFacultyStatistics(null, appReportsState.levelFilter);
  if (!stats || stats.list.length === 0) {
    showToast('لا توجد بيانات كليات للتصدير', 'warning');
    return;
  }

  const exportData = stats.list.map((f, idx) => ({
    "م": idx + 1,
    "🏛️ الكلية": f.name,
    "👥 إجمالي الطلاب": f.total,
    "🟢 ملفات مكتملة (100%)": f.completed,
    "🟡 ملفات بها نواقص": f.incomplete,
    "⚪ لم يسلّموا بعد": f.empty,
    "👨 الذكور (بنين)": f.males,
    "👩 الإناث (بنات)": f.females,
    "📊 نسبة الإنجاز (%)": `${f.rate}%`
  }));

  // صف الإجمالي العام المجمع
  exportData.push({
    "م": "-",
    "🏛️ الكلية": "الإجمالي العام لكافة كليات الجامعة",
    "👥 إجمالي الطلاب": stats.totalAll,
    "🟢 ملفات مكتملة (100%)": stats.completedAll,
    "🟡 ملفات بها نواقص": stats.incompleteAll,
    "⚪ لم يسلّموا بعد": stats.emptyAll,
    "👨 الذكور (بنين)": stats.malesAll,
    "👩 الإناث (بنات)": stats.femalesAll,
    "📊 نسبة الإنجاز (%)": `${stats.rateAll}%`
  });

  const ws = XLSX.utils.json_to_sheet(exportData);
  protectExcelTextColumns(ws);
  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, "إحصائيات_كليات_الجامعة");

  const todayStr = new Date().toISOString().slice(0, 10);
  const filename = `إحصائيات_كليات_جامعة_اللوتس_${todayStr}.xlsx`;
  XLSX.writeFile(wb, filename);
  showToast(`تم تصدير إحصائيات ${stats.list.length} كلية إلى ملف Excel بنجاح`, 'success');
}

// طباعة تقرير الإحصائيات الشاملة المجمعة للجامعة أو لكلية معينة (صفحة واحدة منسقة بدون توقيعات)
function printFacultyStatisticsReportCleanly(targetFaculty = null) {
  const printArea = dom.printArea;
  if (!printArea) return;

  const todayStr = new Date().toLocaleDateString('ar-EG', { year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = new Date().toLocaleTimeString('ar-EG', { hour: '2-digit', minute: '2-digit' });

  const stats = calculateFacultyStatistics(targetFaculty, appReportsState.levelFilter);
  if (!stats || stats.list.length === 0) {
    showToast('لا توجد بيانات إحصائية متاحة للطباعة', 'warning');
    return;
  }

  const isSingleFaculty = !!targetFaculty && targetFaculty !== 'all';
  const statsScopeParts = [];
  statsScopeParts.push('الفرقة: ' + ((appReportsState.levelFilter && appReportsState.levelFilter !== 'all') ? appReportsState.levelFilter : 'كل الفرق'));
  statsScopeParts.push('الكلية: ' + (appReportsState.facultyFilter !== 'all' ? appReportsState.facultyFilter : 'كل الكليات'));
  if (appReportsState.enrollmentFilter && appReportsState.enrollmentFilter !== 'all') statsScopeParts.push('حالة القيد: ' + appReportsState.enrollmentFilter);
  if (appReportsState.certificateFilter && appReportsState.certificateFilter !== 'all') statsScopeParts.push('الشهادة: ' + appReportsState.certificateFilter);
  if (appReportsState.statusFilter && appReportsState.statusFilter !== 'all') statsScopeParts.push('حالة الملف: ' + appReportsState.statusFilter);
  if (appReportsState.genderFilter && appReportsState.genderFilter !== 'all') statsScopeParts.push('النوع: ' + (appReportsState.genderFilter === 'male' ? 'ذكور' : 'إناث'));
  const statsLevelLabel = statsScopeParts.join(' | ');
  const reportMainTitle = (isSingleFaculty 
    ? `بيان إحصائيات استلام ملفات الطلاب والنوع — ${escapeHtml(targetFaculty)}`
    : `بيان الإحصائيات الشاملة لكليات الجامعة وتوزيع الحالات والنوع`) + ' — ' + escapeHtml(statsLevelLabel);

  const facultyRowsHtml = stats.list.map((f, idx) => {
    const mPct = f.total > 0 ? Math.round((f.males / f.total) * 100) : 0;
    const fPct = f.total > 0 ? Math.round((f.females / f.total) * 100) : 0;
    return `
      <tr>
        <td style="text-align: center; font-weight: bold;">${idx + 1}</td>
        <td style="font-weight: 800; text-align: right; padding-right: 8px;">🏛️ ${escapeHtml(f.name)}</td>
        <td style="text-align: center; font-weight: 800;">${f.total.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 800; color: #047857;">🟢 ${f.completed.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 800; color: #b45309;">🟡 ${f.incomplete.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 800; color: #64748b;">⚪ ${f.empty.toLocaleString()}</td>
        <td style="text-align: center; font-weight: 800; color: #1d4ed8;">👨 ${f.males.toLocaleString()} <span style="font-size: 6.8pt; color: #475569;">(${mPct}%)</span></td>
        <td style="text-align: center; font-weight: 800; color: #be185d;">👩 ${f.females.toLocaleString()} <span style="font-size: 6.8pt; color: #475569;">(${fPct}%)</span></td>
        <td style="text-align: center; font-weight: 900; background: #f8fafc;">${f.rate}%</td>
      </tr>
    `;
  }).join('');

  const totalMPct = stats.totalAll > 0 ? Math.round((stats.malesAll / stats.totalAll) * 100) : 0;
  const totalFPct = stats.totalAll > 0 ? Math.round((stats.femalesAll / stats.totalAll) * 100) : 0;

  printArea.innerHTML = `
    <style>
      @page {
        size: A4 landscape;
        margin: 5mm 6mm;
      }
    </style>
    <div class="official-print-document single-page-stats">
      <!-- ترويسة التقرير الرسمية المدمجة والفاخرة لجامعة اللوتس -->
      <div class="print-official-header">
        <div class="p-header-right">
          <div class="p-gov-title">جمهورية مصر العربية</div>
          <div class="p-min-title">وزارة التعليم العالي والبحث العلمي</div>
          <div class="p-univ-title">جامعة اللوتس — Lotus University</div>
          <div class="p-dept-title">الإدارة العامة لشؤون الطلاب والتعليم</div>
        </div>
        <div class="p-header-center">
          <img src="assets/lotus_logo.png" alt="شعار جامعة اللوتس" class="p-lotus-logo-img">
          <h1 class="p-report-main-title">${reportMainTitle}</h1>
          <div class="p-academic-year">العام الجامعي 2026 / 2027 — بيان إحصائي رسمي معتمد</div>
        </div>
        <div class="p-header-left">
          <div class="p-meta-line">تاريخ البيان: <strong>${todayStr}</strong></div>
          <div class="p-meta-line">وقت الطباعة: <strong>${timeStr}</strong></div>
          <div class="p-meta-line">عدد الكليات: <strong>${stats.list.length} كليات</strong></div>
          <div class="p-meta-engineer">إشراف وبرمجة: <strong>م. بولس سمير</strong></div>
        </div>
      </div>

      <!-- ملخص المؤشرات الإحصائية السريعة للجامعة (KPIs) -->
      <div class="print-kpi-summary-grid">
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">👥 إجمالي الطلاب</span>
          <strong class="p-kpi-num">${stats.totalAll.toLocaleString()}</strong>
          <span class="p-kpi-sub">طالب وطالبة</span>
        </div>
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">🟢 مكتمل (100%)</span>
          <strong class="p-kpi-num" style="color: #047857;">${stats.completedAll.toLocaleString()}</strong>
          <span class="p-kpi-sub">${stats.rateAll}% من الإجمالي</span>
        </div>
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">🟡 به نواقص مستندات</span>
          <strong class="p-kpi-num" style="color: #b45309;">${stats.incompleteAll.toLocaleString()}</strong>
          <span class="p-kpi-sub">${stats.totalAll > 0 ? Math.round((stats.incompleteAll / stats.totalAll) * 100) : 0}% من الإجمالي</span>
        </div>
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">⚪ لم يسلّم بعد</span>
          <strong class="p-kpi-num" style="color: #64748b;">${stats.emptyAll.toLocaleString()}</strong>
          <span class="p-kpi-sub">${stats.totalAll > 0 ? Math.round((stats.emptyAll / stats.totalAll) * 100) : 0}% من الإجمالي</span>
        </div>
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">👨 الذكور (بنين)</span>
          <strong class="p-kpi-num" style="color: #1d4ed8;">${stats.malesAll.toLocaleString()}</strong>
          <span class="p-kpi-sub">${totalMPct}% من الطلاب</span>
        </div>
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">👩 الإناث (بنات)</span>
          <strong class="p-kpi-num" style="color: #be185d;">${stats.femalesAll.toLocaleString()}</strong>
          <span class="p-kpi-sub">${totalFPct}% من الطلاب</span>
        </div>
        <div class="p-kpi-box">
          <span class="p-kpi-lbl">📈 نسبة الإنجاز العامة</span>
          <strong class="p-kpi-num" style="color: #15803d;">${stats.rateAll}%</strong>
          <span class="p-kpi-sub">استيفاء تام للملفات</span>
        </div>
      </div>

      <!-- عنوان جدول الكليات -->
      <div class="p-section-heading">
        <span>🏛️ بيان إحصائيات كليات الجامعة (توزيع استلام الملفات وحصر الذكور والإناث ونسب الإنجاز):</span>
      </div>

      <!-- جدول إحصائيات الكليات المطبوع (صفحة واحدة منسقة) -->
      <table class="print-official-table">
        <thead>
          <tr>
            <th style="width: 35px;">م</th>
            <th style="text-align: right; padding-right: 8px;">🏛️ الكلية</th>
            <th style="width: 85px;">إجمالي الطلاب</th>
            <th style="width: 85px;">🟢 المكتمل</th>
            <th style="width: 85px;">🟡 به نواقص</th>
            <th style="width: 80px;">⚪ لم يسلّم</th>
            <th style="width: 90px;">👨 الذكور (بنين)</th>
            <th style="width: 90px;">👩 الإناث (بنات)</th>
            <th style="width: 85px;">📊 نسبة الإنجاز</th>
          </tr>
        </thead>
        <tbody>
          ${facultyRowsHtml}
        </tbody>
        <tfoot>
          <tr class="p-total-row">
            <td colspan="2" style="text-align: center; font-weight: 900;">🏛️ الإجمالي العام لكافة كليات الجامعة</td>
            <td style="text-align: center; font-weight: 900;">${stats.totalAll.toLocaleString()}</td>
            <td style="text-align: center; font-weight: 900; color: #047857;">🟢 ${stats.completedAll.toLocaleString()}</td>
            <td style="text-align: center; font-weight: 900; color: #b45309;">🟡 ${stats.incompleteAll.toLocaleString()}</td>
            <td style="text-align: center; font-weight: 900; color: #64748b;">⚪ ${stats.emptyAll.toLocaleString()}</td>
            <td style="text-align: center; font-weight: 900; color: #1d4ed8;">👨 ${stats.malesAll.toLocaleString()} <span style="font-size: 7pt;">(${totalMPct}%)</span></td>
            <td style="text-align: center; font-weight: 900; color: #be185d;">👩 ${stats.femalesAll.toLocaleString()} <span style="font-size: 7pt;">(${totalFPct}%)</span></td>
            <td style="text-align: center; font-weight: 900; background: #e2e8f0;">${stats.rateAll}%</td>
          </tr>
        </tfoot>
      </table>

      <!-- تذييل التقرير الرسمي المطبوع في صفحة واحدة -->
      <div class="print-official-footer">
        <span>منظومة متابعة واستلام ملفات الطلاب الجدد — جامعة اللوتس بمحافظة المنيا</span>
        <span>•</span>
        <span>تصميم وتطوير: <strong>المهندس بولس سمير (Eng. Boles Samir)</strong> © 2026</span>
        <span>•</span>
        <span>صفحة 1 من 1 (بيان إحصائي معتمد وموثق)</span>
      </div>
    </div>
  `;

  window.onafterprint = () => {
    printArea.innerHTML = '';
    window.onafterprint = null;
  };

  setTimeout(() => {
    window.print();
  }, 100);
}

window.exportFacultyStatisticsToExcel = exportFacultyStatisticsToExcel;
window.printFacultyStatisticsReportCleanly = printFacultyStatisticsReportCleanly;

// ربط أحداث فلاتر وإجراءات التقرير
if (dom.repFilterStatus) {
  dom.repFilterStatus.addEventListener('change', () => {
    appReportsState.statusFilter = dom.repFilterStatus.value;
    applyReportsFilters();
  });
}

if (dom.repFilterFaculty) {
  dom.repFilterFaculty.addEventListener('change', () => {
    appReportsState.facultyFilter = dom.repFilterFaculty.value;
    applyReportsFilters();
  });
}

if (dom.repFilterLevel) {
  dom.repFilterLevel.addEventListener('change', () => {
    appReportsState.levelFilter = dom.repFilterLevel.value;
    refreshReportsFacultyFilterForLevel();
    if (dom.repFilterFaculty && appReportsState.facultyFilter !== dom.repFilterFaculty.value) {
      appReportsState.facultyFilter = dom.repFilterFaculty.value;
    }
    applyReportsFilters();
  });
}

if (dom.repFilterEnrollment) {
  dom.repFilterEnrollment.addEventListener('change', () => {
    appReportsState.enrollmentFilter = dom.repFilterEnrollment.value;
    applyReportsFilters();
  });
}

if (dom.repFilterCertificate) {
  dom.repFilterCertificate.addEventListener('change', () => {
    appReportsState.certificateFilter = dom.repFilterCertificate.value;
    applyReportsFilters();
  });
}

if (dom.repFilterGender) {
  dom.repFilterGender.addEventListener('change', () => {
    appReportsState.genderFilter = dom.repFilterGender.value;
    applyReportsFilters();
  });
}

if (dom.repFilterMissingDoc) {
  dom.repFilterMissingDoc.addEventListener('change', () => {
    appReportsState.missingDocFilter = dom.repFilterMissingDoc.value;
    applyReportsFilters();
  });
}

if (dom.repFilterWhatsapp) {
  dom.repFilterWhatsapp.addEventListener('change', () => {
    appReportsState.whatsappFilter = dom.repFilterWhatsapp.value;
    applyReportsFilters();
  });
}

if (dom.repFilterSearch) {
  dom.repFilterSearch.addEventListener('input', debounce(() => {
    appReportsState.searchQuery = dom.repFilterSearch.value.trim();
    if (dom.repSearchClear) {
      dom.repSearchClear.style.display = appReportsState.searchQuery ? 'block' : 'none';
    }
    applyReportsFilters();
  }, 30));
}

if (dom.repSearchClear) {
  dom.repSearchClear.addEventListener('click', () => {
    dom.repFilterSearch.value = '';
    dom.repSearchClear.style.display = 'none';
    appReportsState.searchQuery = '';
    applyReportsFilters();
    dom.repFilterSearch.focus();
  });
}

if (dom.reportResetFiltersBtn) {
  dom.reportResetFiltersBtn.addEventListener('click', () => {
    appReportsState.statusFilter = 'all';
    appReportsState.facultyFilter = 'all';
    appReportsState.levelFilter = 'all';
    appReportsState.enrollmentFilter = 'all';
    appReportsState.certificateFilter = 'all';
    appReportsState.genderFilter = 'all';
    appReportsState.missingDocFilter = 'all';
    appReportsState.whatsappFilter = 'all';
    appReportsState.searchQuery = '';

    if (dom.repFilterStatus) dom.repFilterStatus.value = 'all';
    if (dom.repFilterFaculty) dom.repFilterFaculty.value = 'all';
    if (dom.repFilterLevel) dom.repFilterLevel.value = 'all';
    if (dom.repFilterEnrollment) dom.repFilterEnrollment.value = 'all';
    if (dom.repFilterCertificate) dom.repFilterCertificate.value = 'all';
    if (dom.repFilterGender) dom.repFilterGender.value = 'all';
    if (dom.repFilterMissingDoc) dom.repFilterMissingDoc.value = 'all';
    if (dom.repFilterWhatsapp) dom.repFilterWhatsapp.value = 'all';
    if (dom.repFilterSearch) dom.repFilterSearch.value = '';
    if (dom.repSearchClear) dom.repSearchClear.style.display = 'none';

    applyReportsFilters();
    showToast('تمت إعادة تعيين كافة فلاتر التقرير', 'info');
  });
}

if (dom.reportExcelBtn) {
  dom.reportExcelBtn.addEventListener('click', exportReportsToExcel);
}

if (dom.reportFacultyExcelBtn) {
  dom.reportFacultyExcelBtn.addEventListener('click', exportFacultyStatisticsToExcel);
}

if (dom.reportPrintStatsBtn) {
  dom.reportPrintStatsBtn.addEventListener('click', () => printFacultyStatisticsReportCleanly());
}

if (dom.repPrintFacultyTableBtn) {
  dom.repPrintFacultyTableBtn.addEventListener('click', () => printFacultyStatisticsReportCleanly());
}

if (dom.repExportFacultyTableBtn) {
  dom.repExportFacultyTableBtn.addEventListener('click', exportFacultyStatisticsToExcel);
}

if (dom.reportPrintBtn) {
  dom.reportPrintBtn.addEventListener('click', printFilteredReportCleanly);
}

// أزرار سريعة في الهيدر لفلترة النوع
const cardFilterMales = document.getElementById('card-filter-males');
if (cardFilterMales) {
  cardFilterMales.addEventListener('click', () => {
    switchMainView('reports');
    if (dom.repFilterGender) dom.repFilterGender.value = 'male';
    appReportsState.genderFilter = 'male';
    applyReportsFilters();
  });
}

const cardFilterFemales = document.getElementById('card-filter-females');
if (cardFilterFemales) {
  cardFilterFemales.addEventListener('click', () => {
    switchMainView('reports');
    if (dom.repFilterGender) dom.repFilterGender.value = 'female';
    appReportsState.genderFilter = 'female';
    applyReportsFilters();
  });
}

// ==========================================
// 9. لوحة الإدارة والإعدادات (Admin & Settings)
// ==========================================

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.add('active');
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (modal) modal.classList.remove('active');
}

// إغلاق النوافذ عند النقر على زر الإغلاق
document.querySelectorAll('[data-close]').forEach(btn => {
  btn.addEventListener('click', () => {
    closeModal(btn.dataset.close);
  });
});

// فتح لوحة الإدارة
if (dom.toggleViewBtn) {
  dom.toggleViewBtn.addEventListener('click', () => {
    openModal('settings-modal');
    renderFacultyDeadlinesSettings();
  });
}

// تبويبات نافذة الإدارة
document.querySelectorAll('.modal-tab-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.modal-tab-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.modal-tab-pane').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    const target = document.getElementById(btn.dataset.modaltab);
    if (target) target.classList.add('active');
    if (btn.dataset.modaltab === 'mtab-whatsapp') {
      renderFacultyDeadlinesSettings();
    }
  });
});

// إدارة بنود المستندات المطلوبة في الإعدادات
function renderSettingsFileItems() {
  if (!dom.settingsFileItemsList) return;
  dom.settingsFileItemsList.innerHTML = appState.fileItems.map((item, idx) => `
    <div class="manage-item-row" data-id="${item.id}">
      <div style="display: flex; align-items: center; gap: 0.5rem;">
        <span style="font-weight: 700; color: var(--text-muted);">${idx + 1}.</span>
        <span style="font-weight: 700;">${escapeHtml(item.label)}</span>
        ${item.required ? '<span class="required-badge">إلزامي</span>' : '<span style="font-size: 0.7rem; color: var(--text-muted);">(اختياري)</span>'}
      </div>
      <div>
        <button type="button" class="btn btn-outline btn-sm" onclick="deleteFileItem('${item.id}')" title="حذف هذا المستند" style="color: var(--danger-color); padding: 0.2rem 0.5rem;">🗑️ حذف</button>
      </div>
    </div>
  `).join('');
}

// إضافة مستند جديد
if (dom.addFileItemForm) {
  dom.addFileItemForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const label = dom.newItemLabel.value.trim();
    const required = dom.newItemRequired.checked;
    if (!label) return;

    const newRef = db.ref('settings/fileItems').push();
    const newItem = {
      label,
      required,
      order: appState.fileItems.length + 1
    };

    newRef.set(newItem).then(() => {
      dom.newItemLabel.value = '';
      showToast('تمت إضافة المستند الجديد بنجاح', 'success');
      logActivity('المستندات المطلوبة', `إضافة مستند: ${label}`);
    }).catch(err => {
      showToast('حدث خطأ أثناء إضافة المستند: ' + err.message, 'error');
    });
  });
}

window.deleteFileItem = function(itemId) {
  if (confirm('هل أنت متأكد من رغبتك في حذف هذا المستند من قائمة المستندات المطلوبة؟')) {
    db.ref(`settings/fileItems/${itemId}`).remove().then(() => {
      showToast('تم حذف المستند بنجاح', 'info');
      logActivity('المستندات المطلوبة', 'حذف مستند من القائمة');
    }).catch(err => {
      showToast('فشل حذف المستند: ' + err.message, 'error');
    });
  }
};

// حفظ موعد التسليم
if (dom.saveDeadlineBtn) {
  dom.saveDeadlineBtn.addEventListener('click', () => {
    const day = dom.deadlineDayInput.value.trim();
    const date = dom.deadlineDateInput.value.trim();

    const updates = {};
    updates['settings/deadlineDay'] = day;
    updates['settings/deadlineDate'] = date;

    db.ref().update(updates).then(() => {
      appState.deadlineDay = day;
      appState.deadlineDate = date;
      showToast('تم حفظ موعد تسليم المستندات النهائي بنجاح', 'success');
      logActivity('الموعد النهائي', `تحديث الموعد إلى: ${day} الموافق ${date}`);
      renderFacultyDeadlinesSettings();
      if (appState.currentStudentId) renderStudentDetailWorkstation();
    }).catch(err => {
      showToast('فشل حفظ الموعد: ' + err.message, 'error');
    });
  });
}

// بناء وتحديث جدول إدارة مواعيد الكليات في نافذة الإعدادات
function renderFacultyDeadlinesSettings() {
  const faculties = getAllKnownFaculties();

  // 1. تحديث خيارات القائمة المنسدلة في النموذج السريع
  if (dom.facultyDeadlineSelect) {
    const curVal = dom.facultyDeadlineSelect.value;
    dom.facultyDeadlineSelect.innerHTML = '<option value="">-- اختر الكلية لتخصيص موعدها --</option>' +
      faculties.map(f => {
        const withKoleya = f.startsWith('كلية') ? f : `كلية ${f}`;
        return `<option value="${escapeHtml(f)}">🏛️ ${escapeHtml(withKoleya)}</option>`;
      }).join('');
    if (faculties.includes(curVal)) {
      dom.facultyDeadlineSelect.value = curVal;
    }
  }

  // 2. بناء جدول مواعيد الكليات المخصصة
  if (dom.facultyDeadlinesTableBody) {
    const defaultDay = appState.deadlineDay || 'الخميس';
    const defaultDate = appState.deadlineDate || '15 أكتوبر 2026';

    dom.facultyDeadlinesTableBody.innerHTML = faculties.map(faculty => {
      const deadline = getFacultyDeadline(faculty);
      const isCustom = deadline.isCustom;
      const dayVal = isCustom ? deadline.day : defaultDay;
      const dateVal = isCustom ? deadline.date : defaultDate;
      const withKoleya = faculty.startsWith('كلية') ? faculty : `كلية ${faculty}`;

      return `
        <tr data-faculty-row="${escapeHtml(faculty)}" style="border-bottom: 1px solid var(--border-color); background: ${isCustom ? 'rgba(254, 243, 199, 0.25)' : 'transparent'};">
          <td style="padding: 0.65rem 0.75rem; font-weight: 800; color: var(--text-main);">
            <div style="display: flex; align-items: center; gap: 0.4rem;">
              <span style="font-size: 1.1rem;">🏛️</span>
              <span>${escapeHtml(withKoleya)}</span>
            </div>
          </td>
          <td style="padding: 0.5rem 0.6rem;">
            <input type="text" class="setting-input faculty-row-day" 
                   value="${escapeHtml(dayVal)}" 
                   placeholder="مثلاً: الأحد"
                   style="width: 100%; min-width: 90px; padding: 0.4rem 0.6rem; font-size: 0.84rem;">
          </td>
          <td style="padding: 0.5rem 0.6rem;">
            <input type="text" class="setting-input faculty-row-date" 
                   value="${escapeHtml(dateVal)}" 
                   placeholder="مثلاً: 18 أكتوبر 2026"
                   style="width: 100%; min-width: 140px; padding: 0.4rem 0.6rem; font-size: 0.84rem;">
          </td>
          <td style="padding: 0.65rem 0.75rem; white-space: nowrap;">
            ${isCustom 
              ? '<span class="status-pill incomplete" style="font-size: 0.75rem; padding: 0.2rem 0.55rem;">🎯 مخصص</span>' 
              : '<span class="status-pill empty" style="font-size: 0.75rem; padding: 0.2rem 0.55rem;">🌐 افتراضي عام</span>'
            }
          </td>
          <td style="padding: 0.5rem 0.6rem; text-align: center; white-space: nowrap;">
            <div style="display: inline-flex; gap: 0.35rem;">
              <button type="button" class="btn btn-primary btn-xs" 
                      onclick="saveSingleRowFacultyDeadline('${escapeHtml(faculty)}')" 
                      title="حفظ موعد هذه الكلية">
                💾 حفظ
              </button>
              ${isCustom ? `
                <button type="button" class="btn btn-outline btn-xs" 
                        onclick="resetSingleFacultyDeadline('${escapeHtml(faculty)}')" 
                        title="إلغاء التخصيص والعودة للموعد العام" 
                        style="color: var(--danger-color);">
                  ↺ استعادة العام
                </button>
              ` : ''}
            </div>
          </td>
        </tr>
      `;
    }).join('');
  }
}

// دالة حفظ موعد كلية محددة من الصف
window.saveSingleRowFacultyDeadline = function(faculty) {
  if (!dom.facultyDeadlinesTableBody) return;
  const row = dom.facultyDeadlinesTableBody.querySelector(`[data-faculty-row="${faculty}"]`);
  if (!row) return;

  const dayInput = row.querySelector('.faculty-row-day');
  const dateInput = row.querySelector('.faculty-row-date');
  const day = dayInput ? dayInput.value.trim() : (appState.deadlineDay || 'الخميس');
  const date = dateInput ? dateInput.value.trim() : (appState.deadlineDate || '15 أكتوبر 2026');

  if (!appState.facultyDeadlines) appState.facultyDeadlines = {};
  appState.facultyDeadlines[faculty] = { day, date };

  db.ref(`settings/facultyDeadlines/${faculty}`).set({ day, date }).then(() => {
    showToast(`تم حفظ موعد (${faculty}) بنجاح: ${day} الموافق ${date}`, 'success');
    logActivity('مواعيد الكليات', `تخصيص موعد ${faculty} إلى: ${day} الموافق ${date}`);
    renderFacultyDeadlinesSettings();
    if (appState.currentStudentId) renderStudentDetailWorkstation();
  }).catch(err => {
    showToast('فشل حفظ موعد الكلية: ' + err.message, 'error');
  });
};

// دالة إلغاء تخصيص موعد كلية واستعادة الموعد العام
window.resetSingleFacultyDeadline = function(faculty) {
  db.ref(`settings/facultyDeadlines/${faculty}`).remove().then(() => {
    if (appState.facultyDeadlines) {
      delete appState.facultyDeadlines[faculty];
    }
    showToast(`تمت استعادة الموعد العام الافتراضي لكلية: ${faculty}`, 'info');
    logActivity('مواعيد الكليات', `استعادة الموعد العام لكلية: ${faculty}`);
    renderFacultyDeadlinesSettings();
    if (appState.currentStudentId) renderStudentDetailWorkstation();
  }).catch(err => {
    showToast('فشل إعادة تعيين موعد الكلية: ' + err.message, 'error');
  });
};

// حفظ موعد كلية من النموذج السريع
if (dom.saveSingleFacultyDeadlineBtn) {
  dom.saveSingleFacultyDeadlineBtn.addEventListener('click', () => {
    const faculty = dom.facultyDeadlineSelect ? dom.facultyDeadlineSelect.value.trim() : '';
    const day = dom.facultyDeadlineDayInput ? dom.facultyDeadlineDayInput.value.trim() : '';
    const date = dom.facultyDeadlineDateInput ? dom.facultyDeadlineDateInput.value.trim() : '';

    if (!faculty) {
      showToast('يرجى اختيار الكلية أولاً لتحديد موعدها', 'warning');
      return;
    }
    if (!day || !date) {
      showToast('يرجى إدخال يوم وتاريخ التسليم', 'warning');
      return;
    }

    if (!appState.facultyDeadlines) appState.facultyDeadlines = {};
    appState.facultyDeadlines[faculty] = { day, date };

    db.ref(`settings/facultyDeadlines/${faculty}`).set({ day, date }).then(() => {
      showToast(`تم تخصيص موعد (${faculty}): ${day} الموافق ${date}`, 'success');
      logActivity('مواعيد الكليات', `تخصيص موعد ${faculty} إلى: ${day} الموافق ${date}`);
      if (dom.facultyDeadlineDayInput) dom.facultyDeadlineDayInput.value = '';
      if (dom.facultyDeadlineDateInput) dom.facultyDeadlineDateInput.value = '';
      renderFacultyDeadlinesSettings();
      if (appState.currentStudentId) renderStudentDetailWorkstation();
    }).catch(err => {
      showToast('فشل حفظ موعد الكلية: ' + err.message, 'error');
    });
  });
}

// زر حفظ جميع مواعيد الكليات في Firebase بنقرة واحدة
if (dom.saveAllFacultyDeadlinesBtn) {
  dom.saveAllFacultyDeadlinesBtn.addEventListener('click', () => {
    if (!dom.facultyDeadlinesTableBody) return;
    const rows = dom.facultyDeadlinesTableBody.querySelectorAll('[data-faculty-row]');
    if (!rows || rows.length === 0) return;

    const updates = {};
    const newFacultyDeadlines = { ...(appState.facultyDeadlines || {}) };

    rows.forEach(row => {
      const faculty = row.dataset.facultyRow;
      const dayInput = row.querySelector('.faculty-row-day');
      const dateInput = row.querySelector('.faculty-row-date');
      const day = dayInput ? dayInput.value.trim() : '';
      const date = dateInput ? dateInput.value.trim() : '';

      if (faculty && (day || date)) {
        updates[`settings/facultyDeadlines/${faculty}`] = { day, date };
        newFacultyDeadlines[faculty] = { day, date };
      }
    });

    db.ref().update(updates).then(() => {
      appState.facultyDeadlines = newFacultyDeadlines;
      showToast('✅ تم حفظ وتحديث جميع مواعيد الكليات بنجاح في النظام', 'success');
      logActivity('مواعيد الكليات', 'تحديث جماعي لمواعيد تسليم كافة الكليات');
      renderFacultyDeadlinesSettings();
      if (appState.currentStudentId) renderStudentDetailWorkstation();
    }).catch(err => {
      showToast('فشل حفظ مواعيد الكليات: ' + err.message, 'error');
    });
  });
}

// تبديل وإعداد قوالب الواتساب
if (dom.tabTemplateStudentBtn && dom.tabTemplateParentBtn) {
  dom.tabTemplateStudentBtn.addEventListener('click', () => {
    dom.tabTemplateStudentBtn.classList.add('active');
    dom.tabTemplateParentBtn.classList.remove('active');
    dom.templateStudentBox.style.display = 'block';
    dom.templateParentBox.style.display = 'none';
  });

  dom.tabTemplateParentBtn.addEventListener('click', () => {
    dom.tabTemplateParentBtn.classList.add('active');
    dom.tabTemplateStudentBtn.classList.remove('active');
    dom.templateStudentBox.style.display = 'none';
    dom.templateParentBox.style.display = 'block';
  });
}

if (dom.saveWaTemplateBtn) {
  dom.saveWaTemplateBtn.addEventListener('click', () => {
    const val = dom.waTemplateInput.value;
    db.ref('settings/whatsappTemplate').set(val).then(() => {
      appState.whatsappTemplate = val;
      showToast('تم حفظ قالب رسالة الطالب بنجاح', 'success');
    });
  });
}

if (dom.saveParentWaTemplateBtn) {
  dom.saveParentWaTemplateBtn.addEventListener('click', () => {
    const val = dom.parentWaTemplateInput.value;
    db.ref('settings/parentWhatsappTemplate').set(val).then(() => {
      appState.parentWhatsappTemplate = val;
      showToast('تم حفظ قالب رسالة ولي الأمر بنجاح', 'success');
    });
  });
}

if (dom.resetStudentWaTemplateBtn) {
  dom.resetStudentWaTemplateBtn.addEventListener('click', () => {
    dom.waTemplateInput.value = defaultWhatsAppTemplate;
    showToast('تمت استعادة قالب الطالب الافتراضي — اضغط حفظ للتأكيد', 'info');
  });
}

if (dom.resetParentWaTemplateBtn) {
  dom.resetParentWaTemplateBtn.addEventListener('click', () => {
    dom.parentWaTemplateInput.value = defaultParentWhatsAppTemplate;
    showToast('تمت استعادة قالب ولي الأمر الافتراضي — اضغط حفظ للتأكيد', 'info');
  });
}

// ==========================================
// استيراد الطلاب من ملفات Excel (كشوف الجامعة)
// ==========================================

// تنظيف أي قيمة مستوردة وضمان عدم فقد الأرقام أو تحولها لصيغة علمية
function sanitizeImportedText(val) {
  if (val === null || val === undefined) return '';
  let str = String(val).trim();
  if (str === 'nan' || str === 'NaN' || str === 'undefined' || str === 'null') return '';
  if (/^[+-]?\d+(\.\d+)?[eE][+-]?\d+$/.test(str)) {
    try {
      const num = Number(str);
      str = BigInt(Math.round(num)).toString();
    } catch (e) {}
  }
  if (/^\d+\.0$/.test(str)) {
    str = str.replace(/\.0$/, '');
  }
  return convertArabicNumeralsToLatin(str).trim();
}

// تطبيع عنوان العمود للمقارنة (توحيد الهمزات والتاء المربوطة والمسافات)
function normalizeImportHeaderKey(text) {
  if (text === null || text === undefined) return '';
  return normalizeArabicForSearch(String(text)).replace(/\s+/g, ' ').trim();
}

// الأعمدة التي لها مقابل في نموذج بيانات التطبيق
const importColumnAliases = {
  name: ['اسم الطالب', 'الاسم الكامل', 'اسم الطالب الكامل', 'الاسم', 'اسم'],
  code: ['كود الطالب', 'الكود', 'كود'],
  nationalId: ['الرقم القومي', 'رقم قومي'],
  phone: ['المحمول', 'رقم المحمول', 'رقم هاتف الطالب', 'هاتف الطالب', 'الهاتف', 'الموبايل', 'تليفون', 'رقم التليفون'],
  parentPhone: ['رقم هاتف ولي الامر', 'هاتف ولي الامر', 'ولي الامر'],
  faculty: ['الكلية', 'المعهد'],
  level: ['الفرقة', 'الفرقة الدراسية', 'السنة الدراسية', 'المستوى'],
  enrollmentStatus: ['حالة القيد', 'القيد'],
  certificateType: ['نوع الشهادة', 'المؤهل الدراسي', 'المؤهل', 'الشهادة'],
  gender: ['النوع', 'نوع الطالب']
};

// الأسماء العربية للحقول داخل تقرير الاستيراد
const importFieldLabels = {
  name: 'اسم الطالب',
  code: 'كود الطالب',
  nationalId: 'الرقم القومي',
  phone: 'هاتف الطالب',
  parentPhone: 'هاتف ولي الأمر',
  faculty: 'الكلية',
  level: 'الفرقة الدراسية',
  enrollmentStatus: 'حالة القيد',
  certificateType: 'نوع الشهادة',
  gender: 'النوع'
};

// إيجاد صف العناوين داخل الكشف (بعض الكشوف بها صفوف فارغة قبل العناوين)
function findImportHeaderRow(rows) {
  const maxScan = Math.min(rows.length, 15);
  let fallback = null;
  for (let r = 0; r < maxScan; r++) {
    const cells = rows[r] || [];
    const keys = cells.map(normalizeImportHeaderKey);
    const hasCode = keys.some(k => k === 'كود الطالب' || k === 'كود' || k === 'الكود');
    const hasName = keys.some(k => k === 'اسم الطالب' || k === 'الاسم الكامل' || k === 'الاسم');
    if (hasCode && hasName) return r;
    if (fallback === null && (hasCode || hasName)) fallback = r;
  }
  return fallback;
}

// تحليل ورقة الكشف: مطابقة الأعمدة ثم استخراج الطلاب
function parseImportSheetRows(rows, options = {}) {
  const fileName = options.fileName || '';
  const forcedFaculty = options.faculty && options.faculty !== 'auto' ? options.faculty : '';
  const forcedLevel = options.level && options.level !== 'auto' ? (normalizeLevelName(options.level) || options.level) : '';

  const headerRowIndex = findImportHeaderRow(rows);
  if (headerRowIndex === null || headerRowIndex === undefined) {
    return { ok: false, error: 'لم يتم العثور على صف عناوين يحتوي على «كود الطالب» و«إسم الطالب» داخل الملف.' };
  }

  const headerCells = (rows[headerRowIndex] || []).map(c => String(c === null || c === undefined ? '' : c).trim());
  const headerKeys = headerCells.map(normalizeImportHeaderKey);
  const usedIndexes = new Set();
  const columnMap = {};

  // المرحلة الأولى: مطابقة تامة لاسم العمود
  Object.keys(importColumnAliases).forEach(field => {
    const aliases = importColumnAliases[field].map(normalizeImportHeaderKey);
    for (let a = 0; a < aliases.length; a++) {
      const target = aliases[a];
      for (let c = 0; c < headerKeys.length; c++) {
        if (usedIndexes.has(c)) continue;
        if (/[a-z]/i.test(headerCells[c])) continue; // تجاهل الأعمدة اللاتينية مثل (EN)
        if (headerKeys[c] === target) {
          columnMap[field] = c;
          usedIndexes.add(c);
          break;
        }
      }
      if (columnMap[field] !== undefined) break;
    }
  });

  // المرحلة الثانية: مطابقة جزئية لما لم يُطابق بعد
  Object.keys(importColumnAliases).forEach(field => {
    if (columnMap[field] !== undefined) return;
    const aliases = importColumnAliases[field].map(normalizeImportHeaderKey);
    for (let c = 0; c < headerKeys.length; c++) {
      if (usedIndexes.has(c)) continue;
      if (/[a-z]/i.test(headerCells[c])) continue;
      const key = headerKeys[c];
      if (!key || key.length < 4) continue;
      if (aliases.some(t => t.length >= 4 && key.includes(t))) {
        columnMap[field] = c;
        usedIndexes.add(c);
        break;
      }
    }
  });

  if (columnMap.name === undefined || columnMap.code === undefined) {
    return { ok: false, error: 'الملف لا يحتوي على عمودي «إسم الطالب» و«كود الطالب» المطلوبين.' };
  }

  const fileFaculty = forcedFaculty || detectFacultyFromText(fileName);
  const fileLevel = forcedLevel || normalizeLevelName(fileName) || defaultStudentLevel;

  const students = [];
  let skippedInvalid = 0;

  for (let r = headerRowIndex + 1; r < rows.length; r++) {
    const row = rows[r] || [];
    const getVal = field => {
      const idx = columnMap[field];
      if (idx === undefined) return '';
      return sanitizeImportedText(row[idx]);
    };

    const name = getVal('name').replace(/\s+/g, ' ').trim();
    const code = getVal('code').replace(/\s+/g, ' ').trim();

    if (!name && !code) continue;

    // استبعاد صفوف الإجماليات أو العناوين المتكررة
    if (!code || !/\d{3,}/.test(code)) {
      if (!name || normalizeImportHeaderKey(name) === 'اسم الطالب') continue;
      skippedInvalid++;
      continue;
    }

    let phone = getVal('phone');
    let parentPhone = getVal('parentPhone');
    if (phone.length === 10 && /^1[0125]\d{8}$/.test(phone)) phone = '0' + phone;
    if (parentPhone.length === 10 && /^1[0125]\d{8}$/.test(parentPhone)) parentPhone = '0' + parentPhone;

    const genderText = normalizeArabicForSearch(getVal('gender'));
    let explicitGender = 'auto';
    if (genderText.includes('ذكر') || genderText === 'male' || genderText === 'm') {
      explicitGender = 'male';
    } else if (genderText.includes('انث') || genderText === 'female' || genderText === 'f') {
      explicitGender = 'female';
    }

    const rowFaculty = getVal('faculty') || fileFaculty;
    const rowLevel = normalizeLevelName(getVal('level')) || fileLevel;

    students.push({
      name,
      code,
      faculty: rowFaculty,
      nationalId: getVal('nationalId').replace(/\D/g, ''),
      gender: explicitGender,
      phone,
      parentPhone,
      level: rowLevel,
      enrollmentStatus: getVal('enrollmentStatus'),
      certificateType: getVal('certificateType')
    });
  }

  const mapped = {};
  Object.keys(columnMap).forEach(field => {
    mapped[field] = headerCells[columnMap[field]];
  });
  const unmapped = headerCells.filter((h, i) => h && !usedIndexes.has(i));

  return {
    ok: true,
    headerRowIndex,
    mapped,
    unmapped,
    faculty: fileFaculty,
    level: fileLevel,
    students,
    skippedInvalid
  };
}

// عرض تقرير تفصيلي بنتيجة الاستيراد داخل نافذة الإعدادات
function renderImportReport(fileReports, totals) {
  const box = document.getElementById('import-report-box');
  if (!box) return;
  const rowsHtml = fileReports.map(r => {
    if (!r.ok) {
      return `<tr><td style="text-align:right; padding:0.35rem;">${escapeHtml(r.file)}</td><td colspan="5" style="padding:0.35rem; color:#b91c1c;">⚠️ ${escapeHtml(r.error || 'تعذر قراءة الملف')}</td></tr>`;
    }
    const mappedText = Object.keys(r.mapped).map(k => importFieldLabels[k] || k).join(' · ');
    const unmappedText = (r.unmapped && r.unmapped.length)
      ? `<br><span style="color:#b45309;">اتجاهل: ${escapeHtml(r.unmapped.join(' · '))}</span>`
      : '';
    return `<tr>
      <td style="text-align:right; padding:0.35rem; font-weight:700;">${escapeHtml(r.file)}</td>
      <td style="text-align:center; padding:0.35rem;">${r.rows}</td>
      <td style="text-align:center; padding:0.35rem; color:#047857; font-weight:700;">${r.added}</td>
      <td style="text-align:center; padding:0.35rem;">${r.dup}</td>
      <td style="text-align:center; padding:0.35rem;">${escapeHtml(r.faculty || '—')}<br><span style="font-size:0.72rem;">${escapeHtml(r.level || '—')}</span></td>
      <td style="padding:0.35rem; font-size:0.72rem;">${escapeHtml(mappedText)}${unmappedText}</td>
    </tr>`;
  }).join('');

  box.innerHTML = `
    <div style="margin-top:1rem; border:1px solid var(--border-color); border-radius:10px; padding:0.75rem; background:var(--bg-hover);">
      <div style="font-weight:800; margin-bottom:0.5rem;">
        📋 تقرير الاستيراد — أُضيف ${totals.addedCount} طالب، مكرر ${totals.duplicateCount}، صفوف غير صالحة ${totals.invalidCount}
      </div>
      <div style="overflow-x:auto;">
        <table style="width:100%; border-collapse:collapse; font-size:0.78rem;">
          <thead>
            <tr>
              <th style="text-align:right; padding:0.35rem;">الملف</th>
              <th style="padding:0.35rem;">صفوف</th>
              <th style="padding:0.35rem;">أُضيف</th>
              <th style="padding:0.35rem;">مكرر</th>
              <th style="padding:0.35rem;">الكلية / الفرقة</th>
              <th style="text-align:right; padding:0.35rem;">الحقول اللي اتسجلت</th>
            </tr>
          </thead>
          <tbody>${rowsHtml}</tbody>
        </table>
      </div>
    </div>
  `;
}

// استيراد الطلاب من ملف Excel
if (dom.excelImportFile) {
  dom.excelImportFile.addEventListener('change', async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const levelChoice = dom.importLevelSelect ? dom.importLevelSelect.value : 'auto';
    const facultyChoice = dom.importFacultySelect ? dom.importFacultySelect.value : 'auto';
    const skipDuplicates = dom.importSkipDuplicates ? dom.importSkipDuplicates.checked : true;

    // فهرس الأكواد والأرقام القومية الموجودة فعلاً لمنع أي تكرار أو مساس بالداتا الحالية
    const existingCodes = new Set();
    const existingNationalIds = new Set();
    Object.values(appState.students || {}).forEach(st => {
      if (!st) return;
      const c = sanitizeImportedText(st.code);
      const n = sanitizeImportedText(st.nationalId).replace(/\D/g, '');
      if (c) existingCodes.add(c);
      if (n) existingNationalIds.add(n);
    });

    const updates = {};
    let addedCount = 0;
    let duplicateCount = 0;
    let invalidCount = 0;
    const fileReports = [];

    const reportBox = document.getElementById('import-report-box');
    if (reportBox) {
      reportBox.innerHTML = '<div style="margin-top:1rem; padding:0.75rem; font-weight:700;">⏳ جاري قراءة الملفات وتحليل الأعمدة...</div>';
    }

    for (let f = 0; f < files.length; f++) {
      const file = files[f];
      try {
        const buffer = await file.arrayBuffer();
        const workbook = XLSX.read(new Uint8Array(buffer), { type: 'array', raw: false, cellText: true });
        const sheet = workbook.Sheets[workbook.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet, { header: 1, defval: '', raw: false, blankrows: false });
        const parsed = parseImportSheetRows(rows, { fileName: file.name, faculty: facultyChoice, level: levelChoice });

        if (!parsed.ok) {
          fileReports.push({ file: file.name, ok: false, error: parsed.error, rows: 0, added: 0, dup: 0 });
          continue;
        }

        let fileAdded = 0;
        let fileDup = 0;
        parsed.students.forEach(st => {
          const codeKey = sanitizeImportedText(st.code);
          const nidKey = sanitizeImportedText(st.nationalId).replace(/\D/g, '');
          const isDuplicate = (codeKey && existingCodes.has(codeKey)) || (nidKey && existingNationalIds.has(nidKey));
          if (skipDuplicates && isDuplicate) {
            fileDup++;
            duplicateCount++;
            return;
          }
          if (codeKey) existingCodes.add(codeKey);
          if (nidKey) existingNationalIds.add(nidKey);

          const newKey = db.ref('students').push().key;
          updates[`students/${newKey}`] = {
            name: st.name,
            code: st.code,
            faculty: st.faculty || '',
            nationalId: st.nationalId || '',
            gender: st.gender || 'auto',
            phone: st.phone || '',
            parentPhone: st.parentPhone || '',
            level: st.level || defaultStudentLevel,
            enrollmentStatus: st.enrollmentStatus || '',
            certificateType: st.certificateType || '',
            received: false,
            files: {},
            createdAt: Date.now()
          };
          fileAdded++;
          addedCount++;
        });

        invalidCount += parsed.skippedInvalid || 0;
        fileReports.push({
          file: file.name,
          ok: true,
          rows: parsed.students.length,
          added: fileAdded,
          dup: fileDup,
          invalid: parsed.skippedInvalid || 0,
          faculty: parsed.faculty,
          level: parsed.level,
          mapped: parsed.mapped,
          unmapped: parsed.unmapped
        });
      } catch (err) {
        fileReports.push({ file: file.name, ok: false, error: err.message, rows: 0, added: 0, dup: 0 });
      }
    }

    renderImportReport(fileReports, { addedCount, duplicateCount, invalidCount });

    if (addedCount === 0) {
      showToast('لم تتم إضافة أي طالب جديد: كل الصفوف إما مكررة أو غير صالحة. راجع تقرير الاستيراد في الأسفل.', 'warning');
      e.target.value = '';
      return;
    }

    // الحفظ على Firebase على دفعات صغيرة لضمان عدم تجاوز حدود التحديث
    const entries = Object.entries(updates);
    const chunkSize = 200;
    let savedCount = 0;
    try {
      for (let i = 0; i < entries.length; i += chunkSize) {
        const chunk = {};
        entries.slice(i, i + chunkSize).forEach(([k, v]) => { chunk[k] = v; });
        await db.ref().update(chunk);
        savedCount += chunkSize;
        if (entries.length > chunkSize) {
          let pl = document.getElementById('import-progress-line');
          if (!pl && reportBox) {
            pl = document.createElement('div');
            pl.id = 'import-progress-line';
            pl.style.cssText = 'margin-top:0.6rem; font-weight:800; color:#b45309;';
            reportBox.appendChild(pl);
          }
          if (pl) {
            const done = Math.min(savedCount, entries.length);
            const pct = Math.round((done / entries.length) * 100);
            pl.textContent = `⏳ جاري الحفظ... ${done} من ${entries.length} (${pct}%)`;
          }
        }
      }
      showToast(`تم استيراد ${addedCount} طالب بنجاح${duplicateCount ? ` (تم تخطي ${duplicateCount} سجل مكرر)` : ''}`, 'success');
      logActivity('استيراد Excel', `استيراد ${addedCount} طالب من ${files.length} ملف — الفرقة: ${levelChoice === 'auto' ? 'تلقائي' : levelChoice}`);
    } catch (err) {
      showToast('تم تحضير البيانات لكن فشل الحفظ على Firebase: ' + err.message, 'error');
    }
    e.target.value = '';
  });
}

// تحميل قالب Excel فارغ
if (dom.downloadExcelTemplateBtn) {
  dom.downloadExcelTemplateBtn.addEventListener('click', () => {
    const templateData = [
      {
        "الاسم الكامل": "أحمد محمد محمود",
        "كود الطالب": "20261001",
        "النوع": "ذكر",
        "الكلية": "طب الأسنان",
        "الرقم القومي": "30101011234567",
        "رقم هاتف الطالب": "01012345678",
        "رقم هاتف ولي الأمر": "01198765432"
      },
      {
        "الاسم الكامل": "مريم حسن عبد الله",
        "كود الطالب": "20261002",
        "النوع": "أنثى",
        "الكلية": "الصيدلة",
        "الرقم القومي": "30202021234568",
        "رقم هاتف الطالب": "01098765432",
        "رقم هاتف ولي الأمر": "01212345678"
      }
    ];
    const ws = XLSX.utils.json_to_sheet(templateData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "الطلاب");
    XLSX.writeFile(wb, "نموذج_استيراد_طلاب_جامعة_اللوتس.xlsx");
    showToast('تم تحميل نموذج Excel التجريبي مع أعمدة النوع والكلية', 'success');
  });
}

// زر فتح مودال إضافة طالب
if (dom.openAddStudentModalBtn) {
  dom.openAddStudentModalBtn.addEventListener('click', () => {
    dom.studentFormId.value = '';
    dom.studentForm.reset();
    if (dom.formStudentGender) dom.formStudentGender.value = 'auto';
    dom.studentModalTitle.textContent = '➕ إضافة طالب جديد';
    closeModal('settings-modal');
    openModal('add-student-modal');
  });
}

// ==========================================
// 10. إعداد التفاعل العام والوضع الداكن
// ==========================================

// التبديل بين الوضع الليلي والنهاري
if (dom.themeToggleBtn) {
  dom.themeToggleBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      localStorage.setItem('theme', 'light');
      dom.themeIcon.textContent = '🌙';
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      localStorage.setItem('theme', 'dark');
      dom.themeIcon.textContent = '☀️';
    }
  });

  // استرجاع الثيم المحفوظ
  const savedTheme = localStorage.getItem('theme');
  if (savedTheme !== 'light') {
    document.documentElement.setAttribute('data-theme', 'dark');
    dom.themeIcon.textContent = '☀️';
  }
}

// التفاعل مع الفلاتر السريعة (Chips)
dom.quickChips.forEach(chip => {
  chip.addEventListener('click', () => {
    dom.quickChips.forEach(c => c.classList.remove('active'));
    chip.classList.add('active');
    appState.statusFilter = chip.dataset.status;
    applyMasterFiltersFromFilterChange();
  });
});

// فلاتر البحث والدروب داون
if (dom.studentSearchInput) {
  dom.studentSearchInput.addEventListener('input', debounce(() => {
    appState.searchQuery = dom.studentSearchInput.value.trim();
    if (dom.searchClearBtn) {
      dom.searchClearBtn.style.display = appState.searchQuery ? 'block' : 'none';
    }
    applyMasterFiltersFromFilterChange();
  }, 25));
}

if (dom.searchClearBtn) {
  dom.searchClearBtn.addEventListener('click', () => {
    dom.studentSearchInput.value = '';
    dom.searchClearBtn.style.display = 'none';
    appState.searchQuery = '';
    applyMasterFiltersFromFilterChange();
    dom.studentSearchInput.focus();
  });
}

if (dom.missingItemFilter) {
  dom.missingItemFilter.addEventListener('change', () => {
    appState.missingItemFilter = dom.missingItemFilter.value;
    applyMasterFiltersFromFilterChange();
  });
}

if (dom.facultyFilter) {
  dom.facultyFilter.addEventListener('change', () => {
    appState.facultyFilter = dom.facultyFilter.value;
    applyMasterFiltersFromFilterChange();
  });
}

if (dom.levelFilter) {
  dom.levelFilter.addEventListener('change', () => {
    appState.levelFilter = dom.levelFilter.value;
    refreshFacultyFilterForLevel();
    if (dom.facultyFilter && appState.facultyFilter !== dom.facultyFilter.value) {
      appState.facultyFilter = dom.facultyFilter.value;
    }
    updateHeaderStatsFromIndex();
    applyMasterFiltersFromFilterChange();
  });
}

if (dom.enrollmentFilter) {
  dom.enrollmentFilter.addEventListener('change', () => {
    appState.enrollmentFilter = dom.enrollmentFilter.value;
    updateHeaderStatsFromIndex();
    applyMasterFiltersFromFilterChange();
  });
}

if (dom.certificateFilter) {
  dom.certificateFilter.addEventListener('change', () => {
    appState.certificateFilter = dom.certificateFilter.value;
    updateHeaderStatsFromIndex();
    applyMasterFiltersFromFilterChange();
  });
}

if (dom.resetFiltersBtn) {
  dom.resetFiltersBtn.addEventListener('click', () => {
    appState.statusFilter = 'all';
    appState.searchQuery = '';
    appState.missingItemFilter = 'all';
    appState.facultyFilter = 'all';
    appState.levelFilter = 'all';
    appState.enrollmentFilter = 'all';
    appState.certificateFilter = 'all';

    dom.quickChips.forEach(c => c.classList.toggle('active', c.dataset.status === 'all'));
    if (dom.studentSearchInput) dom.studentSearchInput.value = '';
    if (dom.searchClearBtn) dom.searchClearBtn.style.display = 'none';
    if (dom.missingItemFilter) dom.missingItemFilter.value = 'all';
    if (dom.facultyFilter) dom.facultyFilter.value = 'all';
    if (dom.levelFilter) dom.levelFilter.value = 'all';
    if (dom.enrollmentFilter) dom.enrollmentFilter.value = 'all';
    if (dom.certificateFilter) dom.certificateFilter.value = 'all';

    updateHeaderStatsFromIndex();
    applyMasterFiltersFromFilterChange();
    showToast('تمت إعادة تعيين كافة الفلاتر', 'info');
  });
}

// نقر كروت الإحصائيات في الهيدر لفلترة سريعة
const headerStatsBinds = [
  { id: 'card-filter-total', status: 'all' },
  { id: 'card-filter-completed', status: 'completed' },
  { id: 'card-filter-incomplete', status: 'incomplete' },
  { id: 'card-filter-not-started', status: 'empty' }
];

headerStatsBinds.forEach(({ id, status }) => {
  const el = document.getElementById(id);
  if (el) {
    el.addEventListener('click', () => {
      appState.statusFilter = status;
      dom.quickChips.forEach(c => c.classList.toggle('active', c.dataset.status === status));
      applyMasterFiltersFromFilterChange();
    });
  }
});

// ==========================================
// 11. مزامنة بيانات Firebase اللحظية (Realtime Listeners)
// ==========================================

function initFirebaseListeners() {
  // 1. مزامنة بنود المستندات المطلوبة
  db.ref('settings/fileItems').on('value', snapshot => {
    const data = snapshot.val();
    if (data) {
      appState.fileItems = Object.entries(data).map(([id, item]) => ({
        id,
        ...item
      })).sort((a, b) => (a.order || 0) - (b.order || 0));
    } else {
      appState.fileItems = [...defaultAppFileItems];
    }
    populateMissingItemsFilter();
    renderSettingsFileItems();
    if (appState.currentStudentId) {
      renderStudentDetailWorkstation();
    }
    rebuildFastSearchIndex();
  });

  // 2. مزامنة موعد التسليم
  db.ref('settings/deadlineDay').on('value', s => {
    if (s.exists()) {
      appState.deadlineDay = s.val();
      if (dom.deadlineDayInput) dom.deadlineDayInput.value = s.val();
    }
  });

  db.ref('settings/deadlineDate').on('value', s => {
    if (s.exists()) {
      appState.deadlineDate = s.val();
      if (dom.deadlineDateInput) dom.deadlineDateInput.value = s.val();
    }
    if (appState.currentStudentId) renderStudentDetailWorkstation();
  });

  // مزامنة مواعيد تسليم الكليات المخصصة
  db.ref('settings/facultyDeadlines').on('value', s => {
    if (s.exists()) {
      appState.facultyDeadlines = s.val() || {};
    } else {
      appState.facultyDeadlines = {};
    }
    renderFacultyDeadlinesSettings();
    if (appState.currentStudentId) {
      renderStudentDetailWorkstation();
    }
  });

  // 3. مزامنة قوالب رسائل الواتساب
  db.ref('settings/whatsappTemplate').on('value', s => {
    if (s.exists()) {
      appState.whatsappTemplate = s.val();
    }
    if (dom.waTemplateInput) dom.waTemplateInput.value = appState.whatsappTemplate;
  });

  db.ref('settings/parentWhatsappTemplate').on('value', s => {
    if (s.exists()) {
      appState.parentWhatsappTemplate = s.val();
    }
    if (dom.parentWaTemplateInput) dom.parentWaTemplateInput.value = appState.parentWhatsappTemplate;
  });

  // 4. مزامنة قاعدة بيانات الطلاب الشاملة (Realtime Students Sync)
  db.ref('students').on('value', snapshot => {
    const rawVal = snapshot.val();
    const students = (rawVal && typeof rawVal === 'object') ? rawVal : {};
    const prevCount = Object.keys(appState.students || {}).length;
    const newCount = Object.keys(students).length;
    appState.students = students;

    // أول تحميل للقائمة من السحابة
    if (!appState._hasRenderedInitialList) {
      appState._hasRenderedInitialList = true;
      rebuildFastSearchIndex();
      if (appState.currentStudentId && appState.students[appState.currentStudentId]) {
        renderStudentDetailWorkstation();
      }
      return;
    }

    // إذا كان التحديث ناتجاً عن حفظ محلي قمنا به للتو، أو لم يطرأ أي إضافة/حذف لطلاب:
    const isRecentLocalSave = appState._lastLocalSaveTime && (Date.now() - appState._lastLocalSaveTime < 5000);
    if (isRecentLocalSave || prevCount === newCount) {
      refreshIndexInMemoryWithoutRebuildingDOM();
    } else {
      // هناك طلاب جدد أضيفوا أو حذفوا من مصدر خارجي: نعيد بناء الفهرس مع الحفاظ التام على مكان التمرير
      rebuildFastSearchIndex({ preserveScroll: true, maintainCount: true, keepSelection: true });
    }

    // إذا كان هناك طالب محدد حالياً، نحدّث بطاقته في مساحة الفحص
    if (appState.currentStudentId && appState.students[appState.currentStudentId]) {
      renderStudentDetailWorkstation();
    }
  }, err => {
    console.error('Firebase read error:', err);
    showToast('حدث خطأ أثناء تحميل بيانات الطلاب: ' + err.message, 'error');
  });
}

// بدء تشغيل النظام عند تحميل الصفحة
document.addEventListener('DOMContentLoaded', () => {
  loadInstantLocalCache();
  populateMissingItemsFilter();
  populateReportsMissingDocsFilter();
  populateReportsEnrollmentFilter();
  populateReportsCertificateFilter();
  populateMasterEnrollmentFilter();
  populateMasterCertificateFilter();
  renderSettingsFileItems();
  initFirebaseListeners();
});

// التنقل السريع بين الطلاب في القائمة باستخدام الأسهم (سهم لأسفل / سهم لأعلى)
document.addEventListener('keydown', (e) => {
  if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName)) return;
  if (!appState.currentStudentId || !appState.filteredList || appState.filteredList.length === 0) return;

  if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
    e.preventDefault();
    const currentIndex = appState.filteredList.findIndex(item => item.id === appState.currentStudentId);
    if (currentIndex === -1) return;

    let targetIndex = currentIndex;
    if (e.key === 'ArrowDown' && currentIndex < appState.filteredList.length - 1) {
      targetIndex = currentIndex + 1;
    } else if (e.key === 'ArrowUp' && currentIndex > 0) {
      targetIndex = currentIndex - 1;
    }

    if (targetIndex !== currentIndex) {
      const targetItem = appState.filteredList[targetIndex];
      if (targetIndex >= appState.renderedCount) {
        renderMoreMasterStudents();
      }
      selectStudent(targetItem.id);
      const el = dom.studentsMasterList?.querySelector(`.student-list-item[data-id="${targetItem.id}"]`);
      if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
  }
});
