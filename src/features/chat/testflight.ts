import type { ChatTarget } from "./transport";
export function pairing(link: string) {
  const m = /^asta:\/\/chat-test\/([0-9.]+)\/([A-Za-z0-9_-]{24})$/.exec(link);
  if (!m) return null;
  const ip = m[1],
    parts = ip.split(".");
  if (
    parts.length !== 4 ||
    parts.some((n) => String(Number(n)) !== n || Number(n) > 255)
  )
    return null;
  if (!/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(ip)) return null;
  const target: ChatTarget = {
    url: "http://" + ip + ":8096/chat",
    local: true,
    auth: async () => ({ "X-Asta-Test": m[2] }),
  };
  return { ip, target };
}
let current: ChatTarget | null = null;
const listeners = new Set<() => void>();
export const getPair = () => current;
export function observePair(cb: () => void) {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}
export function setPair(next: ChatTarget | null) {
  current = next;
  listeners.forEach((cb) => cb());
}
