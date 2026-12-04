"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { useToast } from "@/components/ui/ToastProvider";
import {
  simulateCombat,
  type SimulationConfig,
  type SimulationResult,
} from "../../../../packages/beyonders-sheet/balance";
import { summarizeCombats } from "../../../../packages/beyonders-sheet/balance/stressTest/simulation";

type Reply =
  | { type: "progress"; completed: number }
  | { type: "success"; result: SimulationResult }
  | { type: "error"; error: string };
export function useStressTestRunner() {
  const stop = useRef<() => void>(() => {});
  const [running, setRunning] = useState(false),
    [progress, setProgress] = useState(0),
    [result, setResult] = useState<SimulationResult | null>(null);
  const { pushToast } = useToast();
  useEffect(() => () => stop.current(), []);
  const cancel = useCallback(() => {
    stop.current();
    setRunning(false);
    setProgress(0);
    setResult(null);
  }, []);
  function run(config: SimulationConfig) {
    stop.current();
    setResult(null);
    setProgress(0);
    setRunning(true);
    let active = true,
      worker: Worker | undefined,
      timer: ReturnType<typeof setTimeout> | undefined;
    function dispose() {
      active = false;
      worker?.terminate();
      clearTimeout(timer);
    }
    stop.current = dispose;
    function finish(value: SimulationResult) {
      if (!active) return;
      dispose();
      setProgress(100);
      setResult(value);
      setRunning(false);
    }
    function fail(error: unknown) {
      if (!active) return;
      dispose();
      setRunning(false);
      pushToast({
        title: "Falha na simulação",
        description: error instanceof Error ? error.message : String(error),
        variant: "error",
      });
    }
    const update = (n: number) =>
      setProgress(Math.min(100, Math.floor((100 * n) / config.iterations)));
    function fallback() {
      if (!active) return;
      worker?.terminate();
      worker = undefined;
      setProgress(0);
      const samples: ReturnType<typeof simulateCombat>[] = [];
      function chunk() {
        if (!active) return;
        try {
          const until = performance.now() + 12;
          do {
            samples.push(simulateCombat(config));
          } while (
            samples.length < config.iterations &&
            performance.now() < until
          );
          update(samples.length);
          if (samples.length === config.iterations)
            finish(summarizeCombats(config, samples));
          else timer = setTimeout(chunk, 0);
        } catch (error) {
          fail(error);
        }
      }
      timer = setTimeout(chunk, 0);
    }
    try {
      worker = new Worker(
        new URL(
          "../../../../packages/beyonders-sheet/balance/simulation.worker.ts",
          import.meta.url,
        ),
        { type: "module" },
      );
      worker.onmessage = ({ data }: MessageEvent<Reply>) => {
        if (!active || !worker) return;
        if (data.type === "progress") update(data.completed);
        else if (data.type === "success") finish(data.result);
        else fail(data.error);
      };
      worker.onerror = (e) => {
        e.preventDefault();
        if (worker) fallback();
      };
      worker.onmessageerror = () => {
        if (worker) fallback();
      };
      worker.postMessage({ config });
    } catch {
      fallback();
    }
  }
  return { run, cancel, running, progress, result };
}
