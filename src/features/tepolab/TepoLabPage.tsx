import { useEffect } from "react";
import { Link } from "react-router-dom";
import {
  Activity,
  ArrowDown,
  ArrowRight,
  AudioLines,
  Code2,
  Cpu,
  FlaskConical,
  GitBranch,
  MessageSquare,
  Plug,
  RotateCcw,
  ScanText,
  Settings2,
} from "lucide-react";
import { ExperimentLab } from "./ExperimentLab";
import { compareExperiment, experiments } from "./experiments";
import "./tepolab.css";

const title = "TepoLab | Agent Change Intelligence | MarcheAgents";
const description =
  "Track agent changes, compare reproducible experiments and discover what to optimise next with TepoLab from MarcheAgents.";
const canonical = "https://marcheagents.com/tepolab";

const problems = [
  {
    icon: Code2,
    name: "Code",
    question: "You changed the code. Which change affected agent behaviour?",
  },
  {
    icon: MessageSquare,
    name: "Prompt",
    question: "You updated the prompt. Did quality actually improve?",
  },
  {
    icon: Cpu,
    name: "Model",
    question: "You switched the model. Was the higher cost justified?",
  },
  {
    icon: Settings2,
    name: "Tool",
    question:
      "You modified a tool. Why did previously successful tasks start failing?",
  },
];

const workflow = [
  {
    icon: GitBranch,
    name: "Track",
    text: "Capture Git commits, prompts, models, tool schemas and configuration changes.",
  },
  {
    icon: FlaskConical,
    name: "Experiment",
    text: "Run controlled baseline and candidate experiments.",
  },
  {
    icon: Activity,
    name: "Observe",
    text: "Collect execution traces, latency, token usage and cost.",
  },
  {
    icon: ScanText,
    name: "Evaluate",
    text: "Explain improvements, regressions and their possible causes.",
  },
  {
    icon: RotateCcw,
    name: "Optimise",
    text: "Recommend and validate the next engineering improvement.",
  },
];

const capabilities = [
  {
    icon: GitBranch,
    name: "Git-aware Change Tracking",
    text: "Tie experiment results to the changes that shipped: code, prompts, models, tools and configuration.",
  },
  {
    icon: Plug,
    name: "Bring Your Own Agent",
    text: "Compare versions of your existing agent without moving it into a new hosting stack.",
  },
  {
    icon: FlaskConical,
    name: "Reproducible Experiments",
    text: "Run baseline and candidate against the same dataset with recorded settings.",
  },
  {
    icon: AudioLines,
    name: "OpenTelemetry Integration",
    text: "Connect execution traces to latency, token usage and cost signals.",
  },
  {
    icon: ScanText,
    name: "Evidence-based Evaluation",
    text: "See what improved or regressed, and separate observed outcomes from possible causes.",
  },
  {
    icon: RotateCcw,
    name: "Continuous Optimisation",
    text: "Turn what you learned into a specific change to test in the next experiment.",
  },
];

function HeroSample() {
  const prompt = experiments[0];
  return (
    <div className="tepo-sample">
      <div className="tepo-sample-top">
        <span>
          <FlaskConical aria-hidden /> Experiment snapshot
        </span>
        <span className="tepo-tag">Illustrative</span>
      </div>
      <div className="tepo-sample-body">
        <p className="tepo-kicker">
          <GitBranch aria-hidden /> {prompt.changeSet} / {prompt.commit}
        </p>
        <h2>
          Prompt v1.2 <ArrowRight aria-hidden /> v1.3
        </h2>
        <p className="tepo-sample-caption">
          Same dataset. One engineering change.
        </p>
        <dl>
          {compareExperiment(prompt).map((metric) => (
            <div key={metric.key}>
              <dt>{metric.label}</dt>
              <dd>
                <span>{metric.baseline}</span>
                <ArrowRight aria-hidden />
                <strong>{metric.candidate}</strong>
              </dd>
              <dd className="tepo-sample-delta">{metric.delta}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="tepo-sample-footer">
        <ScanText aria-hidden /> Next: validate on complex multi-tool tasks
      </div>
    </div>
  );
}

export function TepoLabPage() {
  useEffect(() => {
    const tags = [
      {
        element: document.querySelector('meta[name="description"]'),
        attribute: "content",
        value: description,
      },
      {
        element: document.querySelector('link[rel="canonical"]'),
        attribute: "href",
        value: canonical,
      },
    ];
    const restore = tags.map(({ element, attribute, value }) => {
      const previous = element?.getAttribute(attribute);
      element?.setAttribute(attribute, value);
      return () => {
        if (previous != null) element?.setAttribute(attribute, previous);
        else element?.removeAttribute(attribute);
      };
    });
    return () => restore.forEach((reset) => reset());
  }, []);

  return (
    <div className="tepo">
      <title>{title}</title>
      <meta property="og:type" content="website" />
      <meta property="og:site_name" content="MarcheAgents" />
      <meta property="og:title" content={title} />
      <meta property="og:description" content={description} />
      <meta property="og:url" content={canonical} />

      <section className="tepo-hero" aria-labelledby="tepo-title">
        <div className="tepo-container">
          <div className="tepo-hero-grid">
            <div className="tepo-intro">
              <div className="tepo-brand">
                <FlaskConical aria-hidden /> TepoLab
              </div>
              <p className="tepo-position">
                Agent Change Intelligence &amp; Continuous Optimisation
              </p>
              <h1 id="tepo-title">
                Every change measured.{" "}
                <span>Every improvement understood.</span>
              </h1>
              <p className="tepo-lede">
                Track engineering changes, run reproducible experiments, measure
                their impact, and discover what to optimise next.
              </p>
              <div className="tepo-actions">
                <a className="tepo-button" href="#experiment-lab">
                  Explore Experiment Lab <ArrowDown aria-hidden />
                </a>
                <a className="tepo-button tepo-secondary" href="#how-it-works">
                  How It Works
                </a>
              </div>
            </div>
            <HeroSample />
          </div>
          <ol className="tepo-pipeline" aria-label="Product lifecycle">
            {workflow.map(({ icon: Icon, name }, index) => (
              <li key={name}>
                <Icon aria-hidden /> {name}
                {index < workflow.length - 1 && (
                  <ArrowRight className="tepo-stage-arrow" aria-hidden />
                )}
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="tepo-section" aria-labelledby="tepo-problem">
        <div className="tepo-container">
          <p className="tepo-kicker">01 / The problem</p>
          <h2 id="tepo-problem">
            Stop guessing. Start measuring every engineering change.
          </h2>
          <div className="tepo-problems">
            {problems.map(({ icon: Icon, name, question }) => (
              <article key={name} className="tepo-card">
                <Icon aria-hidden />
                <h3>{name}</h3>
                <p>{question}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="tepo-section tepo-alt" aria-labelledby="how-it-works">
        <div className="tepo-container">
          <p className="tepo-kicker">02 / The improvement loop</p>
          <h2 id="how-it-works" tabIndex={-1}>
            How TepoLab works
          </h2>
          <p className="tepo-section-lede">
            Follow one engineering change from Git to the next experiment.
          </p>
          <ol className="tepo-workflow">
            {workflow.map(({ icon: Icon, name, text }, index) => (
              <li key={name} className="tepo-card">
                <div className="tepo-step">
                  <Icon aria-hidden /> <span>0{index + 1}</span>
                </div>
                <h3>{name}</h3>
                <p>{text}</p>
              </li>
            ))}
          </ol>
          <p className="tepo-loop">
            <RotateCcw aria-hidden /> Apply the recommendation as a new change,
            track it and run the next experiment.
          </p>
        </div>
      </section>

      <section
        className="tepo-section tepo-lab"
        aria-labelledby="experiment-lab"
      >
        <div className="tepo-container">
          <p className="tepo-kicker">03 / Try the workspace</p>
          <h2 id="experiment-lab" tabIndex={-1}>
            Interactive Experiment Lab
          </h2>
          <p className="tepo-section-lede">
            Switch scenarios to see how one change affects quality, speed and
            cost.
          </p>
          <ExperimentLab />
        </div>
      </section>

      <section
        className="tepo-section tepo-alt"
        aria-labelledby="tepo-capabilities"
      >
        <div className="tepo-container">
          <p className="tepo-kicker">04 / Planned capabilities</p>
          <h2 id="tepo-capabilities">Built for agent engineers</h2>
          <p className="tepo-section-lede">
            These capabilities are planned and are not implemented in this
            preview.
          </p>
          <div className="tepo-capabilities">
            {capabilities.map(({ icon: Icon, name, text }) => (
              <article key={name} className="tepo-card">
                <Icon aria-hidden />
                <h3>{name}</h3>
                <p>{text}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="tepo-section" aria-labelledby="tepo-access">
        <div className="tepo-container">
          <div className="tepo-access">
            <div>
              <p className="tepo-kicker">05 / Early access</p>
              <h2 id="tepo-access">
                Build better agents with every experiment.
              </h2>
            </div>
            <div className="tepo-access-actions">
              <Link className="tepo-button" to="/contact">
                Request Early Access <ArrowRight aria-hidden />
              </Link>
              <a
                className="tepo-email"
                href="mailto:info@marcheagents.com?subject=TepoLab%20Early%20Access"
              >
                Or email MarcheAgents
              </a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
