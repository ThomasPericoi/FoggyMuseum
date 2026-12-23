const CLIPBOARD_TIMEOUT = 1000;

/** Write to the clipboard, rejecting when the browser refuses or never answers. */
function writeClipboard(text) {
  return Promise.race([
    navigator.clipboard.writeText(text),
    new Promise((_, reject) => setTimeout(reject, CLIPBOARD_TIMEOUT)),
  ]);
}

/**
 * Copy text to the clipboard. Without clipboard access (plain HTTP, in-app
 * browsers), copy it through `output`, which stays visible with the text
 * selected when that fails too.
 *
 * @returns {Promise<boolean>} Whether the text reached the clipboard.
 */
export async function copyText(text, output) {
  const trigger = document.activeElement;
  output.hidden = true;
  try {
    await writeClipboard(text);
    return true;
  } catch {
    output.hidden = false;
    output.value = text;
    output.focus();
    output.select();
    if (!document.execCommand("copy")) return false;
    output.hidden = true;
    trigger?.focus({ preventScroll: true });
    return true;
  }
}
