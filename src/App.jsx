import { Suspense, lazy } from 'react';
import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import { ThemeProvider } from './context/ThemeContext.jsx';
import { DataProvider } from './context/DataContext.jsx';
import { ProgressProvider } from './context/ProgressContext.jsx';
import { AppShell } from './components/layout/AppShell.jsx';
import { LoadingState } from './components/ui/Badges.jsx';

const DashboardPage = lazy(() =>
  import('./pages/DashboardPage.jsx').then((m) => ({ default: m.DashboardPage }))
);
const DsaSheetPage = lazy(() =>
  import('./pages/DsaSheetPage.jsx').then((m) => ({ default: m.DsaSheetPage }))
);
const QuestionDetailPage = lazy(() =>
  import('./pages/QuestionDetailPage.jsx').then((m) => ({ default: m.QuestionDetailPage }))
);
const CompaniesPage = lazy(() =>
  import('./pages/CompaniesPage.jsx').then((m) => ({ default: m.CompaniesPage }))
);
const CompanyDetailPage = lazy(() =>
  import('./pages/CompanyDetailPage.jsx').then((m) => ({ default: m.CompanyDetailPage }))
);
const RevisionPage = lazy(() =>
  import('./pages/RevisionPage.jsx').then((m) => ({ default: m.RevisionPage }))
);
const SettingsPage = lazy(() =>
  import('./pages/SettingsPage.jsx').then((m) => ({ default: m.SettingsPage }))
);
const PrivacyPolicyPage = lazy(() =>
  import('./pages/LegalPages.jsx').then((m) => ({ default: m.PrivacyPolicyPage }))
);
const TermsPage = lazy(() =>
  import('./pages/LegalPages.jsx').then((m) => ({ default: m.TermsPage }))
);

function NotFoundPage() {
  return (
    <div className="dh-fade-in mx-auto max-w-md px-4 py-24 text-center">
      <p className="font-mono text-xs tracking-widest text-accent">404</p>
      <h1 className="mt-2.5 text-2xl font-semibold tracking-tight text-ink">Page not found</h1>
      <p className="mt-2 text-sm text-ink-secondary">
        The page you are looking for does not exist or has been moved.
      </p>
      <Link
        to="/"
        className="mt-6 inline-flex items-center rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-accent-hover"
      >
        Return to Dashboard
      </Link>
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <BrowserRouter>
        <DataProvider>
          <ProgressProvider>
            <AppShell>
              <Suspense fallback={<LoadingState label="Loading..." />}>
                <Routes>
                  <Route path="/" element={<DashboardPage />} />
                  <Route path="/sheet" element={<DsaSheetPage />} />
                  <Route path="/questions/:slug" element={<QuestionDetailPage />} />
                  <Route path="/companies" element={<CompaniesPage />} />
                  <Route path="/companies/:companyId" element={<CompanyDetailPage />} />
                  <Route path="/revision" element={<RevisionPage />} />
                  <Route path="/settings" element={<SettingsPage />} />
                  <Route path="/privacy" element={<PrivacyPolicyPage />} />
                  <Route path="/terms" element={<TermsPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Routes>
              </Suspense>
            </AppShell>
          </ProgressProvider>
        </DataProvider>
      </BrowserRouter>
    </ThemeProvider>
  );
}
