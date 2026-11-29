/**
 * Strips characters that are invisible or reorder text in a way that lets
 * server-authored content spoof what the human sees.
 *
 * Covers C0/C1 control characters (including ANSI escapes), DEL, the Arabic
 * letter mark, the directional marks, the bidi embedding/override block, the
 * bidi isolates, and the Unicode tag block (U+E0000–U+E007F) — the same class
 * of characters the `ui/message` path rejects outright (`src/app-message.ts`);
 * here they are stripped instead, because a prompt's text is display-only.
 */
const CONTROL_AND_BIDI_PATTERN =
  /[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\u0080-\u009F\u061C\u200E\u200F\u202A-\u202E\u2066-\u2069\u{E0000}-\u{E007F}]/gu

export function stripControlAndBidiCharacters(text: string): string {
  return text.replace(CONTROL_AND_BIDI_PATTERN, '')
}
