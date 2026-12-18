// The gate handles the PKCE callback using Linking. Never put auth codes in navigation state.
export function redirectSystemPath({
  path,
}: {
  path: string;
  initial: boolean;
}) {
  if (path.startsWith("asta://chat-test/")) return "/";
  return /^asta:\/\/bekraeftet(?:[/?#]|$)/.test(path) ? "/" : path;
}
