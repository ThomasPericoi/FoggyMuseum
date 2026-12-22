/**
 * Copy text to the clipboard, or show it selected in `output` when the browser
 * refuses clipboard access.
 *
 * @returns {Promise<boolean>} Whether the text reached the clipboard.
 */
export async function copyText(text, output) {
  output.hidden = true;
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    output.hidden = false;
    output.value = text;
    output.focus();
    output.select();
    return false;
  }
}
