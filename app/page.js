
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  GraduationCap,
  Users,
  ClipboardCheck,
  FileText,
  BrainCircuit,
  Building2,
  ShieldCheck,
  LayoutDashboard,
  CheckCircle2,
  Layers3,
  ChartNoAxesCombined,
  Menu,
  LogIn,
} from "lucide-react";

const features = [
  {
    icon: Users,
    title: "Student Management",
    description: "Student profiles, guardians, admissions and enrollment.",
  },
  {
    icon: Building2,
    title: "Institution Management",
    description: "Classes, batches, programmes and institute information.",
  },
  {
    icon: ClipboardCheck,
    title: "Assessments & Exams",
    description: "Question sets, examinations and student assessment.",
  },
  {
    icon: BrainCircuit,
    title: "AI-Assisted Evaluation",
    description: "AI-assisted written evaluation with instructor review.",
  },
  {
    icon: FileText,
    title: "Academic Records",
    description: "Enrollment history, student progress and records.",
  },
  {
    icon: ChartNoAxesCombined,
    title: "Institutional Insights",
    description: "Overview of students, classes, batches and activities.",
  },
];

function ProductPreview() {
  const stats = [
    { label: "Students", value: "248", icon: Users },
    { label: "Classes", value: "12", icon: BookOpen },
    { label: "Batches", value: "18", icon: Layers3 },
    { label: "Enrollments", value: "216", icon: GraduationCap },
  ];

  return (
    <div className="card overflow-hidden p-0 shadow-md">
      {/* Preview header */}
      <div className="flex items-center justify-between border-b border-brand-border bg-brand-bg px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-primary text-white">
            <GraduationCap size={18} />
          </div>
          <div>
            <p className="text-xs font-bold text-brand-dark">LearnDesk</p>
            <p className="text-[10px] text-brand-muted">Institute Dashboard</p>
          </div>
        </div>

        <span className="badge badge-success">Dashboard</span>
      </div>

      <div className="p-4">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-wider text-brand-muted">
              Institution overview
            </p>
            <h3 className="mt-1 text-base font-bold text-brand-dark">
              Welcome back!
            </h3>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-primary/10 text-brand-primary">
            <Building2 size={17} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {stats.map((item) => (
            <div key={item.label} className="rounded-lg border border-brand-border p-3">
              <div className="flex items-center justify-between">
                <span className="text-[10px] text-brand-muted">
                  {item.label}
                </span>
                <item.icon size={15} className="text-brand-primary" />
              </div>
              <p className="mt-2 text-xl font-bold text-brand-dark">
                {item.value}
              </p>
            </div>
          ))}
        </div>

        <div className="mt-3 rounded-lg border border-brand-border p-3">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-bold text-brand-dark">Recent Activity</p>
            <ActivityLabel />
          </div>

          {[
            "New student profile added",
            "Batch enrollment updated",
            "Class information modified",
          ].map((item) => (
            <div
              key={item}
              className="flex items-center gap-2 border-t border-brand-border py-2"
            >
              <CheckCircle2 size={13} className="shrink-0 text-emerald-600" />
              <span className="text-[10px] text-brand-muted">{item}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function ActivityLabel() {
  return (
    <span className="text-[10px] font-medium text-brand-primary">
      Live overview
    </span>
  );
}

export default function Home() {
  return (
    <main className="min-h-screen bg-brand-bg text-foreground">

      {/* HEADER */}

      {/* MAIN CONTENT */}

      <div className="mx-auto max-w-7xl space-y-5 px-4 py-5 sm:px-6 sm:py-7">

        {/* INTRO + PRODUCT PREVIEW */}

        <section className="grid items-center gap-5 lg:grid-cols-[1.1fr_0.9fr]">

          <div className="card flex h-full flex-col justify-center p-5 sm:p-7">

            <div className="mb-4">
              <span className="badge badge-primary">
                Education Management Platform
              </span>
            </div>

            <h1 className="max-w-2xl text-3xl font-extrabold leading-tight tracking-tight text-brand-dark sm:text-4xl">
              Manage your institution.
              <span className="block text-brand-primary">
                Organize everything in one place.
              </span>
            </h1>

            <p className="mt-4 max-w-xl text-sm leading-7 text-brand-muted">
              LearnDesk helps educational institutions manage students,
              admissions, classes, batches, examinations and academic records
              through one connected digital platform.
            </p>

            <div className="mt-5 flex flex-wrap gap-2">
              <Link
                href="/dashboard"
                className="btn btn-primary"
              >
                Enter LearnDesk
                <ArrowRight size={16} />
              </Link>

              <Link
                href="/login"
                className="btn btn-secondary"
              >
                Student / Instructor Login
              </Link>
            </div>

            <div className="mt-5 flex flex-wrap gap-x-5 gap-y-2 border-t border-brand-border pt-4 text-xs text-brand-muted">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Centralized records
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Connected workflows
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 size={14} className="text-emerald-600" />
                Academic management
              </span>
            </div>

          </div>

          <div className="lg:px-2">
            <ProductPreview />
          </div>

        </section>

        {/* FEATURES */}

        <section className="card p-4 sm:p-5">

          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-bold text-brand-dark">
                What can you manage with LearnDesk?
              </h2>
              <p className="mt-1 text-xs text-brand-muted">
                Essential tools for everyday institutional operations.
              </p>
            </div>

            <span className="badge badge-neutral">
              6 Core Modules
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">

            {features.map((feature) => (
              <div
                key={feature.title}
                className="flex gap-3 rounded-lg border border-brand-border p-3 transition hover:border-brand-primary/40 hover:bg-brand-bg"
              >
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-brand-primary/10 text-brand-primary">
                  <feature.icon size={19} />
                </div>

                <div className="min-w-0">
                  <h3 className="text-sm font-bold text-brand-dark">
                    {feature.title}
                  </h3>
                  <p className="mt-1 text-xs leading-5 text-brand-muted">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}

          </div>
        </section>

        {/* WORKFLOW SUMMARY */}

        <section className="grid gap-4 md:grid-cols-2">

          <div className="card">
            <h2 className="mb-3 text-sm font-bold text-brand-dark">
              Connected Academic Workflow
            </h2>

            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {["Students", "Admissions", "Classes", "Batches", "Assessments"].map(
                (item, index) => (
                  <div key={item} className="flex items-center gap-2">
                    <span className="rounded-md bg-brand-bg px-3 py-2 text-brand-dark">
                      {item}
                    </span>
                    {index !== 4 && (
                      <ArrowRight size={13} className="text-brand-muted" />
                    )}
                  </div>
                ),
              )}
            </div>

            <p className="mt-3 text-xs leading-5 text-brand-muted">
              Keep institutional information and academic activities organized
              through connected workflows.
            </p>
          </div>

          <div className="card flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-brand-primary/10 text-brand-primary">
              <ShieldCheck size={25} />
            </div>

            <div className="min-w-0 flex-1">
              <h2 className="text-sm font-bold text-brand-dark">
                One Connected Workspace
              </h2>
              <p className="mt-1 text-xs leading-5 text-brand-muted">
                Bring student information, institutional operations and
                academic activities together.
              </p>
            </div>

            <Link
              href="/dashboard"
              className="btn btn-primary shrink-0 px-3 py-2 text-xs"
            >
              Open
              <ArrowRight size={14} />
            </Link>
          </div>

        </section>

      </div>
    </main>
  );
}
