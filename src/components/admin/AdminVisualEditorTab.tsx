import { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  Monitor,
  RotateCcw,
  Save,
  Smartphone,
  Tablet,
} from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import { HomePage } from '../../pages/HomePage';
import { SiteFooter } from '../SiteFooter';
import { SiteHeader } from '../SiteHeader';
import type { SiteSettings } from '../../shared/types';

type PreviewDevice = 'desktop' | 'tablet' | 'mobile';

export function AdminVisualEditorTab() {
  const { settings, saveSettings, setDraftPreviewSettings } = useTrojax();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [device, setDevice] = useState<PreviewDevice>('desktop');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  // Apply live preview settings into context whenever editing
  useEffect(() => {
    setDraftPreviewSettings(draft);
    return () => setDraftPreviewSettings(null);
  }, [draft, setDraftPreviewSettings]);

  const moveSection = (index: number, direction: -1 | 1) => {
    const ordered = [...draft.sectionsConfig].sort((a, b) => a.sortOrder - b.sortOrder);
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= ordered.length) return;
    const copy = [...ordered];
    const [removed] = copy.splice(index, 1);
    copy.splice(targetIdx, 0, removed);
    const updated = copy.map((item, i) => ({ ...item, sortOrder: i + 1 }));
    setDraft((prev) => ({ ...prev, sectionsConfig: updated }));
  };

  const toggleSectionVisibility = (id: string) => {
    setDraft((prev) => ({
      ...prev,
      sectionsConfig: prev.sectionsConfig.map((s) =>
        s.id === id ? { ...s, visible: !s.visible } : s,
      ),
    }));
  };

  const handlePublish = async () => {
    setSaving(true);
    setErrorMsg(null);
    setSavedNotice(null);
    try {
      await saveSettings(draft);
      setSavedNotice('Published live changes to Firestore.');
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Failed to publish visual changes.');
    } finally {
      setSaving(false);
    }
  };

  const orderedSections = [...draft.sectionsConfig].sort((a, b) => a.sortOrder - b.sortOrder);
  const frameWidthClass =
    device === 'mobile' ? 'max-w-[390px]' : device === 'tablet' ? 'max-w-[768px]' : 'w-full';

  return (
    <div className="space-y-4">
      {/* Top Visual Editor Toolbar */}
      <div className="rounded-2xl border border-[#DCEAF5] bg-white p-4 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">Visual Website Editor</h2>
          <p className="text-xs text-[#64748B]">
            Edit copy, colors, CTAs, section order, and visibility in real time, then preview across devices before publishing.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="inline-flex rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] p-1">
            {(
              [
                { id: 'desktop', icon: Monitor, label: 'Desktop' },
                { id: 'tablet', icon: Tablet, label: 'Tablet' },
                { id: 'mobile', icon: Smartphone, label: 'Mobile' },
              ] as const
            ).map((d) => {
              const Icon = d.icon;
              return (
                <button
                  key={d.id}
                  type="button"
                  onClick={() => setDevice(d.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                    device === d.id ? 'bg-[#0EA5E9] text-white' : 'text-[#475569] hover:text-[#0F172A]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{d.label}</span>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setDraft(settings)}
            className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[#DCEAF5] text-xs font-semibold text-[#475569] hover:text-[#0F172A]"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Draft</span>
          </button>

          <button
            type="button"
            disabled={saving}
            onClick={handlePublish}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#0EA5E9] hover:bg-[#0369A1] disabled:opacity-60 text-white text-xs font-semibold"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Publishing...' : 'Publish Changes'}</span>
          </button>
        </div>
      </div>

      {savedNotice && (
        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-xs text-emerald-800 flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          <span>{savedNotice}</span>
        </div>
      )}
      {errorMsg && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-2.5 text-xs text-rose-800">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Controls Sidebar */}
        <div className="xl:col-span-4 rounded-2xl border border-[#DCEAF5] bg-white p-5 space-y-6 max-h-[80vh] overflow-y-auto">
          <div className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              Brand Palette &amp; Identity
            </h3>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Logo Text</label>
                <input
                  type="text"
                  value={draft.logoText}
                  onChange={(e) => setDraft({ ...draft, logoText: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Quote CTA</label>
                <input
                  type="text"
                  value={draft.quoteButtonText}
                  onChange={(e) => setDraft({ ...draft, quoteButtonText: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Primary Blue</label>
                <input
                  type="color"
                  value={draft.primaryColor}
                  onChange={(e) => setDraft({ ...draft, primaryColor: e.target.value })}
                  className="w-full h-8 rounded border border-[#DCEAF5] cursor-pointer"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Secondary Blue</label>
                <input
                  type="color"
                  value={draft.secondaryColor}
                  onChange={(e) => setDraft({ ...draft, secondaryColor: e.target.value })}
                  className="w-full h-8 rounded border border-[#DCEAF5] cursor-pointer"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#DCEAF5]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">Hero Content</h3>
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Hero Heading</label>
              <input
                type="text"
                value={draft.heroHeading}
                onChange={(e) => setDraft({ ...draft, heroHeading: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">
                Rotating Words (comma separated)
              </label>
              <input
                type="text"
                value={draft.heroRotatingWords.join(', ')}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    heroRotatingWords: e.target.value
                      .split(',')
                      .map((w) => w.trim())
                      .filter(Boolean),
                  })
                }
                className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
              />
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Hero Subtitle</label>
              <textarea
                rows={3}
                value={draft.heroSubtitle}
                onChange={(e) => setDraft({ ...draft, heroSubtitle: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Primary CTA</label>
                <input
                  type="text"
                  value={draft.heroPrimaryCtaText}
                  onChange={(e) => setDraft({ ...draft, heroPrimaryCtaText: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold text-[#475569] mb-1">Secondary CTA</label>
                <input
                  type="text"
                  value={draft.heroSecondaryCtaText}
                  onChange={(e) => setDraft({ ...draft, heroSecondaryCtaText: e.target.value })}
                  className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-semibold text-[#475569] mb-1">Hero Image URL</label>
              <input
                type="text"
                value={draft.heroVisualUrl}
                onChange={(e) => setDraft({ ...draft, heroVisualUrl: e.target.value })}
                className="w-full px-3 py-1.5 rounded-lg border border-[#DCEAF5] text-xs font-mono"
              />
            </div>
          </div>

          <div className="space-y-3 pt-4 border-t border-[#DCEAF5]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              Homepage Sections Order &amp; Visibility
            </h3>
            <div className="space-y-1.5">
              {orderedSections.map((sec, idx) => (
                <div
                  key={sec.id}
                  className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC]"
                >
                  <span className="text-xs font-medium text-[#0F172A] truncate">{sec.label}</span>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => moveSection(idx, -1)}
                      disabled={idx === 0}
                      aria-label={`Move ${sec.label} up`}
                      className="p-1 rounded hover:bg-white disabled:opacity-30 text-[#475569]"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => moveSection(idx, 1)}
                      disabled={idx === orderedSections.length - 1}
                      aria-label={`Move ${sec.label} down`}
                      className="p-1 rounded hover:bg-white disabled:opacity-30 text-[#475569]"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleSectionVisibility(sec.id)}
                      aria-label={`Toggle ${sec.label}`}
                      className={`p-1 rounded ${
                        sec.visible ? 'text-[#0EA5E9] bg-[#E0F2FE]' : 'text-slate-400 bg-slate-100'
                      }`}
                    >
                      {sec.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Interactive Live Preview Canvas */}
        <div className="xl:col-span-8 rounded-2xl border border-[#DCEAF5] bg-slate-100 p-4 overflow-auto max-h-[80vh]">
          <div
            className={`mx-auto bg-white rounded-xl border border-[#DCEAF5] shadow-md overflow-hidden transition-all duration-300 ${frameWidthClass}`}
          >
            <SiteHeader pathname="/" activeHash="#home" navigate={() => {}} />
            <HomePage navigate={() => {}} />
            <SiteFooter navigate={() => {}} />
          </div>
        </div>
      </div>
    </div>
  );
}
