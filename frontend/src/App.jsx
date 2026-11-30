import { lazy, Suspense } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import HomePage from './pages/HomePage';
import ScrollToHash from './components/layout/ScrollToHash';
import SectionCursor from './components/layout/SectionCursor';
import RouteMotion from './components/layout/RouteMotion';
import IntroLoader from './components/layout/IntroLoader';
import ThemeSettings from './components/layout/ThemeSettings';

// Route-level code splitting for non-critical pages
const ProjectsPage = lazy(() => import('./pages/ProjectsPage'));
const ProjectDetailPage = lazy(() => import('./pages/ProjectDetailPage'));
const AboutPage = lazy(() => import('./pages/AboutPage'));
const ContactPage = lazy(() => import('./pages/ContactPage'));
const BlogPage = lazy(() => import('./pages/BlogPage'));

// Loading fallback — minimal to avoid layout shift
const PageLoader = () => (
  <div
    style={{
      minHeight: '100dvh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'var(--color-text-muted)',
      fontSize: 'var(--text-sm)',
      fontFamily: 'var(--font-body)',
    }}
    role="status"
    aria-live="polite"
    aria-label="Loading page..."
  >
    Loading...
  </div>
);

const RouteFooter = () => {
  const { pathname } = useLocation();
  return pathname === '/contact' ? null : <Footer />;
};

function App() {
  return (
    <BrowserRouter>
      <ScrollToHash />
      <Navbar />
      <SectionCursor />
      <RouteMotion />
      <IntroLoader />
      <ThemeSettings />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/home" element={<Navigate to="/" replace />} />
          <Route path="/projects" element={<ProjectsPage />} />
          <Route path="/projects/:slug" element={<ProjectDetailPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/contact" element={<ContactPage />} />
          <Route path="/blog" element={<BlogPage />} />
          {/* Legacy route redirects */}
          <Route path="/project" element={<Navigate to="/projects" replace />} />
          <Route path="/portfolio" element={<Navigate to="/" replace />} />
          {/* 404 fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </Suspense>
      <RouteFooter />
    </BrowserRouter>
  );
}

export default App;
