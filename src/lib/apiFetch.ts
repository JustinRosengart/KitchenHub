import { demoFetch } from "../demo/demoFetch";
import { IS_DEMO } from "../demo/isDemo";

/** fetch für Supabase und Ollama. In der Demo antwortet stattdessen der Browser selbst. */
export const apiFetch: typeof fetch = IS_DEMO ? demoFetch : (input, init) => fetch(input, init);
