import { Store } from './store';
import { initials, type AuthModule } from '../modules/auth';
import { userMessage } from '../shared/application';
import { canOpenPage, canPickBranch, ROLE_LABELS, type BranchFilter, type Role } from '../shared/domain';
import type { FieldEvent, ModalSpec, Toast, ToastTone } from './types';

/**
 * UI state only: the current page, which document each page shows, list filters, open menus,
 * the modal and the toast. Every business value comes from the API through the module containers.
 */
const initialState = {
  page: 'dashboard',
  branchOpen: false,
  roleMenuOpen: false,
  notifOpen: false,
  modal: null as ModalSpec | null,
  modalNote: '',
  toast: null as Toast | null,
  // login
  loginBusy: false,
  loginEmail: '',
  loginPassVal: '',
  loginShowPass: false,
  loginRemember: true,
  loginErr: '',
  // master data
  custQuery: '',
  custType: 'all',
  custSelected: '',
  custInvOpen: null as string | null,
  supQuery: '',
  supSelected: '',
  coaQuery: '',
  coaType: 'all',
  // inventory
  invQuery: '',
  invCat: 'all',
  detailItem: null as string | null,
  /** Page the item edit form was opened from, and returns to. */
  itemEditFrom: 'item_detail' as 'item_detail' | 'inventory',
  mutaItem: null as string | null,
  mutQuery: '',
  mutType: 'all',
  opnQuery: '',
  opnStatus: 'all',
  opnSelected: '',
  opnBranch: '',
  opnNote: '',
  opnCount: {} as Record<string, string>,
  scrapQuery: '',
  scrapStatus: 'all',
  scrapSelected: null as string | null,
  // purchasing
  poQuery: '',
  poStatus: 'all',
  poSelected: '',
  grnQuery: '',
  grnStatus: 'all',
  grnSelected: '',
  grnNewPo: '',
  apQuery: '',
  apStatus: 'all',
  apSelected: '',
  apSup: '',
  settleApFor: null as string | null,
  // sales
  qtQuery: '',
  qtStatus: 'all',
  qtSelected: '',
  /** Revision shown on the detail page; null = latest. */
  qtRev: null as number | null,
  /** Code being edited on the quotation form; '' = new quotation. */
  qtEdit: '',
  soQuery: '',
  soStatus: 'all',
  soSelected: '',
  doQuery: '',
  doStatus: 'all',
  doSelected: '',
  doSo: '',
  doDriver: '',
  doPlate: '',
  doExped: 'Internal Fleet',
  doNote: '',
  doPrint: null as string | null,
  arQuery: '',
  arStatus: 'all',
  arSelected: '',
  invDo: '',
  invPrint: null as string | null,
  /** Quotation print preview: code + revision (null = latest). */
  qtPrint: null as { code: string; rev: number | null } | null,
  settleFor: null as string | null,
  // accounting
  jeQuery: '',
  jeStatus: 'all',
  jeSelected: '',
  reportPeriod: '' as string,
  pnlCompare: 'mom' as 'mom' | 'yoy',
  asetQuery: '',
  asetCat: 'all',
  asetSelected: '',
  asetSchedView: 'tahun',
  asetEditCode: '' as string,
  cnQuery: '',
  cnTypeFilter: 'all',
  cnSelected: '',
  cnEditCode: '' as string,
  // settings
  userRole: 'all',
  userQuery: '',
  userEditId: '' as string,
};

export type State = typeof initialState;

const NAV: { label?: string; items: { label: string; page: string }[] }[] = [
  {
    items: [
      { label: 'Dashboard', page: 'dashboard' },
      { label: 'Perlu Tindakan', page: 'perlu' },
    ],
  },
  {
    label: 'Master data',
    items: [
      { label: 'Customer', page: 'customer' },
      { label: 'Supplier', page: 'supplier' },
      { label: 'Inventory', page: 'inventory' },
      { label: 'Kategori Item', page: 'kategori_item' },
      { label: 'COA', page: 'coa' },
      { label: 'Import Data', page: 'import' },
    ],
  },
  {
    label: 'Pembelian',
    items: [
      { label: 'Purchase Order', page: 'po' },
      { label: 'Goods Receipt Note', page: 'grn' },
      { label: 'Account Payable', page: 'ap' },
    ],
  },
  {
    label: 'Inventori',
    items: [
      { label: 'Mutasi Stok', page: 'mutasi' },
      { label: 'Scrap', page: 'scrap' },
      { label: 'Stock Opname', page: 'opname' },
    ],
  },
  {
    label: 'Penjualan',
    items: [
      { label: 'Quotation', page: 'qt' },
      { label: 'Sales Order', page: 'so' },
      { label: 'Delivery Order', page: 'do' },
      { label: 'Invoice / AR', page: 'ar' },
    ],
  },
  {
    label: 'Akuntansi',
    items: [
      { label: 'Jurnal Entry', page: 'jurnal' },
      { label: 'Trial Balance', page: 'trial' },
      { label: 'Laporan P&L', page: 'pnl' },
      { label: 'Balance Sheet', page: 'balance' },
    ],
  },
  { label: 'Nota kredit', items: [{ label: 'Nota Kredit', page: 'cn' }] },
  { label: 'Aset tetap', items: [{ label: 'Aset Tetap', page: 'aset' }] },
  {
    label: 'Pengaturan',
    items: [
      { label: 'Identitas Perusahaan', page: 'perusahaan' },
      { label: 'Users', page: 'users' },
      { label: 'Role & Akses', page: 'roles' },
      { label: 'Pemetaan Akun', page: 'pemetaan_akun' },
      { label: 'Saldo Awal', page: 'saldo_awal' },
      { label: 'Monitoring', page: 'monitoring' },
    ],
  },
];

/** Sub-pages highlight their list's menu entry. */
const MENU_OF: Record<string, string> = {
  item_new: 'inventory',
  item_detail: 'inventory',
  item_edit: 'inventory',
  item_mutasi: 'inventory',
  customer_new: 'customer',
  customer_edit: 'customer',
  customer_detail: 'customer',
  supplier_new: 'supplier',
  supplier_edit: 'supplier',
  supplier_detail: 'supplier',
  user_new: 'users',
};
const menuOf = (page: string) => MENU_OF[page] ?? page.replace(/_(new|detail)$/, '');

const CRUMBS: Record<string, readonly [string, string]> = {
  dashboard: ['Home', 'Dashboard'],
  perlu: ['Home', 'Perlu Tindakan'],
  inventory: ['Inventori', 'Listing'],
  item_mutasi: ['Inventori', 'Kartu Stok'],
  item_detail: ['Inventori', 'Detail Item'],
  item_edit: ['Inventori', 'Edit Item'],
  customer: ['Master Data', 'Customer'],
  customer_detail: ['Master Data', 'Detail Customer'],
  customer_new: ['Master Data', 'Tambah Customer'],
  customer_edit: ['Master Data', 'Edit Customer'],
  supplier: ['Master Data', 'Supplier'],
  supplier_detail: ['Master Data', 'Detail Supplier'],
  supplier_new: ['Master Data', 'Tambah Supplier'],
  supplier_edit: ['Master Data', 'Edit Supplier'],
  coa: ['Master Data', 'Chart of Account'],
  coa_new: ['Master Data', 'Tambah Akun'],
  import: ['Master Data', 'Import Data'],
  kategori_item: ['Master Data', 'Kategori Item'],
  sandi: ['Akun', 'Ganti Kata Sandi'],
  item_new: ['Master Data', 'Tambah Item'],
  po: ['Pembelian', 'Purchase Order'],
  po_new: ['Pembelian', 'Buat Purchase Order'],
  po_detail: ['Pembelian', 'Detail Purchase Order'],
  grn: ['Pembelian', 'Goods Receipt Note'],
  grn_new: ['Pembelian', 'Buat GRN'],
  grn_detail: ['Pembelian', 'Detail Goods Receipt Note'],
  ap: ['Pembelian', 'Account Payable'],
  ap_new: ['Pembelian', 'Buat Account Payable'],
  ap_detail: ['Pembelian', 'Detail Account Payable'],
  qt: ['Penjualan', 'Quotation'],
  qt_new: ['Penjualan', 'Form Quotation'],
  qt_detail: ['Penjualan', 'Detail Quotation'],
  so: ['Penjualan', 'Sales Order'],
  so_new: ['Penjualan', 'Buat Sales Order'],
  so_detail: ['Penjualan', 'Detail Sales Order'],
  do: ['Penjualan', 'Delivery Order'],
  do_new: ['Penjualan', 'Buat Delivery Order'],
  do_detail: ['Penjualan', 'Detail Delivery Order'],
  ar: ['Penjualan', 'Invoice / AR'],
  ar_new: ['Penjualan', 'Buat Invoice'],
  ar_detail: ['Penjualan', 'Detail Invoice'],
  jurnal: ['Akuntansi', 'Jurnal Entry'],
  jurnal_new: ['Akuntansi', 'Buat Jurnal Entry'],
  jurnal_detail: ['Akuntansi', 'Detail Jurnal'],
  trial: ['Akuntansi', 'Trial Balance'],
  pnl: ['Akuntansi', 'Laporan Laba Rugi'],
  balance: ['Akuntansi', 'Balance Sheet'],
  opname: ['Inventori', 'Stock Opname'],
  opname_new: ['Inventori', 'Buat Stock Opname'],
  opname_detail: ['Inventori', 'Detail Stock Opname'],
  mutasi: ['Inventori', 'Mutasi Stok'],
  scrap: ['Inventori', 'Scrap'],
  scrap_new: ['Inventori', 'Ajukan Scrap'],
  scrap_detail: ['Inventori', 'Detail Scrap'],
  aset: ['Aset Tetap', 'Daftar Aset'],
  aset_detail: ['Aset Tetap', 'Detail Aset'],
  aset_new: ['Aset Tetap', 'Tambah Aset'],
  cn: ['Nota Kredit', 'Daftar Nota Kredit'],
  cn_detail: ['Nota Kredit', 'Detail Nota Kredit'],
  cn_new: ['Nota Kredit', 'Buat Nota Kredit'],
  perusahaan: ['Pengaturan', 'Identitas Perusahaan'],
  users: ['Pengaturan', 'Manajemen User'],
  user_new: ['Pengaturan', 'Tambah User'],
  roles: ['Pengaturan', 'Role & Hak Akses'],
  pemetaan_akun: ['Pengaturan', 'Pemetaan Akun'],
  saldo_awal: ['Pengaturan', 'Saldo Awal'],
  monitoring: ['Pengaturan', 'Monitoring API'],
};

/** Create pages double as edit forms; their breadcrumb follows the mode. */
function editCrumbs(page: string, st: { userEditId: string; cnEditCode: string; asetEditCode: string }): readonly [string, string] | null {
  if (page === 'user_new' && st.userEditId) return ['Pengaturan', 'Edit User'];
  if (page === 'cn_new' && st.cnEditCode) return ['Nota Kredit', 'Edit Nota Kredit'];
  if (page === 'aset_new' && st.asetEditCode) return ['Aset Tetap', 'Edit Aset'];
  return null;
}

const BRANCH_NAME: Record<BranchFilter, string> = { ALL: 'Semua Branch', BOD: 'Head Office (BOD)' };
const BRANCHES: BranchFilter[] = ['ALL', 'BOD'];

/** Seeded demo accounts for the login screen's quick pick (development builds only). */
const DEMO_ACCOUNTS: { role: Role; name: string; email: string }[] = import.meta.env.DEV
  ? [
      { role: 'data_entry', name: 'Budi Santoso', email: 'budi.santoso@ptxyz.co.id' },
      { role: 'spv', name: 'Andi Rahman', email: 'andi.rahman@ptxyz.co.id' },
      { role: 'manager', name: 'Dewi Kusuma', email: 'dewi.kusuma@ptxyz.co.id' },
      { role: 'admin', name: 'Maria Lim', email: 'maria.lim@ptxyz.co.id' },
    ]
  : [];
/** Password of every seeded account (backend prisma/seed). Development builds only. */
const DEMO_PASSWORD = import.meta.env.DEV ? 'xyz2026' : '';

const TOAST_LOOK: Record<ToastTone, { bg: string; icon: string; ic: string }> = {
  success: { bg: '#0F1C2E', icon: '✓', ic: '#22C55E' },
  info: { bg: '#0F1C2E', icon: 'i', ic: '#38BDF8' },
  error: { bg: '#7F1D1D', icon: '✕', ic: '#FCA5A5' },
};

const LOGIN_INPUT =
  'width:100%; box-sizing:border-box; font-family:inherit; font-size:14px; padding:12px 12px; border:1px solid #E2E8F0; border-radius:8px; background:#fff; color:#1E293B;';

function navStyle(active: boolean) {
  const base =
    'display:flex; align-items:center; justify-content:space-between; width:100%; text-align:left; border:none; font-family:inherit; font-size:14px; font-weight:500; padding:8px 12px; border-radius:8px; cursor:pointer; transition:background-color .14s cubic-bezier(.22,1,.36,1), color .14s cubic-bezier(.22,1,.36,1);';
  return base + (active ? 'background:rgba(255,255,255,.08); color:#fff; box-shadow:inset 0 1px 0 rgba(255,255,255,.06);' : 'background:transparent; color:#94A3B8;');
}

/** Navigation presenter: page routing, the shell (sidebar, header, login, modal, toast) and UI state. */
export class TradingLogic extends Store<State> {
  state: State = initialState;
  private toastTimer: ReturnType<typeof setTimeout> | undefined;

  private readonly auth: AuthModule;

  constructor(auth: AuthModule) {
    super();
    this.auth = auth;
  }

  private user() {
    return this.auth.session.getState().user;
  }

  // ---------- navigation ----------

  /** Opens a page (access-checked) and applies UI state such as the selected document code. */
  navigate(page: string, patch: Partial<State> = {}) {
    if (!canOpenPage(this.user()?.access, page, this.user()?.role)) {
      this.toastMsg('Akses ditolak untuk halaman ini', 'error');
      return;
    }
    this.setState({ ...patch, page, branchOpen: false });
  }

  goto(page: string) {
    this.navigate(page);
  }

  toastMsg(msg: string, tone: ToastTone) {
    this.setState({ toast: { msg, tone } });
    clearTimeout(this.toastTimer);
    this.toastTimer = setTimeout(() => this.setState({ toast: null }), 2600);
  }

  closeModal = () => this.setState({ modal: null, modalNote: '' });

  setOpnCount(code: string, val: string) {
    this.setState({ opnCount: { ...this.state.opnCount, [code]: val } });
  }

  toggleRoleMenu = () => this.setState({ roleMenuOpen: !this.state.roleMenuOpen, branchOpen: false, notifOpen: false });
  toggleNotif = () => this.setState({ notifOpen: !this.state.notifOpen, roleMenuOpen: false, branchOpen: false });

  // ---------- login ----------

  pickAccount(a: { email: string }) {
    this.setState({ loginEmail: a.email, loginPassVal: DEMO_PASSWORD, loginErr: '' });
  }

  doLogin = async () => {
    if (this.state.loginBusy) return;
    this.setState({ loginBusy: true, loginErr: '' });
    try {
      await this.auth.login.execute(this.state.loginEmail, this.state.loginPassVal);
      const user = this.user();
      // A new session starts clean: no filters, selections or report period from the previous user.
      this.setState({ ...initialState, loginEmail: this.state.loginEmail, loginRemember: this.state.loginRemember });
      if (user) this.toastMsg('Masuk sebagai ' + user.name + ' · ' + user.roleLabel, 'success');
    } catch (e) {
      this.setState({ loginBusy: false, loginErr: userMessage(e) });
    }
  };

  doLogout = () => {
    this.setState({ roleMenuOpen: false, notifOpen: false, loginPassVal: '', loginErr: '', page: 'dashboard' });
    void this.auth.logout.execute();
  };

  // ---------- view model of the shell ----------

  renderVals() {
    const me = this.user();
    const role: Role = me?.role ?? 'data_entry';
    const page = canOpenPage(me?.access, this.state.page, me?.role) ? this.state.page : 'forbidden';
    const branch = this.auth.session.getState().branch;
    const pickBranch = canPickBranch(role);
    const activeMenu = menuOf(page);

    // The "Perlu Tindakan" badge is filled in by the approval shell from the API inbox.
    const navGroups = NAV.map((g) => ({ ...g, items: g.items.filter((it) => canOpenPage(me?.access, it.page, me?.role)) }))
      .filter((g) => g.items.length > 0)
      .map((g) => ({
        label: g.label,
        items: g.items.map((it) => ({
          label: it.label,
          hasBadge: false,
          badge: 0 as number | undefined,
          badgeStyle:
            "min-width:18px; height:18px; padding:0 4px; box-sizing:border-box; border-radius:8px; background:#DC2626; color:#fff; font-size:11px; font-weight:600; font-family:'JetBrains Mono',monospace; display:flex; align-items:center; justify-content:center;",
          style: navStyle(it.page === activeMenu),
          onClick: () => this.goto(it.page),
        })),
      }));
    const crumbs = editCrumbs(page, this.state) ?? CRUMBS[page] ?? CRUMBS.dashboard;

    const branchOptions = BRANCHES.map((b) => ({
      name: BRANCH_NAME[b],
      active: branch === b,
      style:
        'display:flex; align-items:center; justify-content:space-between; width:100%; text-align:left; border:none; background:' +
        (branch === b ? '#F1F5F9' : 'transparent') +
        '; color:#1E293B; font-family:inherit; font-size:13px; font-weight:' +
        (branch === b ? '600' : '500') +
        '; padding:8px 12px; border-radius:8px; cursor:pointer;',
      onClick: () => {
        this.auth.session.setBranch(b);
        this.setState({ branchOpen: false });
      },
    }));
    const branchPills = (pickBranch ? BRANCHES : []).map((b) => ({
      label: b === 'ALL' ? 'Semua' : b,
      style:
        'border:none; font-family:inherit; font-size:13px; font-weight:600; padding:6px 12px; border-radius:8px; cursor:pointer; background:' +
        (branch === b ? '#3B5BF6' : 'transparent') +
        '; color:' +
        (branch === b ? '#fff' : '#64748B') +
        ';',
      onClick: () => this.auth.session.setBranch(b),
    }));

    const persona = me
      ? { name: me.name, role: me.roleLabel + ' · ' + me.branchName, init: initials(me.name) }
      : { name: '', role: '', init: '' };

    const modal = this.state.modal;
    let modalView = null;
    if (modal) {
      const acc = modal.tone === 'danger' ? '#DC2626' : '#3B5BF6';
      const accBg = modal.tone === 'danger' ? '#FEE2E2' : '#EEF2FF';
      modalView = {
        ...modal,
        iconStyle:
          'width:30px; height:30px; border-radius:8px; flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:15px; font-weight:600; background:' +
          accBg +
          '; color:' +
          acc +
          ';',
        confirmStyle: 'padding:8px 20px; border-radius:8px; border:none; background:' + acc + '; color:#fff; font-family:inherit; font-size:13px; font-weight:600; cursor:pointer;',
        lines: modal.lines.map((l) => ({ text: l.text, dotStyle: 'width:6px; height:6px; border-radius:50%; flex-shrink:0; background:' + acc + ';' })),
      };
    }
    const toast = this.state.toast;
    let toastView = null;
    if (toast) {
      const tm = TOAST_LOOK[toast.tone] ?? TOAST_LOOK.success;
      toastView = {
        msg: toast.msg,
        icon: tm.icon,
        style:
          'display:flex; align-items:center; gap:12px; background:' + tm.bg + '; color:#fff; padding:12px 20px; border-radius:12px; box-shadow:0 8px 24px rgba(15,28,46,.16);',
        iconStyle:
          'width:20px; height:20px; border-radius:50%; display:flex; align-items:center; justify-content:center; font-size:12px; font-weight:600; background:rgba(255,255,255,.12); color:' +
          tm.ic +
          ';',
      };
    }

    return {
      // ----- shell -----
      navGroups,
      crumbRoot: crumbs[0],
      crumbLeaf: crumbs[1],
      branchLabel: BRANCH_NAME[branch],
      branchOpen: this.state.branchOpen,
      canPickBranch: pickBranch,
      toggleBranch: () => {
        if (pickBranch) this.setState({ branchOpen: !this.state.branchOpen });
      },
      branchOptions,
      branchPills,
      currUserName: persona.name,
      currUserSub: persona.role,
      currUserInit: persona.init,
      currUserEmail: me?.email ?? '',
      currUserAvatar:
        'width:36px; height:36px; border-radius:50%; background:#E2E8F0; color:#334155; display:flex; align-items:center; justify-content:center; font-weight:600; font-size:13px; flex-shrink:0;',
      roleMenuOpen: this.state.roleMenuOpen,
      toggleRoleMenu: this.toggleRoleMenu,
      gotoPassword: () => this.navigate('sandi', { roleMenuOpen: false }),
      // Inbox-driven values start empty; the approval shell fills them from the API inbox.
      notifOpen: this.state.notifOpen,
      toggleNotif: this.toggleNotif,
      notifItems: [] as { title: string; sub: string; style: string; dotStyle: string; onClick: () => void }[],
      notifCount: 0,
      hasNotif: false,
      notifEmpty: true,
      notifSub: 'Sebagai ' + persona.role,
      perluTop: [] as { code: string; typeLabel: string; party: string; badgeStyle: string; statusLabel: string; onOpen: () => void }[],
      perluCount: 0,
      perluRoleName: persona.name,
      perluRoleLabel: persona.role,
      gotoPerlu: () => this.setState({ page: 'perlu', notifOpen: false }),
      gotoDashboard: () => this.setState({ page: 'dashboard' }),
      modal: modalView,
      modalNote: this.state.modalNote,
      onModalNote: (e: FieldEvent) => this.setState({ modalNote: e.target.value }),
      closeModal: this.closeModal,
      toast: toastView,

      // ----- pages -----
      isForbidden: page === 'forbidden',
      isDashboard: page === 'dashboard',
      isPerlu: page === 'perlu',
      isInventory: page === 'inventory',
      isItemDetail: page === 'item_detail',
      isItemEdit: page === 'item_edit',
      isItemMutasi: page === 'item_mutasi',
      isItemNew: page === 'item_new',
      isMutasi: page === 'mutasi',
      isOpname: page === 'opname',
      isOpnNew: page === 'opname_new',
      isOpnDetail: page === 'opname_detail',
      isScrap: page === 'scrap',
      isScrapNew: page === 'scrap_new',
      isScrapDetail: page === 'scrap_detail',
      isCust: page === 'customer',
      isCustDetail: page === 'customer_detail',
      isCustNew: page === 'customer_new',
      isCustEdit: page === 'customer_edit',
      isSup: page === 'supplier',
      isSupDetail: page === 'supplier_detail',
      isSupNew: page === 'supplier_new',
      isSupEdit: page === 'supplier_edit',
      isCoa: page === 'coa',
      isCoaNew: page === 'coa_new',
      isPoList: page === 'po',
      isPoNew: page === 'po_new',
      isPoDetail: page === 'po_detail',
      isGrnList: page === 'grn',
      isGrnNew: page === 'grn_new',
      isGrnDetail: page === 'grn_detail',
      isAp: page === 'ap',
      isApNew: page === 'ap_new',
      isApDetail: page === 'ap_detail',
      isQtList: page === 'qt',
      isQtNew: page === 'qt_new',
      isQtDetail: page === 'qt_detail',
      isSoList: page === 'so',
      isSoNew: page === 'so_new',
      isSoDetail: page === 'so_detail',
      isDoList: page === 'do',
      isDoNew: page === 'do_new',
      isDoDetail: page === 'do_detail',
      isArList: page === 'ar',
      isArNew: page === 'ar_new',
      isArDetail: page === 'ar_detail',
      isJurnal: page === 'jurnal',
      isJeNew: page === 'jurnal_new',
      isJeDetail: page === 'jurnal_detail',
      isTrial: page === 'trial',
      isPnl: page === 'pnl',
      isBalance: page === 'balance',
      isAset: page === 'aset',
      isAsetNew: page === 'aset_new',
      isAsetDetail: page === 'aset_detail',
      isCn: page === 'cn',
      isCnNew: page === 'cn_new',
      isCnDetail: page === 'cn_detail',
      isImport: page === 'import',
      isItemCategories: page === 'kategori_item',
      isPassword: page === 'sandi',
      isCompany: page === 'perusahaan',
      isUsers: page === 'users',
      isUserNew: page === 'user_new',
      isRoles: page === 'roles',
      isPostingMap: page === 'pemetaan_akun',
      isOpening: page === 'saldo_awal',
      isMonitoring: page === 'monitoring',

      // ----- login -----
      loginOpen: this.auth.session.getState().status === 'anonymous',
      loginBusy: this.state.loginBusy,
      loginChips: ['Purchase Order', 'GRN', 'Account Payable', 'Sales Order', 'Delivery Order', 'Invoice / AR', 'Jurnal Entry', 'Aset Tetap'],
      loginEmail: this.state.loginEmail,
      loginPass: this.state.loginPassVal,
      loginPassType: this.state.loginShowPass ? 'text' : 'password',
      loginPassToggle: this.state.loginShowPass ? 'Sembunyikan' : 'Lihat',
      toggleLoginPass: () => this.setState({ loginShowPass: !this.state.loginShowPass }),
      onLoginEmail: (e: FieldEvent) => this.setState({ loginEmail: e.target.value, loginErr: '' }),
      onLoginPass: (e: FieldEvent) => this.setState({ loginPassVal: e.target.value, loginErr: '' }),
      loginEmailStyle: LOGIN_INPUT,
      loginPassStyle: LOGIN_INPUT + ' padding-right:96px;',
      loginErr: this.state.loginErr,
      loginRemember: this.state.loginRemember,
      toggleLoginRemember: () => this.setState({ loginRemember: !this.state.loginRemember }),
      loginRememberBox:
        'width:16px; height:16px; border-radius:4px; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:600; color:#fff; border:1.5px solid ' +
        (this.state.loginRemember ? '#3B5BF6' : '#CBD5E1') +
        '; background:' +
        (this.state.loginRemember ? '#3B5BF6' : '#fff') +
        ';',
      loginRememberMark: this.state.loginRemember ? '✓' : '',
      onForgot: () => this.toastMsg('Hubungi Admin Sistem untuk reset kata sandi.', 'info'),
      loginAccounts: DEMO_ACCOUNTS.map((a) => {
        const picked = this.state.loginEmail === a.email;
        return {
          name: a.name,
          role: ROLE_LABELS[a.role],
          init: initials(a.name),
          avatar:
            'width:28px; height:28px; border-radius:8px; flex-shrink:0; display:flex; align-items:center; justify-content:center; font-size:11px; font-weight:600; color:#334155; background:#F1F5F9;',
          style:
            'display:flex; align-items:center; gap:8px; padding:8px 10px; border-radius:8px; cursor:pointer; font-family:inherit; text-align:left; background:#fff; border:1.5px solid ' +
            (picked ? '#3B5BF6' : '#E2E8F0') +
            '; box-shadow:' +
            (picked ? '0 0 0 3px rgba(59,91,246,.12)' : 'none') +
            ';',
          onClick: () => this.pickAccount(a),
        };
      }),
      doLogin: this.doLogin,
      doLogout: this.doLogout,
    };
  }
}
