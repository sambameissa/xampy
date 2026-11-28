import type { Frame } from "../ui/grid.js";

export const PYODIDE_VERSION = "314.0.8";
export const PYODIDE_URL = `https://cdn.jsdelivr.net/pyodide/v${PYODIDE_VERSION}/full/`;

export type Shown = Frame | { kind: "text"; text: string; type?: string };

export interface PyError {
  type: string;
  raw: string;
  message: string;
  hint: string | null;
  line: number | null;
}

export interface RunResult {
  ok: boolean;
  stdout: string;
  display: Shown | null;
  error: PyError | null;
}

export interface Diagnostic {
  message: string;
  hint: string | null;
}

export interface CheckResult {
  status: "ok" | "partial" | "ko";
  score: 0 | 0.5 | 1;
  diagnostics: Diagnostic[];
  stdout: string;
  display: Shown | null;
  got: Shown | null;
  expected: Shown | null;
  error: PyError | null;
}

export type WorkerRequest =
  | { id: number; type: "init"; base: string; files: string[] }
  | { id: number; type: "run"; code: string }
  | { id: number; type: "check"; code: string; solution: string; spec: { ordered: boolean } };

export type WorkerResponse =
  | { id: number; ok: true; json?: string }
  | { id: number; ok: false; error: string }
  | { id: -1; progress: string; ok?: undefined };
