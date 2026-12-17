import { Code2, Cpu, Database, Globe, Layers, ShieldCheck, Smartphone, Terminal } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';

const ICON_MAP = {
  code: Code2,
  cpu: Cpu,
  database: Database,
  globe: Globe,
  layers: Layers,
  shield: ShieldCheck,
  smartphone: Smartphone,
  terminal: Terminal,
};

export function TechMarqueeSection() {
  const { technologies } = useTrojax();
  const publishedTech = technologies.filter((t) => t.status === 'published');

  // Auto-hide completely until admin adds & publishes technologies
  if (publishedTech.length === 0) {
    return null;
  }

  const duplicated = [...publishedTech, ...publishedTech, ...publishedTech];

  return (
    <section
      aria-label="Technology Stack"
      className="py-6 bg-[#F8FAFC] border-b border-[#DCEAF5] overflow-hidden"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-3 flex items-center justify-between">
        <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-[#0369A1]">
          Technologies We Engineer With
        </span>
      </div>

      <div className="relative flex overflow-hidden">
        <div className="animate-marquee flex items-center gap-4 px-2">
          {duplicated.map((tech, idx) => {
            const Icon = ICON_MAP[tech.iconName as keyof typeof ICON_MAP] ?? Code2;
            return (
              <div
                key={`${tech.id}-${idx}`}
                className="inline-flex items-center gap-3 px-4 py-2.5 rounded-xl bg-white border border-[#DCEAF5] shadow-xs shrink-0 hover:border-[#38BDF8] transition-colors"
              >
                <span className="w-8 h-8 rounded-lg bg-[#E0F2FE] text-[#0369A1] flex items-center justify-center">
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-[#0F172A] leading-none">{tech.name}</p>
                  <p className="text-[11px] text-[#64748B] mt-1 leading-none">{tech.category}</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
