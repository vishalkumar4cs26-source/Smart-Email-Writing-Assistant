export interface CopyResult {
  ok: boolean;
  errorMessage?: string;
}

/**
 * Formats an email subject and body for clean pasting into any mail client.
 */
export function formatEmailForClipboard(subject: string, body: string): string {
  const cleanSubject = subject.trim();
  const cleanBody = body.trim();
  if (!cleanSubject) {
    return cleanBody;
  }
  return `Subject: ${cleanSubject}\n\n${cleanBody}`;
}

/**
 * Copies text to clipboard using the modern Clipboard API with a resilient
 * fallback textarea strategy so iframe/permission restrictions are handled gracefully.
 */
export async function copyTextToClipboard(text: string): Promise<CopyResult> {
  if (!text.trim()) {
    return {
      ok: false,
      errorMessage: 'There is no email content to copy yet.',
    };
  }

  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return { ok: true };
    }
  } catch {
    // Fall through to legacy textarea copy fallback
  }

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.top = '-9999px';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.focus();
    textarea.select();
    const succeeded = document.execCommand('copy');
    document.body.removeChild(textarea);

    if (succeeded) {
      return { ok: true };
    }
    return {
      ok: false,
      errorMessage:
        'Your browser blocked clipboard access. Please select the email text and press Ctrl+C or Cmd+C.',
    };
  } catch {
    return {
      ok: false,
      errorMessage:
        'Unable to copy automatically. Please highlight the email text and copy it manually.',
    };
  }
}
