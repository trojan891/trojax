import { useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, CheckCircle2, ExternalLink, Layers, Sparkles } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { BUNDLED_STUDIO_VISUALS } from '../lib/assetMap';
import { SafeImage } from './SafeImage';

interface ProjectsShowcaseSectionProps {
  navigate: (to: string) => void;
  onRequestDemoProject?: (projectTitle: string) => void;
}

export function ProjectsShowcaseSection({
  navigate,
  onRequestDemoProject,
}: ProjectsShowcaseSectionProps) {
  const { projects, projectCategories } = useTrojax();
  const [activeCategory, setActiveCategory] = useState<string>('All Projects');

  const publishedProjects = projects.filter((p) => p.status === 'published');
  const visibleCategories = projectCategories.filter((c) => c.visible);

  if (publishedProjects.length === 0) {
    return null;
  }

  const filteredProjects =
    activeCategory === 'All Projects'
      ? publishedProjects
      : publishedProjects.filter(
          (p) => p.category.toLowerCase() === activeCategory.toLowerCase(),
        );

  const trogymProject = publishedProjects.find((p) => p.slug === 'the-trogym') ?? publishedProjects[0];
  const visibleTrogymFeatures =
    trogymProject?.features.filter((f) => f.implemented && f.published) ?? [];

  return (
    <section id="projects" className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-[#DCEAF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Ready-to-Deploy Solutions Spotlight */}
        {trogymProject && (
          <div
            id="solutions"
            className="rounded-2xl border border-[#DCEAF5] bg-white overflow-hidden shadow-[0_20px_50px_-24px_rgba(3,105,161,0.18)]"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-7 p-6 sm:p-10 flex flex-col justify-between space-y-6">
                <div className="space-y-4">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.14em] text-[#0369A1]">
                      <Sparkles className="w-3.5 h-3.5 text-[#0EA5E9]" />
                      <span>Ready-to-Deploy Business Solution</span>
                    </span>
                    {trogymProject.systemBadge && (
                      <span className="px-2.5 py-0.5 rounded-md bg-[#E0F2FE] text-[#0369A1] text-xs font-semibold">
                        {trogymProject.systemBadge}
                      </span>
                    )}
                  </div>

                  <h2 className="font-display text-3xl sm:text-4xl font-extrabold text-[#0F172A]">
                    {trogymProject.title}
                  </h2>

                  <p className="text-[#64748B] text-base leading-relaxed">
                    {trogymProject.shortSummary || trogymProject.description}
                  </p>

                  {visibleTrogymFeatures.length > 0 && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
                      {visibleTrogymFeatures.slice(0, 6).map((feat) => (
                        <div key={feat.id} className="flex items-center gap-2 text-sm text-[#0F172A]">
                          <CheckCircle2 className="w-4 h-4 text-[#0EA5E9] shrink-0" />
                          <span className="truncate">{feat.title}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex flex-wrap items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${trogymProject.slug}`)}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold transition-colors"
                  >
                    <span>Explore Features ({visibleTrogymFeatures.length})</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onRequestDemoProject?.(trogymProject.title);
                      navigate('/#contact');
                    }}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white hover:border-[#38BDF8] text-[#0F172A] text-sm font-semibold transition-colors"
                  >
                    <span>Request Demo</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/#calculator')}
                    className="text-sm font-semibold text-[#0369A1] hover:text-[#0EA5E9] px-2 py-2 transition-colors"
                  >
                    Get Pricing →
                  </button>
                </div>
              </div>

              <div className="lg:col-span-5 relative min-h-[280px] bg-gradient-to-br from-[#E0F2FE] to-white border-t lg:border-t-0 lg:border-l border-[#DCEAF5]">
                <SafeImage
                  src={trogymProject.galleryUrls[0] || BUNDLED_STUDIO_VISUALS.solutionBlueprint}
                  alt={`${trogymProject.title} architecture overview`}
                  fallbackTitle={trogymProject.title}
                  fallbackSubtitle={trogymProject.systemBadge}
                />
                <div className="absolute bottom-4 left-4 right-4 rounded-xl bg-white/92 backdrop-blur-md border border-[#DCEAF5] p-3.5 shadow-md flex items-center justify-between gap-2">
                  <div>
                    <div className="text-xs font-bold text-[#0F172A]">Architecture Overview</div>
                    <div className="text-[11px] text-[#64748B]">
                      {visibleTrogymFeatures.length} live system modules ready
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate(`/projects/${trogymProject.slug}`)}
                    className="text-xs font-semibold text-[#0EA5E9] hover:text-[#0369A1]"
                  >
                    View Project →
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filterable Project Showcase Grid */}
        <div>
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2.5">
                <Layers className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>Selected Work &amp; Systems</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A]">
                Projects Built for Real Operations
              </h2>
            </div>

            {/* Category Filter Tabs */}
            <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Project categories">
              <button
                type="button"
                role="tab"
                aria-selected={activeCategory === 'All Projects'}
                onClick={() => setActiveCategory('All Projects')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all ${
                  activeCategory === 'All Projects'
                    ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white shadow-xs'
                    : 'bg-white border-[#DCEAF5] text-[#475569] hover:border-[#38BDF8]'
                }`}
              >
                All Projects
              </button>
              {visibleCategories.map((cat) => (
                <button
                  key={cat.id}
                  type="button"
                  role="tab"
                  aria-selected={activeCategory === cat.name}
                  onClick={() => setActiveCategory(cat.name)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold border whitespace-nowrap transition-all ${
                    activeCategory === cat.name
                      ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white shadow-xs'
                      : 'bg-white border-[#DCEAF5] text-[#475569] hover:border-[#38BDF8]'
                  }`}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          </div>

          {filteredProjects.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DCEAF5] bg-white p-10 text-center">
              <p className="font-display font-semibold text-[#0F172A]">
                No published projects in “{activeCategory}” yet.
              </p>
              <p className="text-sm text-[#64748B] mt-1">
                Try another category or explore THE TroGYM under Fitness.
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('All Projects')}
                className="mt-4 px-4 py-2 rounded-lg bg-[#E0F2FE] text-[#0369A1] text-xs font-semibold hover:bg-[#38BDF8]/25"
              >
                Show All Projects
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredProjects.map((project, index) => {
                const activeFeaturesCount = project.features.filter(
                  (f) => f.implemented && f.published,
                ).length;
                return (
                  <motion.article
                    key={project.id}
                    initial={{ opacity: 0, y: 14 }}
                    whileInView={{ opacity: 1, y: 0 }}
                    viewport={{ once: true, margin: '-40px' }}
                    transition={{ duration: 0.3, delay: index * 0.05 }}
                    className="group rounded-2xl border border-[#DCEAF5] bg-white overflow-hidden shadow-xs hover:shadow-lg hover:border-[#38BDF8] transition-all flex flex-col"
                  >
                    <div className="relative aspect-[16/10] overflow-hidden border-b border-[#DCEAF5] bg-[#E0F2FE]">
                      <SafeImage
                        src={project.coverImageUrl}
                        alt={project.title}
                        fallbackTitle={project.title}
                        fallbackSubtitle={project.category}
                        className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-500"
                      />
                      <div className="absolute top-3 left-3 px-2.5 py-1 rounded-md bg-white/92 backdrop-blur-sm border border-[#DCEAF5] text-[11px] font-mono font-semibold text-[#0369A1]">
                        {String(index + 1).padStart(2, '0')} / {project.category}
                      </div>
                    </div>

                    <div className="p-6 flex-1 flex flex-col justify-between space-y-5">
                      <div className="space-y-2.5">
                        {project.systemBadge && (
                          <span className="inline-block text-[11px] font-semibold uppercase tracking-wider text-[#0EA5E9]">
                            {project.systemBadge}
                          </span>
                        )}
                        <h3 className="font-display text-xl font-bold text-[#0F172A]">
                          {project.title}
                        </h3>
                        <p className="text-sm text-[#64748B] line-clamp-3 leading-relaxed">
                          {project.shortSummary || project.description}
                        </p>
                      </div>

                      <div className="space-y-4">
                        <div className="flex flex-wrap gap-1.5">
                          {project.technologies.slice(0, 4).map((tech) => (
                            <span
                              key={tech}
                              className="px-2 py-0.5 rounded bg-[#F8FAFC] border border-[#DCEAF5] text-[11px] font-medium text-[#475569]"
                            >
                              {tech}
                            </span>
                          ))}
                          {activeFeaturesCount > 0 && (
                            <span className="px-2 py-0.5 rounded bg-[#E0F2FE] text-[11px] font-semibold text-[#0369A1]">
                              {activeFeaturesCount} Modules
                            </span>
                          )}
                        </div>

                        <div className="pt-3 border-t border-[#DCEAF5] flex items-center justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => navigate(`/projects/${project.slug}`)}
                            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#0EA5E9] hover:text-[#0369A1]"
                          >
                            <span>View Project</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </button>

                          {project.liveDemoUrl ? (
                            <a
                              href={project.liveDemoUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-xs font-medium text-[#64748B] hover:text-[#0F172A]"
                            >
                              <span>Live</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                onRequestDemoProject?.(project.title);
                                navigate('/#contact');
                              }}
                              className="text-xs font-semibold text-[#0369A1] hover:underline"
                            >
                              Request Demo
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  </motion.article>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
