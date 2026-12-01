const baseline = { success: 84, latency: 3.4, cost: 0.038 } as const;
const baselineConfig = { prompt: 'v1.2', model: 'Standard', schema: 'v2' } as const;

export const dataset = { name: 'Support Agent Benchmark', cases: 100 } as const;
export const configurations = [
  { key: 'prompt', label: 'Prompt' },
  { key: 'model', label: 'Model' },
  { key: 'schema', label: 'Tool schema' },
] as const;
export { baselineConfig };

export const experiments = [
  {
    id: 'prompt',
    name: 'Prompt Change',
    commit: 'a7c31e2',
    changeSet: 'CS-021',
    summary: 'Simplify routing instructions and remove duplicate reasoning steps.',
    config: { ...baselineConfig, prompt: 'v1.3' },
    metrics: { success: 92, latency: 2.8, cost: 0.032 },
    observation: 'More tasks succeeded, while tail latency and estimated cost fell. None of the three tracked metrics regressed.',
    hypothesis: 'Simpler instructions may have reduced redundant reasoning before the agent chose a tool.',
    next: 'Compare the two prompts on complex multi-tool tasks to check whether the gains hold.',
  },
  {
    id: 'model',
    name: 'Model Change',
    commit: 'b6f092d',
    changeSet: 'CS-022',
    summary: 'Swap the Standard model for Advanced without changing the prompt or tools.',
    config: { ...baselineConfig, model: 'Advanced' },
    metrics: { success: 96, latency: 4.6, cost: 0.071 },
    observation: 'Task success rose, but the candidate was slower at the tail and cost more per task.',
    hypothesis: 'Stronger reasoning may help on harder tasks; this comparison does not establish which tasks need the more expensive model.',
    next: 'Test hybrid routing: Standard for simple tasks and Advanced for complex tasks.',
  },
  {
    id: 'schema',
    name: 'Tool Schema Change',
    commit: 'd94e0b1',
    changeSet: 'CS-023',
    summary: 'Update the case lookup tool schema with a newly required parameter.',
    config: { ...baselineConfig, schema: 'v3' },
    metrics: { success: 76, latency: 4.1, cost: 0.046 },
    observation: 'Fewer tasks succeeded, and both tail latency and estimated cost increased.',
    hypothesis: 'The new required parameter may cause validation failures and trigger retries.',
    next: 'Isolate the schema change and test a backwards-compatible parameter alongside v2.',
  },
] as const;

export type Experiment = (typeof experiments)[number];

const metrics = [
  { key: 'success', label: 'Task success rate', ceiling: 100, format: (n: number) => `${n}%` },
  { key: 'latency', label: 'p95 latency', ceiling: 5, format: (n: number) => `${n.toFixed(1)} s` },
  { key: 'cost', label: 'Estimated cost per task', ceiling: 0.08, format: (n: number) => `$${n.toFixed(3)}` },
] as const;

export function compareExperiment(experiment: Experiment) {
  return metrics.map(({ key, label, ceiling, format }) => {
    const before = baseline[key];
    const after = experiment.metrics[key];
    const delta = after - before;
    const magnitude = key === 'success' ? Math.abs(delta) : Math.round(Math.abs(delta / before) * 100);
    const direction = delta === 0 ? 'Unchanged' : (key === 'success' ? delta > 0 : delta < 0) ? 'Improvement' : 'Regression';
    const sign = delta < 0 ? '\u2212' : delta > 0 ? '+' : '';
    return {
      key, label, direction,
      delta: `${sign}${magnitude}${key === 'success' ? ' pp' : '%'}`,
      baseline: format(before),
      candidate: format(after),
      baselineWidth: (before / ceiling) * 100,
      candidateWidth: (after / ceiling) * 100,
    };
  });
}
