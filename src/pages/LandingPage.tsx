import { Link } from "react-router-dom";
import {
  Activity,
  ArrowRight,
  CalendarDays,
  Eye,
  FileSearch,
  FlaskConical,
  Inbox,
  Mail,
  MessageSquare,
  ScrollText,
  ShieldCheck,
  UserCheck,
} from "lucide-react";
import { featureRegistry } from "../features/registry";
import { FeatureCard } from "../components/platform/FeatureCard";

const agentWorkflows = [
  {
    icon: Inbox,
    title: "Intelligent Email Automation",
    description:
      "Use email workflow automation to classify incoming messages, sort requests by intent and split multi-issue threads into separate cases for your team.",
  },
  {
    icon: Mail,
    title: "AI Email Agent",
    description:
      "An AI email agent connects related project threads and drafts context-aware replies using information the current user is permitted to access. Your team reviews every draft before sending.",
  },
  {
    icon: MessageSquare,
    title: "AI Customer Agent",
    description:
      "Give your customer support team a head start on routine enquiries and route urgent or complex cases to staff for follow-up. Keep people in control of customer replies.",
  },
  {
    icon: CalendarDays,
    title: "Healthcare Rostering Agent",
    status: "Available",
    description:
      "Planned capabilities include matching qualified staff to shifts, finding cover for last-minute absences and managing shift swaps. Rostering teams would review suggested allocations and fatigue or award-rule flags before publishing a roster.",
  },
];

const capabilities = [
  {
    icon: Eye,
    title: "Explainability",
    description:
      "Every answer shows the exact evidence sent to the model, with citations and relevance reasons — nothing hidden behind the output.",
  },
  {
    icon: ScrollText,
    title: "Auditability",
    description:
      "Each retrieval, policy decision and draft carries a trace ID so the full timeline can be reconstructed and reviewed.",
  },
  {
    icon: ShieldCheck,
    title: "Permission-Aware Retrieval",
    description:
      "Access rules are applied before retrieval and re-checked per evidence item. The model only ever sees what the user is allowed to see.",
  },
  {
    icon: UserCheck,
    title: "Human-in-the-Loop",
    description:
      "Agents produce reviewable drafts, never autonomous outbound actions. People stay in control of what leaves the system.",
  },
];

export function LandingPage() {
  const featured = featureRegistry.find((f) => f.id === "email-support");

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden">
        <img
          src="/hero-bg.png"
          alt=""
          aria-hidden
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(2,6,23,0.35),rgba(2,6,23,0.75))]"
          aria-hidden
        />
        <div className="relative mx-auto flex min-h-[calc(100vh-3.5rem)] max-w-7xl items-center px-4 py-20 sm:px-6 sm:py-28">
          <div className="mx-auto max-w-3xl text-center">
            <p className="text-sm font-medium uppercase tracking-[0.25em] text-slate-300">
              Enterprise AI Agent Platform | Built for Australian Operations
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight text-balance sm:text-6xl">
              <span className="block text-brand-400 drop-shadow-[0_0_25px_rgba(56,189,248,0.35)]">
                Email Automation, Customer Agents &amp; Healthcare Rostering AI
              </span>
            </h1>
            <h2 className="mt-6 text-xl font-semibold text-slate-200 sm:text-2xl">
              From busy client inboxes to complex clinical shift schedules&mdash;MarcheAgent
              helps Australian teams handle customer enquiries and coordinate
              last-minute shift coverage.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              MarcheAgent builds specialised AI agents for Australian businesses
              and care providers. Our{" "}
              <strong className="font-semibold text-brand-300">
                email automation
              </strong>{" "}
              and{" "}
              <strong className="font-semibold text-brand-300">
                customer agents
              </strong>{" "}
              classify incoming enquiries, connect related project threads and
              prepare replies for human review. Explore how the{" "}
              <strong className="font-semibold text-brand-300">
                Healthcare Rostering Agent
              </strong>{" "}
              handles last-minute sick leave by matching eligible staff, checking
              rest periods and roster conflicts, and preparing notifications
              after coordinator approval. The interactive workflow uses
              fictional data, does not update live rosters and does not send
              SMS or email.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
              <Link
                to="https://marcheagents.com/features"
                className="text-base font-semibold text-white hover:text-brand-300"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section
        aria-labelledby="agent-workflows"
        className="border-t border-slate-800/70"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 id="agent-workflows" className="text-2xl font-bold text-white">
            Email Automation, Customer Support &amp; Healthcare Rostering
          </h2>
          <p className="mt-2 text-slate-400">
            Specialised agents for inbox triage, customer enquiries and staff
            scheduling, with people in control of final decisions.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {agentWorkflows.map(
              ({ icon: Icon, title, description, status }) => (
                <article
                  key={title}
                  className="rounded-xl border border-slate-800 bg-slate-900/60 p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <Icon className="h-6 w-6 text-brand-300" aria-hidden />
                    {status && (
                      <span className="rounded-full border border-brand-700/50 px-2.5 py-0.5 text-xs font-medium text-brand-200">
                        {status}
                      </span>
                    )}
                  </div>
                  <h3 className="mt-3 font-semibold text-white">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {description}
                  </p>
                </article>
              ),
            )}
          </div>
        </div>
      </section>

      <section
        aria-labelledby="products"
        className="border-t border-slate-800/70"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 id="products" className="text-2xl font-bold text-white">
            Products
          </h2>
          <p className="mt-2 text-slate-400">
            Observe agent execution. Improve what you ship next.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <article className="flex flex-col items-start rounded-xl border border-brand-700/50 bg-slate-900 p-6">
              <Activity className="size-6 text-brand-300" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-white">
                AOB &mdash; Agent Ops Board
              </h3>
              <p className="mt-1 text-sm font-medium text-brand-300">
                Agent Runtime &amp; Observability
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                Monitor, understand and manage AI agent execution across cloud
                and private infrastructure.
              </p>
              <Link
                to="/app/agent-ops"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
              >
                Open Agent Ops Board{" "}
                <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
            <article className="flex flex-col items-start rounded-xl border border-violet-500/40 bg-slate-900 p-6">
              <FlaskConical className="size-6 text-violet-300" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-white">
                TepoLab &mdash; Agent Change Intelligence
              </h3>
              <p className="mt-1 text-sm font-medium text-violet-300">
                Experimentation &amp; Continuous Optimisation
              </p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">
                Track engineering changes, measure their impact and discover
                what to optimise next.
              </p>
              <Link
                to="/tepolab"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200"
              >
                Explore TepoLab <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
          </div>
        </div>
      </section>

      {/* Featured agent */}
      {featured && (
        <section className="border-t border-slate-800/70">
          <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <h2 className="text-2xl font-bold text-white">
                  Featured Agent
                </h2>
                <p className="mt-2 max-w-2xl text-slate-400">
                  The Email Support Agent is the first available feature. More
                  agents join the catalog as they pass security review.
                </p>
              </div>
              <Link
                to="/features"
                className="inline-flex items-center gap-1 text-sm font-semibold text-brand-300 hover:text-brand-200"
              >
                View full catalog <ArrowRight className="h-4 w-4" aria-hidden />
              </Link>
            </div>
            <div className="mt-8 grid gap-6 lg:grid-cols-2">
              <FeatureCard feature={featured} />
              <div className="flex flex-col justify-center rounded-xl border border-dashed border-slate-800 bg-slate-900/30 p-8">
                <FileSearch className="h-6 w-6 text-slate-500" aria-hidden />
                <h3 className="mt-3 font-semibold text-slate-300">
                  Explainable five-step walkthrough
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  Incoming email → AI classification → case routing → secure
                  retrieval → reviewable AI reply. Switch simulated identities
                  to see how permission-aware retrieval changes the evidence an
                  agent can use — all with fully synthetic data.
                </p>
              </div>
            </div>
          </div>
        </section>
      )}

      <section
        aria-labelledby="australian-enterprises"
        className="border-t border-slate-800/70"
      >
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="rounded-xl border border-brand-700/50 bg-slate-900 p-6 sm:p-8">
            <ShieldCheck className="h-6 w-6 text-brand-300" aria-hidden />
            <h2
              id="australian-enterprises"
              className="mt-3 text-2xl font-bold text-white"
            >
              Built for Australian Enterprise &amp; Healthcare Workflows
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-300">
              Designed around the needs of Australian enterprises, NDIS service
              providers, aged care operators, private and allied health clinics,
              and hospitals in Sydney, Melbourne, Perth and Brisbane. The email
              demo shows how access controls and audit trails can support your
              review of Australian Privacy Principles (APPs) obligations.
            </p>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-300">
              For healthcare rostering, employers remain responsible for
              assessing applicable Fair Work obligations and awards, such as the
              SCHADS Award where it applies, and approving final rosters.
            </p>
            <Link
              to="/features/email-support/data-protection"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
            >
              Explore the Data Protection Demo{" "}
              <ArrowRight className="h-4 w-4" aria-hidden />
            </Link>
          </div>
        </div>
      </section>

      {/* Capabilities */}
      <section className="border-t border-slate-800/70 bg-slate-950">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 className="text-2xl font-bold text-white">
            Platform Capabilities
          </h2>
          <p className="mt-2 max-w-2xl text-slate-400">
            Shared capabilities every MarcheAgents feature builds on —
            independent of any single business workflow.
          </p>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {capabilities.map((cap) => (
              <div
                key={cap.title}
                className="rounded-xl border border-slate-800 bg-slate-900/60 p-6"
              >
                <cap.icon className="h-6 w-6 text-brand-300" aria-hidden />
                <h3 className="mt-3 font-semibold text-white">{cap.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-400">
                  {cap.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
