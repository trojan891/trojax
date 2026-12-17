import { ArrowRight, CheckCircle2, Compass, ShieldCheck, Target } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { SafeImage } from './SafeImage';

interface AboutTeamSectionProps {
  navigate: (to: string) => void;
  showLearnMoreButton?: boolean;
}

export function AboutTeamSection({
  navigate,
  showLearnMoreButton = true,
}: AboutTeamSectionProps) {
  const { effectiveSettings, teamMembers } = useTrojax();
  const publishedTeam = teamMembers.filter((m) => m.status === 'published');
  const hasFounder = Boolean(effectiveSettings.aboutFounderName.trim());
  const hasAchievements = effectiveSettings.aboutAchievements.length > 0;

  return (
    <section id="about" className="py-20 lg:py-24 bg-white border-b border-[#DCEAF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          <div className="lg:col-span-6 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
              <Compass className="w-3.5 h-3.5 text-[#0EA5E9]" />
              <span>About {effectiveSettings.siteName}</span>
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance">
              {effectiveSettings.aboutHeading}
            </h2>
            {effectiveSettings.aboutIntro && (
              <p className="text-base text-[#475569] leading-relaxed">
                {effectiveSettings.aboutIntro}
              </p>
            )}

            {effectiveSettings.aboutSkills.length > 0 && (
              <div className="pt-2">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#64748B] mb-2.5">
                  Core Engineering Capabilities
                </p>
                <div className="flex flex-wrap gap-2">
                  {effectiveSettings.aboutSkills.map((skill) => (
                    <span
                      key={skill}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#DCEAF5] text-xs font-semibold text-[#0369A1]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#0EA5E9]" />
                      <span>{skill}</span>
                    </span>
                  ))}
                </div>
              </div>
            )}

            {showLearnMoreButton && (
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => navigate('/about')}
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#0EA5E9] hover:text-[#0369A1] transition-colors"
                >
                  <span>Read Full Studio Story</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>

          <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-2 gap-5">
            {effectiveSettings.aboutMission && (
              <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 space-y-3">
                <span className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center">
                  <Target className="w-5 h-5" />
                </span>
                <h3 className="font-display font-bold text-lg text-[#0F172A]">Our Mission</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {effectiveSettings.aboutMission}
                </p>
              </div>
            )}

            {effectiveSettings.aboutVision && (
              <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 space-y-3">
                <span className="w-10 h-10 rounded-xl bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </span>
                <h3 className="font-display font-bold text-lg text-[#0F172A]">Our Vision</h3>
                <p className="text-sm text-[#64748B] leading-relaxed">
                  {effectiveSettings.aboutVision}
                </p>
              </div>
            )}
          </div>
        </div>

        {/* Founder Spotlight (Only rendered when admin populates Founder details) */}
        {hasFounder && (
          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center gap-6">
            {effectiveSettings.aboutFounderImageUrl && (
              <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#DCEAF5] shrink-0">
                <SafeImage
                  src={effectiveSettings.aboutFounderImageUrl}
                  alt={effectiveSettings.aboutFounderName}
                  fallbackTitle={effectiveSettings.aboutFounderName}
                />
              </div>
            )}
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-[#0EA5E9]">
                {effectiveSettings.aboutFounderRole || 'Leadership'}
              </div>
              <h3 className="font-display text-xl font-bold text-[#0F172A]">
                {effectiveSettings.aboutFounderName}
              </h3>
              {effectiveSettings.aboutFounderBio && (
                <p className="text-sm text-[#64748B] max-w-3xl leading-relaxed">
                  {effectiveSettings.aboutFounderBio}
                </p>
              )}
            </div>
          </div>
        )}

        {/* Achievements (Only rendered when admin configures verified milestones) */}
        {hasAchievements && (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {effectiveSettings.aboutAchievements.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-5 text-center"
              >
                <div className="font-display text-2xl font-extrabold text-[#0369A1] tabular-nums">
                  {item.value}
                </div>
                <div className="text-xs font-medium text-[#64748B] mt-1">{item.label}</div>
              </div>
            ))}
          </div>
        )}

        {/* Team Members Grid (Auto-hidden until published team members exist) */}
        {publishedTeam.length > 0 && (
          <div className="space-y-6">
            <h3 className="font-display text-2xl font-bold text-[#0F172A]">Team Behind TROJAX</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {publishedTeam.map((member) => (
                <div
                  key={member.id}
                  className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] overflow-hidden"
                >
                  {member.photoUrl && (
                    <div className="aspect-[4/3] overflow-hidden border-b border-[#DCEAF5]">
                      <SafeImage
                        src={member.photoUrl}
                        alt={member.name}
                        fallbackTitle={member.name}
                        fallbackSubtitle={member.role}
                      />
                    </div>
                  )}
                  <div className="p-5 space-y-2">
                    <h4 className="font-display font-bold text-[#0F172A]">{member.name}</h4>
                    <p className="text-xs font-semibold text-[#0EA5E9]">{member.role}</p>
                    {member.bio && <p className="text-xs text-[#64748B] line-clamp-3">{member.bio}</p>}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
