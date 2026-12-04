import type { ProviderKinds } from "./types";

/** `<ENV_VARS[kind]>` picks the active implementation of that capability; unset means "meta". */
const ENV_VARS: { [K in keyof ProviderKinds]: string } = {
  transcription: "TRANSCRIPTION_PROVIDER",
  segmentation: "SEGMENTATION_PROVIDER",
  diagramPlanner: "DIAGRAM_PLANNER_PROVIDER",
  illustration: "ILLUSTRATION_PROVIDER",
  review: "REVIEW_PROVIDER",
};

const registries: { [K in keyof ProviderKinds]: Map<string, ProviderKinds[K]> } = {
  transcription: new Map(),
  segmentation: new Map(),
  diagramPlanner: new Map(),
  illustration: new Map(),
  review: new Map(),
};

/** Adds (or replaces) an implementation of one AI capability, selectable later by its own `name`. */
export function registerProvider<K extends keyof ProviderKinds>(kind: K, provider: ProviderKinds[K]): void {
  registries[kind].set(provider.name, provider);
}

/** Names registered for one capability - useful for a settings UI or a startup sanity check. */
export function listProviders<K extends keyof ProviderKinds>(kind: K): string[] {
  return [...registries[kind].keys()];
}

/**
 * The active implementation of one AI capability: the one named by its
 * `<KIND>_PROVIDER` env var, or "meta" (the built-in implementation,
 * registered by importing "@/lib/providers") when that var is unset.
 */
export function getProvider<K extends keyof ProviderKinds>(kind: K): ProviderKinds[K] {
  const registry = registries[kind];
  const requested = process.env[ENV_VARS[kind]];
  const name = requested ?? "meta";
  const provider = registry.get(name);
  if (provider) return provider;
  const known = [...registry.keys()].join(", ") || "none registered";
  throw new Error(
    requested
      ? `Unknown ${kind} provider "${requested}" (set via ${ENV_VARS[kind]}). Registered: ${known}.`
      : `No "meta" ${kind} provider is registered. Registered: ${known}.`
  );
}
