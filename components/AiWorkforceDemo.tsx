"use client";

import { useState } from "react";

/**
 * نموذج تجريبي تفاعلي للوحة تحكم PIXO AI Workforce.
 * كل الأسماء والأرقام هنا بيانات تجريبية للعرض فقط، وليست بيانات عملاء حقيقيين.
 */

type TabId =
  | "conversations"
  | "orders"
  | "sales"
  | "inventory"
  | "reports"
  | "performance"
  | "notifications";

const TABS: { id: TabId; label: string; icon: React.ReactNode }[] = [
  {
    id: "conversations",
    label: "المحادثات",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.86 9.86 0 01-4-.8L3 20l1.1-3.2A7.9 7.9 0 013 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
      />
    ),
  },
  {
    id: "orders",
    label: "الطلبات",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M20 7l-8-4-8 4m16 0v10l-8 4m8-14l-8 4m0 10V11m0 10l-8-4V7m8 4L4 7"
      />
    ),
  },
  {
    id: "sales",
    label: "المبيعات",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 3v18h18M8 17V9m5 8V5m5 12v-6"
      />
    ),
  },
  {
    id: "inventory",
    label: "المخزون",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M4 7h16M4 12h16M4 17h10M18 15l2 2 3.5-4"
      />
    ),
  },
  {
    id: "reports",
    label: "التقارير",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9 17v-6m4 6V7m4 10v-3M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
      />
    ),
  },
  {
    id: "performance",
    label: "أداء الموظفين",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M17 21v-2a4 4 0 00-4-4H7a4 4 0 00-4 4v2m14-18a4 4 0 11-8 0 4 4 0 018 0zM23 21v-2a4 4 0 00-3-3.87M16 3.13a4 4 0 010 7.75"
      />
    ),
  },
  {
    id: "notifications",
    label: "الإشعارات",
    icon: (
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9M13.73 21a2 2 0 01-3.46 0"
      />
    ),
  },
];

function Pill({ tone, children }: { tone: "green" | "amber" | "violet" | "slate" | "red"; children: React.ReactNode }) {
  const tones = {
    green: "bg-emerald-100 text-emerald-700 dark:bg-emerald-500/15 dark:text-emerald-300",
    amber: "bg-amber-100 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300",
    violet: "bg-primary-light text-primary dark:bg-primary/20 dark:text-violet-300",
    slate: "bg-slate-100 text-slate-600 dark:bg-white/10 dark:text-slate-300",
    red: "bg-red-100 text-red-700 dark:bg-red-500/15 dark:text-red-300",
  } as const;
  return (
    <span className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-1 text-xs font-bold ${tones[tone]}`}>
      {children}
    </span>
  );
}

function Row({
  title,
  sub,
  end,
}: {
  title: string;
  sub: string;
  end: React.ReactNode;
}) {
  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-slate-200/70 bg-white px-4 py-3.5 dark:border-white/10 dark:bg-white/5">
      <div className="min-w-0">
        <p className="truncate font-bold text-ink dark:text-white">{title}</p>
        <p className="mt-0.5 truncate text-sm text-slate-500 dark:text-slate-400">{sub}</p>
      </div>
      {end}
    </div>
  );
}

function Bar({ label, value, max, display, color }: { label: string; value: number; max: number; display: string; color: string }) {
  const pct = Math.max(4, Math.round((value / max) * 100));
  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between text-sm">
        <span className="font-bold text-ink dark:text-white">{label}</span>
        <span className="text-slate-500 dark:text-slate-400">{display}</span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10">
        <div className={`h-full rounded-full ${color}`} style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

function PanelTitle({ title, sub }: { title: string; sub: string }) {
  return (
    <div className="mb-5">
      <h3 className="text-lg font-extrabold text-ink dark:text-white">{title}</h3>
      <p className="mt-1 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{sub}</p>
    </div>
  );
}

function ConversationsPanel() {
  return (
    <div>
      <PanelTitle title="المحادثات" sub="نور بترد على العملاء على واتساب وإنستجرام، والحالات اللي محتاجة قرارك بتوصلك هنا." />
      <div className="space-y-3">
        <Row title="سارة محمود — واتساب" sub="سألت عن سعر الشحن للإسكندرية، ونور ردت عليها بالتفاصيل" end={<Pill tone="green">تم الرد</Pill>} />
        <Row title="أحمد سامي — إنستجرام" sub="بيستفسر عن المقاسات المتاحة من منتج معين" end={<Pill tone="green">تم الرد</Pill>} />
        <Row title="منى خالد — واتساب" sub="شكوى عن تأخير الشحن، نور بتتابع مع شركة الشحن" end={<Pill tone="amber">قيد المتابعة</Pill>} />
        <Row title="عميل جديد — واتساب" sub="طلب خصم خاص، والحالة اتحولت ليك للموافقة" end={<Pill tone="violet">محتاج قرارك</Pill>} />
      </div>
    </div>
  );
}

function OrdersPanel() {
  return (
    <div>
      <PanelTitle title="الطلبات" sub="كل طلب جديد بيتسجل وبيتتابع لحد التسليم، وسيف بيذكّر العملاء بالطلبات غير المكتملة." />
      <div className="space-y-3">
        <Row title="طلب رقم 1042 — هبة علي" sub="منتجين، الدفع عند الاستلام" end={<Pill tone="violet">جديد</Pill>} />
        <Row title="طلب رقم 1041 — كريم حسن" sub="اتأكد الدفع بإنستاباي وجاري التجهيز" end={<Pill tone="amber">قيد التجهيز</Pill>} />
        <Row title="طلب رقم 1040 — دينا وليد" sub="خرج مع مندوب الشحن الصبح" end={<Pill tone="slate">تم الشحن</Pill>} />
        <Row title="طلب رقم 1039 — عمر فاروق" sub="العميل استلم وأكد الاستلام على واتساب" end={<Pill tone="green">تم التسليم</Pill>} />
      </div>
    </div>
  );
}

function SalesPanel() {
  const days = [
    { label: "السبت", value: 4200 },
    { label: "الأحد", value: 5600 },
    { label: "الاثنين", value: 4900 },
    { label: "الثلاثاء", value: 7300 },
    { label: "الأربعاء", value: 6100 },
    { label: "الخميس", value: 8800 },
    { label: "الجمعة", value: 3900 },
  ];
  const max = Math.max(...days.map((d) => d.value));
  return (
    <div>
      <PanelTitle title="المبيعات" sub="نظرة سريعة على مبيعات الأسبوع، يوم بيوم." />
      <div className="space-y-4">
        {days.map((d) => (
          <Bar
            key={d.label}
            label={d.label}
            value={d.value}
            max={max}
            display={`${d.value.toLocaleString("ar-EG")} ج.م`}
            color="bg-gradient-to-l from-primary to-accent"
          />
        ))}
      </div>
    </div>
  );
}

function InventoryPanel() {
  return (
    <div>
      <PanelTitle title="المخزون" sub="عمر بيتابع الكميات وبينبهك قبل ما أي منتج يخلص." />
      <div className="space-y-4">
        <Bar label="منتج أ — الأكثر مبيعاً" value={86} max={100} display="86 قطعة متاحة" color="bg-emerald-500" />
        <Bar label="منتج ب" value={42} max={100} display="42 قطعة متاحة" color="bg-primary" />
        <Bar label="منتج ج" value={9} max={100} display="9 قطع فقط" color="bg-red-500" />
      </div>
      <div className="mt-5 rounded-2xl bg-amber-50 px-4 py-3.5 text-sm leading-relaxed text-amber-800 dark:bg-amber-500/10 dark:text-amber-200">
        تنبيه من عمر: منتج ج قرب يخلص، وبمعدل البيع الحالي ممكن ينفد خلال أيام. يستحسن تطلب دفعة جديدة.
      </div>
    </div>
  );
}

function ReportsPanel() {
  return (
    <div>
      <PanelTitle title="التقارير" sub="كريم بيجهز تقارير المبيعات والمصروفات وملخص الأداء الأسبوعي." />
      <div className="space-y-3">
        <Row title="ملخص الأداء الأسبوعي" sub="المبيعات، عدد الطلبات، وأكتر منتج اتباع الأسبوع ده" end={<Pill tone="green">جاهز</Pill>} />
        <Row title="تقرير المصروفات الشهري" sub="الشحن والإعلانات والمصروفات التشغيلية في مكان واحد" end={<Pill tone="green">جاهز</Pill>} />
        <Row title="تنبيه بالأرقام المهمة" sub="انخفاض ملحوظ في طلبات منتج ب مقارنة بالأسبوع اللي فات" end={<Pill tone="amber">للمراجعة</Pill>} />
      </div>
    </div>
  );
}

function PerformancePanel() {
  const team = [
    { name: "نور — خدمة العملاء", tasks: 148, color: "bg-violet-500" },
    { name: "سيف — المبيعات", tasks: 96, color: "bg-sky-500" },
    { name: "ليلى — التسويق", tasks: 34, color: "bg-pink-500" },
    { name: "كريم — التقارير والتحليلات", tasks: 21, color: "bg-emerald-500" },
    { name: "عمر — العمليات والمخزون", tasks: 57, color: "bg-amber-500" },
  ];
  const max = Math.max(...team.map((t) => t.tasks));
  return (
    <div>
      <PanelTitle title="أداء الموظفين" sub="عدد المهام اللي كل موظف ذكي أنجزها الأسبوع ده، قدامك في لوحة واحدة." />
      <div className="space-y-4">
        {team.map((t) => (
          <Bar
            key={t.name}
            label={t.name}
            value={t.tasks}
            max={max}
            display={`${t.tasks.toLocaleString("ar-EG")} مهمة`}
            color={t.color}
          />
        ))}
      </div>
    </div>
  );
}

function NotificationsPanel() {
  return (
    <div>
      <PanelTitle title="الإشعارات" sub="التنبيهات المهمة بس، من غير إزعاج." />
      <div className="space-y-3">
        <Row title="طلب جديد بقيمة كبيرة" sub="سيف سجل الطلب وبعت تأكيد للعميل" end={<Pill tone="violet">جديد</Pill>} />
        <Row title="منتج قرب يخلص من المخزون" sub="تنبيه من عمر قبل النفاد" end={<Pill tone="amber">تنبيه</Pill>} />
        <Row title="شكوى عميل اتحلت" sub="نور تابعت الشكوى لحد ما العميل أكد رضاه" end={<Pill tone="green">تم الحل</Pill>} />
        <Row title="منشور تسويقي اتجدول" sub="ليلى جهزت محتوى بكرة وجدولته للنشر" end={<Pill tone="slate">مجدول</Pill>} />
      </div>
    </div>
  );
}

const PANELS: Record<TabId, React.ReactNode> = {
  conversations: <ConversationsPanel />,
  orders: <OrdersPanel />,
  sales: <SalesPanel />,
  inventory: <InventoryPanel />,
  reports: <ReportsPanel />,
  performance: <PerformancePanel />,
  notifications: <NotificationsPanel />,
};

export default function AiWorkforceDemo() {
  const [active, setActive] = useState<TabId>("conversations");

  return (
    <div className="overflow-hidden rounded-3xl border border-slate-200/80 bg-white shadow-[0_24px_64px_-24px_rgba(108,77,255,0.35)] dark:border-white/10 dark:bg-white/[0.04]">
      {/* شريط علوي */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200/80 bg-mist px-5 py-4 dark:border-white/10 dark:bg-white/5">
        <div className="flex items-center gap-3">
          <span className="flex gap-1.5" aria-hidden="true">
            <span className="h-3 w-3 rounded-full bg-red-400" />
            <span className="h-3 w-3 rounded-full bg-amber-400" />
            <span className="h-3 w-3 rounded-full bg-emerald-400" />
          </span>
          <span dir="ltr" className="font-bold text-ink dark:text-white">
            PIXO AI Workforce
          </span>
        </div>
        <span className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3.5 py-1.5 text-xs font-bold text-amber-800 dark:bg-amber-500/15 dark:text-amber-300">
          نموذج تجريبي — بيانات تجريبية للعرض فقط
        </span>
      </div>

      <div className="flex flex-col md:flex-row">
        {/* التبويبات: شريط جانبي على الشاشات الكبيرة، تمرير أفقي على الموبايل */}
        <nav
          aria-label="أقسام لوحة التحكم التجريبية"
          className="flex shrink-0 gap-2 overflow-x-auto border-b border-slate-200/80 p-4 dark:border-white/10 md:w-56 md:flex-col md:overflow-visible md:border-b-0 md:border-e"
        >
          {TABS.map((tab) => {
            const isActive = tab.id === active;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActive(tab.id)}
                aria-pressed={isActive}
                className={`flex shrink-0 items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-bold transition-colors duration-200 md:rounded-2xl md:px-4 md:py-3 ${
                  isActive
                    ? "bg-primary text-white shadow-lg shadow-primary/25"
                    : "text-slate-600 hover:bg-primary-light hover:text-primary dark:text-slate-300 dark:hover:bg-primary/15 dark:hover:text-violet-300"
                }`}
              >
                <svg
                  className="h-5 w-5 shrink-0"
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                  strokeWidth={1.8}
                  aria-hidden="true"
                >
                  {tab.icon}
                </svg>
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* محتوى التبويب */}
        <div className="min-w-0 flex-1 p-5 sm:p-7">{PANELS[active]}</div>
      </div>
    </div>
  );
}
