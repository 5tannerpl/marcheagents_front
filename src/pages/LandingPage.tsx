import { Link } from 'react-router-dom';
import {
  Activity,
  ArrowRight,
  Eye,
  FileSearch,
  FlaskConical,
  Inbox,
  Mail,
  MessageSquare,
  ScrollText,
  ShieldCheck,
  UserCheck,
} from 'lucide-react';
import { featureRegistry } from '../features/registry';
import { FeatureCard } from '../components/platform/FeatureCard';

const emailWorkflows = [
  {
    icon: Inbox,
    title: 'Intelligent Email Automation',
    description:
      'Use email workflow automation to classify incoming messages, sort requests by intent and split multi-issue threads into separate cases for your team.',
  },
  {
    icon: Mail,
    title: 'AI Email Agent',
    description:
      'An AI email agent connects related project threads and drafts context-aware replies using information the current user is permitted to access. Your team reviews every draft before sending.',
  },
  {
    icon: MessageSquare,
    title: 'AI Customer Agent',
    description:
      'Give your customer support team a head start on routine enquiries and route urgent or complex cases to staff for follow-up. Keep people in control of customer replies.',
  },
];

const capabilities = [
  {
    icon: Eye,
    title: 'Explainability',
    description:
      'Every answer shows the exact evidence sent to the model, with citations and relevance reasons — nothing hidden behind the output.',
  },
  {
    icon: ScrollText,
    title: 'Auditability',
    description:
      'Each retrieval, policy decision and draft carries a trace ID so the full timeline can be reconstructed and reviewed.',
  },
  {
    icon: ShieldCheck,
    title: 'Permission-Aware Retrieval',
    description:
      'Access rules are applied before retrieval and re-checked per evidence item. The model only ever sees what the user is allowed to see.',
  },
  {
    icon: UserCheck,
    title: 'Human-in-the-Loop',
    description:
      'Agents produce reviewable drafts, never autonomous outbound actions. People stay in control of what leaves the system.',
  },
];

export function LandingPage() {
  const featured = featureRegistry.find((f) => f.id === 'email-support');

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
              Enterprise AI Agent Showcase Platform
            </p>
            <h1 className="mt-6 text-4xl font-bold leading-tight tracking-tight sm:text-6xl">
              <span className="block text-brand-400 drop-shadow-[0_0_25px_rgba(56,189,248,0.35)]">
                Your Business,
              </span>
              <span className="block text-white">Already One Step Ahead.</span>
            </h1>
            <h2 className="mt-6 text-xl font-semibold text-slate-200 sm:text-2xl">
              Hundreds of Emails. Zero Chaos. Already Taken Care Of.
            </h2>
            <p className="mx-auto mt-5 max-w-2xl text-lg leading-relaxed text-slate-400">
              From incoming client threads to prioritised actions, MarcheAgent's{' '}
              <strong className="font-semibold text-brand-300">email automation</strong>{' '}
              helps classify and organise enquiries, flag urgent cases and draft
              replies for review. Designed for teams in Sydney, Melbourne,
              Brisbane and across Australia, as well as in the UK, US and
              Europe, it helps your team spend less time sorting email and more
              time on work that needs their judgement.
            </p>
            <div className="mt-10 flex flex-wrap items-center justify-center gap-6">
              <Link
                to="/features/email-support/demo"
                className="inline-flex items-center gap-2 rounded-lg bg-brand-600 px-6 py-3 text-base font-semibold text-white hover:bg-brand-500"
              >
                <Mail className="h-5 w-5" aria-hidden />
                Email Support Agent · Interactive Demo
              </Link>
              <Link
                to="/features/email-support"
                className="text-base font-semibold text-white hover:text-brand-300"
              >
                See How It Works
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="email-workflows" className="border-t border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 id="email-workflows" className="text-2xl font-bold text-white">
            Email Automation for Customer Operations
          </h2>
          <p className="mt-2 text-slate-400">
            From inbox triage to reviewable replies and clear hand-offs.
          </p>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {emailWorkflows.map(({ icon: Icon, title, description }) => (
              <article key={title} className="rounded-xl border border-slate-800 bg-slate-900/60 p-6">
                <Icon className="h-6 w-6 text-brand-300" aria-hidden />
                <h3 className="mt-3 font-semibold text-white">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{description}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section aria-labelledby="products" className="border-t border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <h2 id="products" className="text-2xl font-bold text-white">Products</h2>
          <p className="mt-2 text-slate-400">Observe agent execution. Improve what you ship next.</p>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <article className="flex flex-col items-start rounded-xl border border-brand-700/50 bg-slate-900 p-6">
              <Activity className="size-6 text-brand-300" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-white">AOB &mdash; Agent Ops Board</h3>
              <p className="mt-1 text-sm font-medium text-brand-300">Agent Runtime &amp; Observability</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">Monitor, understand and manage AI agent execution across cloud and private infrastructure.</p>
              <Link to="/app/agent-ops" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200">
                Open Agent Ops Board <ArrowRight className="size-4" aria-hidden />
              </Link>
            </article>
            <article className="flex flex-col items-start rounded-xl border border-violet-500/40 bg-slate-900 p-6">
              <FlaskConical className="size-6 text-violet-300" aria-hidden />
              <h3 className="mt-4 text-lg font-semibold text-white">TepoLab &mdash; Agent Change Intelligence</h3>
              <p className="mt-1 text-sm font-medium text-violet-300">Experimentation &amp; Continuous Optimisation</p>
              <p className="mt-3 flex-1 text-sm leading-relaxed text-slate-300">Track engineering changes, measure their impact and discover what to optimise next.</p>
              <Link to="/tepolab" className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-violet-300 hover:text-violet-200">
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

      <section aria-labelledby="australian-enterprises" className="border-t border-slate-800/70">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6">
          <div className="rounded-xl border border-brand-700/50 bg-slate-900 p-6 sm:p-8">
            <ShieldCheck className="h-6 w-6 text-brand-300" aria-hidden />
            <h2 id="australian-enterprises" className="mt-3 text-2xl font-bold text-white">
              Built for Australian Enterprise Workflows
            </h2>
            <p className="mt-3 max-w-3xl leading-relaxed text-slate-300">
              For customer operations teams in Sydney, Melbourne, Perth and
              Brisbane, access controls and audit trails make it easier to
              see what information an agent used and why. Explore how the
              demo limits access to records as you assess your organisation's
              obligations under the Australian Privacy Principles (APPs).
            </p>
            <Link
              to="/features/email-support/data-protection"
              className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-brand-300 hover:text-brand-200"
            >
              Explore the Data Protection Demo <ArrowRight className="h-4 w-4" aria-hidden />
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
