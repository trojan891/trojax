import { useState } from 'react';
import { Eye, EyeOff, Pencil, Plus, Trash2 } from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import { slugify } from '../../shared/validation';
import type {
  ProjectCategoryItem,
  ProjectFeatureItem,
  ProjectItem,
  ProjectStatus,
} from '../../shared/types';
import { ConfirmDialog } from '../ConfirmDialog';

export function AdminProjectsTab() {
  const {
    projects,
    projectCategories,
    upsertProject,
    deleteProject,
    upsertProjectCategory,
    deleteProjectCategory,
  } = useTrojax();

  const [editingId, setEditingId] = useState<string | null>(null);
  const [title, setTitle] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState('Web Applications');
  const [systemBadge, setSystemBadge] = useState('');
  const [shortSummary, setShortSummary] = useState('');
  const [description, setDescription] = useState('');
  const [coverImageUrl, setCoverImageUrl] = useState('');
  const [liveDemoUrl, setLiveDemoUrl] = useState('');
  const [techCsv, setTechCsv] = useState('React, TypeScript, Firebase');
  const [features, setFeatures] = useState<ProjectFeatureItem[]>([]);
  const [newFeatureTitle, setNewFeatureTitle] = useState('');
  const [newFeatureDesc, setNewFeatureDesc] = useState('');
  const [featured, setFeatured] = useState(false);
  const [status, setStatus] = useState<ProjectStatus>('published');
  const [msg, setMsg] = useState<string | null>(null);
  const [pendingDeleteProj, setPendingDeleteProj] = useState<ProjectItem | null>(null);

  // Category state
  const [newCatName, setNewCatName] = useState('');
  const [pendingDeleteCat, setPendingDeleteCat] = useState<ProjectCategoryItem | null>(null);

  const resetForm = () => {
    setEditingId(null);
    setTitle('');
    setSlug('');
    setCategory(projectCategories[0]?.name || 'Web Applications');
    setSystemBadge('');
    setShortSummary('');
    setDescription('');
    setCoverImageUrl('');
    setLiveDemoUrl('');
    setTechCsv('React, TypeScript, Firebase');
    setFeatures([]);
    setFeatured(false);
    setStatus('published');
  };

  const handleLoadProject = (p: ProjectItem) => {
    setEditingId(p.id);
    setTitle(p.title);
    setSlug(p.slug);
    setCategory(p.category);
    setSystemBadge(p.systemBadge);
    setShortSummary(p.shortSummary);
    setDescription(p.description);
    setCoverImageUrl(p.coverImageUrl);
    setLiveDemoUrl(p.liveDemoUrl);
    setTechCsv(p.technologies.join(', '));
    setFeatures(p.features);
    setFeatured(p.featured);
    setStatus(p.status);
  };

  const handleSaveProject = async (e: React.FormEvent) => {
    e.preventDefault();
    setMsg(null);
    const id = editingId ?? `proj_${Date.now()}`;
    await upsertProject(
      {
        id,
        title: title.trim(),
        slug: slug.trim() || slugify(title),
        category: category.trim(),
        systemBadge: systemBadge.trim(),
        shortSummary: shortSummary.trim(),
        description: description.trim(),
        coverImageUrl: coverImageUrl.trim(),
        galleryUrls: [],
        videoUrl: '',
        liveDemoUrl: liveDemoUrl.trim(),
        technologies: techCsv
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean)
          .slice(0, 15),
        features,
        featured,
        status,
        sortOrder: projects.length + 1,
      },
      !editingId,
    );
    setMsg(editingId ? 'Project updated.' : 'Project created.');
    resetForm();
  };

  const handleAddFeature = () => {
    if (!newFeatureTitle.trim()) return;
    setFeatures((prev) => [
      ...prev,
      {
        id: `feat_${Date.now()}`,
        title: newFeatureTitle.trim(),
        description: newFeatureDesc.trim(),
        implemented: true,
        published: true,
      },
    ]);
    setNewFeatureTitle('');
    setNewFeatureDesc('');
  };

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCatName.trim()) return;
    await upsertProjectCategory(
      {
        id: `cat_${slugify(newCatName)}_${Date.now().toString().slice(-4)}`,
        name: newCatName.trim(),
        slug: slugify(newCatName),
        visible: true,
        sortOrder: projectCategories.length + 1,
      },
      true,
    );
    setNewCatName('');
  };

  return (
    <div className="space-y-8">
      {/* Project Editor */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">
              Projects &amp; THE TroGYM Manager ({projects.length})
            </h2>
            <p className="text-xs text-[#64748B]">
              Edit THE TroGYM’s 14 feature toggles (implemented &amp; published) or add new client case studies.
            </p>
          </div>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="text-xs font-semibold text-[#0EA5E9] hover:underline"
            >
              + Create New Project
            </button>
          )}
        </div>

        <form onSubmit={handleSaveProject} className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-5">
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Project Title *</label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (!editingId) setSlug(slugify(e.target.value));
              }}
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
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm font-mono"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Category *</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            >
              {projectCategories.map((c) => (
                <option key={c.id} value={c.name}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Status</label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as ProjectStatus)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            >
              <option value="published">Published</option>
              <option value="preview">Preview</option>
              <option value="draft">Draft</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">System Badge</label>
            <input
              type="text"
              value={systemBadge}
              onChange={(e) => setSystemBadge(e.target.value)}
              placeholder="e.g. Gym Management System"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Cover Image URL</label>
            <input
              type="text"
              value={coverImageUrl}
              onChange={(e) => setCoverImageUrl(e.target.value)}
              placeholder="/uploads/... or https://..."
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm font-mono"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Short Summary</label>
            <input
              type="text"
              value={shortSummary}
              onChange={(e) => setShortSummary(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Description *</label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Technologies (comma-separated)</label>
            <input
              type="text"
              value={techCsv}
              onChange={(e) => setTechCsv(e.target.value)}
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F172A] mb-1">Live Demo URL (optional)</label>
            <input
              type="text"
              value={liveDemoUrl}
              onChange={(e) => setLiveDemoUrl(e.target.value)}
              placeholder="Leave empty if private / demo-by-request"
              className="w-full px-3 py-2 rounded-lg border border-[#DCEAF5] bg-white text-sm"
            />
          </div>

          {/* Feature Modules Editor */}
          <div className="md:col-span-2 space-y-3 pt-3 border-t border-[#DCEAF5]">
            <div className="text-xs font-bold uppercase tracking-wider text-[#0369A1]">
              Project Feature Modules ({features.length})
            </div>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
              <input
                type="text"
                value={newFeatureTitle}
                onChange={(e) => setNewFeatureTitle(e.target.value)}
                placeholder="Feature title"
                className="md:col-span-4 px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
              />
              <input
                type="text"
                value={newFeatureDesc}
                onChange={(e) => setNewFeatureDesc(e.target.value)}
                placeholder="Short description"
                className="md:col-span-6 px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-white text-xs"
              />
              <button
                type="button"
                onClick={handleAddFeature}
                className="md:col-span-2 px-3 py-1.5 rounded-lg bg-[#E0F2FE] text-[#0369A1] text-xs font-semibold"
              >
                Add Feature
              </button>
            </div>

            {features.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
                {features.map((feat, idx) => (
                  <div key={feat.id} className="rounded-lg border border-[#DCEAF5] bg-white p-2.5 flex items-center justify-between gap-2 text-xs">
                    <span className="font-medium text-[#0F172A] truncate">{feat.title}</span>
                    <div className="flex items-center gap-2 shrink-0">
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={feat.implemented}
                          onChange={(e) => {
                            const copy = [...features];
                            copy[idx] = { ...feat, implemented: e.target.checked };
                            setFeatures(copy);
                          }}
                        />
                        <span className="text-[11px]">Built</span>
                      </label>
                      <label className="inline-flex items-center gap-1 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={feat.published}
                          onChange={(e) => {
                            const copy = [...features];
                            copy[idx] = { ...feat, published: e.target.checked };
                            setFeatures(copy);
                          }}
                        />
                        <span className="text-[11px]">Public</span>
                      </label>
                      <button
                        type="button"
                        onClick={() => setFeatures(features.filter((f) => f.id !== feat.id))}
                        className="text-rose-600"
                        aria-label={`Remove ${feat.title}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="md:col-span-2 flex items-center justify-between pt-2">
            <label className="inline-flex items-center gap-2 text-xs font-medium text-[#0F172A]">
              <input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} />
              <span>Featured Showcase Project</span>
            </label>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-xs font-semibold"
            >
              <Plus className="w-4 h-4" />
              <span>{editingId ? 'Save Project' : 'Add Project'}</span>
            </button>
          </div>
        </form>

        {msg && <p className="text-xs text-emerald-700 font-medium">{msg}</p>}

        <div className="divide-y divide-[#DCEAF5]">
          {projects.map((proj) => (
            <div key={proj.id} className="py-3 flex flex-wrap items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-semibold text-sm text-[#0F172A]">{proj.title}</span>
                  <span className="px-2 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] text-[11px] font-semibold">
                    {proj.category}
                  </span>
                  <span className="text-[11px] text-[#64748B]">({proj.status})</span>
                </div>
                <p className="text-xs text-[#64748B]">
                  /projects/{proj.slug} · {proj.features.filter((f) => f.implemented && f.published).length} published modules
                </p>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => handleLoadProject(proj)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#0EA5E9]"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPendingDeleteProj(proj)}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-rose-600"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Delete</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Project Categories */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#0F172A]">Project Filter Categories</h3>
        <form onSubmit={handleAddCategory} className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newCatName}
            onChange={(e) => setNewCatName(e.target.value)}
            placeholder="New category name"
            className="px-3 py-2 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-sm"
          />
          <button type="submit" className="px-4 py-2 rounded-lg bg-[#0EA5E9] text-white text-xs font-semibold">
            Add Category
          </button>
        </form>
        <div className="flex flex-wrap gap-2">
          {projectCategories.map((cat) => (
            <div
              key={cat.id}
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
            >
              <span className="font-semibold text-[#0F172A]">{cat.name}</span>
              <button
                type="button"
                onClick={() => upsertProjectCategory({ ...cat, visible: !cat.visible }, false)}
                title={cat.visible ? 'Hide category' : 'Show category'}
                className="text-[#0EA5E9]"
              >
                {cat.visible ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5 text-slate-400" />}
              </button>
              <button
                type="button"
                onClick={() => setPendingDeleteCat(cat)}
                className="text-rose-600"
                aria-label={`Delete category ${cat.name}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeleteProj)}
        title="Delete Project?"
        description={`Delete "${pendingDeleteProj?.title ?? ''}" from Firestore?`}
        onCancel={() => setPendingDeleteProj(null)}
        onConfirm={async () => {
          if (pendingDeleteProj) {
            await deleteProject(pendingDeleteProj.id, pendingDeleteProj.title);
            setPendingDeleteProj(null);
          }
        }}
      />

      <ConfirmDialog
        open={Boolean(pendingDeleteCat)}
        title="Delete Category?"
        description={`Remove category "${pendingDeleteCat?.name ?? ''}"?`}
        onCancel={() => setPendingDeleteCat(null)}
        onConfirm={async () => {
          if (pendingDeleteCat) {
            await deleteProjectCategory(pendingDeleteCat.id, pendingDeleteCat.name);
            setPendingDeleteCat(null);
          }
        }}
      />
    </div>
  );
}
