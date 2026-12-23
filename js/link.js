/**
 * Value of a shared link's parameter, or null when absent. Drops the punctuation
 * and spaces that chat apps and people leave around a pasted link.
 */
export function linkValue(params, name) {
  return params.get(name)?.replace(/^[^a-z0-9]+|[^a-z0-9]+$/gi, "") ?? null;
}
