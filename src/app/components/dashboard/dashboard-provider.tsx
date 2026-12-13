'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import type {
  LearningSkillKey,
  RadarSkillKey,
} from '@/data/dashboard-learning';

export type SkillProgressItem = {
  skillKey: RadarSkillKey;
  score: number;
  levelStage: number;
  completedModules: number;
  totalModules: number;
  lastPracticedAt: string | null;
};

export type ModuleProgressItem = {
  moduleSlug: string;
  moduleTitle: string;
  skillKey: LearningSkillKey;
  category: string;
  progressPercent: number;
  status: 'not_started' | 'in_progress' | 'completed';
  pointsEarned: number;
  completedAt: string | null;
  updatedAt: string;
};

export type PointTransactionItem = {
  id: string;
  sourceType: string;
  sourceRef: string;
  description: string;
  pointsDelta: number;
  createdAt: string;
};

export type CertificateItem = {
  id: string;
  certificateCode: string;
  title: string;
  skillKey: string;
  issuedAt: string;
};

export type DashboardCartLine = {
  key: string;
  productId: string;
  name: string;
  price: number | null;
  size: string | null;
  color: string | null;
  quantity: number;
};

export type DashboardUserSummary = {
  id: string;
  email: string;
  fullName: string;
  membershipLevel: string;
  joinedAt: string;
  authProvider: string;
  emailConfirmed: boolean;
};

type RecordActivityInput = {
  moduleSlug: string;
  moduleTitle: string;
  skillKey: LearningSkillKey;
  category: string;
  progressPercent: number;
  pointsReward?: number;
};

type DashboardContextValue = {
  user: DashboardUserSummary;
  totalPoints: number;
  currentStreak: number;
  skills: SkillProgressItem[];
  modules: ModuleProgressItem[];
  transactions: PointTransactionItem[];
  certificates: CertificateItem[];
  syncMode: 'loading' | 'supabase' | 'local';
  cartLines: DashboardCartLine[];
  cartCount: number;
  removeCartLine: (key: string) => void;
  clearCart: () => void;
  recordActivity: (input: RecordActivityInput) => Promise<{
    ok: boolean;
    awardedPoints: number;
  }>;
  redeemVoucher: (code: string) => Promise<{
    ok: boolean;
    message: string;
    pointsAdded?: number;
  }>;
  refreshDashboard: () => Promise<void>;
};

const defaultSkills: SkillProgressItem[] = [
  { skillKey: 'speaking', score: 15, levelStage: 1, completedModules: 0, totalModules: 4, lastPracticedAt: null },
  { skillKey: 'reading', score: 15, levelStage: 1, completedModules: 0, totalModules: 4, lastPracticedAt: null },
  { skillKey: 'writing', score: 15, levelStage: 1, completedModules: 0, totalModules: 4, lastPracticedAt: null },
  { skillKey: 'listening', score: 15, levelStage: 1, completedModules: 0, totalModules: 4, lastPracticedAt: null },
];

const CART_STORAGE_KEY = 'hec-product-cart';
const LOCAL_DASHBOARD_PREFIX = 'hec-dashboard-state-';

type LocalDashboardSnapshot = {
  totalPoints: number;
  currentStreak: number;
  modules: ModuleProgressItem[];
  transactions: PointTransactionItem[];
  redeemedVouchers: string[];
};

const DashboardContext = createContext<DashboardContextValue | null>(null);

function mapSkillToRadar(skillKey: LearningSkillKey): RadarSkillKey | null {
  if (
    skillKey === 'speaking' ||
    skillKey === 'reading' ||
    skillKey === 'writing' ||
    skillKey === 'listening'
  ) {
    return skillKey;
  }
  if (skillKey === 'pronunciation') return 'speaking';
  if (skillKey === 'vocabulary') return 'reading';
  if (skillKey === 'grammar') return 'writing';
  return null;
}

function computeSkillsFromModules(
  modules: ModuleProgressItem[],
): SkillProgressItem[] {
  const radarKeys: RadarSkillKey[] = ['speaking', 'reading', 'writing', 'listening'];
  return radarKeys.map((key) => {
    const matching = modules.filter((m) => mapSkillToRadar(m.skillKey) === key);
    if (matching.length === 0) {
      return {
        skillKey: key,
        score: 15,
        levelStage: 1,
        completedModules: 0,
        totalModules: 4,
        lastPracticedAt: null,
      };
    }
    const avg =
      matching.reduce((sum, item) => sum + item.progressPercent, 0) /
      matching.length;
    const completedModules = matching.filter(
      (item) => item.status === 'completed',
    ).length;
    const score = Math.min(100, Math.max(15, Math.round(15 + avg * 0.85)));
    const levelStage =
      score >= 85 ? 5 : score >= 68 ? 4 : score >= 50 ? 3 : score >= 30 ? 2 : 1;
    const latest = matching
      .map((m) => m.updatedAt)
      .sort()
      .at(-1) ?? null;

    return {
      skillKey: key,
      score,
      levelStage,
      completedModules,
      totalModules: 4,
      lastPracticedAt: latest,
    };
  });
}

function computeCertificatesFromSkills(
  userId: string,
  skills: SkillProgressItem[],
): CertificateItem[] {
  return skills
    .filter((skill) => skill.completedModules >= 2)
    .map((skill) => ({
      id: `cert-${skill.skillKey}`,
      certificateCode: `HEC-${skill.skillKey.toUpperCase()}-${userId.replace(/-/g, '').slice(0, 8).toUpperCase()}`,
      title: `HEC ${skill.skillKey.charAt(0).toUpperCase() + skill.skillKey.slice(1)} Proficiency Milestone`,
      skillKey: skill.skillKey,
      issuedAt: skill.lastPracticedAt ?? new Date().toISOString(),
    }));
}

export function DashboardProvider({
  initialUser,
  children,
}: {
  initialUser: DashboardUserSummary;
  children: ReactNode;
}) {
  const [totalPoints, setTotalPoints] = useState(50);
  const [currentStreak, setCurrentStreak] = useState(1);
  const [skills, setSkills] = useState<SkillProgressItem[]>(defaultSkills);
  const [modules, setModules] = useState<ModuleProgressItem[]>([]);
  const [transactions, setTransactions] = useState<PointTransactionItem[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [syncMode, setSyncMode] = useState<'loading' | 'supabase' | 'local'>('loading');
  const [cartLines, setCartLines] = useState<DashboardCartLine[]>([]);
  const [redeemedVouchers, setRedeemedVouchers] = useState<string[]>([]);

  const loadLocalSnapshot = useCallback((): LocalDashboardSnapshot => {
    try {
      const raw = window.localStorage.getItem(
        `${LOCAL_DASHBOARD_PREFIX}${initialUser.id}`,
      );
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<LocalDashboardSnapshot>;
        if (typeof parsed.totalPoints === 'number' && Array.isArray(parsed.modules)) {
          return {
            totalPoints: parsed.totalPoints,
            currentStreak: parsed.currentStreak ?? 1,
            modules: parsed.modules,
            transactions: Array.isArray(parsed.transactions) ? parsed.transactions : [],
            redeemedVouchers: Array.isArray(parsed.redeemedVouchers)
              ? parsed.redeemedVouchers
              : [],
          };
        }
      }
    } catch {
      // Ignore storage errors
    }

    return {
      totalPoints: 50,
      currentStreak: 1,
      modules: [],
      transactions: [
        {
          id: 'welcome-bonus',
          sourceType: 'welcome',
          sourceRef: 'welcome-bonus',
          description: 'Bonus selamat datang Member HEC',
          pointsDelta: 50,
          createdAt: new Date().toISOString(),
        },
      ],
      redeemedVouchers: [],
    };
  }, [initialUser.id]);

  const saveLocalSnapshot = useCallback(
    (snapshot: LocalDashboardSnapshot) => {
      try {
        window.localStorage.setItem(
          `${LOCAL_DASHBOARD_PREFIX}${initialUser.id}`,
          JSON.stringify(snapshot),
        );
      } catch {
        // Ignore storage errors
      }
    },
    [initialUser.id],
  );

  const loadCart = useCallback(() => {
    try {
      const saved = window.localStorage.getItem(CART_STORAGE_KEY);
      if (!saved) {
        setCartLines([]);
        return;
      }
      const parsed: unknown = JSON.parse(saved);
      if (Array.isArray(parsed)) {
        setCartLines(
          parsed.filter(
            (item): item is DashboardCartLine =>
              Boolean(item) &&
              typeof item === 'object' &&
              typeof (item as DashboardCartLine).key === 'string' &&
              typeof (item as DashboardCartLine).name === 'string' &&
              typeof (item as DashboardCartLine).quantity === 'number',
          ),
        );
      }
    } catch {
      setCartLines([]);
    }
  }, []);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => loadCart());
    const onStorage = (event: StorageEvent) => {
      if (event.key === CART_STORAGE_KEY) loadCart();
    };
    window.addEventListener('storage', onStorage);
    return () => {
      window.cancelAnimationFrame(frame);
      window.removeEventListener('storage', onStorage);
    };
  }, [loadCart]);

  const removeCartLine = useCallback((key: string) => {
    setCartLines((current) => {
      const next = current.filter((line) => line.key !== key);
      try {
        window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(next));
        window.dispatchEvent(new Event('hec-cart-updated'));
      } catch {
        // Ignore storage error
      }
      return next;
    });
  }, []);

  const clearCart = useCallback(() => {
    setCartLines([]);
    try {
      window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify([]));
      window.dispatchEvent(new Event('hec-cart-updated'));
    } catch {
      // Ignore storage error
    }
  }, []);

  const refreshDashboard = useCallback(async () => {
    try {
      const supabase = createSupabaseBrowserClient();
      const { error: initError } = await supabase.rpc(
        'ensure_user_dashboard_initialized',
      );
      if (initError) throw initError;

      const [statsRes, skillsRes, modulesRes, txRes, certRes] = await Promise.all([
        supabase
          .from('user_learning_stats')
          .select('total_points, current_streak')
          .maybeSingle(),
        supabase
          .from('skill_progress')
          .select(
            'skill_key, score, level_stage, completed_modules, total_modules, last_practiced_at',
          ),
        supabase
          .from('learning_module_progress')
          .select(
            'module_slug, module_title, skill_key, category, progress_percent, status, points_earned, completed_at, updated_at',
          )
          .order('updated_at', { ascending: false }),
        supabase
          .from('point_transactions')
          .select('id, source_type, source_ref, description, points_delta, created_at')
          .order('created_at', { ascending: false })
          .limit(30),
        supabase
          .from('user_certificates')
          .select('id, certificate_code, title, skill_key, issued_at')
          .order('issued_at', { ascending: false }),
      ]);

      if (statsRes.error || skillsRes.error || modulesRes.error || txRes.error) {
        throw statsRes.error || skillsRes.error || modulesRes.error || txRes.error;
      }

      setTotalPoints(statsRes.data?.total_points ?? 50);
      setCurrentStreak(statsRes.data?.current_streak ?? 1);

      const loadedSkills: SkillProgressItem[] = defaultSkills.map((fallback) => {
        const found = skillsRes.data?.find(
          (row) => row.skill_key === fallback.skillKey,
        );
        return found
          ? {
              skillKey: found.skill_key as RadarSkillKey,
              score: found.score,
              levelStage: found.level_stage,
              completedModules: found.completed_modules,
              totalModules: found.total_modules,
              lastPracticedAt: found.last_practiced_at,
            }
          : fallback;
      });
      setSkills(loadedSkills);

      setModules(
        (modulesRes.data ?? []).map((row) => ({
          moduleSlug: row.module_slug,
          moduleTitle: row.module_title,
          skillKey: row.skill_key as LearningSkillKey,
          category: row.category,
          progressPercent: row.progress_percent,
          status: row.status as ModuleProgressItem['status'],
          pointsEarned: row.points_earned,
          completedAt: row.completed_at,
          updatedAt: row.updated_at,
        })),
      );

      setTransactions(
        (txRes.data ?? []).map((row) => ({
          id: row.id,
          sourceType: row.source_type,
          sourceRef: row.source_ref,
          description: row.description,
          pointsDelta: row.points_delta,
          createdAt: row.created_at,
        })),
      );

      setCertificates(
        (certRes.data ?? []).map((row) => ({
          id: row.id,
          certificateCode: row.certificate_code,
          title: row.title,
          skillKey: row.skill_key,
          issuedAt: row.issued_at,
        })),
      );

      setSyncMode('supabase');
    } catch {
      const local = loadLocalSnapshot();
      const computedSkills = computeSkillsFromModules(local.modules);
      setTotalPoints(local.totalPoints);
      setCurrentStreak(local.currentStreak);
      setModules(local.modules);
      setTransactions(local.transactions);
      setSkills(computedSkills);
      setCertificates(computeCertificatesFromSkills(initialUser.id, computedSkills));
      setRedeemedVouchers(local.redeemedVouchers);
      setSyncMode('local');
    }
  }, [initialUser.id, loadLocalSnapshot]);

  useEffect(() => {
    const frame = window.requestAnimationFrame(() => {
      void refreshDashboard();
    });
    return () => window.cancelAnimationFrame(frame);
  }, [refreshDashboard]);

  const recordActivity = useCallback(
    async ({
      moduleSlug,
      moduleTitle,
      skillKey,
      category,
      progressPercent,
      pointsReward = 20,
    }: RecordActivityInput) => {
      const cleanProgress = Math.min(100, Math.max(0, Math.round(progressPercent)));

      if (syncMode === 'supabase') {
        try {
          const supabase = createSupabaseBrowserClient();
          const { data, error } = await supabase.rpc('record_learning_activity', {
            p_module_slug: moduleSlug,
            p_module_title: moduleTitle,
            p_skill_key: skillKey,
            p_category: category,
            p_progress_percent: cleanProgress,
            p_points_reward: pointsReward,
          });
          if (error) throw error;
          await refreshDashboard();
          const awarded =
            data && typeof data === 'object' && 'awarded_points' in data
              ? Number((data as { awarded_points: unknown }).awarded_points) || 0
              : 0;
          return { ok: true, awardedPoints: awarded };
        } catch {
          // Fall back to local tracker when RPC fails
        }
      }

      const now = new Date().toISOString();
      const existing = modules.find((m) => m.moduleSlug === moduleSlug);
      const prevPoints = existing?.pointsEarned ?? 0;
      const nextProgress = Math.max(existing?.progressPercent ?? 0, cleanProgress);
      const nextStatus: ModuleProgressItem['status'] =
        nextProgress >= 100
          ? 'completed'
          : nextProgress > 0
            ? 'in_progress'
            : 'not_started';
      const nextPointsEarned =
        nextStatus === 'completed' ? Math.max(prevPoints, pointsReward) : prevPoints;
      const awarded = Math.max(0, nextPointsEarned - prevPoints);

      const updatedModule: ModuleProgressItem = {
        moduleSlug,
        moduleTitle,
        skillKey,
        category,
        progressPercent: nextProgress,
        status: nextStatus,
        pointsEarned: nextPointsEarned,
        completedAt:
          existing?.completedAt ?? (nextStatus === 'completed' ? now : null),
        updatedAt: now,
      };

      const nextModules = [
        updatedModule,
        ...modules.filter((m) => m.moduleSlug !== moduleSlug),
      ];
      const nextTransactions =
        awarded > 0
          ? [
              {
                id: `${Date.now()}-${moduleSlug}`,
                sourceType:
                  skillKey === 'quiz'
                    ? 'quiz'
                    : skillKey === 'vocabulary' ||
                        skillKey === 'pronunciation' ||
                        skillKey === 'grammar'
                      ? 'dictionary'
                      : 'module',
                sourceRef: moduleSlug,
                description: `Menyelesaikan ${moduleTitle}`,
                pointsDelta: awarded,
                createdAt: now,
              },
              ...transactions,
            ]
          : transactions;

      const nextTotalPoints = totalPoints + awarded;
      const nextSkills = computeSkillsFromModules(nextModules);
      const nextCerts = computeCertificatesFromSkills(initialUser.id, nextSkills);

      setModules(nextModules);
      setTransactions(nextTransactions);
      setTotalPoints(nextTotalPoints);
      setSkills(nextSkills);
      setCertificates(nextCerts);
      saveLocalSnapshot({
        totalPoints: nextTotalPoints,
        currentStreak,
        modules: nextModules,
        transactions: nextTransactions,
        redeemedVouchers,
      });

      return { ok: true, awardedPoints: awarded };
    },
    [
      currentStreak,
      initialUser.id,
      modules,
      redeemedVouchers,
      refreshDashboard,
      saveLocalSnapshot,
      syncMode,
      totalPoints,
      transactions,
    ],
  );

  const redeemVoucher = useCallback(
    async (rawCode: string) => {
      const code = rawCode.trim().toUpperCase();
      if (!code) {
        return { ok: false, message: 'Masukkan kode voucher terlebih dahulu.' };
      }

      if (syncMode === 'supabase') {
        try {
          const supabase = createSupabaseBrowserClient();
          const { data, error } = await supabase.rpc('redeem_learning_voucher', {
            p_code: code,
          });
          if (error) throw error;
          const result = data as {
            ok?: boolean;
            message?: string;
            points_added?: number;
          };
          if (result.ok) {
            await refreshDashboard();
          }
          return {
            ok: Boolean(result.ok),
            message: result.message ?? 'Status voucher diperbarui.',
            pointsAdded: result.points_added,
          };
        } catch {
          // Fall back locally if RPC not installed
        }
      }

      const voucherPoints: Record<string, number> = {
        HEC52: 52,
        HECWELCOME: 100,
        HECPARE2026: 75,
      };
      const points = voucherPoints[code];
      if (!points) {
        return {
          ok: false,
          message: 'Kode voucher tidak dikenali atau sudah berakhir.',
        };
      }
      if (redeemedVouchers.includes(code)) {
        return {
          ok: false,
          message: 'Kode voucher ini sudah pernah diklaim pada akun Anda.',
        };
      }

      const now = new Date().toISOString();
      const nextVouchers = [...redeemedVouchers, code];
      const nextTx: PointTransactionItem = {
        id: `voucher-${code}-${Date.now()}`,
        sourceType: 'voucher',
        sourceRef: code,
        description: `Klaim voucher belajar ${code}`,
        pointsDelta: points,
        createdAt: now,
      };
      const nextTransactions = [nextTx, ...transactions];
      const nextTotalPoints = totalPoints + points;

      setRedeemedVouchers(nextVouchers);
      setTransactions(nextTransactions);
      setTotalPoints(nextTotalPoints);
      saveLocalSnapshot({
        totalPoints: nextTotalPoints,
        currentStreak,
        modules,
        transactions: nextTransactions,
        redeemedVouchers: nextVouchers,
      });

      return {
        ok: true,
        pointsAdded: points,
        message: `Voucher berhasil diklaim! +${points} Poin Belajar ditambahkan.`,
      };
    },
    [
      currentStreak,
      modules,
      redeemedVouchers,
      refreshDashboard,
      saveLocalSnapshot,
      syncMode,
      totalPoints,
      transactions,
    ],
  );

  const cartCount = useMemo(
    () => cartLines.reduce((sum, line) => sum + line.quantity, 0),
    [cartLines],
  );

  const value = useMemo<DashboardContextValue>(
    () => ({
      user: initialUser,
      totalPoints,
      currentStreak,
      skills,
      modules,
      transactions,
      certificates,
      syncMode,
      cartLines,
      cartCount,
      removeCartLine,
      clearCart,
      recordActivity,
      redeemVoucher,
      refreshDashboard,
    }),
    [
      cartCount,
      cartLines,
      certificates,
      clearCart,
      currentStreak,
      initialUser,
      modules,
      recordActivity,
      redeemVoucher,
      refreshDashboard,
      removeCartLine,
      skills,
      syncMode,
      totalPoints,
      transactions,
    ],
  );

  return (
    <DashboardContext.Provider value={value}>{children}</DashboardContext.Provider>
  );
}

export function useDashboard() {
  const ctx = useContext(DashboardContext);
  if (!ctx) {
    throw new Error('useDashboard must be used within DashboardProvider.');
  }
  return ctx;
}
