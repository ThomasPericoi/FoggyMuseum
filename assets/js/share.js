/*____________________________________ SHARED LINK PARAMETERS ____________________________________*/

/** Drops punctuation and spaces left around a pasted link parameter. */
export function linkValue(params, name) {
  return params.get(name)?.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "") ?? null;
}

/*____________________________________ CLIPBOARD ACCESS ____________________________________*/

const CLIPBOARD_TIMEOUT = 1000;

async function writeClipboard(text) {
  let timeout;
  try {
    await Promise.race([
      navigator.clipboard.writeText(text),
      new Promise((_, reject) => {
        timeout = setTimeout(() => reject(new Error("Clipboard timeout")), CLIPBOARD_TIMEOUT);
      }),
    ]);
  } finally {
    clearTimeout(timeout);
  }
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
    try {
      if (!document.execCommand("copy")) return false;
    } catch {
      return false;
    }
    output.hidden = true;
    trigger?.focus({ preventScroll: true });
    return true;
  }
}

/** Prefer the native share sheet, then offer clipboard or manual copying. */
export async function shareVisit({ title, text, url }, output, button) {
  output.hidden = true;
  button.disabled = true;
  try {
    if (navigator.share) {
      try {
        await navigator.share({ title, text, url });
        return "shared";
      } catch (error) {
        if (error.name === "AbortError") return "cancelled";
      }
    }
    return await copyText([text, url].filter(Boolean).join("\n"), output)
      ? "copied" : "manual";
  } finally {
    button.disabled = false;
  }
}
