import { Fragment } from 'react';
import { useTrojax } from '../context/TrojaxContext';
import { AboutTeamSection } from '../components/AboutTeamSection';
import { HeroSection } from '../components/HeroSection';
import { InquirySection } from '../components/InquirySection';
import { PricingSection } from '../components/PricingSection';
import { ProcessSection } from '../components/ProcessSection';
import { ProjectsShowcaseSection } from '../components/ProjectsShowcaseSection';
import { ServiceSelectorSection } from '../components/ServiceSelectorSection';
import { TechMarqueeSection } from '../components/TechMarqueeSection';
import { TestimonialsFaqSection } from '../components/TestimonialsFaqSection';
import type { HomepageSectionId } from '../shared/types';

interface HomePageProps {
  navigate: (to: string) => void;
  preselectedService?: string;
  onSelectInquiryService?: (serviceName: string) => void;
}

export function HomePage({
  navigate,
  preselectedService,
  onSelectInquiryService,
}: HomePageProps) {
  const { effectiveSettings } = useTrojax();

  const orderedSections = [...effectiveSettings.sectionsConfig]
    .filter((s) => s.visible)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  // Deduplicate pricing + calculator rendering if both exist in sectionsConfig
  let pricingRendered = false;
  let testimonialsFaqRendered = false;

  const renderSection = (id: HomepageSectionId) => {
    switch (id) {
      case 'hero':
        return <HeroSection navigate={navigate} />;
      case 'marquee':
        return <TechMarqueeSection />;
      case 'services':
        return <ServiceSelectorSection navigate={navigate} />;
      case 'projects':
        return (
          <ProjectsShowcaseSection
            navigate={navigate}
            onRequestDemoProject={(title) => onSelectInquiryService?.(title)}
          />
        );
      case 'pricing':
      case 'calculator':
        if (pricingRendered) return null;
        pricingRendered = true;
        return <PricingSection navigate={navigate} />;
      case 'process':
        return <ProcessSection />;
      case 'about':
        return <AboutTeamSection navigate={navigate} showLearnMoreButton />;
      case 'testimonials':
      case 'faqs':
        if (testimonialsFaqRendered) return null;
        testimonialsFaqRendered = true;
        return <TestimonialsFaqSection />;
      case 'contact':
        return <InquirySection preselectedService={preselectedService} />;
      default:
        return null;
    }
  };

  return (
    <div>
      {orderedSections.map((sec) => (
        <Fragment key={sec.id}>{renderSection(sec.id)}</Fragment>
      ))}
    </div>
  );
}
