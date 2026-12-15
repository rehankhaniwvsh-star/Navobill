import React, { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Analytics } from '@vercel/analytics/react';
import AdminApp from './AdminApp';
import './index.css';

interface BoundaryProps {
  children: React.ReactNode;
}

interface BoundaryState {
  error: Error | null;
}

class AdminErrorBoundary extends React.Component<
  BoundaryProps,
  BoundaryState
> {
  declare readonly props: Readonly<BoundaryProps>;
  state: BoundaryState = { error: null };

  static getDerivedStateFromError(error: Error): BoundaryState {
    return { error };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo) {
    console.error('[Navobill Admin] Runtime error:', error, info);
  }

  render() {
    if (this.state.error) {
      return (
        <div className="min-h-screen bg-[#F7F8FA] text-neutral-900 flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-neutral-200 rounded-2xl p-6 shadow-sm space-y-4">
            <p className="text-xs font-bold uppercase tracking-wider text-rose-600">
              Admin Panel Error
            </p>
            <h1 className="text-lg font-extrabold text-neutral-900">
              Unable to render Admin Panel
            </h1>
            <p className="text-xs text-neutral-600 font-mono bg-neutral-50 border border-neutral-200 rounded-lg p-3 break-words">
              {this.state.error.message || 'Unexpected runtime error'}
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => window.location.reload()}
                className="px-4 py-2 rounded-lg bg-[#FF5238] text-white text-xs font-bold cursor-pointer"
              >
                Reload Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  try {
                    localStorage.removeItem('navobill_cms_data_v1');
                    localStorage.removeItem('navobill_admin_token_v1');
                    localStorage.removeItem('navobill_admin_auth_v1');
                  } catch {}
                  window.location.reload();
                }}
                className="px-4 py-2 rounded-lg border border-neutral-300 text-xs font-semibold text-neutral-700 cursor-pointer"
              >
                Clear Admin Cache &amp; Reload
              </button>
            </div>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

const container =
  document.getElementById('admin-root') || document.getElementById('root');

if (container) {
  createRoot(container).render(
    <StrictMode>
      <AdminErrorBoundary>
        <AdminApp />
      </AdminErrorBoundary>
      <Analytics />
    </StrictMode>
  );
}
