import { type ReactNode, useEffect, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Globe,
  FolderKanban,
  Layers,
  Image as ImageIcon,
  Star,
  HelpCircle,
  Newspaper,
  Inbox,
  Mail,
  Search as SearchIcon,
  BarChart3,
  Settings as SettingsIcon,
  Users,
  LogOut,
  Menu,
  ChevronRight,
  X,
} from 'lucide-react';
import { useAuth } from '@/lib/authContext';

const NAV = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/services', label: 'Services', icon: Globe },
  { to: '/admin/portfolio', label: 'Portfolio', icon: FolderKanban },
  { to: '/admin/case-studies', label: 'Case Studies', icon: Layers },
  { to: '/admin/media', label: 'Media Library', icon: ImageIcon },
  { to: '/admin/testimonials', label: 'Testimonials', icon: Star },
  { to: '/admin/faqs', label: 'FAQs', icon: HelpCircle },
  { to: '/admin/blog', label: 'Blog', icon: Newspaper },
  { to: '/admin/enquiries', label: 'Enquiries', icon: Inbox },
  { to: '/admin/messages', label: 'Messages', icon: Mail },
  { to: '/admin/seo', label: 'SEO Manager', icon: SearchIcon },
  { to: '/admin/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/admin/settings', label: 'Settings', icon: SettingsIcon },
  { to: '/admin/users', label: 'Admin Users', icon: Users },
];

function BrandLockup({ mobile = false }: { mobile?: boolean }) {
  return (
    <div
      className={
        mobile
          ? 'ml-2.5 flex flex-col justify-center min-w-0 select-none leading-none'
          : 'ml-3 flex flex-col justify-center min-w-0 select-none leading-none'
      }
    >
      <span className="leading-tight">
        <span className="block font-display font-semibold text-coolwhite text-base">MAHARAVI</span>
        <span className="block text-[10px] font-semibold tracking-[0.22em] uppercase text-muted-text">
          Digi Creations
        </span>
      </span>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, roleLoading, signOut } = useAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const pending = loading || (!!user && roleLoading);

  useEffect(() => {
    if (!pending && (!user || !isAdmin)) {
      navigate('/admin/login', { replace: true });
    }
  }, [pending, user, isAdmin, navigate]);

  if (pending) return null;

  if (!user || !isAdmin) return null;

  const handleLogout = async () => {
    setSidebarOpen(false);
    await signOut();
    navigate('/admin/login');
  };

  return (
    <div className="min-h-screen bg-midnight-deep flex">
      <aside
        className={`fixed lg:sticky top-0 h-screen w-64 shrink-0 border-r border-white/10 bg-[#050B18] z-40 flex flex-col transition-transform duration-300 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="h-[72px] flex items-center justify-between px-3.5 border-b border-white/10">
          <div className="flex items-center min-w-0">
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close admin menu"
              title="Close menu"
              className="lg:hidden rounded-lg p-1.5 text-muted-text hover:bg-white/10 hover:text-coolwhite transition-colors"
            >
              <X size={18} />
            </button>
            <Link to="/admin" onClick={() => setSidebarOpen(false)} className="flex items-center min-w-0">
              <img
                src="/logo.png"
                alt="Maharavi Digi Creations"
                className="h-12 w-12 shrink-0 rounded-lg object-contain  p-0.5"
              />
              <BrandLockup />
            </Link>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-3 pr-2.5 pl-1.5 space-y-0.5" aria-label="Admin navigation">
          {NAV.map(({ to, label, icon: Icon, ...rest }) => (
            <NavLink
              key={to}
              to={to}
              end={'end' in rest ? rest.end : false}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                `group relative overflow-hidden flex items-center justify-between rounded-r-full rounded-l-xl pr-3 pl-3.5 py-2 text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/35 shadow-[0_0_20px_rgba(34,211,238,0.12)]'
                    : 'text-muted-text hover:text-coolwhite hover:bg-white/5 border border-transparent'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {isActive && (
                    <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-cyan-400 shadow-[0_0_12px_rgba(34,211,238,0.9)]" />
                  )}
                  <span className="flex items-center gap-2.5 min-w-0">
                    <Icon
                      size={15}
                      className={
                        isActive
                          ? 'text-cyan-300 shrink-0 drop-shadow-[0_0_8px_rgba(34,211,238,0.85)]'
                          : 'text-muted-text group-hover:text-cyan-300 shrink-0'
                      }
                    />
                    <span className="truncate">{label}</span>
                  </span>
                  {isActive && (
                    <ChevronRight
                      size={14}
                      className="text-cyan-300 shrink-0 drop-shadow-[0_0_6px_rgba(34,211,238,0.8)]"
                    />
                  )}
                </>
              )}
            </NavLink>
          ))}
        </nav>

      <div className="border-t border-white/10 p-3">
  <div className="w-full flex items-center gap-2.5 rounded-xl px-3.5 py-2">
    <div className="h-8 w-8 shrink-0 rounded-lg bg-cyan-400/10 border border-cyan-400/30 flex items-center justify-center">
      <span className="text-sm font-bold text-cyan-300">M</span>
    </div>

    <div className="min-w-0">
      <p className="truncate text-[13px] lg:text-[14px] font-semibold text-coolwhite">
        Maharavi Admin
      </p>
      <p className="text-[11px] text-slate-400">
        Administrator
      </p>
    </div>
  </div>
</div>
      </aside>

      {sidebarOpen && (
        <div className="fixed inset-0 bg-black/60 z-30 lg:hidden" onClick={() => setSidebarOpen(false)} />
      )}

      <div className="flex-1 min-w-0">
        <header className="lg:hidden sticky top-0 z-20 glass h-16 flex items-center px-3.5">
          <button
            onClick={() => setSidebarOpen(true)}
            aria-label="Open admin menu"
            className="p-2 text-coolwhite shrink-0"
          >
            <Menu size={20} />
          </button>

          <Link to="/admin" className="flex items-center min-w-0">
            <img
              src="/logo.png"
              alt="Maharavi Digi Creations"
              className="h-12 w-12 shrink-0 rounded-lg object-contain  p-0.5"
            />
            <BrandLockup mobile />
          </Link>

          <button
            onClick={handleLogout}
            aria-label="Logout"
            title="Logout"
            className="ml-auto rounded-lg p-2 text-red-400 hover:bg-red-500/10 hover:text-red-300 transition-colors shrink-0"
          >
            <LogOut size={18} />
          </button>
        </header>

        <div className="p-5 md:p-8 max-w-7xl">{children}</div>
      </div>
    </div>
  );
}