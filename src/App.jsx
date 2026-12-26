import {financeTools} from './data/financeTools';
import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import HomePage from './pages/HomePage';
import PdfToExcelPage from './pages/PdfToExcelPage';
import QboPage from './pages/QboPage';
import OfxPage from './pages/OfxPage';
import NotFoundPage from './pages/NotFoundPage';
import { workflowPages } from './data/workflowPages';

const FinanceToolPage = React.lazy(() => import('./pages/FinanceToolPage'));
const ChasePage = React.lazy(() => import('./pages/ChasePage'));
const BofAPage = React.lazy(() => import('./pages/BofAPage'));
const WellsFargoPage = React.lazy(() => import('./pages/WellsFargoPage'));
const CitiPage = React.lazy(() => import('./pages/CitiPage'));
const CapitalOnePage = React.lazy(() => import('./pages/CapitalOnePage'));
const PncPage = React.lazy(() => import('./pages/PncPage'));
const TdPage = React.lazy(() => import('./pages/TdPage'));
const AmexPage = React.lazy(() => import('./pages/AmexPage'));
const BlogIndexPage = React.lazy(() => import('./pages/BlogIndexPage'));
const BlogPostPage = React.lazy(() => import('./pages/BlogPostPage'));
const MergePage = React.lazy(() => import('./pages/MergePage'));
const SplitPage = React.lazy(() => import('./pages/SplitPage'));
const RedactPage = React.lazy(() => import('./pages/RedactPage'));
const ReceiptPage = React.lazy(() => import('./pages/ReceiptPage'));
const DecryptPage = React.lazy(() => import('./pages/DecryptPage'));
const ProtectPage = React.lazy(() => import('./pages/ProtectPage'));
const AuditPage = React.lazy(() => import('./pages/AuditPage'));
const VisualizerPage = React.lazy(() => import('./pages/VisualizerPage'));
const CreditCardPage = React.lazy(() => import('./pages/CreditCardPage'));
const PrivacyPage = React.lazy(() => import('./pages/PrivacyPage'));
const TermsPage = React.lazy(() => import('./pages/TermsPage'));
const QboToCsvPage = React.lazy(() => import('./pages/QboToCsvPage'));
const CsvToQboPage = React.lazy(() => import('./pages/CsvToQboPage'));
const QifToQboPage = React.lazy(() => import('./pages/QifToQboPage'));
const QfxToCsvPage = React.lazy(() => import('./pages/QfxToCsvPage'));
const WorkflowPage = React.lazy(() => import('./pages/WorkflowPage'));


export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Layout />}>
        {financeTools.map(tool => <Route key={tool.id} path={tool.slug} element={<FinanceToolPage key={tool.id} tool={tool} />} />)}
        <Route index element={<HomePage />} />
        <Route path="chase" element={<ChasePage />} />
        <Route path="bank-of-america" element={<BofAPage />} />
        <Route path="wells-fargo" element={<WellsFargoPage />} />
        <Route path="citibank" element={<CitiPage />} />
        <Route path="capital-one" element={<CapitalOnePage />} />
        <Route path="pnc" element={<PncPage />} />
        <Route path="td-bank" element={<TdPage />} />
        <Route path="american-express" element={<AmexPage />} />
        <Route path="pdf-to-excel-converter" element={<PdfToExcelPage />} />
        <Route path="blog" element={<BlogIndexPage />} />
        <Route path="blog/:slug" element={<BlogPostPage />} />
        <Route path="quickbooks-qbo-converter" element={<QboPage />} />
        <Route path="ofx-converter" element={<OfxPage />} />
        <Route path="visualizer" element={<VisualizerPage />} />
        <Route path="credit-card-parser" element={<CreditCardPage />} />
        <Route path="qbo-to-csv-converter" element={<QboToCsvPage />} />
        <Route path="csv-to-qbo-converter" element={<CsvToQboPage />} />
        <Route path="qif-to-qbo-converter" element={<QifToQboPage />} />
        <Route path="qfx-to-csv-converter" element={<QfxToCsvPage />} />
        {workflowPages.map(page => <Route key={page.slug} path={page.slug} element={<WorkflowPage page={page} />} />)}
        <Route path="pricing" element={<Navigate to="/" replace />} />
        <Route path="login" element={<Navigate to="/" replace />} />
        <Route path="merge" element={<MergePage />} />
        <Route path="split" element={<SplitPage />} />
        <Route path="redact" element={<RedactPage />} />
        <Route path="receipt-scanner" element={<ReceiptPage />} />
        <Route path="unlock-pdf" element={<DecryptPage />} />
        <Route path="protect-pdf" element={<ProtectPage />} />
        <Route path="audit-statement" element={<AuditPage />} />
        <Route path="success" element={<Navigate to="/" replace />} />
        <Route path="privacy" element={<PrivacyPage />} />
        <Route path="terms" element={<TermsPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
