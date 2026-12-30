import { lazy, Suspense, useCallback, useEffect, useState, type ReactNode } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { StatusBar, Style } from '@capacitor/status-bar';
import { Capacitor } from '@capacitor/core';
import { AuthProvider } from '@/lib/auth';
import { useAuth } from '@/lib/authContext';
import { isSupabaseConfigured } from '@/lib/supabase';
import { AppPreloader } from '@/mobile/AppPreloader';
import { AndroidBackHandler } from '@/mobile/AndroidBackHandler';
import { PushRegistration } from '@/mobile/PushRegistration';

const AdminLogin = lazy(() => import('@/admin/Auth/Login'));
const AdminLayout = lazy(() => import('@/admin/AdminLayout'));
const AdminDashboard = lazy(() => import('@/admin/Dashboard/Dashboard'));
const AdminServices = lazy(() => import('@/admin/Services/Services'));
const AdminPortfolio = lazy(() => import('@/admin/Portfolio/Portfolio'));
const AdminCaseStudies = lazy(() => import('@/admin/CaseStudies/CaseStudyList'));
const CaseStudyBuilder = lazy(() => import('@/admin/CaseStudies/CaseStudyBuilder'));
const AdminMedia = lazy(() => import('@/admin/MediaLibrary/MediaLibrary'));
const AdminTestimonials = lazy(() => import('@/admin/Testimonials/Testimonials'));
const AdminFaqs = lazy(() => import('@/admin/FAQs/Faqs'));
const AdminBlog = lazy(() => import('@/admin/Blog/Blog'));
const AdminEnquiries = lazy(() => import('@/admin/Enquiries/Enquiries'));
const AdminMessages = lazy(() => import('@/admin/Enquiries/Messages'));
const AdminSeo = lazy(() => import('@/admin/SEO/SeoManager'));
const AdminSettings = lazy(() => import('@/admin/Settings/Settings'));
const AdminUsers = lazy(() => import('@/admin/Users/Users'));
const AdminAnalytics = lazy(() => import('@/admin/Analytics/Analytics'));

function AdminAppLoader() {
  return (
    <div className="min-h-screen bg-midnight flex items-center justify-center safe-area-top safe-area-bottom">
      <div className="h-10 w-10 rounded-full border-2 border-cyan-accent border-t-transparent animate-spin" />
    </div>
  );
}

function AdminGuard({ children }: { children: ReactNode }) {
  return <Suspense fallback={<AdminAppLoader />}>{children}</Suspense>;
}

// Signed-in admins land straight on the dashboard on every app open;
// the login screen only appears after an explicit logout.
function SessionGate({ children }: { children: ReactNode }) {
  const { user, isAdmin, loading, roleLoading } = useAuth();
  // Wait for both the session AND the profiles role check to settle on
  // refresh before showing anything, so the dashboard restores instantly
  // without a login flash or a wrong "Access denied" screen.
  if (loading || (!!user && roleLoading)) return <AdminAppLoader />;
  if (user && !isAdmin) {
    return (
      <div className="min-h-screen bg-midnight-deep flex items-center justify-center p-6 safe-area-top safe-area-bottom">
        <div className="text-center max-w-sm">
          <h1 className="font-display text-2xl font-semibold text-coolwhite mb-3">Access denied</h1>
          <p className="text-sm text-muted-text">This account does not have admin access.</p>
        </div>
      </div>
    );
  }
  return <>{children}</>;
}

export default function AdminApp() {
  const [booted, setBooted] = useState(false);
  const [preloaderDone, setPreloaderDone] = useState(false);
  const handlePreloaderComplete = useCallback(() => setPreloaderDone(true), []);

  useEffect(() => {
    const boot = async () => {
      if (Capacitor.isNativePlatform()) {
        try {
          await StatusBar.setStyle({ style: Style.Light });
          await StatusBar.setBackgroundColor({ color: '#0a0e1a' });
          await StatusBar.setOverlaysWebView({ overlay: false });
        } catch {
          // Native styling is best-effort; system defaults remain safe.
        }
      }
      setBooted(true);
    };
    boot();
  }, []);

  if (!booted || !preloaderDone) {
    return <AppPreloader onComplete={handlePreloaderComplete} />;
  }

  if (!isSupabaseConfigured()) {
    return (
      <div className="min-h-screen bg-midnight-deep flex items-center justify-center p-6 safe-area-top safe-area-bottom">
        <div className="text-center max-w-sm">
          <h1 className="font-display text-2xl font-semibold text-coolwhite mb-3">Configuration needed</h1>
          <p className="text-sm text-muted-text">
            The app is missing its Supabase connection details. Please rebuild the app with the project connection configured.
          </p>
        </div>
      </div>
    );
  }

  return (
    <AuthProvider>
      <HashRouter>
        <AndroidBackHandler />
        <PushRegistration />
        <Routes>
          <Route path="/admin/login" element={<AdminGuard><AdminLogin /></AdminGuard>} />
          <Route
            path="/admin"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminDashboard /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/services"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminServices /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/portfolio"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminPortfolio /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/case-studies"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminCaseStudies /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/case-studies/:id"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><CaseStudyBuilder /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/media"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminMedia /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/testimonials"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminTestimonials /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/faqs"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminFaqs /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/blog"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminBlog /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/enquiries"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminEnquiries /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/messages"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminMessages /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/seo"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminSeo /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/analytics"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminAnalytics /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/settings"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminSettings /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route
            path="/admin/users"
            element={
              <SessionGate>
                <AdminGuard><AdminLayout><AdminUsers /></AdminLayout></AdminGuard>
              </SessionGate>
            }
          />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Routes>
      </HashRouter>
    </AuthProvider>
  );
}
