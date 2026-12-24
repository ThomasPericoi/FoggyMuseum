/*____________________________________ SHARED LINK PARAMETERS ____________________________________*/

/** Drops punctuation and spaces left around a pasted link parameter. */
export function linkValue(params, name) {
  return params.get(name)?.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "") ?? null;
}

/*____________________________________ CLIPBOARD ACCESS ____________________________________*/

const CLIPBOARD_TIMEOUT = 1000;

function writeClipboard(text) {
  return Promise.race([
    navigator.clipboard.writeText(text),
    new Promise((_, reject) => setTimeout(reject, CLIPBOARD_TIMEOUT)),
  ]);
}

/*____________________________________ TEXT SHARING ____________________________________*/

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
