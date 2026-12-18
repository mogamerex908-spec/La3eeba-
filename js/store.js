// Picks the live Firebase store when keys are filled in, or the preview store when they are empty.
import { FIREBASE_CONFIG } from "./config.js";
export async function getStore() {
  const live = FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId;
  const mod = live ? await import("./store-firebase.js") : await import("./store-demo.js");
  await mod.store.init();
  return mod.store;
}
