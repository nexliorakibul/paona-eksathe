/** Opens a page from scratch after the account has changed, so nothing the last one could see stays in memory. */
export function openAfresh(page: string) {
  // The Back button can bring this page back exactly as it was. Then it loads again.
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) window.location.reload();
  });
  window.location.assign(page);
}
