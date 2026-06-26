export async function copyToClipboard(text: string) {
  if (!text) return false;

  if (
    typeof window !== "undefined" &&
    window.isSecureContext &&
    navigator.clipboard?.writeText
  ) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to the textarea fallback below.
    }
  }

  if (typeof document !== "undefined") {
    const textarea = document.createElement("textarea");
    textarea.value = text;
    textarea.setAttribute("readonly", "true");
    textarea.style.position = "fixed";
    textarea.style.left = "-9999px";
    textarea.style.top = "0";
    textarea.style.opacity = "0";

    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    textarea.setSelectionRange(0, text.length);

    try {
      const copied = document.execCommand("copy");
      if (copied) return true;
    } catch {
      // Some mobile browsers block programmatic copy on insecure origins.
    } finally {
      document.body.removeChild(textarea);
    }
  }

  if (typeof window !== "undefined") {
    window.prompt("Copie o texto abaixo:", text);
  }

  return false;
}
