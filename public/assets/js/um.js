/* Procuresprint — User Management shared data and helpers (window.UM). Classic script, needs item-ui.js (IMUI) for dialogs and fields.
   Stories: PS-180 profile & lifecycle, PS-127 bulk upload, PS-130 groups, PS-212 Keycloak admin (roles, auth & security, sessions),
   PS-128 delegation & out of office, PS-129 audit. Sample data only; changes made in the prototype are kept in localStorage so the flow can be clicked through. */
{
  const TODAY = '2026-12-02';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const d = iso => { if (!iso) return '—'; const [y, m, dd] = String(iso).slice(0, 10).split('-'); return `${dd} ${MON[+m - 1]} ${y}`; };
  const dt = iso => iso ? `${d(iso)} · ${iso.slice(11, 16)}` : '—';

  /* ---------- sample data ---------- */
  const DEPTS = ['Procurement', 'Sourcing', 'Finance', 'IT', 'IT Operations', 'Marketing', 'Admin', 'Quality', 'Legal'];
  const DESIG = ['Procurement Lead', 'Category Manager', 'Buyer', 'Approver', 'AP Specialist', 'Finance Controller', 'Business User', 'MDM Analyst', 'Quality Lead', 'Legal Counsel', 'IT Administrator'];
  // id, first, last, empId, designation, dept, manager, phone, status, lastLogin, roles, groups, created
  const U0 = [
    ['USR-1001', 'John', 'Doe', 'MSD-00412', 'Procurement Lead', 'Procurement', 'USR-1006', '+91 98450 12345', 'active', '2026-12-02T09:12', ['Procurement Admin', 'Buyer'], ['GRP-01', 'GRP-05'], '2024-04-01'],
    ['USR-1002', 'Ananya', 'Rao', 'MSD-00518', 'Category Manager', 'Sourcing', 'USR-1001', '+91 99001 23456', 'active', '2026-12-02T08:40', ['Sourcing Manager'], ['GRP-02'], '2024-06-17'],
    ['USR-1003', 'Rohan', 'Shah', 'MSD-00733', 'Buyer', 'Procurement', 'USR-1001', '+91 98860 34567', 'active', '2026-12-01T17:05', ['Buyer'], ['GRP-01'], '2025-01-06'],
    ['USR-1004', 'Meera', 'Iyer', 'MSD-00291', 'Approver', 'IT Operations', 'USR-1011', '+91 97400 45678', 'active', '2026-12-01T11:22', ['Approver'], ['GRP-04'], '2023-11-20'],
    ['USR-1005', 'Priya', 'Nair', 'MSD-00655', 'MDM Analyst', 'Procurement', 'USR-1001', '+91 96110 56789', 'active', '2026-11-30T16:48', ['MDM Analyst'], ['GRP-06'], '2024-09-02'],
    ['USR-1006', 'Vikram', 'Sen', 'MSD-00104', 'Finance Controller', 'Finance', '', '+91 98440 67890', 'active', '2026-11-28T10:03', ['Finance Approver', 'Approver'], ['GRP-03', 'GRP-04'], '2023-04-03'],
    ['USR-1007', 'Neha', 'Patel', 'MSD-00921', 'Business User', 'Marketing', 'USR-1009', '+91 90080 78901', 'inactive', '', ['Requester'], ['GRP-07'], '2026-11-29'],
    ['USR-1008', 'Amit', 'Das', 'MSD-00577', 'Business User', 'Admin', 'USR-1004', '+91 99860 89012', 'suspended', '2026-11-10T09:41', ['Requester'], ['GRP-07'], '2025-03-12'],
    ['USR-1009', 'Sara', 'Khan', 'MSD-00388', 'Category Manager', 'Marketing', 'USR-1002', '+91 98800 90123', 'active', '2026-12-02T07:58', ['Sourcing Manager', 'Approver'], ['GRP-02', 'GRP-04'], '2024-02-14'],
    ['USR-1010', 'Karthik', 'Menon', 'MSD-00810', 'AP Specialist', 'Finance', 'USR-1006', '+91 97310 01234', 'active', '2026-11-27T14:30', ['AP Specialist'], ['GRP-03'], '2025-05-19'],
    ['USR-1011', 'Deepa', 'Krishnan', 'MSD-00150', 'IT Administrator', 'IT', '', '+91 98450 11223', 'active', '2026-12-02T08:05', ['System Administrator'], ['GRP-08'], '2023-01-09'],
    ['USR-1012', 'Farhan', 'Ali', 'MSD-00966', 'Quality Lead', 'Quality', 'USR-1001', '+91 90190 22334', 'active', '2026-11-26T12:12', ['Reviewer'], ['GRP-06'], '2025-08-25'],
    ['USR-1013', 'Lakshmi', 'Pillai', 'MSD-00702', 'Legal Counsel', 'Legal', 'USR-1006', '+91 99450 33445', 'suspended', '2026-10-31T18:20', ['Contract Reviewer'], ['GRP-09'], '2024-12-01'],
    ['USR-1014', 'Arjun', 'Bose', 'MSD-00984', 'Buyer', 'Procurement', 'USR-1001', '+91 96200 44556', 'inactive', '', ['Buyer'], ['GRP-01'], '2026-12-01'],
  ];
  const USERS = U0.map(([id, first, last, empId, desig, dept, mgr, phone, status, last_, roles, groups, created]) => ({
    id, first, last, name: `${first} ${last}`, email: `${first}.${last}@mindsprint.com`.toLowerCase(), empId, desig, dept, mgr, phone, status, lastLogin: last_, roles, groups, created,
    mfa: !['USR-1007', 'USR-1014'].includes(id), company: id === 'USR-1009' ? 'Corporate Services · IN02' : 'Mindsprint Digital · IN01',
  }));

  // out of office: Scheduled · Active · Completed · Cancelled (PS-128 story 6)
  const OOO = [
    { id: 'OOO-031', user: 'USR-1006', start: '2026-11-30', end: '2026-12-06', msg: 'At the CFO offsite. Approvals go to Karthik Menon.', alt: 'USR-1010', route: 'Delegate', deleg: 'DLG-0042', status: 'active' },
    { id: 'OOO-034', user: 'USR-1001', start: '2026-12-22', end: '2027-01-02', msg: 'On leave for the holidays. For urgent purchase approvals contact Rohan Shah.', alt: 'USR-1003', route: 'Delegate', deleg: 'DLG-0045', status: 'scheduled' },
    { id: 'OOO-027', user: 'USR-1001', start: '2026-10-20', end: '2026-10-24', msg: 'Travelling for supplier visits.', alt: 'USR-1003', route: 'Delegate', deleg: 'DLG-0038', status: 'completed' },
    { id: 'OOO-029', user: 'USR-1004', start: '2026-11-14', end: '2026-11-15', msg: 'Personal leave.', alt: 'USR-1006', route: 'Manager', deleg: '', status: 'cancelled' },
  ];

  // delegations: Scheduled · Active · Expired · Cancelled (PS-128)
  const TYPES = ['PR Approvals', 'RFx Approvals', 'PO Approvals', 'Contract Approvals', 'Supplier Onboarding Approvals', 'Invoice Approvals', 'Item Master Approvals'];
  const DELEG = [
    { id: 'DLG-0042', from: 'USR-1006', to: 'USR-1010', types: ['PR Approvals', 'PO Approvals', 'Invoice Approvals'], start: '2026-11-30', end: '2026-12-06', reason: 'CFO offsite', status: 'active', by: 'USR-1006', created: '2026-11-25' },
    { id: 'DLG-0045', from: 'USR-1001', to: 'USR-1003', types: ['PR Approvals', 'PO Approvals'], start: '2026-12-22', end: '2027-01-02', reason: 'Annual leave', status: 'scheduled', by: 'USR-1001', created: '2026-12-01' },
    { id: 'DLG-0044', from: 'USR-1002', to: 'USR-1009', types: ['RFx Approvals', 'Contract Approvals'], start: '2026-12-08', end: '2026-12-12', reason: 'Training programme', status: 'scheduled', by: 'USR-1011', created: '2026-11-29' },
    { id: 'DLG-0040', from: 'USR-1004', to: 'USR-1006', types: ['All eligible approvals'], start: '2026-11-18', end: '2026-12-15', reason: 'Medical leave', status: 'active', by: 'USR-1011', created: '2026-11-17' },
    { id: 'DLG-0038', from: 'USR-1001', to: 'USR-1003', types: ['PR Approvals'], start: '2026-10-20', end: '2026-10-24', reason: 'Supplier visits', status: 'expired', by: 'USR-1001', created: '2026-10-15' },
    { id: 'DLG-0036', from: 'USR-1009', to: 'USR-1002', types: ['Supplier Onboarding Approvals'], start: '2026-10-01', end: '2026-10-10', reason: 'Conference travel', status: 'expired', by: 'USR-1009', created: '2026-09-26' },
    { id: 'DLG-0041', from: 'USR-1012', to: 'USR-1005', types: ['Item Master Approvals'], start: '2026-11-20', end: '2026-11-27', reason: 'Plant audit', status: 'cancelled', by: 'USR-1012', created: '2026-11-19' },
  ];

  // groups (PS-130)
  const GROUPS = [
    { id: 'GRP-01', name: 'Procurement Team · IN01', desc: 'Buyers and leads who raise and convert purchase requests.', dept: 'Procurement', parent: '', roles: ['Buyer'], status: 'active', updated: '2026-11-28' },
    { id: 'GRP-02', name: 'Category Managers', desc: 'Own sourcing events and supplier strategy per category.', dept: 'Sourcing', parent: '', roles: ['Sourcing Manager'], status: 'active', updated: '2026-11-21' },
    { id: 'GRP-03', name: 'Finance Approvers', desc: 'Approve POs and invoices above the finance threshold.', dept: 'Finance', parent: '', roles: ['Finance Approver'], status: 'active', updated: '2026-11-12' },
    { id: 'GRP-04', name: 'Approval Committee L2', desc: 'Second-level approvers across PR, PO and contracts.', dept: 'Cross-functional', parent: 'GRP-03', roles: ['Approver'], status: 'active', updated: '2026-11-30' },
    { id: 'GRP-05', name: 'Procurement Admins', desc: 'Configure procurement workflows and master data.', dept: 'Procurement', parent: 'GRP-01', roles: ['Procurement Admin'], status: 'active', updated: '2026-10-04' },
    { id: 'GRP-06', name: 'Item Master Reviewers', desc: 'MDM analysts and quality reviewers for item requests.', dept: 'Procurement', parent: '', roles: ['MDM Analyst', 'Reviewer'], status: 'active', updated: '2026-11-27' },
    { id: 'GRP-07', name: 'Business Requesters', desc: 'Employees who raise purchase requests.', dept: 'All', parent: '', roles: ['Requester'], status: 'active', updated: '2026-11-29' },
    { id: 'GRP-08', name: 'IT Administrators', desc: 'Manage identity, security policies and integrations.', dept: 'IT', parent: '', roles: ['System Administrator'], status: 'active', updated: '2026-09-15' },
    { id: 'GRP-09', name: 'Legal Review', desc: 'Review contract clauses and deviations.', dept: 'Legal', parent: '', roles: ['Contract Reviewer'], status: 'active', updated: '2026-08-02' },
    { id: 'GRP-10', name: 'Sourcing Pilot 2025', desc: 'Pilot group for reverse auctions. No longer used.', dept: 'Sourcing', parent: 'GRP-02', roles: ['Sourcing Manager'], status: 'inactive', updated: '2026-03-31' },
  ];

  // roles and permissions (PS-212). Permission levels per module: V view · C create · E edit · A approve · M manage/configure
  const MODS = ['Purchase Request', 'E-Catalog', 'RFx & Sourcing', 'Contracts', 'Supplier Management', 'Invoicing', 'Item Master', 'Reports & Analytics', 'User Management', 'Administration'];
  const ACTS = [['V', 'View'], ['C', 'Create'], ['E', 'Edit'], ['A', 'Approve'], ['M', 'Configure']];
  const ROLES = [
    { id: 'ROL-01', name: 'System Administrator', desc: 'Full access to administration, identity and security settings.', type: 'System', priv: true, perms: Object.fromEntries(MODS.map(m => [m, 'VCEAM'])) },
    { id: 'ROL-02', name: 'Procurement Admin', desc: 'Configures procurement modules and master data. No identity settings.', type: 'System', priv: true, perms: { 'Purchase Request': 'VCEAM', 'E-Catalog': 'VCEAM', 'RFx & Sourcing': 'VCEM', Contracts: 'VCE', 'Supplier Management': 'VCEM', Invoicing: 'V', 'Item Master': 'VCEAM', 'Reports & Analytics': 'VM', 'User Management': 'V', Administration: 'VE' } },
    { id: 'ROL-03', name: 'Buyer', desc: 'Raises PRs, converts to POs and runs simple sourcing events.', type: 'System', perms: { 'Purchase Request': 'VCE', 'E-Catalog': 'VC', 'RFx & Sourcing': 'VCE', Contracts: 'V', 'Supplier Management': 'V', Invoicing: 'V', 'Item Master': 'VC', 'Reports & Analytics': 'V' } },
    { id: 'ROL-04', name: 'Sourcing Manager', desc: 'Owns RFx events, evaluation and award recommendations.', type: 'Custom', perms: { 'Purchase Request': 'V', 'E-Catalog': 'VCE', 'RFx & Sourcing': 'VCEA', Contracts: 'VC', 'Supplier Management': 'VCE', 'Reports & Analytics': 'V', 'Item Master': 'V' } },
    { id: 'ROL-05', name: 'Approver', desc: 'Approves documents routed to them by the approval matrix.', type: 'System', perms: { 'Purchase Request': 'VA', 'RFx & Sourcing': 'VA', Contracts: 'VA', 'Supplier Management': 'VA', Invoicing: 'VA' } },
    { id: 'ROL-06', name: 'Finance Approver', desc: 'Approves POs and invoices above the finance threshold.', type: 'Custom', perms: { 'Purchase Request': 'V', Contracts: 'V', Invoicing: 'VEA', 'Reports & Analytics': 'V', 'Item Master': 'VA' } },
    { id: 'ROL-07', name: 'AP Specialist', desc: 'Processes and matches supplier invoices.', type: 'Custom', perms: { Invoicing: 'VCE', 'Supplier Management': 'V', 'Reports & Analytics': 'V' } },
    { id: 'ROL-08', name: 'MDM Analyst', desc: 'Reviews and completes item master requests.', type: 'Custom', perms: { 'Item Master': 'VCEA', 'Supplier Management': 'V' } },
    { id: 'ROL-09', name: 'Reviewer', desc: 'Quality review step for item requests.', type: 'Custom', perms: { 'Item Master': 'VA' } },
    { id: 'ROL-10', name: 'Requester', desc: 'Raises purchase and item requests for their department.', type: 'System', perms: { 'Purchase Request': 'VC', 'E-Catalog': 'V', 'Item Master': 'VC' } },
    { id: 'ROL-11', name: 'Contract Reviewer', desc: 'Reviews contract drafts and clause deviations.', type: 'Custom', perms: { Contracts: 'VEA' } },
  ];

  // sessions (PS-212 FR4). Revoking is an admin action and is audited.
  const SESS = [
    ['SES-9f21', 'USR-1001', 'Chrome 131 · Windows 11', '10.20.14.22', 'Bengaluru, IN', '2026-12-02T09:12', '2026-12-02T12:38', 'SSO · Azure AD', 'web'],
    ['SES-9f1c', 'USR-1001', 'Safari · iPhone 15', '49.205.88.10', 'Bengaluru, IN', '2026-12-01T21:04', '2026-12-02T07:51', 'SSO · Azure AD + MFA', 'mobile'],
    ['SES-9f0a', 'USR-1002', 'Edge 131 · Windows 11', '10.20.16.40', 'Bengaluru, IN', '2026-12-02T08:40', '2026-12-02T12:31', 'SSO · Azure AD', 'web'],
    ['SES-9ef3', 'USR-1009', 'Chrome 131 · macOS 15', '10.32.4.19', 'Chennai, IN', '2026-12-02T07:58', '2026-12-02T12:20', 'SSO · Azure AD', 'web'],
    ['SES-9ee8', 'USR-1011', 'Firefox 133 · Ubuntu', '10.20.2.5', 'Bengaluru, IN', '2026-12-02T08:05', '2026-12-02T12:40', 'Password + MFA', 'web'],
    ['SES-9ed1', 'USR-1003', 'Chrome 131 · Windows 10', '10.20.14.87', 'Bengaluru, IN', '2026-12-01T17:05', '2026-12-01T19:12', 'SSO · Azure AD', 'web'],
    ['SES-9ec0', 'USR-1004', 'Chrome 130 · Windows 11', '103.21.58.7', 'Pune, IN', '2026-12-01T11:22', '2026-12-01T11:40', 'SSO · Azure AD', 'web'],
    ['SES-9eb2', 'USR-1005', 'Chrome 131 · Windows 11', '185.199.110.4', 'Frankfurt, DE', '2026-11-30T16:48', '2026-12-02T11:02', 'Password', 'web'],
  ].map(([id, user, device, ip, loc, start, last, method, kind]) => ({ id, user, device, ip, loc, start, last, method, kind, flag: loc.endsWith('DE') ? 'New location' : '' }));

  // audit (PS-129): user, role, group, permission, delegation, OOO, session and settings changes with before / after
  const AUDIT = [
    ['2026-12-02T12:05', 'USR-1011', 'Session revoked', 'Session', 'USR-1013', 'Session SES-9e70', 'Active', 'Revoked', 'Portal', 'Account suspended'],
    ['2026-12-02T11:42', 'USR-1011', 'Role assigned', 'User', 'USR-1009', 'Roles', 'Sourcing Manager', 'Sourcing Manager, Approver', 'Portal', 'Cover for L2 approvals'],
    ['2026-12-02T10:15', 'System', 'Bulk upload', 'User', 'USR-1014', 'Account', '—', 'Created · Inactive', 'Bulk upload BU-0012', ''],
    ['2026-12-01T18:30', 'USR-1001', 'Delegation created', 'Delegation', 'DLG-0045', 'Delegate', '—', 'Rohan Shah · 22 Dec – 2 Jan', 'Portal', 'Annual leave'],
    ['2026-12-01T18:28', 'USR-1001', 'Out of office scheduled', 'User', 'USR-1001', 'Out of office', 'Off', '22 Dec – 2 Jan', 'Portal', ''],
    ['2026-12-01T09:00', 'System', 'Delegation activated', 'Delegation', 'DLG-0042', 'Status', 'Scheduled', 'Active', 'Scheduler', ''],
    ['2026-11-30T16:20', 'USR-1011', 'Group membership changed', 'Group', 'GRP-04', 'Members', '4 members', '5 members · + Sara Khan', 'Portal', ''],
    ['2026-11-30T09:14', 'USR-1011', 'Account suspended', 'User', 'USR-1013', 'Account status', 'Active', 'Suspended', 'Portal', 'Pending HR investigation'],
    ['2026-11-28T14:02', 'USR-1011', 'Permission changed', 'Role', 'ROL-04', 'Contracts', 'View', 'View, Create', 'Portal', 'Category managers draft contracts'],
    ['2026-11-28T11:47', 'USR-1001', 'Profile updated', 'User', 'USR-1003', 'Phone number', '+91 98860 30000', '+91 98860 34567', 'Portal', ''],
    ['2026-11-27T19:00', 'Keycloak sync', 'Sync failed', 'User', 'USR-1012', 'Group assignment', 'Item Master Reviewers', '—', 'Keycloak', 'Group not found in realm · retried 09:00, succeeded'],
    ['2026-11-26T10:33', 'USR-1011', 'Security setting changed', 'Settings', 'Password policy', 'Minimum length', '10', '12', 'Portal', 'ISO audit finding'],
    ['2026-11-21T15:10', 'USR-1011', 'Group updated', 'Group', 'GRP-02', 'Description', 'Sourcing leads', 'Own sourcing events and supplier strategy per category.', 'Portal', ''],
    ['2026-11-10T09:45', 'System', 'Account locked', 'User', 'USR-1008', 'Account status', 'Active', 'Suspended', 'Keycloak', '5 failed sign-ins'],
  ].map(([at, actor, action, type, target, field, before, after, via, reason], i) => ({ id: 'AUD-' + (5310 - i), at, actor, action, type, target, field, before, after, via, reason }));

  // bulk upload history (PS-127)
  const UPLOADS = [
    { id: 'BU-0012', file: 'new-joiners-dec-wk1.xlsx', by: 'USR-1011', at: '2026-12-02T10:12', total: 48, ok: 41, failed: 5, dup: 2, status: 'partial' },
    { id: 'BU-0011', file: 'finance-reorg.csv', by: 'USR-1011', at: '2026-11-24T15:40', total: 12, ok: 12, failed: 0, dup: 0, status: 'done' },
    { id: 'BU-0010', file: 'chennai-plant-users.xlsx', by: 'USR-1001', at: '2026-11-18T11:05', total: 86, ok: 0, failed: 86, dup: 0, status: 'failed' },
    { id: 'BU-0009', file: 'chennai-plant-users-v2.xlsx', by: 'USR-1001', at: '2026-11-18T12:30', total: 86, ok: 83, failed: 1, dup: 2, status: 'partial' },
    { id: 'BU-0008', file: 'q3-contractors.csv', by: 'USR-1011', at: '2026-10-02T09:50', total: 20, ok: 20, failed: 0, dup: 0, status: 'done' },
  ];

  /* ---------- session store so the prototype remembers clicks ---------- */
  const KEY = 'um-v1:';
  const load = (k, seed) => { try { const v = localStorage.getItem(KEY + k); return v ? JSON.parse(v) : seed; } catch { return seed; } };
  const save = (k, v) => { try { localStorage.setItem(KEY + k, JSON.stringify(v)); } catch { /* storage unavailable */ } };
  const reset = () => { try { Object.keys(localStorage).filter(k => k.startsWith(KEY)).forEach(k => localStorage.removeItem(k)); } catch { /* ignore */ } };
  const db = { users: load('users', USERS), ooo: load('ooo', OOO), deleg: load('deleg', DELEG), groups: load('groups', GROUPS), roles: load('roles', ROLES), sess: load('sess', SESS), audit: load('audit', AUDIT), uploads: load('uploads', UPLOADS) };
  const persist = k => save(k, db[k]);
  const log = (action, type, target, field, before, after, reason = '') => { db.audit.unshift({ id: 'AUD-' + (5311 + db.audit.length), at: `${TODAY}T${new Date().toTimeString().slice(0, 5)}`, actor: 'USR-1011', action, type, target, field, before, after, via: 'Portal', reason }); persist('audit'); };

  /* ---------- lookups and chips ---------- */
  const user = id => db.users.find(u => u.id === id);
  const name = id => user(id)?.name || id || '—';
  const group = id => db.groups.find(g => g.id === id);
  const members = gid => db.users.filter(u => u.groups.includes(gid));
  const oooOf = uid => db.ooo.filter(o => o.user === uid);
  const oooNow = uid => db.ooo.find(o => o.user === uid && o.status === 'active');
  const chip = (tone, label, icon) => `<span class="ps-chip${tone ? ' ps-chip--' + tone : ''}">${icon ? `<span class="ms" aria-hidden="true">${icon}</span>` : ''}${esc(label)}</span>`;
  const ST = { active: ['success', 'Active'], suspended: ['danger', 'Suspended'], inactive: ['', 'Inactive'] };
  const DST = { active: ['success', 'Active'], scheduled: ['info', 'Scheduled'], expired: ['', 'Expired'], cancelled: ['', 'Cancelled'], completed: ['', 'Completed'] };
  const GST = { active: ['success', 'Active'], inactive: ['', 'Inactive'] };
  const UST = { done: ['success', 'Completed'], partial: ['warning', 'Completed with errors'], failed: ['danger', 'Failed'] };
  const status = (map, s) => chip(...(map[s] || ['', s]));
  const initials = n => n.split(' ').map(x => x[0]).slice(0, 2).join('');
  const avatar = (u, lg) => `<span class="ps-avatar${lg ? ' ps-avatar--lg' : ''}" aria-hidden="true">${esc(initials(u.name))}</span>`;
  const lastLogin = u => u.lastLogin ? dt(u.lastLogin) : 'Never signed in';
  const ago = iso => { if (!iso) return 'Never'; const mins = Math.round((new Date(`${TODAY}T12:45`) - new Date(iso)) / 6e4); return mins < 60 ? `${Math.max(1, mins)} min ago` : mins < 1440 ? `${Math.round(mins / 60)} h ago` : `${Math.round(mins / 1440)} d ago`; };

  /* lifecycle (PS-180 §B): Inactive → Activate → Active · Active → Suspend → Suspended · Suspended → Reactivate → Active */
  const LIFE = {
    inactive: { act: 'Activate', to: 'active', icon: 'check_circle', text: u => `${u.name} will be able to sign in to Procuresprint with their current roles and groups. Keycloak is updated straight away.` },
    active: { act: 'Suspend', to: 'suspended', icon: 'block', danger: true, text: u => `${u.name} is signed out of all sessions and can no longer sign in. Roles, groups and open approvals stay as they are. Approvals assigned to them will wait until you reactivate them or reassign them.` },
    suspended: { act: 'Reactivate', to: 'active', icon: 'restart_alt', text: u => `${u.name} can sign in again with the roles and permissions they had before. Nothing about their access changes.` },
  };
  const lifecycle = async (u, done) => {
    const L = LIFE[u.status]; if (!L) return;
    const r = await IMUI.confirm({ title: `${L.act} ${u.name}?`, text: L.text(u), confirm: L.act, danger: L.danger, icon: L.icon, keep: 'Cancel', comment: { label: 'Reason', required: !!L.danger } });
    if (!r.ok) return;
    const before = ST[u.status][1]; u.status = L.to; persist('users');
    if (L.to === 'suspended') { db.sess = db.sess.filter(s => s.user !== u.id); persist('sess'); }
    log(`Account ${L.act === 'Suspend' ? 'suspended' : L.act === 'Activate' ? 'activated' : 'reactivated'}`, 'User', u.id, 'Account status', before, ST[u.status][1], r.comment);
    PS.toast(`${u.name} is now ${ST[u.status][1].toLowerCase()}.${L.to === 'suspended' ? ' Their sessions were ended.' : ''}`);
    done && done();
  };

  /* small builders shared by the custom pages */
  const sec = (id, title, sub, body, act = '') => `<section class="ps-section" aria-labelledby="${id}"><div class="ps-section__head"><div><h2 class="ps-section__title" id="${id}">${title}</h2>${sub ? `<p class="ps-section__sub">${sub}</p>` : ''}</div>${act}</div><div class="ps-section__body">${body}</div></section>`;
  const tbl = (cap, head, rows, id = '') => `<div class="ps-table-scroll"><table class="ps-table ps-table--stack"${id ? ` id="${id}"` : ''}><caption class="sr-only">${esc(cap)}</caption><thead><tr>${head.map(h => `<th>${esc(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r => `<tr>${r.map((c, i) => `<td data-l="${esc(head[i])}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const sel = (id, list, cur, attrs = '') => `<select class="ps-select" id="${id}" ${attrs}>${list.map(x => { const [v, l] = Array.isArray(x) ? x : [x, x]; return `<option value="${esc(v)}"${v === cur ? ' selected' : ''}>${esc(l)}</option>`; }).join('')}</select>`;
  const sw = (id, label, on, help) => `<div class="ps-field"><span class="ps-field__label" id="${id}-l">${esc(label)}</span><label class="ps-switch"><input type="checkbox" role="switch" id="${id}" aria-labelledby="${id}-l"${on ? ' checked' : ''}><span>${on ? 'On' : 'Off'}</span></label>${help ? `<span class="ps-field__help">${esc(help)}</span>` : ''}</div>`;
  const pagehead = (title, meta, back = ['administration.html', 'Administration'], actions = '') => `<div class="ps-pagehead"><div class="ps-pagehead__text"><a class="ps-back" href="${back[0]}"><span class="ms" aria-hidden="true">arrow_back</span>${esc(back[1])}</a><h1 class="t-headline">${title}</h1>${meta ? `<p class="ps-pagehead__meta">${meta}</p>` : ''}</div>${actions ? `<div class="ps-pagehead__actions" role="group" aria-label="Page actions">${actions}</div>` : ''}</div>`;
  /* sub navigation shared by every User Management page (PS-212 admin navigation) */
  const SUB = [['users', 'Users', 'users.html'], ['groups', 'User Groups', 'user-groups.html'], ['roles', 'Roles & Permissions', 'roles.html'], ['security', 'Authentication & Security', 'user-security.html'], ['sessions', 'Sessions', 'user-sessions.html'], ['delegations', 'Delegations', 'delegations.html'], ['audit', 'Audit Log', 'user-audit.html']];
  const subnav = cur => SUB.map(([id, label, href]) => ({ label, href, current: id === cur }));
  const subnavHtml = cur => `<nav class="ps-switch um-subnav" aria-label="User Management">${SUB.map(([id, label, href]) => `<a href="${href}"${id === cur ? ' aria-current="page"' : ''}>${esc(label)}</a>`).join('')}</nav>`;
  document.addEventListener('change', e => { if (e.target.matches('.ps-switch input[role="switch"]')) e.target.nextElementSibling.textContent = e.target.checked ? 'On' : 'Off'; });

  window.UM = { TODAY, esc, d, dt, ago, db, persist, log, reset, user, name, group, members, oooOf, oooNow, chip, status, ST, DST, GST, UST, avatar, lastLogin, LIFE, lifecycle, sec, tbl, sel, sw, pagehead, subnav, subnavHtml, DEPTS, DESIG, TYPES, MODS, ACTS };
}
