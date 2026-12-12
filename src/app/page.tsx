"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/stores/auth.store";
import { PageLoader } from "@/components/shared/loading-spinner";
import { Button } from "@/components/ui/button";
import { BlurFade } from "@/components/ui/blur-fade";
import { TextAnimate } from "@/components/ui/text-animate";
import { TypingAnimation } from "@/components/ui/typing-animation";
import { AnimatedGradientText } from "@/components/ui/animated-gradient-text";
import { Marquee } from "@/components/ui/marquee";
import { NumberTicker } from "@/components/ui/number-ticker";
import {
  ChefHat,
  ArrowRight,
  UtensilsCrossed,
  Receipt,
  Users,
  BarChart3,
  CreditCard,
  History,
  Shield,
  Smartphone,
  Moon,
  Zap,
  CheckCircle2,
  CalendarPlus,
  FileDown,
  Paperclip,
  CalendarRange,
} from "lucide-react";
import Link from "next/link";
import { ThemeToggle } from "@/components/layout/theme-toggle";

const features = [
  {
    icon: UtensilsCrossed,
    title: "Meal Tracking",
    description:
      "Track breakfast, lunch, and dinner for every member daily with a simple toggle grid",
  },
  {
    icon: Receipt,
    title: "Expense Management",
    description:
      "Record bazaar, utility, gas, and maid expenses with category breakdowns",
  },
  {
    icon: Users,
    title: "Member Management",
    description:
      "Add members, assign admin roles, set individual rent, and toggle active status",
  },
  {
    icon: BarChart3,
    title: "Smart Reports",
    description:
      "Auto-calculate cost per meal, shared costs, total bills, and member balances",
  },
  {
    icon: CreditCard,
    title: "Payment Tracking",
    description:
      "Record deposits from each member and track who owes or overpaid at a glance",
  },
  {
    icon: History,
    title: "Activity Log",
    description:
      "Every action is logged — see who added, edited, or deleted anything and when",
  },
];

const howItWorks = [
  {
    step: "1",
    icon: CalendarPlus,
    title: "Create a Month",
    description: "Set up a new month and add your mess members",
  },
  {
    step: "2",
    icon: UtensilsCrossed,
    title: "Track Daily Meals",
    description:
      "Mark meals for each member every day — breakfast, lunch, and dinner",
  },
  {
    step: "3",
    icon: Receipt,
    title: "Record Expenses",
    description:
      "Add bazaar costs, utility bills, gas, and other shared expenses as they happen",
  },
  {
    step: "4",
    icon: CreditCard,
    title: "Collect Payments",
    description:
      "Record deposits from members and the system calculates who owes what",
  },
  {
    step: "5",
    icon: BarChart3,
    title: "View Reports",
    description:
      "Get an instant breakdown of costs, balances, and per-meal rates",
  },
  {
    step: "6",
    icon: History,
    title: "Review Activity",
    description:
      "Check the activity log to see every change — full transparency for all members",
  },
];

const highlights = [
  { icon: Shield, text: "Role-based access — admins manage, members view" },
  { icon: Smartphone, text: "Mobile-friendly with bottom navigation dock" },
  { icon: Moon, text: "Dark mode with theme color customization" },
  { icon: Zap, text: "Real-time updates — no page refresh needed" },
  { icon: FileDown, text: "Export monthly reports as PDF or CSV" },
  { icon: Paperclip, text: "Attach receipts to expenses for proof" },
  { icon: CalendarRange, text: "Manage multiple months independently" },
];

const faqs = [
  {
    q: "What is MessManager?",
    a: "MessManager is a web app for shared living groups (mess/hostel) to track meals, split expenses fairly, and manage monthly payments.",
  },
  {
    q: "How is the meal cost calculated?",
    a: "Total bazaar cost is divided by total group meals to get a per-meal rate. Each member pays based on how many meals they had.",
  },
  {
    q: "What are shared costs?",
    a: "Utility bills, gas bills, and maid salary are split equally among all active members, separate from meal costs.",
  },
  {
    q: "Can members add expenses?",
    a: "Only admins can add or delete expenses, meals, and payments. Regular members can view everything but cannot modify data.",
  },
  {
    q: "Is it free to use?",
    a: "Yes, MessManager is completely free. Create an account and start managing your mess right away.",
  },
];

const reviews = [
  {
    name: "Rafiq Ahmed",
    role: "Mess Admin",
    body: "Finally no more arguing about who ate what. The meal grid makes tracking so easy — everyone can see their own count.",
  },
  {
    name: "Tasnim Hossain",
    role: "Member",
    body: "I love the reports page. At the end of the month I know exactly how much I owe without doing any math myself.",
  },
  {
    name: "Jubayer Alam",
    role: "Mess Admin",
    body: "We used to manage everything in a notebook. Now with MessManager, expenses are transparent and nobody questions the bill.",
  },
  {
    name: "Fatema Begum",
    role: "Member",
    body: "The dark mode is beautiful and the mobile dock makes it super convenient to check my meal status on the go.",
  },
  {
    name: "Imran Kabir",
    role: "Mess Admin",
    body: "Setting up rent per person and tracking payments saved us hours of calculation every month. Highly recommend!",
  },
  {
    name: "Nusrat Jahan",
    role: "Member",
    body: "The activity log is great — I can see exactly when expenses were added and by whom. Total transparency.",
  },
];

const firstRow = reviews.slice(0, reviews.length / 2);
const secondRow = reviews.slice(reviews.length / 2);

export default function Home() {
  const router = useRouter();
  const { token, user, _hasHydrated } = useAuthStore();
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    if (_hasHydrated && token && user?.messName) {
      router.replace(`/${user.messName}/months`);
    }
  }, [token, user?.messName, _hasHydrated, router]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 50);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  if (!_hasHydrated) return <PageLoader />;
  if (token) return <PageLoader />;

  return (
    <div className="relative flex min-h-screen flex-col">
      {/* Decorative grid lines — left & right */}
      <div
        className="pointer-events-none fixed inset-y-0 left-0 z-0 w-3 border-r border-border/40 sm:w-6 lg:w-[calc((100%-80rem)/2)]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(315deg, var(--pattern-fg) 0, var(--pattern-fg) 1px, transparent 0, transparent 50%)",
          backgroundSize: "10px 10px",
          backgroundAttachment: "fixed",
        }}
      />
      <div
        className="pointer-events-none fixed inset-y-0 right-0 z-0 w-3 border-l border-border/40 sm:w-6 lg:w-[calc((100%-80rem)/2)]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(315deg, var(--pattern-fg) 0, var(--pattern-fg) 1px, transparent 0, transparent 50%)",
          backgroundSize: "10px 10px",
          backgroundAttachment: "fixed",
        }}
      />

      {/* Header */}
      <div className="sticky top-0 z-50 flex justify-center px-4 py-2 sm:px-8 sm:py-3 lg:px-[calc((100%-80rem)/2+1rem)]">
        <header
          className="flex w-full items-center justify-between rounded-full border backdrop-blur transition-all duration-500 ease-in-out"
          style={{
            maxWidth: scrolled ? "48rem" : "80rem",
            padding: scrolled ? "0.3rem 0.75rem" : "0.5rem 1rem",
            background: scrolled
              ? "oklch(from var(--background) l c h / 80%)"
              : "oklch(from var(--background) l c h / 95%)",
            boxShadow: scrolled
              ? "0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)"
              : "0 1px 3px 0 rgb(0 0 0 / 0.05)",
          }}
        >
          <div className="flex items-center gap-1.5">
            <ChefHat className="h-5 w-5 text-primary sm:h-6 sm:w-6" />
            <span className="hidden text-lg font-bold sm:inline">
              MessManager
            </span>
          </div>
          <div className="flex items-center gap-1 sm:gap-2">
            <ThemeToggle className="h-7 w-7 rounded-full border-none bg-transparent sm:h-8 sm:w-8" />
            <Link href="/login">
              <Button
                variant="ghost"
                size="sm"
                className="h-7 px-2 text-xs sm:h-8 sm:px-3 sm:text-sm"
              >
                Log in
              </Button>
            </Link>
            <Link href="/register">
              <Button
                size="sm"
                className="h-7 rounded-full px-2.5 text-xs sm:h-8 sm:px-3 sm:text-sm"
              >
                <span className="hidden sm:inline">Get Started</span>
                <span className="sm:hidden">Sign up</span>
                <ArrowRight className="ml-1 h-3 w-3 sm:h-4 sm:w-4" />
              </Button>
            </Link>
          </div>
        </header>
      </div>

      {/* Section 1: Hero */}
      <section className="flex flex-col items-center justify-center px-6 py-20 text-center lg:py-32">
        <div className="mx-auto max-w-2xl space-y-6">
          <BlurFade delay={0.1}>
            <div className="inline-flex items-center gap-2 rounded-full border bg-muted px-4 py-1.5 text-sm text-muted-foreground">
              <ChefHat className="h-4 w-4" />
              <AnimatedGradientText
                speed={1}
                colorFrom="var(--primary)"
                colorTo="var(--muted-foreground)"
              >
                Mess management made simple
              </AnimatedGradientText>
            </div>
          </BlurFade>

          <BlurFade delay={0.2}>
            <h1 className="text-4xl font-bold tracking-tight sm:text-5xl lg:text-6xl">
              Manage your mess <br />
              <TypingAnimation
                words={["effortlessly", "transparently", "together"]}
                className="text-primary leading-tight tracking-tight"
                duration={80}
                deleteSpeed={50}
                pauseDelay={2000}
                loop
                startOnView
                cursorStyle="line"
              />
            </h1>
          </BlurFade>

          <BlurFade delay={0.35}>
            <p className="mx-auto max-w-lg text-lg text-muted-foreground">
              Track meals, split expenses, manage payments, and generate reports
              — all in one place. No more spreadsheets.
            </p>
          </BlurFade>

          <BlurFade delay={0.5}>
            <div className="flex items-center justify-center gap-3 pt-2">
              <Link href="/register">
                <Button size="lg">
                  Start for Free <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
              <Link href="/login">
                <Button variant="outline" size="lg">
                  Log in
                </Button>
              </Link>
            </div>
          </BlurFade>
        </div>
      </section>

      {/* Section 2: Stats */}
      <section className="border-t border-b px-6 py-12">
        <div className="mx-auto grid max-w-4xl grid-cols-2 gap-8 sm:grid-cols-4">
          {[
            { value: 500, suffix: "+", label: "Messes Managed" },
            { value: 10000, suffix: "+", label: "Meals Tracked" },
            { value: 2500, suffix: "+", label: "Active Users" },
            { value: 99, suffix: "%", label: "Uptime" },
          ].map((stat, i) => (
            <BlurFade key={stat.label} delay={0.1 * i} inView>
              <div className="text-center">
                <div className="text-3xl font-bold tabular-nums sm:text-4xl">
                  <NumberTicker value={stat.value} />
                  {stat.suffix}
                </div>
                <p className="mt-1 text-sm text-muted-foreground">
                  {stat.label}
                </p>
              </div>
            </BlurFade>
          ))}
        </div>
      </section>

      {/* Section 3: Features */}
      <section className="border-b bg-muted/30 px-6 py-20 lg:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <BlurFade inView>
              <TextAnimate
                as="h2"
                animation="blurInUp"
                by="word"
                className="text-3xl font-bold"
              >
                Everything you need
              </TextAnimate>
            </BlurFade>
            <BlurFade delay={0.1} inView>
              <p className="mt-2 text-muted-foreground">
                All the tools to run your mess smoothly, in one dashboard
              </p>
            </BlurFade>
          </div>
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, i) => (
              <BlurFade key={feature.title} delay={0.1 * i} inView>
                <div className="h-full rounded-xl border bg-card p-6 transition-shadow hover:shadow-md">
                  <div className="mb-4 inline-flex rounded-lg bg-primary/10 p-2.5">
                    <feature.icon className="h-5 w-5 text-primary" />
                  </div>
                  <h3 className="font-semibold">{feature.title}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* Section 3: Testimonials Marquee */}
      <section className="px-6 py-20 lg:py-24">
        <div className="mx-auto max-w-5xl">
          <div className="mb-12 text-center">
            <BlurFade inView>
              <TextAnimate
                as="h2"
                animation="blurInUp"
                by="word"
                className="text-3xl font-bold"
              >
                Loved by mess members
              </TextAnimate>
            </BlurFade>
            <BlurFade delay={0.1} inView>
              <p className="mt-2 text-muted-foreground">
                See what people are saying about MessManager
              </p>
            </BlurFade>
          </div>
        </div>
        <div className="relative mx-auto max-w-5xl overflow-hidden">
          <Marquee pauseOnHover className="[--duration:30s]">
            {firstRow.map((review) => (
              <div
                key={review.name}
                className="w-72 shrink-0 rounded-xl border bg-card p-5"
              >
                <p className="text-sm text-muted-foreground">
                  &ldquo;{review.body}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{review.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {review.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Marquee>
          <Marquee reverse pauseOnHover className="mt-4 [--duration:30s]">
            {secondRow.map((review) => (
              <div
                key={review.name}
                className="w-72 shrink-0 rounded-xl border bg-card p-5"
              >
                <p className="text-sm text-muted-foreground">
                  &ldquo;{review.body}&rdquo;
                </p>
                <div className="mt-4 flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-primary/10 text-sm font-semibold text-primary">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <p className="text-sm font-medium">{review.name}</p>
                    <p className="text-xs text-muted-foreground">
                      {review.role}
                    </p>
                  </div>
                </div>
              </div>
            ))}
          </Marquee>
          {/* Fade edges */}
          <div className="pointer-events-none absolute inset-y-0 left-0 w-20 bg-linear-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-20 bg-linear-to-l from-background to-transparent" />
        </div>
      </section>

      {/* Section 4: How It Works */}
      <section className="px-6 py-20 lg:py-24">
        <div className="mx-auto max-w-4xl">
          <div className="mb-14 text-center">
            <BlurFade inView>
              <TextAnimate
                as="h2"
                animation="blurInUp"
                by="word"
                className="text-3xl font-bold"
              >
                How it works
              </TextAnimate>
            </BlurFade>
            <BlurFade delay={0.1} inView>
              <p className="mt-2 text-muted-foreground">
                Get started in minutes, not hours
              </p>
            </BlurFade>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {howItWorks.map((item, i) => (
              <BlurFade key={i} delay={0.1 * i} inView>
                <div className="group relative h-full overflow-hidden rounded-2xl border bg-card p-6 transition-all hover:shadow-lg hover:-translate-y-1">
                  {/* Watermark step number */}
                  <span className="pointer-events-none absolute -right-2 -top-4 text-8xl font-black text-primary/5 select-none">
                    {item.step}
                  </span>
                  <div className="relative">
                    <div className="mb-4 inline-flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10">
                      <item.icon className="h-5 w-5 text-primary" />
                    </div>
                    <div className="mb-1 flex items-center gap-2">
                      <span className="text-xs font-semibold text-primary">
                        Step {item.step}
                      </span>
                    </div>
                    <h3 className="text-lg font-semibold">{item.title}</h3>
                    <p className="mt-1.5 text-sm text-muted-foreground">
                      {item.description}
                    </p>
                  </div>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* Section 4: Highlights */}
      <section className="border-t bg-muted/30 px-6 py-20 lg:py-24">
        <div className="mx-auto max-w-3xl">
          <div className="mb-12 text-center">
            <BlurFade inView>
              <TextAnimate
                as="h2"
                animation="blurInUp"
                by="word"
                className="text-3xl font-bold"
              >
                Built for real use
              </TextAnimate>
            </BlurFade>
            <BlurFade delay={0.1} inView>
              <p className="mt-2 text-muted-foreground">
                Thoughtful details that make daily management easier
              </p>
            </BlurFade>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {highlights.map((item, i) => (
              <BlurFade key={i} delay={0.1 * i} inView>
                <div className="flex items-center gap-3 rounded-lg border bg-card p-4">
                  <div className="rounded-lg bg-primary/10 p-2">
                    <item.icon className="h-5 w-5 text-primary" />
                  </div>
                  <span className="text-sm font-medium">{item.text}</span>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* Section 5: FAQ */}
      <section className="px-6 py-20 lg:py-24">
        <div className="mx-auto max-w-2xl">
          <div className="mb-12 text-center">
            <BlurFade inView>
              <TextAnimate
                as="h2"
                animation="blurInUp"
                by="word"
                className="text-3xl font-bold"
              >
                Frequently asked questions
              </TextAnimate>
            </BlurFade>
            <BlurFade delay={0.1} inView>
              <p className="mt-2 text-muted-foreground">
                Quick answers to common questions
              </p>
            </BlurFade>
          </div>
          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <BlurFade key={i} delay={0.1 * i} inView>
                <div className="rounded-lg border bg-card p-5">
                  <h3 className="font-semibold">{faq.q}</h3>
                  <p className="mt-1.5 text-sm text-muted-foreground">
                    {faq.a}
                  </p>
                </div>
              </BlurFade>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: CTA */}
      <section className="border-t bg-muted/30 px-6 py-20 lg:py-24">
        <div className="mx-auto max-w-xl text-center">
          <BlurFade inView>
            <TextAnimate
              as="h2"
              animation="blurInUp"
              by="word"
              className="text-3xl font-bold"
            >
              Ready to simplify your mess??
            </TextAnimate>
          </BlurFade>
          <BlurFade delay={0.1} inView>
            <p className="mt-3 text-muted-foreground">
              Join MessManager for free and stop fighting over who owes what.
            </p>
          </BlurFade>
          <BlurFade delay={0.2} inView>
            <div className="mt-8 flex items-center justify-center gap-3">
              <Link href="/register">
                <Button size="lg" className="whitespace-nowrap">
                  Create Free Account <ArrowRight className="ml-2 h-4 w-4" />
                </Button>
              </Link>
            </div>
          </BlurFade>
          <BlurFade delay={0.3} inView>
            <div className="mt-6 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-500" /> Free forever
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-500" /> No credit
                card
              </span>
              <span className="flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-green-500" /> Setup in 2
                minutes
              </span>
            </div>
          </BlurFade>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t py-6 text-center text-sm text-muted-foreground">
        MessManager &copy; {new Date().getFullYear()}
      </footer>
    </div>
  );
}
