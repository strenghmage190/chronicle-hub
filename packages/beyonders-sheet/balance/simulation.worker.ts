import { runSimulation } from './stressTestEngine';
import type { SimulationConfig } from './stressTestEngine';

const ctx = self;

ctx.addEventListener('message', (event: MessageEvent<{ config: SimulationConfig }>) => {
  const { config } = event.data;

  try {
    const result = runSimulation(config, (completed) => {
      ctx.postMessage({ type: 'progress', completed });
    });
    ctx.postMessage({ type: 'success', result });
  } catch (error) {
    ctx.postMessage({ type: 'error', error: error instanceof Error ? error.message : String(error) });
  }
});
