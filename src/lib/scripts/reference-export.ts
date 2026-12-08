import type { ScriptDetail } from "@/types/script";

const escapeHtml = (value: string): string => {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
};

const isExecutableUrl = (url: string): boolean => {
  try {
    const { protocol } = new URL(url);
    return protocol === "javascript:" || protocol === "vbscript:" || protocol === "data:";
  } catch {
    return false;
  }
};

export const downloadScriptReferencesHtml = ({ title, references }: Pick<ScriptDetail, "title" | "references">): boolean => {
  const html = references
    .map((reference) => {
      const url = reference.url.trim();
      const label = reference.text.trim() || url;

      if (!label) {
        return "";
      }

      const escapedLabel = escapeHtml(label);
      if (isExecutableUrl(url)) {
        return `<p>${escapedLabel}</p>`;
      }

      return `<p><a href="${escapeHtml(url)}" target="_blank">${escapedLabel}</a></p>`;
    })
    .filter(Boolean)
    .join("\n");

  if (!html) {
    return false;
  }

  const blob = new Blob(["\uFEFF", html], { type: "text/html;charset=utf-8" });
  const objectUrl = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = objectUrl;
  link.download = `${title.trim() || "script"}-references.html`;

  try {
    document.body.appendChild(link);
    link.click();
  } finally {
    link.remove();
    URL.revokeObjectURL(objectUrl);
  }

  return true;
};
