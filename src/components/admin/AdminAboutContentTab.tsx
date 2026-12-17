import { useEffect, useState } from 'react';
import { CheckCircle2, Eye, EyeOff, Plus, Save, Trash2 } from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import type { PublishStatus, SiteSettings } from '../../shared/types';

export function AdminAboutContentTab() {
  const {
    settings,
    saveSettings,
    teamMembers,
    upsertTeamMember,
    deleteTeamMember,
    testimonials,
    upsertTestimonial,
    deleteTestimonial,
    faqs,
    upsertFaq,
    deleteFaq,
  } = useTrojax();

  const [form, setForm] = useState<SiteSettings>(settings);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  // Team form
  const [memberName, setMemberName] = useState('');
  const [memberRole, setMemberRole] = useState('');
  const [memberBio, setMemberBio] = useState('');

  // Testimonial form
  const [clientName, setClientName] = useState('');
  const [clientCompany, setClientCompany] = useState('');
  const [quote, setQuote] = useState('');

  // FAQ form
  const [faqQ, setFaqQ] = useState('');
  const [faqA, setFaqA] = useState('');

  useEffect(() => {
    setForm(settings);
  }, [settings]);

  const handleSaveSiteCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);
    try {
      await saveSettings(form);
      setSavedNotice(true);
    } finally {
      setSaving(false);
    }
  };

  const handleAddTeamMember = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!memberName.trim() || !memberRole.trim()) return;
    await upsertTeamMember(
      {
        id: `team_${Date.now()}`,
        name: memberName.trim(),
        role: memberRole.trim(),
        bio: memberBio.trim(),
        photoUrl: '',
        skills: [],
        status: 'published',
        sortOrder: teamMembers.length + 1,
      },
      true,
    );
    setMemberName('');
    setMemberRole('');
    setMemberBio('');
  };

  const handleAddTestimonial = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!clientName.trim() || !quote.trim()) return;
    await upsertTestimonial(
      {
        id: `testi_${Date.now()}`,
        clientName: clientName.trim(),
        clientRole: '',
        company: clientCompany.trim(),
        quote: quote.trim(),
        rating: 5,
        logoUrl: '',
        status: 'published',
        sortOrder: testimonials.length + 1,
      },
      true,
    );
    setClientName('');
    setClientCompany('');
    setQuote('');
  };

  const handleAddFaq = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!faqQ.trim() || !faqA.trim()) return;
    await upsertFaq(
      {
        id: `faq_${Date.now()}`,
        question: faqQ.trim(),
        answer: faqA.trim(),
        category: 'General',
        status: 'published',
        sortOrder: faqs.length + 1,
      },
      true,
    );
    setFaqQ('');
    setFaqA('');
  };

  return (
    <div className="space-y-8">
      {/* Navigation, About, Contact & Footer Copy */}
      <form onSubmit={handleSaveSiteCopy} className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Navigation, About, Contact, Social &amp; Legal Copy
            </h2>
            <p className="text-xs text-[#64748B]">
              Empty contact/social fields or founder details stay hidden on the public website until populated here.
            </p>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-xs font-semibold"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save All Copy'}</span>
          </button>
        </div>

        {savedNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2 text-xs text-emerald-800 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4" />
            <span>Settings saved to Firestore.</span>
          </div>
        )}

        {/* Navigation Links Visibility */}
        <div className="space-y-2.5">
          <h3 className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">Header Navigation Links</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
            {form.navItems.map((nav, idx) => (
              <div key={nav.id} className="rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] p-2.5 flex items-center justify-between gap-2">
                <input
                  type="text"
                  value={nav.label}
                  onChange={(e) => {
                    const copy = [...form.navItems];
                    copy[idx] = { ...nav, label: e.target.value };
                    setForm({ ...form, navItems: copy });
                  }}
                  className="w-full px-2 py-1 rounded border border-[#DCEAF5] bg-white text-xs font-medium"
                />
                <button
                  type="button"
                  onClick={() => {
                    const copy = [...form.navItems];
                    copy[idx] = { ...nav, visible: !nav.visible };
                    setForm({ ...form, navItems: copy });
                  }}
                  className="p-1 text-[#0EA5E9]"
                >
                  {nav.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* About & Founder */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4 border-t border-[#DCEAF5]">
          <div>
            <label className="block text-xs font-semibold mb-1">About Heading</label>
            <input
              type="text"
              value={form.aboutHeading}
              onChange={(e) => setForm({ ...form, aboutHeading: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Founder Name (Optional)</label>
            <input
              type="text"
              value={form.aboutFounderName}
              onChange={(e) => setForm({ ...form, aboutFounderName: e.target.value })}
              placeholder="Hidden until filled"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Mission</label>
            <textarea
              rows={2}
              value={form.aboutMission}
              onChange={(e) => setForm({ ...form, aboutMission: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Vision</label>
            <textarea
              rows={2}
              value={form.aboutVision}
              onChange={(e) => setForm({ ...form, aboutVision: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
        </div>

        {/* Contact & Social Channels */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4 border-t border-[#DCEAF5]">
          <div>
            <label className="block text-xs font-semibold mb-1">Official Contact Email</label>
            <input
              type="email"
              value={form.contactEmail}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="contact@trojax.in"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Phone Number</label>
            <input
              type="text"
              value={form.contactPhone}
              onChange={(e) => setForm({ ...form, contactPhone: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">WhatsApp Number (digits w/ country code)</label>
            <input
              type="text"
              value={form.whatsappNumber}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="919876543210"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram URL</label>
            <input
              type="url"
              value={form.instagramUrl}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">LinkedIn URL</label>
            <input
              type="url"
              value={form.linkedinUrl}
              onChange={(e) => setForm({ ...form, linkedinUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">GitHub URL</label>
            <input
              type="url"
              value={form.githubUrl}
              onChange={(e) => setForm({ ...form, githubUrl: e.target.value })}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
            />
          </div>
        </div>

        {/* Footer toggles */}
        <div className="flex flex-wrap gap-6 pt-3 border-t border-[#DCEAF5] text-xs">
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.footerShowSystemStatus}
              onChange={(e) => setForm({ ...form, footerShowSystemStatus: e.target.checked })}
            />
            <span>Show System Status Indicator in Footer</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.footerShowIstClock}
              onChange={(e) => setForm({ ...form, footerShowIstClock: e.target.checked })}
            />
            <span>Show Live IST Clock in Footer</span>
          </label>
          <label className="inline-flex items-center gap-2">
            <input
              type="checkbox"
              checked={form.footerShowNewsletter}
              onChange={(e) => setForm({ ...form, footerShowNewsletter: e.target.checked })}
            />
            <span>Show Newsletter Subscription</span>
          </label>
        </div>
      </form>

      {/* Team, Testimonials & FAQs Quick Managers */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Team Members */}
        <section className="rounded-2xl border border-[#DCEAF5] bg-white p-5 space-y-4">
          <h3 className="font-display font-bold text-base text-[#0F172A]">
            Team Members ({teamMembers.length})
          </h3>
          <form onSubmit={handleAddTeamMember} className="space-y-2.5">
            <input
              type="text"
              required
              value={memberName}
              onChange={(e) => setMemberName(e.target.value)}
              placeholder="Name"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <input
              type="text"
              required
              value={memberRole}
              onChange={(e) => setMemberRole(e.target.value)}
              placeholder="Role (e.g. Lead Engineer)"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <textarea
              rows={2}
              value={memberBio}
              onChange={(e) => setMemberBio(e.target.value)}
              placeholder="Short bio"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold inline-flex items-center justify-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add Team Member
            </button>
          </form>
          <div className="space-y-2">
            {teamMembers.map((m) => (
              <div key={m.id} className="flex items-center justify-between text-xs p-2 rounded bg-[#F8FAFC] border border-[#DCEAF5]">
                <span className="truncate font-medium">{m.name} — {m.role}</span>
                <button type="button" onClick={() => deleteTeamMember(m.id, m.name)} className="text-rose-600">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>

        {/* Testimonials */}
        <section className="rounded-2xl border border-[#DCEAF5] bg-white p-5 space-y-4">
          <h3 className="font-display font-bold text-base text-[#0F172A]">
            Testimonials ({testimonials.length})
          </h3>
          <form onSubmit={handleAddTestimonial} className="space-y-2.5">
            <input
              type="text"
              required
              value={clientName}
              onChange={(e) => setClientName(e.target.value)}
              placeholder="Client name"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <input
              type="text"
              value={clientCompany}
              onChange={(e) => setClientCompany(e.target.value)}
              placeholder="Company"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <textarea
              rows={2}
              required
              value={quote}
              onChange={(e) => setQuote(e.target.value)}
              placeholder="Client review quote"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold inline-flex items-center justify-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Publish Testimonial
            </button>
          </form>
          <div className="space-y-2">
            {testimonials.map((t) => (
              <div key={t.id} className="flex items-center justify-between text-xs p-2 rounded bg-[#F8FAFC] border border-[#DCEAF5]">
                <span className="truncate font-medium">{t.clientName} ({t.status})</span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() =>
                      upsertTestimonial(
                        { ...t, status: (t.status === 'published' ? 'draft' : 'published') as PublishStatus },
                        false,
                      )
                    }
                    className="text-[#0EA5E9]"
                  >
                    {t.status === 'published' ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>
                  <button type="button" onClick={() => deleteTestimonial(t.id, t.clientName)} className="text-rose-600">
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* FAQs */}
        <section className="rounded-2xl border border-[#DCEAF5] bg-white p-5 space-y-4">
          <h3 className="font-display font-bold text-base text-[#0F172A]">
            FAQs ({faqs.length})
          </h3>
          <form onSubmit={handleAddFaq} className="space-y-2.5">
            <input
              type="text"
              required
              value={faqQ}
              onChange={(e) => setFaqQ(e.target.value)}
              placeholder="Question"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <textarea
              rows={3}
              required
              value={faqA}
              onChange={(e) => setFaqA(e.target.value)}
              placeholder="Answer"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            />
            <button type="submit" className="w-full py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold inline-flex items-center justify-center gap-1">
              <Plus className="w-3.5 h-3.5" /> Add FAQ
            </button>
          </form>
          <div className="space-y-2">
            {faqs.map((f) => (
              <div key={f.id} className="flex items-center justify-between text-xs p-2 rounded bg-[#F8FAFC] border border-[#DCEAF5]">
                <span className="truncate font-medium">{f.question}</span>
                <button type="button" onClick={() => deleteFaq(f.id, f.question)} className="text-rose-600 shrink-0">
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
