/**
 * Fisharium 鱼境 v0 — Host half.
 *
 * Deliberately empty: the v0 shell renders entirely through the DSH Client
 * module loader (sidebar.panellist + main slots) and reads its optional state
 * through the in-page `window.Fisharium.registerAdapter()` seam. It registers
 * no Host service, route, tool, timer or listener, and never reads the main
 * project's live state.
 */
export function apply() {}
