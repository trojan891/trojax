import { ArrowLeft, ArrowRight, CheckCircle2, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { SafeImage } from '../components/SafeImage';

interface ProjectDetailPageProps {
  slug: string;
  navigate: (to: string) => void;
  onRequestDemoProject?: (projectTitle: string) => void;
}

export function ProjectDetailPage({
  slug,
  navigate,
  onRequestDemoProject,
}: ProjectDetailPageProps) {
  const { projects } = useTrojax();
  const project = projects.find((p) => p.slug === slug && p.status === 'published');

  if (!project) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#0F172A]">Project Not Found</h1>
        <p className="text-[#64748B]">
          This project may be unpublished or removed. Explore our active work on the home page.
        </p>
        <button
          type="button"
          onClick={() => navigate('/#projects')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0EA5E9] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Projects</span>
        </button>
      </div>
    );
  }

  // Only show implemented & published features
  const visibleFeatures = project.features.filter((f) => f.implemented && f.published);

  return (
    <div className="bg-white">
      {/* Header Banner */}
      <section className="bg-gradient-to-b from-[#F8FAFC] to-white border-b border-[#DCEAF5] py-14 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <button
            type="button"
            onClick={() => navigate('/#projects')}
            className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0369A1] hover:text-[#0EA5E9]"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Projects</span>
          </button>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-5">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="px-2.5 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] text-xs font-semibold">
                  {project.category}
                </span>
                {project.systemBadge && (
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#0EA5E9]">
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>{project.systemBadge}</span>
                  </span>
                )}
              </div>

              <h1 className="font-display text-4xl sm:text-5xl font-extrabold text-[#0F172A]">
                {project.title}
              </h1>

              <p className="text-base sm:text-lg text-[#475569] leading-relaxed">
                {project.description}
              </p>

              {project.technologies.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {project.technologies.map((tech) => (
                    <span
                      key={tech}
                      className="px-3 py-1 rounded-lg bg-white border border-[#DCEAF5] text-xs font-semibold text-[#0369A1]"
                    >
                      {tech}
                    </span>
                  ))}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => {
                    onRequestDemoProject?.(project.title);
                    navigate('/#contact');
                  }}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                >
                  <span>Request Demo</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/#calculator')}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-lg border border-[#DCEAF5] bg-white hover:border-[#38BDF8] text-[#0F172A] text-sm font-semibold transition-colors"
                >
                  <span>Get Pricing</span>
                </button>
                {project.liveDemoUrl && (
                  <a
                    href={project.liveDemoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-3 text-sm font-semibold text-[#0369A1] hover:underline"
                  >
                    <span>Open Live Link</span>
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden border border-[#DCEAF5] shadow-lg bg-[#E0F2FE]">
                <SafeImage
                  src={project.coverImageUrl}
                  alt={project.title}
                  fallbackTitle={project.title}
                  fallbackSubtitle={project.systemBadge}
                  eager
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Implemented & Published Feature Modules */}
      {visibleFeatures.length > 0 && (
        <section id="features" className="py-16 lg:py-20 bg-[#F8FAFC] border-b border-[#DCEAF5]">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2">
                <Layers className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>System Capabilities</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0F172A]">
                Implemented Modules in {project.title}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-[#64748B]">
                Every module listed below is built, verified, and configurable for your branch deployment.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {visibleFeatures.map((feat, idx) => (
                <div
                  key={feat.id}
                  className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-2.5 shadow-xs hover:border-[#38BDF8] transition-colors"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-2 text-xs font-mono font-semibold text-[#0EA5E9]">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>MODULE {String(idx + 1).padStart(2, '0')}</span>
                    </span>
                  </div>
                  <h3 className="font-display text-base font-bold text-[#0F172A]">{feat.title}</h3>
                  {feat.description && (
                    <p className="text-sm text-[#64748B] leading-relaxed">{feat.description}</p>
                  )}
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Optional Gallery */}
      {project.galleryUrls.length > 0 && (
        <section className="py-16 bg-white">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
            <h2 className="font-display text-2xl font-bold text-[#0F172A]">Architecture Visuals</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {project.galleryUrls.map((url, idx) => (
                <div
                  key={idx}
                  className="aspect-[16/9] rounded-2xl overflow-hidden border border-[#DCEAF5] bg-[#E0F2FE]"
                >
                  <SafeImage
                    src={url}
                    alt={`${project.title} visual ${idx + 1}`}
                    fallbackTitle={project.title}
                  />
                </div>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
