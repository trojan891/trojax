import { AboutTeamSection } from '../components/AboutTeamSection';
import { InquirySection } from '../components/InquirySection';
import { ProcessSection } from '../components/ProcessSection';

interface AboutPageProps {
  navigate: (to: string) => void;
}

export function AboutPage({ navigate }: AboutPageProps) {
  return (
    <div>
      <AboutTeamSection navigate={navigate} showLearnMoreButton={false} />
      <ProcessSection />
      <InquirySection />
    </div>
  );
}
