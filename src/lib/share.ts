export type Shared = "shared" | "copied" | "cancelled" | "failed";

/** Opens the phone's own share sheet, so WhatsApp is one tap away. Elsewhere it copies the link. */
export async function shareLink(url: string, text: string): Promise<Shared> {
  if (typeof navigator.share === "function" && window.matchMedia("(pointer: coarse)").matches) {
    try {
      await navigator.share({ url, text });
      return "shared";
    } catch (error) {
      if (error instanceof DOMException && error.name === "AbortError") return "cancelled";
      // Some in-app browsers offer sharing and then refuse it. Copying still works there.
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    return "copied";
  } catch {
    return "failed";
  }
}
