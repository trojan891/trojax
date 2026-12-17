import { useEffect, useRef, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  Mail,
  MapPin,
  MessageCircle,
  Paperclip,
  Phone,
  Send,
  X,
} from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { db } from '../lib/firebase';
import { formatInr } from '../shared/calculator';

interface InquirySectionProps {
  preselectedService?: string;
}

export function InquirySection({ preselectedService }: InquirySectionProps) {
  const {
    effectiveSettings,
    services,
    projects,
    attachedQuoteScope,
    setAttachedQuoteScope,
  } = useTrojax();

  const mountTimeRef = useRef<number>(Date.now());
  const publishedServices = services.filter((s) => s.status === 'published');
  const publishedProjects = projects.filter((p) => p.status === 'published');

  const serviceOptions = [
    ...publishedServices.map((s) => s.title),
    ...publishedProjects.map((p) => `${p.title} (${p.systemBadge || p.category})`),
    'Custom Business Website',
    'Custom Web Application',
    'Business Management Software',
    'E-Commerce Platform',
  ];

  const [fullName, setFullName] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [email, setEmail] = useState('');
  const [phoneOrWhatsapp, setPhoneOrWhatsapp] = useState('');
  const [requiredService, setRequiredService] = useState(
    preselectedService || serviceOptions[0] || 'Custom Business Website',
  );
  const [projectType, setProjectType] = useState('Website / Web Application');
  const [estimatedBudget, setEstimatedBudget] = useState('₹15,000 – ₹50,000');
  const [expectedDeliveryDate, setExpectedDeliveryDate] = useState('');
  const [description, setDescription] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [honeypot, setHoneypot] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [submittedOk, setSubmittedOk] = useState(false);

  useEffect(() => {
    if (preselectedService) {
      setRequiredService(preselectedService);
    }
  }, [preselectedService]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSubmittedOk(false);
    setSubmitting(true);

    try {
      const resp = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({
          fullName,
          companyName,
          email,
          phoneOrWhatsapp,
          requiredService,
          projectType,
          estimatedBudget,
          expectedDeliveryDate,
          description,
          attachmentName,
          attachmentUrl: '',
          pricingMode: attachedQuoteScope?.pricingMode ?? 'none',
          selectedModuleNames: attachedQuoteScope?.selectedModuleNames ?? [],
          estimatedOneTimeInr: attachedQuoteScope?.estimatedOneTimeInr ?? 0,
          estimatedRecurringInr:
            (attachedQuoteScope?.estimatedRecurringMonthlyInr ?? 0) +
            (attachedQuoteScope?.estimatedRecurringYearlyInr ?? 0),
          website: honeypot,
          elapsedMs: Date.now() - mountTimeRef.current,
        }),
      });

      const data = (await resp.json()) as {
        ok?: boolean;
        error?: string;
        sanitized?: {
          fullName: string;
          companyName: string;
          email: string;
          phoneOrWhatsapp: string;
          requiredService: string;
          projectType: string;
          estimatedBudget: string;
          expectedDeliveryDate: string;
          description: string;
          attachmentName: string;
          attachmentUrl: string;
          pricingMode: 'dev_only' | 'complete_live' | 'none';
          selectedModuleNames: string[];
          estimatedOneTimeInr: number;
          estimatedRecurringInr: number;
        };
      };

      if (!resp.ok || !data.ok || !data.sanitized) {
        throw new Error(data.error ?? 'Could not validate your inquiry.');
      }

      const inquiryId = `inq-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      await setDoc(doc(db, 'inquiries', inquiryId), {
        id: inquiryId,
        ...data.sanitized,
        status: 'new',
        createdAt: serverTimestamp(),
      });

      setSubmittedOk(true);
      setFullName('');
      setCompanyName('');
      setEmail('');
      setPhoneOrWhatsapp('');
      setExpectedDeliveryDate('');
      setDescription('');
      setAttachmentName('');
      setAttachedQuoteScope(null);
      mountTimeRef.current = Date.now();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Unable to send inquiry right now. Please try again.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  const cleanWhatsapp = effectiveSettings.whatsappNumber.replace(/[^\d]/g, '');
  const hasContactDetails = Boolean(
    effectiveSettings.contactEmail ||
      effectiveSettings.contactPhone ||
      cleanWhatsapp ||
      effectiveSettings.officeAddress,
  );

  return (
    <section id="contact" className="py-20 lg:py-24 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          {/* Left Consultation Panel */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#0369A1] mb-2.5">
                <Send className="w-3.5 h-3.5 text-[#0EA5E9]" />
                <span>Project Inquiry</span>
              </div>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#0F172A] text-balance">
                {effectiveSettings.contactHeading}
              </h2>
              {effectiveSettings.contactSubheading && (
                <p className="mt-3 text-[#64748B] text-base leading-relaxed">
                  {effectiveSettings.contactSubheading}
                </p>
              )}
            </div>

            <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 space-y-4">
              <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[#0369A1]">
                Quick Project Focus
              </h3>
              <div className="flex flex-wrap gap-2">
                {['THE TroGYM', 'Custom Business Website', 'Web Application', 'E-Commerce Store'].map(
                  (preset) => (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setRequiredService(preset)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-colors ${
                        requiredService.includes(preset)
                          ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white'
                          : 'bg-white border-[#DCEAF5] text-[#475569] hover:border-[#38BDF8]'
                      }`}
                    >
                      {preset}
                    </button>
                  ),
                )}
              </div>
            </div>

            {hasContactDetails && (
              <div className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 space-y-4">
                <h3 className="font-display font-bold text-sm uppercase tracking-wider text-[#0369A1]">
                  Direct Studio Channels
                </h3>
                <div className="space-y-3 text-sm">
                  {effectiveSettings.contactEmail && (
                    <a
                      href={`mailto:${effectiveSettings.contactEmail}`}
                      className="flex items-center gap-3 text-[#0F172A] hover:text-[#0EA5E9]"
                    >
                      <Mail className="w-4 h-4 text-[#0EA5E9]" />
                      <span>{effectiveSettings.contactEmail}</span>
                    </a>
                  )}
                  {effectiveSettings.contactPhone && (
                    <a
                      href={`tel:${effectiveSettings.contactPhone}`}
                      className="flex items-center gap-3 text-[#0F172A] hover:text-[#0EA5E9]"
                    >
                      <Phone className="w-4 h-4 text-[#0EA5E9]" />
                      <span>{effectiveSettings.contactPhone}</span>
                    </a>
                  )}
                  {effectiveSettings.officeAddress && (
                    <div className="flex items-start gap-3 text-[#64748B]">
                      <MapPin className="w-4 h-4 text-[#0EA5E9] shrink-0 mt-0.5" />
                      <span>{effectiveSettings.officeAddress}</span>
                    </div>
                  )}
                  {cleanWhatsapp && (
                    <a
                      href={`https://wa.me/${cleanWhatsapp}?text=${encodeURIComponent(
                        `Hello TROJAX, I would like to discuss a ${requiredService} project.`,
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 mt-2 px-4 py-2.5 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-xs font-semibold transition-colors"
                    >
                      <MessageCircle className="w-4 h-4" />
                      <span>Message on WhatsApp</span>
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Form Card */}
          <div className="lg:col-span-7">
            <form
              onSubmit={handleSubmit}
              className="rounded-2xl border border-[#DCEAF5] bg-[#F8FAFC] p-6 sm:p-8 shadow-sm space-y-5"
            >
              {/* Auto-attached Calculator Estimate Banner */}
              {attachedQuoteScope && (
                <div className="rounded-xl border border-[#38BDF8] bg-[#E0F2FE]/70 p-4 flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
                      Attached Calculator Estimate
                    </div>
                    <div className="text-sm font-semibold text-[#0F172A]">
                      {attachedQuoteScope.summaryLabel}
                    </div>
                    <div className="text-xs text-[#475569]">
                      Modules ({attachedQuoteScope.selectedModuleNames.length}):{' '}
                      {attachedQuoteScope.selectedModuleNames.join(', ')}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setAttachedQuoteScope(null)}
                    aria-label="Remove attached estimate"
                    className="p-1 rounded-lg text-[#0369A1] hover:bg-white/70"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              {submittedOk && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4 flex items-start gap-3 text-emerald-900">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <div className="text-sm">
                    <p className="font-semibold">Project inquiry received!</p>
                    <p className="text-emerald-800 mt-0.5">
                      Thank you for reaching out to TROJAX. Your scope and details have been recorded for review.
                    </p>
                  </div>
                </div>
              )}

              {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 p-3.5 text-sm text-rose-800">
                  {errorMsg}
                </div>
              )}

              {/* Honeypot field */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="trojax-website-hp">Website</label>
                <input
                  id="trojax-website-hp"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={honeypot}
                  onChange={(e) => setHoneypot(e.target.value)}
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="inq-name" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Full Name *
                  </label>
                  <input
                    id="inq-name"
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Your full name"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-company" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Company / Brand
                  </label>
                  <input
                    id="inq-company"
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="Optional"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-email" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Email Address *
                  </label>
                  <input
                    id="inq-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@company.com"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-phone" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    id="inq-phone"
                    type="tel"
                    value={phoneOrWhatsapp}
                    onChange={(e) => setPhoneOrWhatsapp(e.target.value)}
                    placeholder="+91 ..."
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-service" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Required Service / Solution *
                  </label>
                  <select
                    id="inq-service"
                    value={requiredService}
                    onChange={(e) => setRequiredService(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  >
                    {Array.from(new Set([requiredService, ...serviceOptions])).map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-type" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Project Type
                  </label>
                  <select
                    id="inq-type"
                    value={projectType}
                    onChange={(e) => setProjectType(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  >
                    <option value="Website / Web Application">Website / Web Application</option>
                    <option value="Business Software (THE TroGYM)">Business Software (THE TroGYM)</option>
                    <option value="E-Commerce Platform">E-Commerce Platform</option>
                    <option value="UI/UX & Frontend Upgrade">UI/UX &amp; Frontend Upgrade</option>
                    <option value="Custom Automation">Custom Automation</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="inq-budget" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Estimated Budget
                  </label>
                  <input
                    id="inq-budget"
                    type="text"
                    value={
                      attachedQuoteScope
                        ? `${formatInr(attachedQuoteScope.estimatedOneTimeInr)} (Calculator)`
                        : estimatedBudget
                    }
                    onChange={(e) => setEstimatedBudget(e.target.value)}
                    placeholder="e.g. ₹20,000 – ₹60,000"
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>

                <div>
                  <label htmlFor="inq-date" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                    Expected Delivery Date
                  </label>
                  <input
                    id="inq-date"
                    type="date"
                    value={expectedDeliveryDate}
                    onChange={(e) => setExpectedDeliveryDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="inq-desc" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Project Details &amp; Goals *
                </label>
                <textarea
                  id="inq-desc"
                  rows={4}
                  required
                  minLength={10}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Tell us about your pages, workflow requirements, target users, or THE TroGYM branch needs..."
                  className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCEAF5] bg-white text-sm text-[#0F172A] focus:border-[#0EA5E9] focus:outline-none resize-y"
                />
              </div>

              <div>
                <label htmlFor="inq-file" className="block text-xs font-semibold text-[#0F172A] mb-1.5">
                  Optional Project Brief File Reference
                </label>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg border border-[#DCEAF5] bg-white hover:border-[#38BDF8] text-xs font-medium text-[#475569] cursor-pointer">
                    <Paperclip className="w-3.5 h-3.5 text-[#0EA5E9]" />
                    <span>{attachmentName || 'Attach reference brief (PDF / Doc)'}</span>
                    <input
                      id="inq-file"
                      type="file"
                      accept=".pdf,.doc,.docx,.txt,.png,.jpg"
                      className="sr-only"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        setAttachmentName(file ? file.name : '');
                      }}
                    />
                  </label>
                  {attachmentName && (
                    <button
                      type="button"
                      onClick={() => setAttachmentName('')}
                      className="text-xs text-[#64748B] hover:text-[#0F172A]"
                    >
                      Clear
                    </button>
                  )}
                </div>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3.5 px-6 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] disabled:opacity-60 text-white font-semibold text-sm transition-colors inline-flex items-center justify-center gap-2 shadow-sm shadow-sky-500/20"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting Inquiry...' : 'Submit Project Inquiry'}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
