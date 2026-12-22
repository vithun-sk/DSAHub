import { Link } from 'react-router-dom';
import { ArrowLeft, Shield, FileText } from 'lucide-react';

export function PrivacyPolicyPage() {
  return (
    <div className="dh-fade-in mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-ink-secondary transition-colors hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>
      <div className="dh-card space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <Shield className="h-5 w-5 text-accent" />
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">Privacy Policy</h1>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-ink-secondary">
          <h2 className="pt-1 text-sm font-semibold text-ink">1. Local-Only Data Storage</h2>
          <p>
            DSAHub runs entirely in your browser as a frontend-only web application. All user progress — including solved checkboxes, bookmarks, revision flags, theme choice, and personal notes — is stored strictly inside your browser&apos;s <code className="rounded bg-surface-sunken px-1.5 py-0.5 font-mono text-xs text-accent">localStorage</code>.
          </p>
          <h2 className="pt-2 text-sm font-semibold text-ink">2. No Accounts or Tracking</h2>
          <p>
            DSAHub does not require sign-in, does not collect personal information, and does not send your progress or notes to any backend server.
          </p>
          <h2 className="pt-2 text-sm font-semibold text-ink">3. External Links</h2>
          <p>
            Clicking a LeetCode problem link navigates to <code className="font-mono text-xs text-ink-muted">leetcode.com</code>, which is governed by LeetCode&apos;s own privacy policy and terms of service.
          </p>
          <h2 className="pt-2 text-sm font-semibold text-ink">4. Managing Your Data</h2>
          <p>
            You can export, import, or permanently delete all locally stored data at any time from the{' '}
            <Link to="/settings" className="text-accent hover:underline">Settings</Link> page.
          </p>
        </section>
      </div>
    </div>
  );
}

export function TermsPage() {
  return (
    <div className="dh-fade-in mx-auto max-w-3xl space-y-6 px-4 py-10 sm:px-6">
      <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-ink-secondary transition-colors hover:text-accent">
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Dashboard
      </Link>
      <div className="dh-card space-y-5 p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <FileText className="h-5 w-5 text-accent" />
          <h1 className="text-xl font-semibold tracking-[-0.02em] text-ink">Terms &amp; Attribution</h1>
        </div>

        <section className="space-y-3 text-sm leading-relaxed text-ink-secondary">
          <h2 className="pt-1 text-sm font-semibold text-ink">1. Educational Use</h2>
          <p>
            DSAHub is an independent study aid for organizing Data Structures &amp; Algorithms and company-wise coding practice.
          </p>
          <h2 className="pt-2 text-sm font-semibold text-ink">2. Third-Party Dataset Attribution</h2>
          <p>
            The company-wise question index is derived from the supplied archive <code className="font-mono text-xs text-ink-muted">leetcode-company-wise-problems-main</code> (snapshot dated June 1, 2025). Official problem statements, trademarks, and platform content belong to LeetCode and their respective owners. Company names appear purely to reflect historical association tags present in the supplied dataset.
          </p>
          <h2 className="pt-2 text-sm font-semibold text-ink">3. Licensing Notice</h2>
          <p>
            The supplied <code className="font-mono text-xs text-ink-muted">leetcode-company-wise-problems-main.zip</code> archive did <strong className="font-medium text-ink">not</strong> include an explicit <code className="font-mono text-xs text-ink-muted">LICENSE</code> file. Public or commercial redistribution should be reviewed and cleared independently before launch.
          </p>
        </section>
      </div>
    </div>
  );
}
