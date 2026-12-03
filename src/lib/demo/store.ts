"use client";
// Browser-side demo store: hardcoded JSON data + the visitor's own changes, persisted in localStorage.
import { useSyncExternalStore } from "react";
import seed from "@/data/demo.json";
import type { DB, DemoState } from "./types";

const KEY = "culinaire-demo-v1";
const BASE: DemoState = { db: seed as unknown as DB, session: null, locale: "en", adminEditionId: null };

let state: DemoState = BASE;
let loaded = false;
const listeners = new Set<() => void>();

function load() {
  if (loaded || typeof window === "undefined") return;
  loaded = true;
  try {
    const raw = window.localStorage.getItem(KEY);
    if (raw) state = JSON.parse(raw) as DemoState;
  } catch {
    state = BASE;
  }
}

function persist() {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(state));
  } catch {
    // storage full (e.g. very large proof upload) — keep working in memory
  }
}

export function getState(): DemoState {
  load();
  return state;
}

/** Apply a mutation to a deep copy of the state, persist, and notify subscribers. */
export function update(fn: (draft: DemoState) => void) {
  load();
  const draft = structuredClone(state);
  fn(draft);
  state = draft;
  persist();
  listeners.forEach((l) => l());
}

export function resetDemo() {
  const keep = { locale: state.locale };
  state = { ...structuredClone(BASE), ...keep };
  persist();
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      loaded = false;
      load();
      listeners.forEach((x) => x());
    }
  };
  window.addEventListener("storage", onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener("storage", onStorage);
  };
}

/** Server/prerender + first hydration render use the hardcoded base data; then the visitor's saved state. */
export function useDemo(): DemoState {
  return useSyncExternalStore(subscribe, getState, () => BASE);
}

export function useHydrated() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export const baseDb = BASE.db;
