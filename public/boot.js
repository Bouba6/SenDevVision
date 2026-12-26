/* Avoids a white flash for visitors who last used a dark theme. Kept in a file: the security policy blocks inline scripts. */
try {
  if (localStorage.getItem("sdv-mode") === "dark") document.documentElement.dataset.mode = "dark";
} catch { /* storage blocked */ }
