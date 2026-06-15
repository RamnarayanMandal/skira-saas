import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Robust copy to clipboard function with multiple fallbacks
 * @param text - The text to copy to clipboard
 * @param successMessage - Optional success message for toast
 * @param errorMessage - Optional error message for toast
 * @returns Promise<boolean> - True if copy was successful
 */
export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    // Try the modern clipboard API first
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text);
      return true;
    }

    // Fallback for older browsers or non-secure contexts
    const textArea = document.createElement('textarea');
    textArea.value = text;
    textArea.style.position = 'fixed';
    textArea.style.left = '-999999px';
    textArea.style.top = '-999999px';
    textArea.style.opacity = '0';
    document.body.appendChild(textArea);
    textArea.focus();
    textArea.select();

    try {
      const successful = document.execCommand('copy');
      if (successful) {
        return true;
      } else {
        throw new Error('Copy command failed');
      }
    } catch {
      // If all else fails, show the text in a prompt
      const userConfirmed = window.confirm(
        `Copy this text manually:\n\n${text}\n\nClick OK to copy, or Cancel to dismiss.`
      );
      if (userConfirmed) {
        // Try to copy again with a different approach
        try {
          await navigator.clipboard.writeText(text);
          return true;
        } catch {
          return false;
        }
      }
      return false;
    } finally {
      document.body.removeChild(textArea);
    }
  } catch (error) {
    console.error('Copy failed:', error);
    return false;
  }
}
