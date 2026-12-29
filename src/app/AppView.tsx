import { useEffect, useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { Header } from '../components/layout/Header';
import { ApprovalModal } from '../components/overlays/ApprovalModal';
import { LoginScreen } from '../components/auth/LoginScreen';
import { Toast } from '../components/overlays/Toast';
import { StatePage } from '../shared/ui/StatePage';
import {
  CoaListPage,
  CoaNewPage,
  CustomerDetailPage,
  CustomerEditPage,
  CustomerListPage,
  CustomerNewPage,
  ImportPage,
  ItemCategoriesPage,
  ItemEditPage,
  ItemNewPage,
  SupplierDetailPage,
  SupplierEditPage,
  SupplierListPage,
  SupplierNewPage,
} from '../modules/master-data';
import { ApprovalInboxPage, useApprovalShell } from '../modules/approval';
import {
  GoodsReceiptDetailPage,
  GoodsReceiptListPage,
  GoodsReceiptNewPage,
  PayableDetailPage,
  PayableListPage,
  PayableNewPage,
  PurchaseOrderDetailPage,
  PurchaseOrderListPage,
  PurchaseOrderNewPage,
  SettlePayableModal,
} from '../modules/purchasing';
import {
  DeliveryOrderDetailPage,
  DeliveryOrderListPage,
  DeliveryOrderNewPage,
  DeliveryOrderPrintOverlay,
  InvoiceDetailPage,
  InvoiceListPage,
  InvoiceNewPage,
  InvoicePrintOverlay,
  QuotationDetailPage,
  QuotationFormPage,
  QuotationListPage,
  QuotationPrintOverlay,
  SalesOrderDetailPage,
  SalesOrderListPage,
  SalesOrderNewPage,
  SettleInvoiceModal,
} from '../modules/sales';
import {
  InventoryListPage,
  ItemDetailPage,
  ScrapDetailPage,
  ScrapListPage,
  ScrapNewPage,
  StockCardPage,
  StockMovementsPage,
  StockOpnameDetailPage,
  StockOpnameListPage,
  StockOpnameNewPage,
} from '../modules/inventory';
import {
  BalanceSheetPage,
  JournalDetailPage,
  JournalListPage,
  JournalNewPage,
  ProfitLossPage,
  TrialBalancePage,
} from '../modules/accounting';
import { AssetDetailPage, AssetFormPage, AssetListPage } from '../modules/assets';
import { CreditNoteDetailPage, CreditNoteFormPage, CreditNoteListPage } from '../modules/credit-notes';
import { DashboardPage } from '../modules/dashboard';
import { ChangePasswordPage, CompanyPage, MonitoringPage, OpeningBalancePage, PostingMapPage, RoleAccessPage, UserFormPage, UserListPage, useCompanyBrand } from '../modules/settings';
import type { ViewProps } from './types';

export function AppView({ v: base }: ViewProps) {
  // Badge, notifications and the dashboard's top-3 come from the API inbox.
  const v = { ...base, ...useApprovalShell(base) };
  // Below lg the sidebar is an off-canvas drawer (src/responsive.css).
  const brand = useCompanyBrand();
  const [navOpen, setNavOpen] = useState(false);
  useEffect(() => {
    if (!navOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setNavOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [navOpen]);
  return (
    <div
      className="app-shell"
      style={{
        fontFamily: "Inter,-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif",
        background: '#F1F5F9',
        color: '#1E293B',
        WebkitFontSmoothing: 'antialiased',
      }}
    >
      {/* SIDEBAR */}
      <Sidebar v={v} brand={brand} open={navOpen} onClose={() => setNavOpen(false)} />
      {navOpen && <div className="app-backdrop" onClick={() => setNavOpen(false)} aria-hidden="true" />}
      {/* MAIN COLUMN */}
      <div className="app-column">
        {/* TOPBAR */}
        <Header v={v} navOpen={navOpen} onToggleNav={() => setNavOpen((o) => !o)} />
        {/* CONTENT */}
        <main className="app-main">
          {/* DASHBOARD */}
          {v.isForbidden && <StatePage kind="forbidden" onBack={v.gotoDashboard} />}
          {v.isDashboard && <DashboardPage v={v} />}
          {/* PERLU TINDAKAN */}
          {v.isPerlu && <ApprovalInboxPage v={v} />}
          {/* LISTING INVENTORY */}
          {v.isInventory && <InventoryListPage v={v} />}
          {/* ITEM EDIT */}
          {v.isItemEdit && <ItemEditPage v={v} />}
          {/* ITEM DETAIL */}
          {v.isItemDetail && <ItemDetailPage v={v} />}
          {/* ITEM MUTASI — KARTU STOK */}
          {v.isItemMutasi && <StockCardPage v={v} />}
          {/* PURCHASE ORDER — DAFTAR */}
          {v.isPoList && <PurchaseOrderListPage v={v} />}
          {/* PURCHASE ORDER — DETAIL */}
          {v.isPoDetail && <PurchaseOrderDetailPage v={v} />}
          {/* BUAT PO */}
          {v.isPoNew && <PurchaseOrderNewPage v={v} />}
          {/* GRN — DAFTAR */}
          {v.isGrnList && <GoodsReceiptListPage v={v} />}
          {/* GRN — DETAIL */}
          {v.isGrnDetail && <GoodsReceiptDetailPage v={v} />}
          {/* GRN — BUAT */}
          {v.isGrnNew && <GoodsReceiptNewPage v={v} />}
          {/* QUOTATION */}
          {v.isQtList && <QuotationListPage v={v} />}
          {v.isQtDetail && <QuotationDetailPage v={v} />}
          {v.isQtNew && <QuotationFormPage v={v} />}
          {/* SALES ORDER — DAFTAR */}
          {v.isSoList && <SalesOrderListPage v={v} />}
          {/* SALES ORDER — DETAIL */}
          {v.isSoDetail && <SalesOrderDetailPage v={v} />}
          {/* SALES ORDER — BUAT */}
          {v.isSoNew && <SalesOrderNewPage v={v} />}
          {/* DELIVERY ORDER — DAFTAR */}
          {v.isDoList && <DeliveryOrderListPage v={v} />}
          {/* DELIVERY ORDER — BUAT */}
          {v.isDoNew && <DeliveryOrderNewPage v={v} />}
          {/* DELIVERY ORDER — DETAIL */}
          {v.isDoDetail && <DeliveryOrderDetailPage v={v} />}
          {/* INVOICE / AR — DAFTAR */}
          {v.isArList && <InvoiceListPage v={v} />}
          {/* INVOICE / AR — BUAT */}
          {v.isArNew && <InvoiceNewPage v={v} />}
          {/* INVOICE / AR — DETAIL */}
          {v.isArDetail && <InvoiceDetailPage v={v} />}
          {/* TRIAL BALANCE */}
          {v.isTrial && <TrialBalancePage v={v} />}
          {/* JURNAL ENTRY — DAFTAR */}
          {v.isJurnal && <JournalListPage v={v} />}
          {/* JURNAL ENTRY — BUAT */}
          {v.isJeNew && <JournalNewPage />}
          {/* JURNAL ENTRY — DETAIL */}
          {v.isJeDetail && <JournalDetailPage />}
          {/* ACCOUNT PAYABLE — DAFTAR */}
          {v.isAp && <PayableListPage v={v} />}
          {/* ACCOUNT PAYABLE — BUAT */}
          {v.isApNew && <PayableNewPage v={v} />}
          {/* ACCOUNT PAYABLE — DETAIL */}
          {v.isApDetail && <PayableDetailPage v={v} />}
          {/* STOCK OPNAME — DAFTAR */}
          {v.isOpname && <StockOpnameListPage v={v} />}
          {/* STOCK OPNAME — BUAT */}
          {v.isOpnNew && <StockOpnameNewPage v={v} />}
          {/* STOCK OPNAME — DETAIL */}
          {v.isOpnDetail && <StockOpnameDetailPage v={v} />}
          {/* MASTER — CUSTOMER */}
          {v.isCust && <CustomerListPage v={v} />}
          {/* MASTER — CUSTOMER DETAIL */}
          {v.isCustDetail && <CustomerDetailPage v={v} />}
          {/* MASTER — CUSTOMER BARU */}
          {v.isCustNew && <CustomerNewPage v={v} />}
          {/* MASTER — CUSTOMER EDIT */}
          {v.isCustEdit && <CustomerEditPage v={v} />}
          {/* MASTER — SUPPLIER */}
          {v.isSup && <SupplierListPage v={v} />}
          {/* MASTER — SUPPLIER DETAIL */}
          {v.isSupDetail && <SupplierDetailPage v={v} />}
          {/* MASTER — SUPPLIER BARU */}
          {v.isSupNew && <SupplierNewPage v={v} />}
          {/* MASTER — SUPPLIER EDIT */}
          {v.isSupEdit && <SupplierEditPage v={v} />}
          {/* MASTER — CHART OF ACCOUNT */}
          {v.isCoa && <CoaListPage v={v} />}
          {/* MASTER — ITEM BARU */}
          {v.isItemNew && <ItemNewPage v={v} />}
          {/* MASTER — AKUN COA BARU */}
          {v.isCoaNew && <CoaNewPage v={v} />}
          {/* MUTASI STOK */}
          {v.isMutasi && <StockMovementsPage v={v} />}
          {/* SCRAP */}
          {v.isScrap && <ScrapListPage v={v} />}
          {/* SCRAP — AJUKAN */}
          {v.isScrapNew && <ScrapNewPage />}
          {/* SCRAP — DETAIL */}
          {v.isScrapDetail && <ScrapDetailPage />}
          {/* LAPORAN P&L */}
          {v.isPnl && <ProfitLossPage v={v} />}
          {/* BALANCE SHEET */}
          {v.isBalance && <BalanceSheetPage v={v} />}
          {/* ASET TETAP — LISTING */}
          {v.isAset && <AssetListPage v={v} />}
          {/* ASET TETAP — DETAIL */}
          {v.isAsetDetail && <AssetDetailPage v={v} />}
          {/* ASET TETAP — BARU */}
          {v.isAsetNew && <AssetFormPage v={v} />}
          {/* NOTA KREDIT — LISTING */}
          {v.isCn && <CreditNoteListPage v={v} />}
          {/* NOTA KREDIT — DETAIL */}
          {v.isCnDetail && <CreditNoteDetailPage v={v} />}
          {/* NOTA KREDIT — BARU */}
          {v.isCnNew && <CreditNoteFormPage v={v} />}
          {/* IMPORT MASTER DATA */}
          {v.isImport && <ImportPage />}
          {v.isItemCategories && <ItemCategoriesPage />}
          {/* GANTI KATA SANDI */}
          {v.isPassword && <ChangePasswordPage />}
          {/* USERS */}
          {v.isUsers && <UserListPage />}
          {/* USER — TAMBAH / EDIT */}
          {v.isUserNew && <UserFormPage />}
          {/* ROLE & AKSES */}
          {v.isRoles && <RoleAccessPage />}
          {/* MONITORING */}
          {v.isCompany && <CompanyPage />}
          {v.isMonitoring && <MonitoringPage />}
          {v.isPostingMap && <PostingMapPage />}
          {/* SALDO AWAL */}
          {v.isOpening && <OpeningBalancePage />}
        </main>
      </div>
      {/* PRINT PREVIEW DO (A4) */}
      <DeliveryOrderPrintOverlay v={v} />
      {/* PRINT PREVIEW INVOICE (A4) */}
      <InvoicePrintOverlay v={v} />
      <QuotationPrintOverlay v={v} />
      {/* SETTLE AR — CATAT PEMBAYARAN */}
      <SettleInvoiceModal v={v} />
      {/* SETTLE AP — CATAT PEMBAYARAN */}
      <SettlePayableModal v={v} />
      {/* MODAL */}
      <ApprovalModal v={v} />
      {/* LOGIN */}
      <LoginScreen v={v} brand={brand} />
      {/* TOAST */}
      <Toast v={v} />
    </div>
  );
}
