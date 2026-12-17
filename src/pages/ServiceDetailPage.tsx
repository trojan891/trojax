import { ArrowLeft, ArrowRight, CheckCircle2 } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { SafeImage } from '../components/SafeImage';

interface ServiceDetailPageProps {
  slug: string;
  navigate: (to: string) => void;
  onSelectInquiryService?: (serviceTitle: string) => void;
}

export function ServiceDetailPage({
  slug,
  navigate,
  onSelectInquiryService,
}: ServiceDetailPageProps) {
  const { services } = useTrojax();
  const service = services.find((s) => s.slug === slug && s.status === 'published');

  if (!service) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-5">
        <h1 className="font-display text-3xl font-bold text-[#0F172A]">Service Not Found</h1>
        <p className="text-[#64748B]">This service page is not currently published.</p>
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#0EA5E9] text-white text-sm font-semibold"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Return Home</span>
        </button>
      </div>
    );
  }

  return (
    <div className="bg-white py-14 lg:py-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        <button
          type="button"
          onClick={() => navigate('/#services')}
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#0369A1] hover:text-[#0EA5E9]"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>All Services</span>
        </button>

        <div className="space-y-4">
          <span className="px-3 py-1 rounded-md bg-[#E0F2FE] text-[#0369A1] text-xs font-semibold">
            {service.category}
          </span>
          <h1 className="font-display text-4xl font-extrabold text-[#0F172A]">{service.title}</h1>
          <p className="text-lg text-[#475569] leading-relaxed">
            {service.fullDescription || service.shortDescription}
          </p>
        </div>

        {service.imageUrl && (
          <div className="aspect-[16/8] rounded-2xl overflow-hidden border border-[#DCEAF5]">
            <SafeImage
              src={service.imageUrl}
              alt={service.title}
              fallbackTitle={service.title}
              fallbackSubtitle={service.category}
              eager
            />
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 space-y-3">
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Included Deliverables</h2>
            <ul className="space-y-2.5">
              {service.features.map((feat, idx) => (
                <li key={idx} className="flex items-start gap-2 text-sm text-[#0F172A]">
                  <CheckCircle2 className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 flex flex-col justify-between space-y-5">
            <div className="space-y-3">
              <h2 className="font-display text-lg font-bold text-[#0F172A]">Engagement Overview</h2>
              {service.deliveryPeriod && (
                <p className="text-sm text-[#475569]">
                  Typical timeline: <strong className="text-[#0F172A]">{service.deliveryPeriod}</strong>
                </p>
              )}
              {service.startingPriceLabel && (
                <p className="text-sm text-[#475569]">
                  Starting investment:{' '}
                  <strong className="text-[#0369A1]">{service.startingPriceLabel}</strong>
                </p>
              )}
              <div className="flex flex-wrap gap-1.5 pt-2">
                {service.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="px-2.5 py-1 rounded bg-white border border-[#DCEAF5] text-xs font-medium text-[#0369A1]"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </div>

            <button
              type="button"
              onClick={() => {
                onSelectInquiryService?.(service.title);
                navigate('/#contact');
              }}
              className="w-full py-3 px-5 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
            >
              <span>{service.ctaText || 'Request Proposal'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
