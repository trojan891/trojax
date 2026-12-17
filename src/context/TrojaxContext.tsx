import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  GoogleAuthProvider,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { auth, db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  SEED_CALCULATOR_MODULES,
  SEED_FAQS,
  SEED_PRICING_PLANS,
  SEED_PROJECTS,
  SEED_PROJECT_CATEGORIES,
  SEED_SERVICES,
  SEED_SETTINGS,
  SEED_TEAM_MEMBERS,
  SEED_TECHNOLOGIES,
  SEED_TESTIMONIALS,
} from '../shared/seedData';
import type {
  AdminRole,
  AdminUserRecord,
  AttachedQuoteScope,
  AuditLogItem,
  CalculatorModuleItem,
  FaqItem,
  InquiryItem,
  InquiryStatus,
  MediaAssetItem,
  NewsletterSubscriberItem,
  PricingMode,
  PricingPlanItem,
  ProjectCategoryItem,
  ProjectItem,
  PublishStatus,
  ServiceItem,
  SiteSettings,
  TeamMemberItem,
  TechnologyItem,
  TestimonialItem,
} from '../shared/types';

const BOOTSTRAP_OWNER_EMAIL = 'mrvenomn99@gmail.com';
const SESSION_TIMEOUT_MS = 60 * 60 * 1000;

interface TrojaxContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  adminRole: AdminRole | null;
  isEditorOrAdmin: boolean;
  isAdmin: boolean;
  isFirestoreSeeded: boolean;
  loadingContent: boolean;
  contentError: string | null;
  settings: SiteSettings;
  draftPreviewSettings: SiteSettings | null;
  setDraftPreviewSettings: (next: SiteSettings | null) => void;
  effectiveSettings: SiteSettings;
  services: ServiceItem[];
  technologies: TechnologyItem[];
  projects: ProjectItem[];
  projectCategories: ProjectCategoryItem[];
  pricingPlans: PricingPlanItem[];
  calculatorModules: CalculatorModuleItem[];
  teamMembers: TeamMemberItem[];
  testimonials: TestimonialItem[];
  faqs: FaqItem[];
  activePricingMode: PricingMode;
  setActivePricingMode: (mode: PricingMode) => void;
  attachedQuoteScope: AttachedQuoteScope | null;
  setAttachedQuoteScope: (scope: AttachedQuoteScope | null) => void;
  refreshContent: () => Promise<void>;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  getIdToken: () => Promise<string | null>;
  seedInitialFirestoreData: () => Promise<void>;
  saveSettings: (next: SiteSettings) => Promise<void>;
  upsertService: (item: Omit<ServiceItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteService: (id: string, title: string) => Promise<void>;
  upsertTechnology: (item: Omit<TechnologyItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteTechnology: (id: string, name: string) => Promise<void>;
  upsertProject: (item: Omit<ProjectItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteProject: (id: string, title: string) => Promise<void>;
  upsertProjectCategory: (item: Omit<ProjectCategoryItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteProjectCategory: (id: string, name: string) => Promise<void>;
  upsertPricingPlan: (item: Omit<PricingPlanItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deletePricingPlan: (id: string, name: string) => Promise<void>;
  syncTrendingMarketPricing: () => Promise<void>;
  setAllPlansPublishStatus: (status: PublishStatus) => Promise<void>;
  upsertCalculatorModule: (item: Omit<CalculatorModuleItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteCalculatorModule: (id: string, name: string) => Promise<void>;
  upsertTeamMember: (item: Omit<TeamMemberItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteTeamMember: (id: string, name: string) => Promise<void>;
  upsertTestimonial: (item: Omit<TestimonialItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteTestimonial: (id: string, clientName: string) => Promise<void>;
  upsertFaq: (item: Omit<FaqItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) => Promise<void>;
  deleteFaq: (id: string, question: string) => Promise<void>;
  fetchInquiries: () => Promise<InquiryItem[]>;
  updateInquiryStatus: (id: string, status: InquiryStatus) => Promise<void>;
  deleteInquiry: (id: string) => Promise<void>;
  fetchNewsletterSubscribers: () => Promise<NewsletterSubscriberItem[]>;
  deleteNewsletterSubscriber: (id: string) => Promise<void>;
  fetchAuditLogs: () => Promise<AuditLogItem[]>;
  fetchAdminUsers: () => Promise<AdminUserRecord[]>;
  saveAdminUserRole: (uid: string, email: string, role: AdminRole) => Promise<void>;
  removeAdminUser: (uid: string, email: string) => Promise<void>;
  fetchMediaAssets: () => Promise<MediaAssetItem[]>;
  recordMediaAsset: (asset: Omit<MediaAssetItem, 'createdAt'>) => Promise<void>;
  deleteMediaAsset: (id: string, filename: string) => Promise<void>;
  exportBackupJson: () => Record<string, unknown>;
  restoreFromBackupJson: (payload: Record<string, unknown>) => Promise<void>;
  logAuditAction: (action: string, targetType: string, targetId: string, summary: string) => Promise<void>;
}

const TrojaxContext = createContext<TrojaxContextValue | null>(null);

export function TrojaxProvider({ children }: { children: React.ReactNode }) {
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [adminRole, setAdminRole] = useState<AdminRole | null>(null);

  const [settings, setSettings] = useState<SiteSettings>(SEED_SETTINGS);
  const [draftPreviewSettings, setDraftPreviewSettings] = useState<SiteSettings | null>(null);
  const [services, setServices] = useState<ServiceItem[]>(SEED_SERVICES);
  const [technologies, setTechnologies] = useState<TechnologyItem[]>(SEED_TECHNOLOGIES);
  const [projects, setProjects] = useState<ProjectItem[]>(SEED_PROJECTS);
  const [projectCategories, setProjectCategories] = useState<ProjectCategoryItem[]>(SEED_PROJECT_CATEGORIES);
  const [pricingPlans, setPricingPlans] = useState<PricingPlanItem[]>(SEED_PRICING_PLANS);
  const [calculatorModules, setCalculatorModules] = useState<CalculatorModuleItem[]>(SEED_CALCULATOR_MODULES);
  const [teamMembers, setTeamMembers] = useState<TeamMemberItem[]>(SEED_TEAM_MEMBERS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(SEED_TESTIMONIALS);
  const [faqs, setFaqs] = useState<FaqItem[]>(SEED_FAQS);

  const [activePricingMode, setActivePricingMode] = useState<PricingMode>('dev_only');
  const [attachedQuoteScope, setAttachedQuoteScope] = useState<AttachedQuoteScope | null>(null);

  const [isFirestoreSeeded, setIsFirestoreSeeded] = useState(false);
  const [loadingContent, setLoadingContent] = useState(true);
  const [contentError, setContentError] = useState<string | null>(null);

  const effectiveSettings = draftPreviewSettings ?? settings;

  // Sync dynamic CSS color variables & favicon
  useEffect(() => {
    const root = document.documentElement;
    root.style.setProperty('--trojax-primary', effectiveSettings.primaryColor || '#38BDF8');
    root.style.setProperty('--trojax-secondary', effectiveSettings.secondaryColor || '#0EA5E9');
    root.style.setProperty('--trojax-deep', effectiveSettings.deepColor || '#0369A1');
    root.style.setProperty('--trojax-light-bg', effectiveSettings.lightBgColor || '#E0F2FE');
    if (effectiveSettings.faviconUrl) {
      let link = document.querySelector("link[rel~='icon']") as HTMLLinkElement | null;
      if (!link) {
        link = document.createElement('link');
        link.rel = 'icon';
        document.head.appendChild(link);
      }
      link.href = effectiveSettings.faviconUrl;
    }
  }, [effectiveSettings]);

  const resolveRoleForUser = useCallback(async (user: User | null): Promise<AdminRole | null> => {
    if (!user || !user.emailVerified) return null;
    if (user.email === BOOTSTRAP_OWNER_EMAIL) {
      try {
        const adminRef = doc(db, 'admins', user.uid);
        const snap = await getDoc(adminRef);
        if (!snap.exists()) {
          await setDoc(adminRef, {
            uid: user.uid,
            email: user.email,
            role: 'admin',
            twoFactorEnabled: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      } catch {
        // Bootstrap owner recognized by firestore.rules
      }
      return 'admin';
    }
    try {
      const adminSnap = await getDoc(doc(db, 'admins', user.uid));
      if (adminSnap.exists()) {
        const role = adminSnap.data()?.role;
        if (role === 'admin' || role === 'editor') return role;
      }
    } catch {
      return null;
    }
    return null;
  }, []);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      const role = await resolveRoleForUser(user);
      setAdminRole(role);
      setAuthReady(true);
    });
    return unsubscribe;
  }, [resolveRoleForUser]);

  // Idle session timeout for signed-in dashboard sessions
  useEffect(() => {
    if (!firebaseUser) return;
    let lastActivity = Date.now();
    const markActive = () => {
      lastActivity = Date.now();
    };
    window.addEventListener('pointerdown', markActive);
    window.addEventListener('keydown', markActive);
    const timer = window.setInterval(() => {
      if (Date.now() - lastActivity > SESSION_TIMEOUT_MS) {
        void signOut(auth);
      }
    }, 60_000);
    return () => {
      window.removeEventListener('pointerdown', markActive);
      window.removeEventListener('keydown', markActive);
      window.clearInterval(timer);
    };
  }, [firebaseUser]);

  const isEditorOrAdmin = adminRole === 'admin' || adminRole === 'editor';
  const isAdmin = adminRole === 'admin';

  const refreshContent = useCallback(async () => {
    setLoadingContent(true);
    setContentError(null);
    try {
      const settingsSnap = await getDoc(doc(db, 'settings', 'site'));
      const seeded = settingsSnap.exists();
      setIsFirestoreSeeded(seeded);
      if (seeded) {
        const remote = settingsSnap.data() as Partial<SiteSettings>;
        setSettings({
          ...SEED_SETTINGS,
          ...remote,
          faviconUrl: remote.faviconUrl || SEED_SETTINGS.faviconUrl,
          contactEmail: remote.contactEmail || SEED_SETTINGS.contactEmail,
          contactPhone: remote.contactPhone || SEED_SETTINGS.contactPhone,
          whatsappNumber: remote.whatsappNumber || SEED_SETTINGS.whatsappNumber,
        });
      } else {
        setSettings(SEED_SETTINGS);
      }

      const loadCollection = async <T extends { sortOrder?: number }>(
        colName: string,
        fallback: T[],
        publicWhereField: 'status' | 'visible' | 'enabled',
        publicWhereVal: string | boolean,
        fallbackWhenSeededEmpty = true,
      ): Promise<T[]> => {
        const q = isEditorOrAdmin
          ? query(collection(db, colName), limit(100))
          : query(collection(db, colName), where(publicWhereField, '==', publicWhereVal), limit(100));
        const snap = await getDocs(q);
        if (snap.empty) {
          return seeded && fallbackWhenSeededEmpty ? [] : fallback;
        }
        const rows = snap.docs.map((d) => d.data() as T);
        rows.sort((a, b) => (a.sortOrder ?? 0) - (b.sortOrder ?? 0));
        return rows;
      };

      const [
        loadedServices,
        loadedTechs,
        loadedProjects,
        loadedCats,
        loadedPlans,
        loadedCalcMods,
        loadedTeam,
        loadedTestimonials,
        loadedFaqs,
      ] = await Promise.all([
        loadCollection<ServiceItem>('services', SEED_SERVICES, 'status', 'published'),
        loadCollection<TechnologyItem>('technologies', SEED_TECHNOLOGIES, 'status', 'published'),
        loadCollection<ProjectItem>('projects', SEED_PROJECTS, 'status', 'published', false),
        loadCollection<ProjectCategoryItem>('project_categories', SEED_PROJECT_CATEGORIES, 'visible', true, false),
        loadCollection<PricingPlanItem>('pricing_plans', SEED_PRICING_PLANS, 'status', 'published'),
        loadCollection<CalculatorModuleItem>('calculator_modules', SEED_CALCULATOR_MODULES, 'enabled', true, false),
        loadCollection<TeamMemberItem>('team_members', SEED_TEAM_MEMBERS, 'status', 'published'),
        loadCollection<TestimonialItem>('testimonials', SEED_TESTIMONIALS, 'status', 'published'),
        loadCollection<FaqItem>('faqs', SEED_FAQS, 'status', 'published'),
      ]);

      setServices(loadedServices);
      setTechnologies(loadedTechs);
      setProjects(loadedProjects);
      setProjectCategories(loadedCats);
      setPricingPlans(loadedPlans);
      setCalculatorModules(loadedCalcMods);
      setTeamMembers(loadedTeam);
      setTestimonials(loadedTestimonials);
      setFaqs(loadedFaqs);
    } catch (err) {
      setContentError(err instanceof Error ? err.message : 'Unable to load remote content.');
    } finally {
      setLoadingContent(false);
    }
  }, [isEditorOrAdmin]);

  useEffect(() => {
    if (!authReady) return;
    void refreshContent();
  }, [authReady, refreshContent]);

  const logAuditAction = useCallback(
    async (action: string, targetType: string, targetId: string, summary: string) => {
      if (!firebaseUser || !adminRole) return;
      const logId = `log-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
      try {
        await setDoc(doc(db, 'audit_logs', logId), {
          id: logId,
          actorUid: firebaseUser.uid,
          actorEmail: firebaseUser.email ?? 'unknown',
          actorRole: adminRole,
          action,
          targetType,
          targetId,
          summary: summary.slice(0, 300),
          createdAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `audit_logs/${logId}`);
      }
    },
    [firebaseUser, adminRole],
  );

  const seedInitialFirestoreData = useCallback(async () => {
    if (!firebaseUser || !isEditorOrAdmin) {
      throw new Error('Admin or editor sign-in required.');
    }
    const batch = writeBatch(db);
    batch.set(doc(db, 'settings', 'site'), {
      ...SEED_SETTINGS,
      updatedAt: serverTimestamp(),
      updatedBy: firebaseUser.uid,
    });
    for (const proj of SEED_PROJECTS) {
      batch.set(doc(db, 'projects', proj.id), {
        ...proj,
        authorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const cat of SEED_PROJECT_CATEGORIES) {
      batch.set(doc(db, 'project_categories', cat.id), {
        ...cat,
        authorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const plan of SEED_PRICING_PLANS) {
      batch.set(doc(db, 'pricing_plans', plan.id), {
        ...plan,
        authorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const mod of SEED_CALCULATOR_MODULES) {
      batch.set(doc(db, 'calculator_modules', mod.id), {
        ...mod,
        authorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }

    try {
      await batch.commit();
      await logAuditAction('seed_content', 'system', 'site', 'Initialized TROJAX agency database records');
      await refreshContent();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'settings/site');
    }
  }, [firebaseUser, isEditorOrAdmin, logAuditAction, refreshContent]);

  const signInWithGoogle = useCallback(async () => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: 'select_account' });
    await signInWithPopup(auth, provider);
    await fetch('/api/auth/login-attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify({ outcome: 'success' }),
    });
  }, []);

  const signInWithEmail = useCallback(async (email: string, password: string) => {
    const checkResp = await fetch('/api/auth/login-attempt', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
      body: JSON.stringify({ outcome: 'check' }),
    });
    if (checkResp.status === 429) {
      const data = (await checkResp.json()) as { retryAfterSeconds?: number };
      throw new Error(`Too many failed attempts. Try again in ${data.retryAfterSeconds ?? 60}s.`);
    }
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      await fetch('/api/auth/login-attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ outcome: 'success' }),
      });
    } catch (err) {
      await fetch('/api/auth/login-attempt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Requested-With': 'XMLHttpRequest' },
        body: JSON.stringify({ outcome: 'failure' }),
      });
      throw err;
    }
  }, []);

  const logout = useCallback(async () => {
    await signOut(auth);
    setAdminRole(null);
    setDraftPreviewSettings(null);
  }, []);

  const getIdToken = useCallback(async () => {
    if (!auth.currentUser) return null;
    return auth.currentUser.getIdToken(true);
  }, []);

  const saveSettings = useCallback(
    async (next: SiteSettings) => {
      if (!firebaseUser || !isEditorOrAdmin) throw new Error('Unauthorized');
      try {
        await setDoc(doc(db, 'settings', 'site'), {
          ...next,
          updatedAt: serverTimestamp(),
          updatedBy: firebaseUser.uid,
        });
        await logAuditAction('update_settings', 'settings', 'site', `Published site settings (${next.siteName})`);
        await refreshContent();
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, 'settings/site');
      }
    },
    [firebaseUser, isEditorOrAdmin, logAuditAction, refreshContent],
  );

  // Generic CRUD builder for CMS collections
  const upsertDocItem = useCallback(
    async <T extends { id: string }>(
      colName: string,
      item: T,
      isNew: boolean,
      auditType: string,
      label: string,
    ) => {
      if (!firebaseUser || !isEditorOrAdmin) throw new Error('Unauthorized');
      const path = `${colName}/${item.id}`;
      try {
        if (isNew) {
          await setDoc(doc(db, colName, item.id), {
            ...item,
            authorId: firebaseUser.uid,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
          await logAuditAction(`create_${auditType}`, auditType, item.id, `Created ${auditType} "${label}"`);
        } else {
          await updateDoc(doc(db, colName, item.id), {
            ...item,
            updatedAt: serverTimestamp(),
          });
          await logAuditAction(`update_${auditType}`, auditType, item.id, `Updated ${auditType} "${label}"`);
        }
        await refreshContent();
      } catch (err) {
        handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
      }
    },
    [firebaseUser, isEditorOrAdmin, logAuditAction, refreshContent],
  );

  const deleteDocItem = useCallback(
    async (colName: string, id: string, auditType: string, label: string) => {
      if (!firebaseUser || !isEditorOrAdmin) throw new Error('Unauthorized');
      const path = `${colName}/${id}`;
      try {
        await deleteDoc(doc(db, colName, id));
        await logAuditAction(`delete_${auditType}`, auditType, id, `Deleted ${auditType} "${label}"`);
        await refreshContent();
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, path);
      }
    },
    [firebaseUser, isEditorOrAdmin, logAuditAction, refreshContent],
  );

  const upsertService = useCallback(
    (item: Omit<ServiceItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('services', item, isNew, 'service', item.title),
    [upsertDocItem],
  );
  const deleteService = useCallback(
    (id: string, title: string) => deleteDocItem('services', id, 'service', title),
    [deleteDocItem],
  );

  const upsertTechnology = useCallback(
    (item: Omit<TechnologyItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('technologies', item, isNew, 'technology', item.name),
    [upsertDocItem],
  );
  const deleteTechnology = useCallback(
    (id: string, name: string) => deleteDocItem('technologies', id, 'technology', name),
    [deleteDocItem],
  );

  const upsertProject = useCallback(
    (item: Omit<ProjectItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('projects', item, isNew, 'project', item.title),
    [upsertDocItem],
  );
  const deleteProject = useCallback(
    (id: string, title: string) => deleteDocItem('projects', id, 'project', title),
    [deleteDocItem],
  );

  const upsertProjectCategory = useCallback(
    (item: Omit<ProjectCategoryItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('project_categories', item, isNew, 'project_category', item.name),
    [upsertDocItem],
  );
  const deleteProjectCategory = useCallback(
    (id: string, name: string) => deleteDocItem('project_categories', id, 'project_category', name),
    [deleteDocItem],
  );

  const upsertPricingPlan = useCallback(
    (item: Omit<PricingPlanItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('pricing_plans', item, isNew, 'pricing_plan', item.name),
    [upsertDocItem],
  );
  const deletePricingPlan = useCallback(
    (id: string, name: string) => deleteDocItem('pricing_plans', id, 'pricing_plan', name),
    [deleteDocItem],
  );

  const syncTrendingMarketPricing = useCallback(async () => {
    if (!firebaseUser || !isEditorOrAdmin) throw new Error('Unauthorized');
    const existingStatusMap = new Map(pricingPlans.map((p) => [p.id, p.status]));
    const batch = writeBatch(db);
    for (const plan of SEED_PRICING_PLANS) {
      batch.set(doc(db, 'pricing_plans', plan.id), {
        ...plan,
        status: existingStatusMap.get(plan.id) ?? plan.status,
        authorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    for (const mod of SEED_CALCULATOR_MODULES) {
      batch.set(doc(db, 'calculator_modules', mod.id), {
        ...mod,
        authorId: firebaseUser.uid,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    try {
      await batch.commit();
      await logAuditAction(
        'sync_market_pricing',
        'pricing',
        'all',
        'Synced 8 website plans & 16 calculator modules to 2026 Indian market rates',
      );
      await refreshContent();
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, 'pricing_plans');
    }
  }, [firebaseUser, isEditorOrAdmin, pricingPlans, logAuditAction, refreshContent]);

  const setAllPlansPublishStatus = useCallback(
    async (status: PublishStatus) => {
      if (!firebaseUser || !isEditorOrAdmin) throw new Error('Unauthorized');
      const batch = writeBatch(db);
      for (const plan of pricingPlans) {
        batch.update(doc(db, 'pricing_plans', plan.id), {
          status,
          updatedAt: serverTimestamp(),
        });
      }
      try {
        await batch.commit();
        await logAuditAction(
          'batch_plan_status',
          'pricing_plan',
          'all',
          `Set all ${pricingPlans.length} pricing plans to ${status}`,
        );
        await refreshContent();
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, 'pricing_plans');
      }
    },
    [firebaseUser, isEditorOrAdmin, pricingPlans, logAuditAction, refreshContent],
  );

  const upsertCalculatorModule = useCallback(
    (item: Omit<CalculatorModuleItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('calculator_modules', item, isNew, 'calculator_module', item.name),
    [upsertDocItem],
  );
  const deleteCalculatorModule = useCallback(
    (id: string, name: string) => deleteDocItem('calculator_modules', id, 'calculator_module', name),
    [deleteDocItem],
  );

  const upsertTeamMember = useCallback(
    (item: Omit<TeamMemberItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('team_members', item, isNew, 'team_member', item.name),
    [upsertDocItem],
  );
  const deleteTeamMember = useCallback(
    (id: string, name: string) => deleteDocItem('team_members', id, 'team_member', name),
    [deleteDocItem],
  );

  const upsertTestimonial = useCallback(
    (item: Omit<TestimonialItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('testimonials', item, isNew, 'testimonial', item.clientName),
    [upsertDocItem],
  );
  const deleteTestimonial = useCallback(
    (id: string, clientName: string) => deleteDocItem('testimonials', id, 'testimonial', clientName),
    [deleteDocItem],
  );

  const upsertFaq = useCallback(
    (item: Omit<FaqItem, 'createdAt' | 'updatedAt' | 'authorId'>, isNew: boolean) =>
      upsertDocItem('faqs', item, isNew, 'faq', item.question),
    [upsertDocItem],
  );
  const deleteFaq = useCallback(
    (id: string, question: string) => deleteDocItem('faqs', id, 'faq', question),
    [deleteDocItem],
  );

  const fetchInquiries = useCallback(async (): Promise<InquiryItem[]> => {
    if (!isAdmin) return [];
    try {
      const snap = await getDocs(query(collection(db, 'inquiries'), orderBy('createdAt', 'desc'), limit(80)));
      return snap.docs.map((d) => d.data() as InquiryItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'inquiries');
    }
  }, [isAdmin]);

  const updateInquiryStatus = useCallback(
    async (id: string, status: InquiryStatus) => {
      if (!isAdmin) throw new Error('Admin access required.');
      try {
        await updateDoc(doc(db, 'inquiries', id), { status });
        await logAuditAction('update_inquiry', 'inquiry', id, `Marked inquiry ${id} as ${status}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, `inquiries/${id}`);
      }
    },
    [isAdmin, logAuditAction],
  );

  const deleteInquiry = useCallback(
    async (id: string) => {
      if (!isAdmin) throw new Error('Admin access required.');
      try {
        await deleteDoc(doc(db, 'inquiries', id));
        await logAuditAction('delete_inquiry', 'inquiry', id, `Deleted inquiry ${id}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `inquiries/${id}`);
      }
    },
    [isAdmin, logAuditAction],
  );

  const fetchNewsletterSubscribers = useCallback(async (): Promise<NewsletterSubscriberItem[]> => {
    if (!isAdmin) return [];
    try {
      const snap = await getDocs(
        query(collection(db, 'newsletter_subscribers'), orderBy('createdAt', 'desc'), limit(100)),
      );
      return snap.docs.map((d) => d.data() as NewsletterSubscriberItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'newsletter_subscribers');
    }
  }, [isAdmin]);

  const deleteNewsletterSubscriber = useCallback(
    async (id: string) => {
      if (!isAdmin) throw new Error('Admin access required.');
      try {
        await deleteDoc(doc(db, 'newsletter_subscribers', id));
        await logAuditAction('delete_subscriber', 'newsletter', id, `Removed subscriber ${id}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `newsletter_subscribers/${id}`);
      }
    },
    [isAdmin, logAuditAction],
  );

  const fetchAuditLogs = useCallback(async (): Promise<AuditLogItem[]> => {
    if (!isEditorOrAdmin) return [];
    try {
      const snap = await getDocs(query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(80)));
      return snap.docs.map((d) => d.data() as AuditLogItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'audit_logs');
    }
  }, [isEditorOrAdmin]);

  const fetchAdminUsers = useCallback(async (): Promise<AdminUserRecord[]> => {
    if (!isAdmin) return [];
    try {
      const snap = await getDocs(query(collection(db, 'admins'), limit(50)));
      return snap.docs.map((d) => d.data() as AdminUserRecord);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admins');
    }
  }, [isAdmin]);

  const saveAdminUserRole = useCallback(
    async (uid: string, email: string, role: AdminRole) => {
      if (!isAdmin) throw new Error('Admin access required.');
      try {
        const existingSnap = await getDoc(doc(db, 'admins', uid));
        if (existingSnap.exists()) {
          await updateDoc(doc(db, 'admins', uid), {
            email: email.trim(),
            role,
            updatedAt: serverTimestamp(),
          });
        } else {
          await setDoc(doc(db, 'admins', uid), {
            uid: uid.trim(),
            email: email.trim(),
            role,
            twoFactorEnabled: false,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
        await logAuditAction('assign_role', 'admin_user', uid, `Assigned ${role} role to ${email}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, `admins/${uid}`);
      }
    },
    [isAdmin, logAuditAction],
  );

  const removeAdminUser = useCallback(
    async (uid: string, email: string) => {
      if (!isAdmin) throw new Error('Admin access required.');
      try {
        await deleteDoc(doc(db, 'admins', uid));
        await logAuditAction('remove_role', 'admin_user', uid, `Revoked access for ${email}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `admins/${uid}`);
      }
    },
    [isAdmin, logAuditAction],
  );

  const fetchMediaAssets = useCallback(async (): Promise<MediaAssetItem[]> => {
    if (!isEditorOrAdmin) return [];
    try {
      const snap = await getDocs(query(collection(db, 'media_assets'), orderBy('createdAt', 'desc'), limit(50)));
      return snap.docs.map((d) => d.data() as MediaAssetItem);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'media_assets');
    }
  }, [isEditorOrAdmin]);

  const recordMediaAsset = useCallback(
    async (asset: Omit<MediaAssetItem, 'createdAt'>) => {
      if (!isEditorOrAdmin) throw new Error('Unauthorized');
      try {
        await setDoc(doc(db, 'media_assets', asset.id), {
          ...asset,
          createdAt: serverTimestamp(),
        });
        await logAuditAction('upload_media', 'media', asset.id, `Uploaded image ${asset.originalName}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, `media_assets/${asset.id}`);
      }
    },
    [isEditorOrAdmin, logAuditAction],
  );

  const deleteMediaAsset = useCallback(
    async (id: string, filename: string) => {
      if (!isEditorOrAdmin) throw new Error('Unauthorized');
      try {
        await deleteDoc(doc(db, 'media_assets', id));
        await logAuditAction('delete_media', 'media', id, `Removed media asset ${filename}`);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `media_assets/${id}`);
      }
    },
    [isEditorOrAdmin, logAuditAction],
  );

  const exportBackupJson = useCallback(() => {
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
      settings,
      services,
      technologies,
      projects,
      projectCategories,
      pricingPlans,
      calculatorModules,
      teamMembers,
      testimonials,
      faqs,
    };
  }, [
    settings,
    services,
    technologies,
    projects,
    projectCategories,
    pricingPlans,
    calculatorModules,
    teamMembers,
    testimonials,
    faqs,
  ]);

  const restoreFromBackupJson = useCallback(
    async (payload: Record<string, unknown>) => {
      if (!firebaseUser || !isAdmin) throw new Error('Admin access required to restore backups.');
      const token = await getIdToken();
      const resp = await fetch('/api/admin/backup/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
          'X-Requested-With': 'XMLHttpRequest',
        },
        body: JSON.stringify(payload),
      });
      if (!resp.ok) {
        const errData = (await resp.json().catch(() => ({}))) as { error?: string };
        throw new Error(errData.error ?? 'Backup payload failed server validation.');
      }

      const batch = writeBatch(db);
      const nextSettings = {
        ...SEED_SETTINGS,
        ...(payload.settings as Partial<SiteSettings>),
        updatedAt: serverTimestamp(),
        updatedBy: firebaseUser.uid,
      };
      batch.set(doc(db, 'settings', 'site'), nextSettings);

      const restoreCollection = (colName: string, rows: unknown) => {
        if (!Array.isArray(rows)) return;
        for (const row of rows) {
          if (row && typeof row === 'object' && typeof (row as { id?: string }).id === 'string') {
            const item = row as Record<string, unknown> & { id: string };
            batch.set(doc(db, colName, item.id), {
              ...item,
              authorId: firebaseUser.uid,
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        }
      };

      restoreCollection('services', payload.services);
      restoreCollection('technologies', payload.technologies);
      restoreCollection('projects', payload.projects);
      restoreCollection('project_categories', payload.projectCategories);
      restoreCollection('pricing_plans', payload.pricingPlans);
      restoreCollection('calculator_modules', payload.calculatorModules);
      restoreCollection('team_members', payload.teamMembers);
      restoreCollection('testimonials', payload.testimonials);
      restoreCollection('faqs', payload.faqs);

      await batch.commit();
      await logAuditAction('restore_backup', 'system', 'site', 'Restored TROJAX agency backup archive');
      await refreshContent();
    },
    [firebaseUser, isAdmin, getIdToken, logAuditAction, refreshContent],
  );

  return (
    <TrojaxContext.Provider
      value={{
        authReady,
        firebaseUser,
        adminRole,
        isEditorOrAdmin,
        isAdmin,
        isFirestoreSeeded,
        loadingContent,
        contentError,
        settings,
        draftPreviewSettings,
        setDraftPreviewSettings,
        effectiveSettings,
        services,
        technologies,
        projects,
        projectCategories,
        pricingPlans,
        calculatorModules,
        teamMembers,
        testimonials,
        faqs,
        activePricingMode,
        setActivePricingMode,
        attachedQuoteScope,
        setAttachedQuoteScope,
        refreshContent,
        signInWithGoogle,
        signInWithEmail,
        logout,
        getIdToken,
        seedInitialFirestoreData,
        saveSettings,
        upsertService,
        deleteService,
        upsertTechnology,
        deleteTechnology,
        upsertProject,
        deleteProject,
        upsertProjectCategory,
        deleteProjectCategory,
        upsertPricingPlan,
        deletePricingPlan,
        syncTrendingMarketPricing,
        setAllPlansPublishStatus,
        upsertCalculatorModule,
        deleteCalculatorModule,
        upsertTeamMember,
        deleteTeamMember,
        upsertTestimonial,
        deleteTestimonial,
        upsertFaq,
        deleteFaq,
        fetchInquiries,
        updateInquiryStatus,
        deleteInquiry,
        fetchNewsletterSubscribers,
        deleteNewsletterSubscriber,
        fetchAuditLogs,
        fetchAdminUsers,
        saveAdminUserRole,
        removeAdminUser,
        fetchMediaAssets,
        recordMediaAsset,
        deleteMediaAsset,
        exportBackupJson,
        restoreFromBackupJson,
        logAuditAction,
      }}
    >
      {children}
    </TrojaxContext.Provider>
  );
}

export function useTrojax(): TrojaxContextValue {
  const ctx = useContext(TrojaxContext);
  if (!ctx) {
    throw new Error('useTrojax must be used within a TrojaxProvider');
  }
  return ctx;
}
