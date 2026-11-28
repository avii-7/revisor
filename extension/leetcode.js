export function getLeetCodeProblem(tab) {
  if (!tab?.url) return null;

  const url = new URL(tab.url);
  if (url.origin !== "https://leetcode.com" && url.origin !== "https://www.leetcode.com") {
    return null;
  }

  const slug = url.pathname.match(/^\/problems\/([a-z0-9]+(?:-[a-z0-9]+)*)(?:\/|$)/)?.[1];
  if (!slug) return null;

  const pageTitle = tab.title?.match(/^(?:\d+\.\s+)?(.+?)\s+[-–—]\s+LeetCode\s*$/i)?.[1]?.trim();
  const genericTitle = /^(?:description|editorial|solutions?|submissions?|discuss|problems?)$/i;
  const fallbackTitle = slug.split("-").map((word) => word[0].toUpperCase() + word.slice(1)).join(" ");

  return {
    title: pageTitle && !genericTitle.test(pageTitle) ? pageTitle : fallbackTitle,
    url: `https://leetcode.com/problems/${slug}/`,
  };
}
