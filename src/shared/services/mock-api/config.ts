/**
 * Runtime knobs for the fake backend. Tests zero these out for determinism;
 * the app keeps small latency + occasional failures so loading, error, and
 * retry states are actually exercisable in a demo.
 */
export interface MockApiConfig {
  /** Probability [0..1] that a request fails with a network error. */
  failureRate: number;
  latencyMs: { min: number; max: number };
}

const config: MockApiConfig = {
  failureRate: 0.08,
  latencyMs: { min: 200, max: 600 },
};

export function configureMockApi(overrides: Partial<MockApiConfig>): void {
  Object.assign(config, overrides);
}

export function getMockApiConfig(): Readonly<MockApiConfig> {
  return config;
}
