import { useEffect, useState } from 'react';
import { Copy, ImagePlus, Mail, Trash2, Users } from 'lucide-react';
import { useTrojax } from '../../context/TrojaxContext';
import { formatInr } from '../../shared/calculator';
import type {
  InquiryItem,
  InquiryStatus,
  MediaAssetItem,
  NewsletterSubscriberItem,
} from '../../shared/types';
import { ConfirmDialog } from '../ConfirmDialog';
import { SafeImage } from '../SafeImage';

export function AdminInboxMediaTab() {
  const {
    isAdmin,
    getIdToken,
    fetchInquiries,
    updateInquiryStatus,
    deleteInquiry,
    fetchNewsletterSubscribers,
    deleteNewsletterSubscriber,
    fetchMediaAssets,
    recordMediaAsset,
    deleteMediaAsset,
  } = useTrojax();

  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [subscribers, setSubscribers] = useState<NewsletterSubscriberItem[]>([]);
  const [media, setMedia] = useState<MediaAssetItem[]>([]);
  const [uploading, setUploading] = useState(false);
  const [uploadErr, setUploadErr] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [pendingDeleteInquiry, setPendingDeleteInquiry] = useState<InquiryItem | null>(null);

  const loadAll = async () => {
    const [inqList, subList, mediaList] = await Promise.all([
      isAdmin ? fetchInquiries() : Promise.resolve([]),
      isAdmin ? fetchNewsletterSubscribers() : Promise.resolve([]),
      fetchMediaAssets(),
    ]);
    setInquiries(inqList);
    setSubscribers(subList);
    setMedia(mediaList);
  };

  useEffect(() => {
    void loadAll();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin]);

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadErr(null);
    if (file.size > 2 * 1024 * 1024) {
      setUploadErr('Image must be 2MB or less.');
      return;
    }

    setUploading(true);
    try {
      const dataUrl = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(String(reader.result));
        reader.onerror = () => reject(new Error('Could not read file.'));
        reader.readAsDataURL(file);
      });
      const token = await getIdToken();
      if (!token) throw new Error('Sign in required.');

      const resp = await fetch('/api/media/upload', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify({ dataBase64: dataUrl, originalName: file.name }),
      });
      const result = (await resp.json()) as MediaAssetItem & { error?: string };
      if (!resp.ok) throw new Error(result.error ?? 'Upload failed.');
      await recordMediaAsset(result);
      await loadAll();
    } catch (err) {
      setUploadErr(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  return (
    <div className="space-y-8">
      {/* Project Inquiries Inbox (Admin Only) */}
      {isAdmin && (
        <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A] flex items-center gap-2">
              <Mail className="w-5 h-5 text-[#0EA5E9]" />
              <span>Project Inquiries ({inquiries.length})</span>
            </h2>
            <p className="text-xs text-[#64748B]">
              Includes attached calculator module breakdowns and estimated project budgets.
            </p>
          </div>

          {inquiries.length === 0 ? (
            <p className="text-sm text-[#64748B]">No project inquiries received yet.</p>
          ) : (
            <div className="space-y-4">
              {inquiries.map((inq) => (
                <div key={inq.id} className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] p-4 space-y-3">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-bold text-sm text-[#0F172A]">{inq.fullName}</span>
                        {inq.companyName && (
                          <span className="text-xs text-[#64748B]">({inq.companyName})</span>
                        )}
                        <span className="px-2 py-0.5 rounded bg-[#E0F2FE] text-[#0369A1] text-[10px] font-bold uppercase">
                          {inq.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#475569] mt-0.5">
                        {inq.email} {inq.phoneOrWhatsapp ? `· ${inq.phoneOrWhatsapp}` : ''} · Service:{' '}
                        <strong>{inq.requiredService}</strong>
                      </p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        value={inq.status}
                        onChange={async (e) => {
                          await updateInquiryStatus(inq.id, e.target.value as InquiryStatus);
                          await loadAll();
                        }}
                        className="px-2.5 py-1 rounded-lg border border-[#DCEAF5] bg-white text-xs"
                      >
                        <option value="new">New</option>
                        <option value="reviewed">Reviewed</option>
                        <option value="archived">Archived</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteInquiry(inq)}
                        className="p-1.5 text-rose-600"
                        aria-label={`Delete inquiry from ${inq.fullName}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  <p className="text-sm text-[#0F172A] leading-relaxed">{inq.description}</p>

                  {inq.selectedModuleNames.length > 0 && (
                    <div className="rounded-lg border border-[#DCEAF5] bg-white p-3 text-xs space-y-1">
                      <div className="font-semibold text-[#0369A1]">
                        Attached Estimate ({inq.pricingMode}): One-Time {formatInr(inq.estimatedOneTimeInr)}
                        {inq.estimatedRecurringInr > 0 && ` · Recurring ${formatInr(inq.estimatedRecurringInr)}`}
                      </div>
                      <div className="text-[#64748B]">
                        Modules: {inq.selectedModuleNames.join(', ')}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Newsletter Subscribers */}
      {isAdmin && (
        <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-4">
          <h2 className="font-display text-lg font-bold text-[#0F172A] flex items-center gap-2">
            <Users className="w-5 h-5 text-[#0EA5E9]" />
            <span>Newsletter Subscribers ({subscribers.length})</span>
          </h2>
          {subscribers.length === 0 ? (
            <p className="text-sm text-[#64748B]">No newsletter subscribers yet.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {subscribers.map((sub) => (
                <div
                  key={sub.id}
                  className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg border border-[#DCEAF5] bg-[#F8FAFC] text-xs"
                >
                  <span>{sub.email}</span>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteNewsletterSubscriber(sub.id);
                      await loadAll();
                    }}
                    className="text-rose-600"
                    aria-label={`Remove ${sub.email}`}
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </section>
      )}

      {/* Secure Media Library */}
      <section className="rounded-2xl border border-[#DCEAF5] bg-white p-6 space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0F172A]">Media Upload Library</h2>
            <p className="text-xs text-[#64748B]">
              Magic-byte verified PNG, JPEG, and WebP assets (max 2MB) for services, projects, and visual editor.
            </p>
          </div>
          <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0EA5E9] hover:bg-[#0369A1] text-white text-xs font-semibold cursor-pointer">
            <ImagePlus className="w-4 h-4" />
            <span>{uploading ? 'Uploading...' : 'Upload Image'}</span>
            <input type="file" accept="image/png,image/jpeg,image/webp" onChange={handleUploadImage} className="sr-only" />
          </label>
        </div>

        {uploadErr && <p className="text-xs text-rose-600">{uploadErr}</p>}

        {media.length === 0 ? (
          <p className="text-sm text-[#64748B]">No uploaded custom assets yet.</p>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {media.map((asset) => (
              <div key={asset.id} className="rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] overflow-hidden">
                <div className="aspect-video overflow-hidden">
                  <SafeImage src={asset.url} alt={asset.originalName} fallbackTitle={asset.originalName} />
                </div>
                <div className="p-2.5 flex items-center justify-between gap-2 text-xs">
                  <span className="truncate font-medium text-[#0F172A]">{asset.originalName}</span>
                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={async () => {
                        await navigator.clipboard.writeText(asset.url);
                        setCopiedId(asset.id);
                        setTimeout(() => setCopiedId(null), 1500);
                      }}
                      title="Copy asset URL"
                      className="text-[#0EA5E9]"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteMediaAsset(asset.id, asset.filename);
                        await loadAll();
                      }}
                      className="text-rose-600"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {copiedId === asset.id && (
                  <div className="px-2.5 pb-2 text-[10px] text-emerald-700 font-semibold">Copied URL!</div>
                )}
              </div>
            ))}
          </div>
        )}
      </section>

      <ConfirmDialog
        open={Boolean(pendingDeleteInquiry)}
        title="Delete Project Inquiry?"
        description={`Permanently delete inquiry from ${pendingDeleteInquiry?.fullName ?? ''}?`}
        onCancel={() => setPendingDeleteInquiry(null)}
        onConfirm={async () => {
          if (pendingDeleteInquiry) {
            await deleteInquiry(pendingDeleteInquiry.id);
            setPendingDeleteInquiry(null);
            await loadAll();
          }
        }}
      />
    </div>
  );
}
