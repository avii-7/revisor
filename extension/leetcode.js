export function getLeetCodeProblemUrl(tabUrl) {
  if (!tabUrl) return null;

  const url = new URL(tabUrl);
  if (url.origin !== "https://leetcode.com" && url.origin !== "https://www.leetcode.com") {
    return null;
  }

  const slug = url.pathname.match(/^\/problems\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/|$)/)?.[1];
  if (!slug) return null;

  return `https://leetcode.com/problems/${slug}/`;
}
