// log-payload — the LogRow payload clamp: pure functions over the served
// string, decided from the payload itself, never a DOM measurement —
// the same payload clamps the same way at every width. The clamp is a
// strict prefix; a payload equal to its clamp renders as served.

export const LOG_PAYLOAD_MAX_LINES = 3;
export const LOG_PAYLOAD_MAX_CHARS = 300;

export function clampLogPayload(text: string): string {
  const body = text.endsWith("\n") ? text.slice(0, -1) : text;
  let head = body.split("\n").slice(0, LOG_PAYLOAD_MAX_LINES).join("\n");
  if (head.length > LOG_PAYLOAD_MAX_CHARS) {
    head = head.slice(0, LOG_PAYLOAD_MAX_CHARS);
  }
  return head === body ? text : head;
}

export function logPayloadOverflows(text: string): boolean {
  return clampLogPayload(text) !== text;
}
