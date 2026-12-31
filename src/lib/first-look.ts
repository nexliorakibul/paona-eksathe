/** The last calculation, kept in this browser only so the home page can show it again. */
export const CLAIM_KEY = "paona-claim";

/** Supabase keeps its session under a key that starts like this. */
export const SESSION_KEY_START = "sb-";

/**
 * Runs before the page is drawn. The server knows neither the saved claim nor the groups of a visitor and
 * sends the page of a first visit, so base.css hides those parts until React has looked in the browser.
 */
export const FIRST_LOOK = `try{
  const { dataset } = document.documentElement;
  if (localStorage.getItem("${CLAIM_KEY}")) dataset.claim = "saved";
  if (Object.keys(localStorage).some((key) => key.startsWith("${SESSION_KEY_START}"))) dataset.groups = "maybe";
} catch {}`;
