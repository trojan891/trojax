import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import { slugify } from '../../shared/validation';
import type { PublishStatus, ServiceItem, TechnologyItem } from '../../shared/types';
import { ConfirmDialog } from '../ConfirmDialog';

export function AdminServicesTechTab() {
  const {
    services,
    technologies,
    upsertService,
    deleteService,
    upsertTechnology,
    deleteTechnology,
  } = useTrojax();

  // Service Form State
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Web Development');
  const [shortDescription, setShortDescription] = useState('');
  const [fullDescription, setFullDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');
  const [featuresCsv, setFeaturesCsv] = useState('');
  const [techCsv, setTechCsv] = useState('React, TypeScript, Tailwind CSS');
  const [deliveryPeriod, setDeliveryPeriod] = useState('2 – 3 Weeks');
  const [startingPriceLabel, setStartingPriceLabel] = useState('₹9,999');
  const [ctaText, setCtaText] = useState('Start Project');
  const [featured, setFeatured] = useState(true);
  const [status, setStatus] = useState<PublishStatus>('published');
  const [serviceMsg, setServiceMsg] = useState<string | null>(null);
  const [pendingDeleteService, setPendingDeleteService] = useState<ServiceItem | null>(null);

  // Technology Form State
  const [techName, setTechName] = useState('');
  const [techCategory, setTechCategory] = useState('Frontend');
  const [techIcon, setTechIcon] = useState('code');
  const [techDesc, setTechDesc] = useState('');
  const [techStatus, setTechStatus] = useState<PublishStatus>('published');
  const [pendingDeleteTech, setPendingDeleteTech] = useState<TechnologyItem | null>(null);

  const resetServiceForm = () => {
    setEditingServiceId(null);
    setTitle('');
    setSlug('');
    setCategory('Web Development');
    setShortDescription('');
    setFullDescription('');
    setImageUrl('');
    setFeaturesCsv('');
    setTechCsv('React, TypeScript, Tailwind CSS');
    setDeliveryPeriod('2 – 3 Weeks');
    setStartingPriceLabel('₹9,999');
    setCtaText('Start Project');
    setFeatured(true);
    setStatus('published');
  };

  const handleLoadService = (s: ServiceItem) => {
    setEditingServiceId(s.id);
    setTitle(s.title);
    setSlug(s.slug);
    setCategory(s.category);
    setShortDescription(s.shortDescription);
    setFullDescription(s.fullDescription);
    setImageUrl(s.imageUrl);
    setFeaturesCsv(s.features.join('\n'));
    setTechCsv(s.technologies.join(', '));
    setDeliveryPeriod(s.deliveryPeriod);
    setStartingPriceLabel(s.startingPriceLabel);
    setCtaText(s.ctaText);
    setFeatured(s.featured);
    setStatus(s.status);
  };

  const handleSaveService = async (e: React.FormEvent) => {
    e.preventDefault();
    setServiceMsg(null);
    const id = editingServiceId ?? `svc_${Date.now()}`;
    const finalSlug = slug.trim() || slugify(title);
    await upsertService(
      {
        id,
        title: title.trim(),
        slug: finalSlug,
        category: category.trim(),
        shortDescription: shortDescription.trim(),
        fullDescription: fullDescription.trim(),
        imageUrl: imageUrl.trim(),
        features: featuresCsv
          .split('\n')
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 12),
        technologies: techCsv
          .split(',')
          .map((x) => x.trim())
          .filter(Boolean)
          .slice(0, 12),
        deliveryPeriod: deliveryPeriod.trim(),
        startingPriceLabel: startingPriceLabel.trim(),
        ctaText: ctaText.trim() || 'Start Project',
        featured,
        status,
        sortOrder: services.length + 1,
      },
      !editingServiceId,
    );
    setServiceMsg(editingServiceId ? 'Service updated.' : 'Service created.');
    resetServiceForm();
  };

  const handleAddTech = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!techName.trim()) return;
    await upsertTechnology(
      {
        id: `tech_${Date.now()}`,
        name: techName.trim(),
        category: techCategory.trim(),
        iconName: techIcon,
        description: techDesc.trim(),
        status: techStatus,
        sortOrder: technologies.length + 1,
      },
      true,
    );
    setTechName('');
    setTechDesc('');
  };

  return (
    <div className="space-y-8">
      {/* Services Manager */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Agency Services ({services.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              The Services section on the public homepage stays hidden until at least one service is published here.
            </p>
          </div>
          {editingServiceId && (
            <button
              type="button"
              onClick={resetServiceForm}
              className="text-xs font-semibold text-[#0EA5E9] hover:underline"
            >
              + Create New Service
            </button>
          )}
        </div>

        <form onSubmit={handleSaveService} className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-5">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Service Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editingServiceId) setSlug(slugify(e.target.value));
              }}
              placeholder="Custom Business Web App"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Slug *</label>
            <input
              type="text"
              required
              value={slug}
              onChange={(e) => setSlug(slugify(e.target.value))}
              placeholder="custom-business-web-app"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Category</label>
            <input
              type="text"
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as PublishStatus)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            >
              <option value="published">Published</option>
              <option value="draft">Draft (Hidden)</option>
            </select>
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Short Summary *</label>
            <input
              type="text"
              required
              value={shortDescription}
              onChange={(e) => setShortDescription(e.target.value)}
              placeholder="High-performance React and cloud backend systems..."
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Full Description</label>
            <textarea
              rows={3}
              value={fullDescription}
              onChange={(e) => setFullDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Features (one per line)</label>
            <textarea
              rows={3}
              value={featuresCsv}
              onChange={(e) => setFeaturesCsv(e.target.value)}
              placeholder="Responsive UI&#10;Role-based dashboard"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-xs"
            />
          </div>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F172A] mb-1">Technologies (comma-separated)</label>
              <input
                type="text"
                value={techCsv}
                onChange={(e) => setTechCsv(e.target.value)}
                className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-xs"
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={deliveryPeriod}
                onChange={(e) => setDeliveryPeriod(e.target.value)}
                placeholder="Delivery timeline"
                className="px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-xs"
              />
              <input
                type="text"
                value={startingPriceLabel}
                onChange={(e) => setStartingPriceLabel(e.target.value)}
                placeholder="Starting price"
                className="px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-xs"
              />
            </div>
          </div>
          <div className="md:col-span-2 flex items-center justify-between pt-2">
            {serviceMsg ? <span className="text-xs text-emerald-700 font-medium">{serviceMsg}</span> : <span />}
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>{editingServiceId ? 'Save Service' : 'Add Service'}</span>
            </button>
          </div>
        </form>

        {services.length > 0 && (
          <div className="divide-y divide-[#DCEAF5]">
            {services.map((svc) => (
              <div key={svc.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-sm text-[#0F172A]">{svc.title}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[11px] font-semibold ${
                        svc.status === 'published' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                      }`}
                    >
                      {svc.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B]">{svc.category} · /services/{svc.slug}</p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => handleLoadService(svc)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setPendingDeleteService(svc)}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Technologies Marquee Manager */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
        <div>
          <h2 className="font-display text-lg font-bold text-[#0F172A]">
            Technology Marquee ({technologies.length})
          </h2>
          <p className="text-xs text-[#64748B]">
            The horizontal scrolling marquee remains hidden until at least one technology is published here.
          </p>
        </div>

        <form onSubmit={handleAddTech} className="grid grid-cols-1 md:grid-cols-12 gap-3">
          <input
            type="text"
            required
            value={techName}
            onChange={(e) => setTechName(e.target.value)}
            placeholder="Technology name (e.g. React 19)"
            className="md:col-span-3 px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
          />
          <input
            type="text"
            required
            value={techCategory}
            onChange={(e) => setTechCategory(e.target.value)}
            placeholder="Category"
            className="md:col-span-3 px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
          />
          <select
            value={techIcon}
            onChange={(e) => setTechIcon(e.target.value)}
            className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
          >
            <option value="code">Code</option>
            <option value="cpu">CPU</option>
            <option value="database">Database</option>
            <option value="globe">Globe</option>
            <option value="layers">Layers</option>
            <option value="shield">Shield</option>
            <option value="smartphone">Mobile</option>
          </select>
          <select
            value={techStatus}
            onChange={(e) => setTechStatus(e.target.value as PublishStatus)}
            className="md:col-span-2 px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
          >
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
          <button
            type="submit"
            className="md:col-span-2 px-4 py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold hover:bg-[#0369A1]"
          >
            Add Tech
          </button>
        </form>

        {technologies.length > 0 && (
          <div className="flex flex-wrap gap-2">
            {technologies.map((tech) => (
              <div
                key={tech.id}
                className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
              >
                <span className="font-semibold text-[#0F172A]">{tech.name}</span>
                <span className="text-[#64748B]">({tech.status})</span>
                <button
                  type="button"
                  onClick={() => setPendingDeleteTech(tech)}
                  aria-label={`Remove ${tech.name}`}
                  className="text-rose-600 hover:text-rose-700"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeleteService)}
        title="Delete Service?"
        description={`Remove "${pendingDeleteService?.title ?? ''}" from Firestore?`}
        onCancel={() => setPendingDeleteService(null)}
        onConfirm={async () => {
          if (pendingDeleteService) {
            await deleteService(pendingDeleteService.id, pendingDeleteService.title);
            setPendingDeleteService(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteTech)}
        title="Delete Technology?"
        description={`Remove "${pendingDeleteTech?.name ?? ''}" from marquee?`}
        onCancel={() => setPendingDeleteTech(null)}
        onConfirm={async () => {
          if (pendingDeleteTech) {
            await deleteTechnology(pendingDeleteTech.id, pendingDeleteTech.name);
            setPendingDeleteTech(null);
          }
        }}
      />
    </div>
  );
}
