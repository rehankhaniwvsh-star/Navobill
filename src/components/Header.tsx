import React, { useState, useRef, useEffect } from 'react';
import { BrandSettings, SubscriptionPlanId } from '../types';
import { SlidersHorizontal, Sparkles, Menu, X, ArrowRight, Lock, Unlock, LogOut, User, ChevronDown, CheckCircle, LayoutDashboard, CreditCard } from 'lucide-react';
import { BrandLogo } from './BrandLogo';
import { MorphingMascot } from './MorphingMascot';
import { useAuth } from '../context/AuthContext';
import { getPlanDefinition } from '../data/subscriptionPlans';

interface HeaderProps {
  brand: BrandSettings;
  currentPath?: string;
  onNavigate?: (path: string) => void;
  onOpenCms: () => void;
  onOpenGenerator: () => void;
  onOpenDashboard: () => void;
  onOpenUpgrade: (plan?: SubscriptionPlanId) => void;
  onOpenPlans: () => void;
  isAdminOpen: boolean;
  isAdminAuthenticated: boolean;
  onLockAdmin: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  brand,
  currentPath = '/',
  onNavigate,
  onOpenCms,
  onOpenGenerator,
  onOpenDashboard,
  onOpenUpgrade,
  onOpenPlans,
  isAdminOpen,
  isAdminAuthenticated,
  onLockAdmin,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [userDropdownOpen, setUserDropdownOpen] = useState(false);
  const userDropdownRef = useRef<HTMLDivElement>(null);

  const { currentUser, currentPlan, isAuthenticated, signOut, openAuthModal } = useAuth();
  const planDef = getPlanDefinition(currentPlan);
  const showAdminPublicly = brand.showAdminButtonInHeader ?? false;

  // Close user dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (userDropdownRef.current && !userDropdownRef.current.contains(e.target as Node)) {
        setUserDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile drawer on Escape key
  useEffect(() => {
    if (!mobileMenuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [mobileMenuOpen]);

  return (
    <header className="sticky top-0 z-40 bg-[var(--background)]/90 backdrop-blur-xl border-b border-[var(--border)] transition-all">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-14 sm:h-auto sm:py-3.5 flex items-center justify-between gap-2">
        {/* Brand Logo with Enchanted Receipt Icon & Tagline */}
        <a
          href="/"
          onClick={(e) => {
            if (onNavigate) {
              e.preventDefault();
              onNavigate('/');
            }
          }}
          className="cursor-pointer"
        >
          <BrandLogo
            brandName={brand.brandName || 'Navobill'}
            tagline={brand.tagline || 'Invoices, paid faster'}
            size="md"
            showTagline={true}
          />
        </a>

        {/* Desktop Nav Links — Crawlable semantic routes */}
        <nav aria-label="Main navigation" className="hidden md:flex items-center gap-6">
          <a
            href="/invoice-generator"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('/invoice-generator');
              }
            }}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPath === '/invoice-generator'
                ? 'text-orange-600 font-semibold'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Generator
          </a>
          <a
            href="/templates"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('/templates');
              }
            }}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPath.startsWith('/templates')
                ? 'text-orange-600 font-semibold'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Templates
          </a>
          <a
            href="/tools"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('/tools');
              }
            }}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPath.startsWith('/tools')
                ? 'text-orange-600 font-semibold'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Tools
          </a>
          <a
            href="/blog"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('/blog');
              }
            }}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPath.startsWith('/blog')
                ? 'text-orange-600 font-semibold'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            Blog
          </a>
          <a
            href="/about"
            onClick={(e) => {
              if (onNavigate) {
                e.preventDefault();
                onNavigate('/about');
              }
            }}
            className={`text-sm font-medium transition-colors whitespace-nowrap shrink-0 ${
              currentPath === '/about'
                ? 'text-orange-600 font-semibold'
                : 'text-[var(--muted-foreground)] hover:text-[var(--foreground)]'
            }`}
          >
            About
          </a>
          <button
            type="button"
            onClick={onOpenPlans}
            className="text-sm font-medium text-[var(--muted-foreground)] hover:text-[var(--foreground)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Plans
          </button>
          {isAuthenticated && (
            <button
              type="button"
              onClick={onOpenDashboard}
              className="text-sm font-semibold text-[var(--primary)] hover:opacity-80 flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>Dashboard</span>
            </button>
          )}
        </nav>

        {/* Action Buttons */}
        <div className="hidden sm:flex items-center gap-3">
          {/* User Account State / Sign In Button */}
          {isAuthenticated && currentUser ? (
            <div className="relative" ref={userDropdownRef}>
              <button
                onClick={() => setUserDropdownOpen(!userDropdownOpen)}
                className="flex items-center gap-2 p-1 pl-2.5 pr-2 bg-[var(--card)] hover:bg-[var(--muted)] border border-[var(--border)] rounded-full text-xs font-semibold text-[var(--foreground)] transition-all cursor-pointer shadow-xs"
                title="Account Settings"
              >
                {/* User avatar or monogram */}
                {currentUser.avatarUrl ? (
                  <img
                    src={currentUser.avatarUrl}
                    alt={`${currentUser.name} profile photo`}
                    width={24}
                    height={24}
                    loading="lazy"
                    decoding="async"
                    referrerPolicy="no-referrer"
                    className="w-6 h-6 rounded-full object-cover border border-zinc-200"
                  />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-gradient-to-tr from-orange-500 to-amber-500 text-white font-bold text-[11px] flex items-center justify-center">
                    {currentUser.name.charAt(0).toUpperCase()}
                  </div>
                )}
                <span className="max-w-[100px] truncate text-[11px] font-bold">
                  {currentUser.name.split(' ')[0]}
                </span>
                {currentUser.provider === 'google' ? (
                  <span className="w-3.5 h-3.5 flex items-center justify-center" title="Google Connected">
                    <svg className="w-3 h-3" viewBox="0 0 24 24">
                      <path fill="#4285F4" d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.8-2.4 3.66v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.15z" />
                      <path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.1-6.72-4.93H1.24v3.15C3.26 21.36 7.33 24 12 24z" />
                      <path fill="#FBBC05" d="M5.28 14.27c-.25-.72-.38-1.49-.38-2.27s.13-1.55.38-2.27V6.58H1.24C.45 8.16 0 9.94 0 12s.45 3.84 1.24 5.42l4.04-3.15z" />
                      <path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.33 0 3.26 2.64 1.24 6.58l4.04 3.15c.95-2.83 3.6-4.98 6.72-4.98z" />
                    </svg>
                  </span>
                ) : null}
                <ChevronDown className={`w-3.5 h-3.5 text-[var(--muted-foreground)] transition-transform ${userDropdownOpen ? 'rotate-180' : ''}`} />
              </button>

              {/* Account Dropdown Menu */}
              {userDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl shadow-xl p-2 z-50 animate-fadeIn">
                  <div className="p-3 border-b border-zinc-100 dark:border-zinc-800 space-y-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-xs text-zinc-900 dark:text-zinc-100 truncate">
                        {currentUser.name}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-orange-500/10 text-orange-600 border border-orange-500/20 shrink-0">
                        {planDef.name}
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-500 font-mono truncate">
                      {currentUser.email}
                    </div>
                    <div className="text-[10px] text-zinc-400 flex items-center gap-1 pt-0.5">
                      <span>Auth:</span>
                      <span className="font-semibold capitalize text-zinc-700 dark:text-zinc-300">
                        {currentUser.provider === 'google' ? 'Google Account' : 'Email & Password'}
                      </span>
                    </div>
                  </div>

                  <div className="py-1">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenDashboard();
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <LayoutDashboard className="w-3.5 h-3.5 text-orange-500" />
                      <span>Open Invoices Dashboard</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        onOpenUpgrade(currentPlan === 'business' ? 'business' : 'pro');
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <CreditCard className="w-3.5 h-3.5 text-emerald-600" />
                      <span>{currentPlan === 'free' ? 'Upgrade to Pro / Business' : 'Manage Subscription Plan'}</span>
                    </button>

                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        openAuthModal('signin');
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-zinc-700 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <User className="w-3.5 h-3.5 text-blue-500" />
                      <span>Switch Account</span>
                    </button>
                  </div>

                  <div className="pt-1 border-t border-zinc-100 dark:border-zinc-800">
                    <button
                      onClick={() => {
                        setUserDropdownOpen(false);
                        signOut();
                      }}
                      className="w-full px-3 py-2 text-left text-xs font-semibold text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 rounded-lg flex items-center gap-2 cursor-pointer transition-colors"
                    >
                      <LogOut className="w-3.5 h-3.5" />
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          ) : (
            <button
              onClick={() => openAuthModal('signin')}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold rounded-full bg-white text-zinc-800 border border-zinc-200 hover:border-zinc-300 hover:bg-zinc-50 shadow-xs cursor-pointer transition-all active:scale-[0.98]"
            >
              <User className="w-3.5 h-3.5 text-orange-600" />
              <span>Sign In</span>
            </button>
          )}

          {/* Interactive Micro Mascot in Header */}
          <div className="hidden lg:flex items-center" title="Navobill Animated Mascot">
            <MorphingMascot mode="cycle" size="custom" customSizeClass="w-7 h-7" interactive={true} />
          </div>

          {/* Signature Dark Pill Button with Circular Arrow */}
          <button
            onClick={onOpenGenerator}
            className="btn-pill-dark inline-flex items-center gap-2 pl-4 pr-2.5 py-2 text-xs font-bold cursor-pointer group"
          >
            <span>Create Invoice</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center text-white group-hover:bg-white group-hover:text-black transition-colors">
              <ArrowRight className="w-3 h-3" />
            </span>
          </button>
        </div>

        {/* Mobile Quick Create + Hamburger Button */}
        <div className="flex sm:hidden items-center gap-1.5 shrink-0">
          <button
            type="button"
            onClick={onOpenGenerator}
            className="btn-pill-dark inline-flex items-center gap-1.5 px-3 min-h-[38px] text-[11px] font-bold cursor-pointer whitespace-nowrap"
          >
            <span>Create</span>
            <ArrowRight className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[var(--foreground)] hover:bg-[var(--muted)] rounded-xl cursor-pointer transition-colors"
            aria-label="Toggle Navigation Menu"
            aria-expanded={mobileMenuOpen}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer Backdrop */}
      {mobileMenuOpen && (
        <div
          aria-hidden="true"
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 top-14 z-30 bg-black/40 backdrop-blur-[2px] sm:hidden"
        />
      )}

      {/* Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="relative z-40 sm:hidden border-t border-[var(--border)] bg-[var(--card)] px-4 pt-3 pb-safe max-h-[calc(100dvh-3.5rem)] overflow-y-auto shadow-xl">
          <nav aria-label="Mobile navigation" className="space-y-1">
            <a
              href="/invoice-generator"
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/invoice-generator');
                }
              }}
              className={`min-h-[44px] px-3 rounded-xl flex items-center justify-between text-sm transition-colors ${
                currentPath === '/invoice-generator'
                  ? 'bg-orange-500/10 text-orange-600 font-bold'
                  : 'text-orange-600 font-semibold hover:bg-[var(--muted)]'
              }`}
            >
              <span>Free Invoice Generator</span>
              <ArrowRight className="w-4 h-4 opacity-70" />
            </a>
            <a
              href="/templates"
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/templates');
                }
              }}
              className={`min-h-[44px] px-3 rounded-xl flex items-center text-sm transition-colors ${
                currentPath.startsWith('/templates')
                  ? 'bg-[var(--muted)] text-orange-600 font-bold'
                  : 'text-[var(--foreground)] font-medium hover:bg-[var(--muted)]'
              }`}
            >
              Invoice Templates
            </a>
            <a
              href="/tools"
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/tools');
                }
              }}
              className={`min-h-[44px] px-3 rounded-xl flex items-center text-sm transition-colors ${
                currentPath.startsWith('/tools')
                  ? 'bg-[var(--muted)] text-orange-600 font-bold'
                  : 'text-[var(--foreground)] font-medium hover:bg-[var(--muted)]'
              }`}
            >
              Free GST &amp; UPI Tools
            </a>
            <a
              href="/blog"
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/blog');
                }
              }}
              className={`min-h-[44px] px-3 rounded-xl flex items-center text-sm transition-colors ${
                currentPath.startsWith('/blog')
                  ? 'bg-[var(--muted)] text-orange-600 font-bold'
                  : 'text-[var(--foreground)] font-medium hover:bg-[var(--muted)]'
              }`}
            >
              Blog &amp; GST Guides
            </a>
            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenPlans();
              }}
              className="w-full min-h-[44px] px-3 rounded-xl flex items-center text-sm font-medium text-[var(--foreground)] hover:bg-[var(--muted)] transition-colors text-left cursor-pointer"
            >
              Plans &amp; Pricing
            </button>
            <a
              href="/about"
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/about');
                }
              }}
              className={`min-h-[44px] px-3 rounded-xl flex items-center text-sm transition-colors ${
                currentPath === '/about'
                  ? 'bg-[var(--muted)] text-orange-600 font-bold'
                  : 'text-[var(--foreground)] font-medium hover:bg-[var(--muted)]'
              }`}
            >
              About
            </a>
            <a
              href="/contact"
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (onNavigate) {
                  e.preventDefault();
                  onNavigate('/contact');
                }
              }}
              className={`min-h-[44px] px-3 rounded-xl flex items-center text-sm transition-colors ${
                currentPath === '/contact'
                  ? 'bg-[var(--muted)] text-orange-600 font-bold'
                  : 'text-[var(--foreground)] font-medium hover:bg-[var(--muted)]'
              }`}
            >
              Contact
            </a>
          </nav>

          <div className="mt-3 pt-3 pb-4 border-t border-[var(--border)] flex flex-col gap-2.5">
            {isAuthenticated && currentUser ? (
              <div className="p-3 bg-[var(--muted)]/50 rounded-xl border border-[var(--border)] space-y-2.5">
                <div className="flex items-center gap-2.5">
                  {currentUser.avatarUrl ? (
                    <img
                      src={currentUser.avatarUrl}
                      alt={`${currentUser.name} profile photo`}
                      width={36}
                      height={36}
                      loading="lazy"
                      decoding="async"
                      referrerPolicy="no-referrer"
                      className="w-9 h-9 rounded-full object-cover shrink-0"
                    />
                  ) : (
                    <div className="w-9 h-9 rounded-full bg-orange-600 text-white font-bold flex items-center justify-center text-xs shrink-0">
                      {currentUser.name.charAt(0)}
                    </div>
                  )}
                  <div className="overflow-hidden min-w-0 flex-1">
                    <div className="text-xs font-bold text-[var(--foreground)] truncate">{currentUser.name}</div>
                    <div className="text-[11px] text-[var(--muted-foreground)] truncate font-mono">{currentUser.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenDashboard();
                    }}
                    className="flex-1 min-h-[44px] px-3 bg-[var(--card)] border border-[var(--border)] text-xs font-semibold rounded-xl text-center cursor-pointer"
                  >
                    Dashboard
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      signOut();
                    }}
                    className="min-h-[44px] px-3.5 bg-rose-50 dark:bg-rose-950/30 text-rose-600 border border-rose-200 dark:border-rose-900/40 text-xs font-semibold rounded-xl cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  openAuthModal('signin');
                }}
                className="w-full min-h-[46px] bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 border border-zinc-200 dark:border-zinc-700 text-xs font-bold rounded-xl flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <User className="w-4 h-4 text-orange-600" />
                <span>Sign In / Create Account</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenGenerator();
              }}
              className="btn-pill-dark w-full min-h-[46px] justify-center inline-flex items-center gap-2 text-xs font-bold cursor-pointer"
            >
              <span>Create Invoice Now</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
