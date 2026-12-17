import { useState } from 'react';
import {
  Calculator,
  Database,
  FileText,
  FolderKanban,
  LayoutTemplate,
  LogOut,
  Mail,
  Shield,
  Wrench,
} from 'lucide-react';
import { useTrojax } from '../context/TrojaxContext';
import { AdminAboutContentTab } from '../components/admin/AdminAboutContentTab';
import { AdminAuthGate } from '../components/admin/AdminAuthGate';
import { AdminInboxMediaTab } from '../components/admin/AdminInboxMediaTab';
import { AdminPricingTab } from '../components/admin/AdminPricingTab';
import { AdminProjectsTab } from '../components/admin/AdminProjectsTab';
import { AdminSecurityTab } from '../components/admin/AdminSecurityTab';
import { AdminServicesTechTab } from '../components/admin/AdminServicesTechTab';
import { AdminVisualEditorTab } from '../components/admin/AdminVisualEditorTab';

type AdminTabId =
  | 'visual'
  | 'services'
  | 'projects'
  | 'pricing'
  | 'content'
  | 'inbox'
  | 'security';

export function AdminPage({ navigate }: { navigate: (to: string) => void }) {
  const {
    firebaseUser,
    adminRole,
    isEditorOrAdmin,
    isFirestoreSeeded,
    seedInitialFirestoreData,
    logout,
  } = useTrojax();

  const [activeTab, setActiveTab] = useState<AdminTabId>('visual');
  const [seeding, setSeeding] = useState(false);
  const [seedErr, setSeedErr] = useState<string | null>(null);

  if (!firebaseUser || !isEditorOrAdmin) {
    return <AdminAuthGate onNavigateHome={() => navigate('/')} />;
  }

  const handleSeed = async () => {
    setSeeding(true);
    setSeedErr(null);
    try {
      await seedInitialFirestoreData();
    } catch (err) {
      setSeedErr(err instanceof Error ? err.message : 'Unable to initialize Firestore.');
    } finally {
      setSeeding(false);
    }
  };

  const tabs: { id: AdminTabId; label: string; icon: typeof LayoutTemplate }[] = [
    { id: 'visual', label: 'Visual Editor', icon: LayoutTemplate },
    { id: 'services', label: 'Services & Tech', icon: Wrench },
    { id: 'projects', label: 'Projects & TroGYM', icon: FolderKanban },
    { id: 'pricing', label: 'Pricing & Calculator', icon: Calculator },
    { id: 'content', label: 'About, Team & FAQs', icon: FileText },
    { id: 'inbox', label: 'Inquiries & Media', icon: Mail },
    { id: 'security', label: 'Security & Backups', icon: Shield },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Studio Control Header */}
        <div className="rounded-2xl border border-[#DCEAF5] bg-white p-5 sm:p-6 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          <div>
            <div className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#0EA5E9]">
              TROJAX Private Administration Dashboard
            </div>
            <h1 className="font-display text-2xl font-extrabold text-[#0F172A] mt-0.5">
              Studio Control Center
            </h1>
            <p className="text-xs text-[#64748B] mt-0.5">
              Signed in as {firebaseUser.email} · Role:{' '}
              <strong className="uppercase text-[#0369A1]">{adminRole}</strong>
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isFirestoreSeeded && (
              <button
                type="button"
                disabled={seeding}
                onClick={handleSeed}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold"
              >
                <Database className="w-4 h-4" />
                <span>{seeding ? 'Syncing...' : 'Initialize Firestore Records'}</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2 rounded-xl border border-[#DCEAF5] bg-[#F8FAFC] text-xs font-semibold text-[#0F172A] hover:border-[#38BDF8]"
            >
              View Public Site
            </button>
            <button
              type="button"
              onClick={logout}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#0F172A] hover:bg-slate-800 text-white text-xs font-semibold"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {seedErr && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
            {seedErr}
          </div>
        )}

        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-semibold border transition-all ${
                  active
                    ? 'bg-[#0EA5E9] border-[#0EA5E9] text-white shadow-xs'
                    : 'bg-white border-[#DCEAF5] text-[#475569] hover:border-[#38BDF8] hover:text-[#0F172A]'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Active Tab View */}
        <div>
          {activeTab === 'visual' && <AdminVisualEditorTab />}
          {activeTab === 'services' && <AdminServicesTechTab />}
          {activeTab === 'projects' && <AdminProjectsTab />}
          {activeTab === 'pricing' && <AdminPricingTab />}
          {activeTab === 'content' && <AdminAboutContentTab />}
          {activeTab === 'inbox' && <AdminInboxMediaTab />}
          {activeTab === 'security' && <AdminSecurityTab />}
        </div>
      </div>
    </div>
  );
}
