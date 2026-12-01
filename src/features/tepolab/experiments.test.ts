import { describe, expect, it } from 'vitest';
import { baselineConfig, compareExperiment, configurations, experiments } from './experiments';

describe('illustrative experiment fixtures', () => {
  it('holds all but the selected configuration field constant', () => {
    expect(experiments.map(({ config }) => configurations
      .filter(({ key }) => baselineConfig[key] !== config[key])
      .map(({ key }) => [key, config[key]]),
    )).toEqual([[['prompt', 'v1.3']], [['model', 'Advanced']], [['schema', 'v3']]]);
  });

  it('uses percentage points for success and rounded relative percentages for latency and cost', () => {
    expect(experiments.map((experiment) => compareExperiment(experiment).map(({ baseline, candidate, delta, direction }) =>
      [baseline, candidate, delta, direction],
    ))).toEqual([
      [['84%', '92%', '+8 pp', 'Improvement'], ['3.4 s', '2.8 s', '\u221218%', 'Improvement'], ['$0.038', '$0.032', '\u221216%', 'Improvement']],
      [['84%', '96%', '+12 pp', 'Improvement'], ['3.4 s', '4.6 s', '+35%', 'Regression'], ['$0.038', '$0.071', '+87%', 'Regression']],
      [['84%', '76%', '\u22128 pp', 'Regression'], ['3.4 s', '4.1 s', '+21%', 'Regression'], ['$0.038', '$0.046', '+21%', 'Regression']],
    ]);
  });

  it('uses consistent chart scales and plots lower-is-better metrics without inverting them', () => {
    const [success, latency, cost] = compareExperiment(experiments[0]);
    expect(success.baselineWidth).toBe(84);
    expect(success.candidateWidth).toBe(92);
    expect(latency.baselineWidth).toBeCloseTo(68);
    expect(latency.candidateWidth).toBeCloseTo(56);
    expect(cost.baselineWidth).toBeCloseTo(47.5);
    expect(cost.candidateWidth).toBeCloseTo(40);
    expect(compareExperiment(experiments[1]).map(({ baselineWidth }) => baselineWidth)).toEqual([
      success.baselineWidth, latency.baselineWidth, cost.baselineWidth,
    ]);
  });
});
