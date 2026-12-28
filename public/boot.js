/* Runs before the page appears. Kept in a file: the security policy blocks inline scripts. */

/* Avoids a white flash for visitors who last used a dark theme. */
try {
  if (localStorage.getItem("sdv-mode") === "dark") document.documentElement.dataset.mode = "dark";
} catch { /* storage blocked */ }

/* Links shared when addresses had a "#" (/#/services) still open the right page. */
if (/^#\/(?![/\\])/.test(location.hash)) {
  try {
    history.replaceState(null, "", location.hash.slice(1));
  } catch { /* not an address of this site */ }
}
