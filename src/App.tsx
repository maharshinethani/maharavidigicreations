import { lazy, Suspense } from 'react';
import { Routes, Route, Outlet, useLocation } from 'react-router-dom';
import { useEffect } from 'react';
import { Navbar } from '@/components/layout/Navbar';
import { Footer } from '@/components/layout/Footer';
import { WhatsAppButton } from '@/components/layout/WhatsAppButton';
import { StickyMobileCta } from '@/components/layout/StickyMobileCta';
import { Preloader } from '@/components/layout/Preloader';
import { SetupNotice } from '@/components/common/SetupNotice';
import { CookieConsent } from '@/components/common/CookieConsent';
import { isSupabaseConfigured } from '@/lib/supabase';
import { useAnalytics } from '@/lib/analytics';

const Home = lazy(() => import('@/pages/Home'));
const About = lazy(() => import('@/pages/About'));
const Services = lazy(() => import('@/pages/Services'));
const ServiceDetail = lazy(() => import('@/pages/ServiceDetail'));
const Portfolio = lazy(() => import('@/pages/Portfolio'));
const CaseStudy = lazy(() => import('@/pages/CaseStudy'));
const Contact = lazy(() => import('@/pages/Contact'));
const ThankYou = lazy(() => import('@/pages/ThankYou'));
const Blog = lazy(() => import('@/pages/Blog'));
const BlogPost = lazy(() => import('@/pages/BlogPost'));
const PrivacyPolicy = lazy(() => import('@/pages/PrivacyPolicy'));
const CookiePolicy = lazy(() => import('@/pages/CookiePolicy'));
const Terms = lazy(() => import('@/pages/Terms'));
const NotFound = lazy(() => import('@/pages/NotFound'));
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

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [pathname]);
  return null;
}

function PageLoader() {
  return (
    <div className="min-h-screen bg-midnight flex items-center justify-center">
      <div className="h-10 w-10 rounded-full border-2 border-cyan-accent border-t-transparent animate-spin" />
    </div>
  );
}

function PublicLayout() {
  return (
    <div className="public-page-surface min-h-screen flex flex-col">
      <Preloader />
      <Navbar />
      <main className="flex-1 min-w-0">
        <Suspense fallback={<PageLoader />}>
          <Outlet />
        </Suspense>
      </main>
      <Footer />
      <WhatsAppButton />
      <StickyMobileCta />
    </div>
  );
}

function AdminGuard() {
  // Route-level gate; detailed auth check lives in AdminLayout.
  return (
    <Suspense fallback={<PageLoader />}>
      <Outlet />
    </Suspense>
  );
}

export default function App() {
  useAnalytics();

  if (!isSupabaseConfigured()) {
    return <SetupNotice />;
  }

  return (
    <>
      <ScrollToTop />
      <CookieConsent />
      <Routes>
        <Route element={<PublicLayout />}>
          <Route path="/" element={<Home />} />
          <Route path="/about" element={<About />} />
          <Route path="/services" element={<Services />} />
          <Route path="/services/:slug" element={<ServiceDetail />} />
          <Route path="/portfolio" element={<Portfolio />} />
          <Route path="/portfolio/:slug" element={<CaseStudy />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/thank-you" element={<ThankYou />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/privacy-policy" element={<PrivacyPolicy />} />
          <Route path="/cookie-policy" element={<CookiePolicy />} />
          <Route path="/terms-and-conditions" element={<Terms />} />
          <Route path="*" element={<NotFound />} />
        </Route>

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin" element={<AdminGuard />}>
          <Route index element={<AdminLayout><AdminDashboard /></AdminLayout>} />
          <Route path="services" element={<AdminLayout><AdminServices /></AdminLayout>} />
          <Route path="portfolio" element={<AdminLayout><AdminPortfolio /></AdminLayout>} />
          <Route path="case-studies" element={<AdminLayout><AdminCaseStudies /></AdminLayout>} />
          <Route path="case-studies/:id" element={<AdminLayout><CaseStudyBuilder /></AdminLayout>} />
          <Route path="media" element={<AdminLayout><AdminMedia /></AdminLayout>} />
          <Route path="testimonials" element={<AdminLayout><AdminTestimonials /></AdminLayout>} />
          <Route path="faqs" element={<AdminLayout><AdminFaqs /></AdminLayout>} />
          <Route path="blog" element={<AdminLayout><AdminBlog /></AdminLayout>} />
          <Route path="enquiries" element={<AdminLayout><AdminEnquiries /></AdminLayout>} />
          <Route path="messages" element={<AdminLayout><AdminMessages /></AdminLayout>} />
          <Route path="seo" element={<AdminLayout><AdminSeo /></AdminLayout>} />
          <Route path="analytics" element={<AdminLayout><AdminAnalytics /></AdminLayout>} />
          <Route path="settings" element={<AdminLayout><AdminSettings /></AdminLayout>} />
          <Route path="users" element={<AdminLayout><AdminUsers /></AdminLayout>} />
        </Route>
      </Routes>
    </>
  );
}
