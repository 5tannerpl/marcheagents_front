import { useState } from 'react';
import { ArrowRight, FlaskConical, GitCommitHorizontal, ScanText } from 'lucide-react';
import { baselineConfig, compareExperiment, configurations, dataset, experiments, type Experiment } from './experiments';

export function ExperimentLab() {
  const [selected, setSelected] = useState<Experiment>(experiments[0]);
  const metrics = compareExperiment(selected);

  return (
    <div className="tepo-console">
      <header className="tepo-console-bar">
        <span><FlaskConical aria-hidden /> Experiment workspace</span>
        <span className="tepo-tag">Simulation</span>
      </header>
      <div className="tepo-console-body">
        <p className="tepo-notice">Interactive Product Preview &mdash; Illustrative experiment data. This demonstration does not execute a live AI agent.</p>
        <fieldset className="tepo-scenarios">
          <legend>Select a change scenario</legend>
          <div className="tepo-options">
            {experiments.map((experiment) => (
              <label key={experiment.id}>
                <input
                  type="radio"
                  name="tepolab-scenario"
                  checked={selected.id === experiment.id}
                  onChange={() => setSelected(experiment)}
                  className="sr-only"
                />
                <span>{experiment.name}</span>
              </label>
            ))}
          </div>
        </fieldset>
        <div role="status" className="sr-only">
          {selected.name}: {metrics.map((metric) => `${metric.label} ${metric.candidate}, ${metric.direction} (${metric.delta})`).join('; ')}.
          Evaluation report updated.
        </div>
        <div className="tepo-change">
          <div>
            <p className="tepo-kicker"><GitCommitHorizontal aria-hidden /> ChangeSet {selected.changeSet} <span>&middot;</span> Git <code>{selected.commit}</code></p>
            <p>{selected.summary}</p>
          </div>
          <div>
            <p className="tepo-kicker">Paired experiment</p>
            <p>{dataset.name} &middot; {dataset.cases} identical cases per variant</p>
          </div>
        </div>

        <div className="tepo-lab-grid">
          <div className="tepo-comparison">
            <div className="tepo-configs">
              {([
                { label: 'Baseline', config: baselineConfig },
                { label: 'Candidate', config: selected.config },
              ] as const).map(({ label, config }) => (
                <div key={label} className="tepo-config">
                  <h3><span aria-hidden />{label}</h3>
                  <dl>
                    {configurations.map(({ key, label: field }) => (
                      <div key={key}>
                        <dt>{field}</dt>
                        <dd className={config[key] !== baselineConfig[key] ? 'tepo-changed' : undefined}>{config[key]}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              ))}
            </div>
            <h3 className="tepo-metrics-heading">Metric comparison</h3>
            {metrics.map((metric) => (
              <div className="tepo-metric" key={metric.key}>
                <div className="tepo-metric-header">
                  <h4>{metric.label}</h4>
                  <span className={`tepo-delta tepo-${metric.direction.toLowerCase()}`}>{metric.delta} <span>{metric.direction}</span></span>
                </div>
                {([
                  { label: 'Baseline', value: metric.baseline, width: metric.baselineWidth },
                  { label: 'Candidate', value: metric.candidate, width: metric.candidateWidth },
                ] as const).map(({ label, value, width }) => (
                  <div className="tepo-chart-row" key={label}>
                    <span>{label}</span>
                    <div className="tepo-bar" aria-hidden="true"><span style={{ width: `${width}%` }} /></div>
                    <strong>{value}</strong>
                  </div>
                ))}
              </div>
            ))}
            <p className="tepo-footnote">All costs are illustrative USD estimates. Changes in success are shown in percentage points (pp); latency and cost use relative percentages.</p>
          </div>
          <aside className="tepo-evaluation" aria-labelledby="evaluation-title">
            <div className="tepo-evaluation-header">
              <ScanText aria-hidden />
              <div>
                <h3 id="evaluation-title">Evaluation Agent</h3>
                <p>Scripted example report</p>
              </div>
            </div>
            <div>
              <h4>Illustrative outcomes</h4>
              <p>{selected.observation}</p>
            </div>
            <div>
              <h4>Potential cause <span>&middot; hypothesis</span></h4>
              <p>{selected.hypothesis}</p>
            </div>
            <div className="tepo-next">
              <h4><ArrowRight aria-hidden /> Recommended next experiment</h4>
              <p>{selected.next}</p>
            </div>
          </aside>
        </div>
      </div>
    </div>
  );
}
