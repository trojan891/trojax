import { useState } from 'react';
import { ChevronDown, HelpCircle, MessageSquareQuote, Star } from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { SafeImage } from './SafeImage';

export function TestimonialsFaqSection() {
  const { testimonials, faqs } = useTrojax();
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  const publishedTestimonials = testimonials.filter((t) => t.status === 'published');
  const publishedFaqs = faqs.filter((f) => f.status === 'published');

  if (publishedTestimonials.length === 0 && publishedFaqs.length === 0) {
    return null;
  }

  return (
    <section className="py-20 lg:py-24 bg-[#F8FAFC] border-b border-[#DCEAF5]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        {/* Testimonials (Hidden until published) */}
        {publishedTestimonials.length > 0 && (
          <div id="testimonials" className="space-y-8">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2">
                <MessageSquareQuote className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>Client Feedback</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0F172A]">
                Trusted by Businesses We Partner With
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {publishedTestimonials.map((item) => (
                <div
                  key={item.id}
                  className="rounded-2xl border border-[#DCEAF5] bg-white p-6 flex flex-col justify-between space-y-5 shadow-xs"
                >
                  <div className="space-y-3">
                    <div className="flex items-center gap-1 text-[#0EA5E9]">
                      {Array.from({ length: Math.min(5, Math.max(1, item.rating)) }).map((_, idx) => (
                        <Star key={idx} className="w-4 h-4 fill-current" />
                      ))}
                    </div>
                    <p className="text-sm text-[#475569] leading-relaxed">“{item.quote}”</p>
                  </div>

                  <div className="pt-4 border-t border-[#DCEAF5] flex items-center gap-3">
                    {item.logoUrl && (
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#DCEAF5] shrink-0">
                        <SafeImage
                          src={item.logoUrl}
                          alt={item.company || item.clientName}
                          fallbackTitle={item.clientName}
                        />
                      </div>
                    )}
                    <div>
                      <div className="text-sm font-bold text-[#0F172A]">{item.clientName}</div>
                      <div className="text-xs text-[#64748B]">
                        {[item.clientRole, item.company].filter(Boolean).join(' • ')}
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* FAQs Accordion (Hidden until published) */}
        {publishedFaqs.length > 0 && (
          <div id="faqs" className="max-w-3xl space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2">
                <HelpCircle className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>Frequently Asked Questions</span>
              </div>
              <h2 className="font-display text-3xl font-bold text-[#0F172A]">
                Clear Answers Before We Build
              </h2>
            </div>

            <div className="space-y-3">
              {publishedFaqs.map((faq) => {
                const isOpen = openFaqId === faq.id;
                return (
                  <div
                    key={faq.id}
                    className="rounded-xl border border-[#DCEAF5] bg-white overflow-hidden"
                  >
                    <button
                      type="button"
                      aria-expanded={isOpen}
                      onClick={() => setOpenFaqId(isOpen ? null : faq.id)}
                      className="w-full px-5 py-4 text-left flex items-center justify-between gap-4 hover:bg-[#F8FAFC] transition-colors"
                    >
                      <span className="font-display font-semibold text-sm sm:text-base text-[#0F172A]">
                        {faq.question}
                      </span>
                      <ChevronDown
                        className={`w-4 h-4 text-[#0EA5E9] shrink-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 pb-4 pt-1 text-sm text-[#64748B] leading-relaxed border-t border-[#DCEAF5]/60">
                        {faq.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
