/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */
import { useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { ErrorBoundary } from './components/ErrorBoundary';
import { SiteFooter } from './components/SiteFooter';
import { SiteHeader } from './components/SiteHeader';
import { TrojaxProvider, useTrojax } from './context/TrojaxContext';
import { HIDDEN_ADMIN_ROUTE, useSpaRoute } from './lib/router';
import { AboutPage } from './pages/AboutPage';
import { AdminPage } from './pages/AdminPage';
import { HomePage } from './pages/HomePage';
import { LegalPage } from './pages/LegalPage';
import { NotFoundPage } from './pages/NotFoundPage';
import { ProjectDetailPage } from './pages/ProjectDetailPage';
import { ServiceDetailPage } from './pages/ServiceDetailPage';

function TrojaxShell() {
  const { pathname, activeHash, navigate } = useSpaRoute();
  const { effectiveSettings, projects, services } = useTrojax();
  const [preselectedInquiryService, setPreselectedInquiryService] = useState<string | undefined>(
    undefined,
  );

  const isPrivateAdminRoute =
    pathname === HIDDEN_ADMIN_ROUTE || pathname.startsWith(`${HIDDEN_ADMIN_ROUTE}/`);

  // Dynamic per-route SEO metadata & JSON-LD structured data
  useEffect(() => {
    let title = effectiveSettings.seoTitle || 'TROJAX — Creative Technology & Web Development Agency';
    let description = effectiveSettings.seoDescription;

    if (pathname === '/about') {
      title = `About — ${effectiveSettings.siteName}`;
      description = effectiveSettings.aboutIntro || description;
    } else if (pathname === '/privacy-policy') {
      title = `Privacy Policy — ${effectiveSettings.siteName}`;
    } else if (pathname === '/terms') {
      title = `Terms of Service — ${effectiveSettings.siteName}`;
    } else if (pathname.startsWith('/projects/')) {
      const slug = pathname.replace('/projects/', '').replace(/\/$/, '');
      const proj = projects.find((p) => p.slug === slug && p.status === 'published');
      if (proj) {
        title = `${proj.title} — ${effectiveSettings.siteName}`;
        description = proj.shortSummary || proj.description.slice(0, 160);
      }
    } else if (pathname.startsWith('/services/')) {
      const slug = pathname.replace('/services/', '').replace(/\/$/, '');
      const svc = services.find((s) => s.slug === slug && s.status === 'published');
      if (svc) {
        title = `${svc.title} — ${effectiveSettings.siteName}`;
        description = svc.shortDescription;
      }
    } else if (isPrivateAdminRoute) {
      title = `Studio Control — ${effectiveSettings.siteName}`;
    }

    document.title = title;
    const metaDesc = document.querySelector('meta[name="description"]');
    if (metaDesc) metaDesc.setAttribute('content', description);
    const ogTitle = document.querySelector('meta[property="og:title"]');
    if (ogTitle) ogTitle.setAttribute('content', title);
    const ogDesc = document.querySelector('meta[property="og:description"]');
    if (ogDesc) ogDesc.setAttribute('content', description);

    // Inject Organization + Flagship SoftwareApplication JSON-LD for public routes
    const scriptId = 'trojax-jsonld';
    let ldScript = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!isPrivateAdminRoute) {
      if (!ldScript) {
        ldScript = document.createElement('script');
        ldScript.id = scriptId;
        ldScript.type = 'application/ld+json';
        document.head.appendChild(ldScript);
      }
      const origin = window.location.origin;
      ldScript.textContent = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            name: effectiveSettings.siteName,
            description: effectiveSettings.seoDescription,
            url: origin,
          },
          {
            '@type': 'SoftwareApplication',
            name: 'THE TroGYM',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web',
            creator: {
              '@type': 'Organization',
              name: effectiveSettings.siteName,
            },
          },
        ],
      });
    } else if (ldScript) {
      ldScript.remove();
    }
  }, [pathname, effectiveSettings, projects, services, isPrivateAdminRoute]);

  const renderPage = () => {
    if (isPrivateAdminRoute) {
      return <AdminPage navigate={navigate} />;
    }

    if (pathname === '/') {
      return (
        <HomePage
          navigate={navigate}
          preselectedService={preselectedInquiryService}
          onSelectInquiryService={(name) => setPreselectedInquiryService(name)}
        />
      );
    }

    if (pathname === '/about') {
      return <AboutPage navigate={navigate} />;
    }

    if (pathname === '/privacy-policy') {
      return <LegalPage type="privacy" navigate={navigate} />;
    }

    if (pathname === '/terms') {
      return <LegalPage type="terms" navigate={navigate} />;
    }

    if (pathname.startsWith('/projects/')) {
      const slug = pathname.replace('/projects/', '').replace(/\/$/, '');
      return (
        <ProjectDetailPage
          slug={slug}
          navigate={navigate}
          onRequestDemoProject={(name) => setPreselectedInquiryService(name)}
        />
      );
    }

    if (pathname.startsWith('/services/')) {
      const slug = pathname.replace('/services/', '').replace(/\/$/, '');
      return (
        <ServiceDetailPage
          slug={slug}
          navigate={navigate}
          onSelectInquiryService={(name) => setPreselectedInquiryService(name)}
        />
      );
    }

    return <NotFoundPage navigate={navigate} />;
  };

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#0F172A]">
      {!isPrivateAdminRoute && (
        <SiteHeader pathname={pathname} activeHash={activeHash} navigate={navigate} />
      )}
      <main className="flex-1">{renderPage()}</main>
      {!isPrivateAdminRoute && <SiteFooter navigate={navigate} />}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <TrojaxProvider>
          <TrojaxShell />
        </TrojaxProvider>
      </MotionConfig>
    </ErrorBoundary>
  );
}
