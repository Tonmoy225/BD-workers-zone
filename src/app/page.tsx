"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import {
  HiArrowRight,
  HiOutlineCheckBadge,
  HiOutlineShieldCheck,
  HiOutlineUserGroup,
  HiOutlineSparkles,
  HiOutlineChatBubbleLeftRight,
  HiOutlineDocumentText,
  HiOutlineMagnifyingGlass,
  HiOutlineBriefcase,
  HiOutlineCurrencyDollar,
  HiOutlineStar,
} from "react-icons/hi2";
import Logo from "@/components/Logo";
import ThemeToggle from "@/components/ThemeToggle";
import SmartImage from "@/components/SmartImage";
import { bannerPhoto } from "@/lib/fakeImages";
import { CATEGORY_META, POPULAR_CATEGORIES } from "@/lib/categories";
import type { Category } from "@/models/Worker";

const CLIENT_STEPS = [
  { n: "1", title: "Post a challenge", text: "Tell us what needs fixing, your budget and where." },
  { n: "2", title: "Review matches", text: "Get applications from verified local workers." },
  { n: "3", title: "Chat & agree", text: "Discuss the details, price and schedule." },
  { n: "4", title: "Work & pay safely", text: "Job done, then rate the experience." },
];

const WORKER_STEPS = [
  { n: "1", title: "Create your profile", text: "Add your skills, experience and service area." },
  { n: "2", title: "Find challenges", text: "Browse jobs that match your trade and location." },
  { n: "3", title: "Apply & chat", text: "Send your proposal and talk to the client." },
  { n: "4", title: "Earn & build trust", text: "Great work means higher ratings and more jobs." },
];

const WHY = [
  {
    icon: HiOutlineCheckBadge,
    title: "Trust Score",
    text: "Verified workers build a visible score from ratings, completed jobs and happy clients.",
  },
  {
    icon: HiOutlineUserGroup,
    title: "Wide network",
    text: "Electricians, plumbers, masons, labourers and more across all eight divisions.",
  },
  {
    icon: HiOutlineShieldCheck,
    title: "Safe & secure",
    text: "Verified identities, clear job records and receipts for every completed challenge.",
  },
  {
    icon: HiOutlineChatBubbleLeftRight,
    title: "Support you can count on",
    text: "Online help and emergency contacts when a problem can't wait.",
  },
];

export default function LandingPage() {
  const { data: session } = useSession();
  const homeHref = session?.user ? "/dashboard" : "/login";
  const signupHref = session?.user ? "/jobs/post" : "/signup";

  return (
    <main className="min-h-screen bg-white">
      {/* Header */}
      <header className="sticky top-0 z-40 border-b border-brand-100 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-3">
          <Link href="/" className="flex items-center gap-2" aria-label="BD Fixer home">
            <Logo size={32} withWordmark={false} light={false} />
            <span className="font-display text-lg font-semibold text-brand-700">BD Fixer</span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
            <a href="#how-it-works" className="hover:text-brand-700">How it works</a>
            <a href="#categories" className="hover:text-brand-700">Categories</a>
            <Link href="/jobs" className="hover:text-brand-700">Challenges</Link>
            <Link href="/worker" className="hover:text-brand-700">For workers</Link>
          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle compact />
            <Link
              href={homeHref}
              className="hidden rounded-full px-4 py-2 text-sm font-semibold text-brand-700 hover:bg-brand-50 sm:block"
            >
              {session?.user ? "Dashboard" : "Login"}
            </Link>
            {session?.user && (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="hidden rounded-full px-3 py-2 text-sm font-semibold text-gray-500 hover:bg-red-50 hover:text-red-600 sm:block"
              >
                Log out
              </button>
            )}
            <Link
              href={signupHref}
              className="inline-flex items-center gap-1 rounded-full bg-brand-500 px-4 py-2 text-sm font-semibold text-white shadow-card transition hover:bg-brand-600"
            >
              {session?.user ? "Post a challenge" : "Get started"}
              <HiArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="bg-brand-gradient text-white">
        <div className="mx-auto grid max-w-6xl items-center gap-10 px-5 py-14 md:grid-cols-2 md:py-20">
          <div>
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-3 py-1 text-xs font-medium">
              <HiOutlineSparkles className="h-3.5 w-3.5" /> Bangladesh&apos;s local service marketplace
            </span>
            <h1 className="mt-5 font-display text-4xl font-bold leading-tight sm:text-5xl">
              Find <span className="text-brand-200">Trusted</span> Workers.
              <br />
              Get <span className="text-brand-200">Paying</span> Clients.
            </h1>
            <p className="mt-5 max-w-lg text-sm leading-6 text-white/85 sm:text-base">
              BD Fixer connects skilled workers with people who need real repairs — electricians,
              plumbers, AC technicians, carpenters, masons and hard-working labourers. Post a
              challenge, choose the right person and get it done safely.
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <Link
                href="/jobs"
                className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-700 shadow-lg transition hover:bg-brand-50"
              >
                <HiOutlineMagnifyingGlass className="h-5 w-5" /> Find challenges
              </Link>
              <Link
                href="/jobs/post"
                className="inline-flex items-center gap-2 rounded-full border-2 border-white/70 px-6 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <HiOutlineDocumentText className="h-5 w-5" /> Post a challenge
              </Link>
            </div>
            <div className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-white/20 pt-6">
              <Stat value="Verified" label="Workers" />
              <Stat value="4.8★" label="Average rating" />
              <Stat value="2,500+" label="Jobs completed" />
            </div>
          </div>
          <div className="relative">
            <div className="rounded-3xl bg-white/10 p-3 backdrop-blur-sm">
              <SmartImage
                src={bannerPhoto(0)}
                alt="Skilled workers serving homes across Bangladesh"
                label="BD"
                className="h-56 w-full rounded-2xl object-cover md:h-72"
              />
            </div>
            <div className="absolute -bottom-5 left-4 flex items-center gap-3 rounded-2xl bg-white p-3 text-brand-900 shadow-xl sm:left-10">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-brand-50 text-brand-600">
                <HiOutlineCheckBadge className="h-6 w-6" />
              </span>
              <div className="text-left">
                <p className="text-xs font-semibold">Verified Worker</p>
                <p className="text-[11px] text-gray-500">Trust score 92 · Dhaka</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section id="categories" className="mx-auto max-w-6xl px-5 py-16">
        <SectionHeading eyebrow="Popular categories" title="Explore jobs by category" subtitle="Thousands of repair and labour challenges across Bangladesh." />
        <div className="mt-9 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
          {POPULAR_CATEGORIES.map((slug) => {
            const meta = CATEGORY_META[slug as Category];
            const Icon = meta.icon;
            return (
              <Link
                key={slug}
                href={`/categories/${slug}`}
                className="group rounded-2xl border border-gray-100 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-card"
              >
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-500 group-hover:text-white">
                  <Icon className="h-6 w-6" />
                </span>
                <h3 className="mt-4 font-display text-sm font-semibold text-brand-900">{meta.label}</h3>
                <p className="mt-1 text-xs text-gray-500">{meta.tagline}</p>
              </Link>
            );
          })}
        </div>
        <div className="mt-8 text-center">
          <Link href="/categories" className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-5 py-2.5 text-sm font-semibold text-brand-700 hover:bg-brand-100">
            Browse all categories <HiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="bg-background py-16">
        <div className="mx-auto max-w-6xl px-5">
          <SectionHeading eyebrow="How it works" title="Simple steps. Real connections." subtitle="Whether you need a job done or you're the one doing it." />
          <div className="mt-10 grid gap-6 md:grid-cols-2">
            <StepsCard title="For clients" subtitle="Find the right worker for any job" steps={CLIENT_STEPS} icon={HiOutlineBriefcase} />
            <StepsCard title="For workers" subtitle="Find challenges and grow your reputation" steps={WORKER_STEPS} icon={HiOutlineCurrencyDollar} />
          </div>
        </div>
      </section>

      {/* Why choose */}
      <section className="mx-auto max-w-6xl px-5 py-16">
        <SectionHeading eyebrow="Why choose BD Fixer" title="Built for trust. Designed for ease." />
        <div className="mt-9 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {WHY.map(({ icon: Icon, title, text }) => (
            <div key={title} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="h-6 w-6" />
              </span>
              <h3 className="mt-4 font-display text-sm font-semibold text-brand-900">{title}</h3>
              <p className="mt-2 text-xs leading-5 text-gray-500">{text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="mx-auto max-w-6xl px-5 pb-16">
        <div className="flex flex-col items-start justify-between gap-6 rounded-3xl bg-brand-gradient px-8 py-10 text-white md:flex-row md:items-center">
          <div>
            <h2 className="font-display text-2xl font-semibold">Ready to get it fixed?</h2>
            <p className="mt-2 text-sm text-white/85">Post a challenge in minutes and hear from verified workers near you.</p>
          </div>
          <Link href="/jobs/post" className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50">
            Post a challenge <HiArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 bg-white">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-5 py-10 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2">
            <Logo size={32} withWordmark={false} light={false} />
            <div>
              <p className="font-display font-semibold text-brand-700">BD Fixer</p>
              <p className="text-xs text-gray-500">The trusted platform for local repairs & labour.</p>
            </div>
          </div>
          <nav className="flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium text-gray-500">
            <a href="#how-it-works" className="hover:text-brand-700">How it works</a>
            <Link href="/categories" className="hover:text-brand-700">Categories</Link>
            <Link href="/jobs" className="hover:text-brand-700">Challenges</Link>
            <Link href="/worker" className="hover:text-brand-700">For workers</Link>
            <a href="tel:999" className="hover:text-brand-700">Emergency: 999</a>
          </nav>
          <p className="text-xs text-gray-400">© {new Date().getFullYear()} BD Fixer · Made in Bangladesh</p>
        </div>
      </footer>
    </main>
  );
}

function Stat({ value, label }: { value: string; label: string }) {
  return (
    <div>
      <p className="font-display text-lg font-semibold">{value}</p>
      <p className="text-[11px] text-white/70">{label}</p>
    </div>
  );
}

function SectionHeading({ eyebrow, title, subtitle }: { eyebrow: string; title: string; subtitle?: string }) {
  return (
    <div className="text-center">
      <p className="text-xs font-semibold uppercase tracking-widest text-brand-500">{eyebrow}</p>
      <h2 className="mt-2 font-display text-2xl font-bold text-brand-900 sm:text-3xl">{title}</h2>
      {subtitle && <p className="mx-auto mt-2 max-w-xl text-sm text-gray-500">{subtitle}</p>}
    </div>
  );
}

function StepsCard({
  title,
  subtitle,
  steps,
  icon: Icon,
}: {
  title: string;
  subtitle: string;
  steps: { n: string; title: string; text: string }[];
  icon: typeof HiOutlineStar;
}) {
  return (
    <div className="rounded-3xl border border-gray-100 bg-white p-6 shadow-sm">
      <div className="flex items-center gap-3">
        <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
          <Icon className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-display text-base font-semibold text-brand-900">{title}</h3>
          <p className="text-xs text-gray-500">{subtitle}</p>
        </div>
      </div>
      <ol className="mt-6 space-y-4">
        {steps.map((step) => (
          <li key={step.n} className="flex gap-3">
            <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white">
              {step.n}
            </span>
            <div>
              <p className="text-sm font-semibold text-gray-800">{step.title}</p>
              <p className="text-xs text-gray-500">{step.text}</p>
            </div>
          </li>
        ))}
      </ol>
    </div>
  );
}
