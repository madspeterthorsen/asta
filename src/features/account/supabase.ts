import { readData, type Data } from "../astal/model";

export type CloudRecord = { id: string; revision: number; data: Data };
export type Version = { id: string | null; revision: number };
export interface Account {
  family?: (op: string, args: Record<string, unknown>) => Promise<unknown>;
  readonly userId: string;
  readonly email: string;
  readonly namespace: string;
  readonly chat?: import("../chat/transport").ChatTarget;
  load(): Promise<CloudRecord | null>;
  save(
    version: Version,
    data: Data,
  ): Promise<Pick<CloudRecord, "id" | "revision">>;
  signOut(): Promise<void>;
}
export class RevisionConflict extends Error {}
export class Reauthenticate extends Error {}
type Session = {
  access_token: string;
  refresh_token: string;
  expires_in: number;
  user: { id: string; email: string; email_confirmed_at?: string };
};
type Settings = {
  url: string;
  key: string;
  redirect?: string;
  requireVerified?: boolean;
  persist?: (refresh: string | null) => Promise<void>;
};
export const configuration = (): Settings | null => {
  const url = process.env.EXPO_PUBLIC_SUPABASE_URL?.trim().replace(/\/+$/, "");
  const key = process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim();
  // Build-time public settings only. Never accept service-role / secret keys.
  if (
    !url ||
    !/^https:\/\/[a-z\d-]+\.supabase\.co$/.test(url) ||
    !key?.startsWith("sb_publishable_")
  )
    return null;
  return { url, key };
};
function validSession(s: Session) {
  if (
    !s?.user?.id ||
    !s.user.email ||
    !s.access_token ||
    !s.refresh_token ||
    !(s.expires_in > 0)
  )
    throw new Reauthenticate("Log ind igen for at fortsætte.");
  return s;
}
function versionOf(r: CloudRecord) {
  if (
    typeof r?.id !== "string" ||
    !r.id ||
    !Number.isSafeInteger(r.revision) ||
    r.revision < 1
  )
    throw Error("Ukendt svar fra databasen.");
  return { id: r.id, revision: r.revision };
}
// Native sessions persist only the rotating refresh token in Keychain.
export function supabase(settings: Settings, send: typeof fetch = fetch) {
  async function request(path: string, body?: object, token?: string) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 12000);
    try {
      const response = await send(settings.url + path, {
        method: body ? "POST" : "GET",
        headers: {
          apikey: settings.key,
          Accept: "application/json",
          ...(body ? { "Content-Type": "application/json" } : {}),
          ...(token ? { Authorization: "Bearer " + token } : {}),
        },
        signal: controller.signal,
        body: body ? JSON.stringify(body) : undefined,
      });
      const text = await response.text();
      const result = text ? JSON.parse(text) : null;
      if (response.ok) return result;
      if (
        response.status === 409 &&
        result?.message === "asta_revision_conflict"
      )
        throw new RevisionConflict();
      if (response.status === 429)
        throw Error(
          "Der er lidt for mange forsøg. Vent et øjeblik og prøv igen.",
        );
      if (
        path.includes("grant_type=refresh_token") ||
        (token && response.status === 401)
      )
        throw new Reauthenticate(
          "Log ind igen. Din lokale træning er bevaret.",
        );
      if (path.startsWith("/rest/"))
        throw Error("Kunne ikke åbne Astas database. Prøv igen senere.");
      if (
        result?.error_code === "email_address_not_authorized" ||
        result?.code === "email_address_not_authorized"
      )
        throw Error(
          settings.requireVerified
            ? "Mailtjenesten kan endnu kun sende til Astas testhold. Dine svar er gemt på enheden."
            : "Denne testversion kan kun sende mail til projektets testhold. Du kan fortsætte som gæst.",
        );
      if (
        result?.error_code === "email_not_confirmed" ||
        result?.code === "email_not_confirmed"
      )
        throw Error("Bekræft din mailadresse, før du logger ind.");
      if (path.includes("signup"))
        throw Error(
          "Kunne ikke oprette kontoen. Tjek mailadressen og vælg en stærkere adgangskode, eller prøv at logge ind.",
        );
      throw Error("Tjek din mailadresse og adgangskode, og prøv igen.");
    } catch (error) {
      if (
        error instanceof TypeError ||
        error instanceof SyntaxError ||
        controller.signal.aborted
      )
        throw Error("Ingen forbindelse til Asta. Prøv igen om lidt.");
      throw error;
    } finally {
      clearTimeout(timer);
    }
  }
  async function authenticate(
    mode: "signup" | "login",
    mail: string,
    password: string,
    challenge?: string,
  ): Promise<Account | null> {
    const email = mail.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || !password)
      throw Error("Skriv en gyldig mailadresse og adgangskode.");
    if (mode === "signup" && password.length < 8)
      throw Error("Vælg en adgangskode på mindst 8 tegn.");
    const answer = await request(
      mode === "signup"
        ? "/auth/v1/signup" + redirect
        : "/auth/v1/token?grant_type=password",
      {
        email,
        password,
        ...(mode === "signup" && challenge
          ? { code_challenge: challenge, code_challenge_method: "s256" }
          : {}),
      },
    );
    if (mode === "signup" && !answer?.access_token && answer?.id) return null;
    return fromSession(answer);
  }
  const redirect = settings.redirect
    ? "?redirect_to=" + encodeURIComponent(settings.redirect)
    : "";
  async function resend(email: string) {
    await request("/auth/v1/resend" + redirect, {
      type: "signup",
      email: email.trim(),
    });
  }
  async function exchange(code: string, verifier: string) {
    if (!code || !verifier)
      throw Error("Åbn bekræftelsesmailen på denne iPhone, eller log ind.");
    return fromSession(
      await request("/auth/v1/token?grant_type=pkce", {
        auth_code: code,
        code_verifier: verifier,
      }),
    );
  }
  async function resume(refresh_token: string) {
    return fromSession(
      await request("/auth/v1/token?grant_type=refresh_token", {
        refresh_token,
      }),
    );
  }
  async function fromSession(answer: Session): Promise<Account> {
    let session = validSession(answer);
    if (settings.requireVerified && !session.user.email_confirmed_at)
      throw Error("Bekræft din mailadresse, før du logger ind.");
    await settings.persist?.(session.refresh_token);
    const userId = session.user.id;
    let deadline = Date.now() + (session.expires_in - 60) * 1000;
    let refresh: Promise<void> | undefined;
    let closed = false;
    async function token() {
      if (closed) throw new Reauthenticate();
      if (Date.now() >= deadline) {
        refresh ??= request("/auth/v1/token?grant_type=refresh_token", {
          refresh_token: session.refresh_token,
        })
          .then(async (json) => {
            const renewed = validSession(json);
            if (renewed.user.id !== userId || closed)
              throw new Reauthenticate();
            deadline = Date.now() + (renewed.expires_in - 60) * 1000;
            if (settings.requireVerified && !renewed.user.email_confirmed_at)
              throw new Reauthenticate();
            await settings.persist?.(renewed.refresh_token);
            if (closed) throw new Reauthenticate();
            session = renewed;
          })
          .finally(() => {
            refresh = undefined;
          });
        await refresh;
      }
      if (closed) throw new Reauthenticate();
      return session.access_token;
    }
    return {
      userId,
      family: async (op, args) =>
        request("/rest/v1/rpc/asta_family", { op, args }, await token()),
      email: session.user.email,
      namespace: settings.url.split("/")[2] + "." + userId,
      chat: {
        url: settings.url + "/functions/v1/asta-chat",
        local: false,
        auth: async () => ({
          Authorization: "Bearer " + (await token()),
          apikey: settings.key,
        }),
      },
      async load() {
        const rows = await request(
          "/rest/v1/asta_dogs?select=id,revision,data&owner_id=eq." +
            encodeURIComponent(userId),
          undefined,
          await token(),
        );
        if (!Array.isArray(rows) || rows.length > 1)
          throw Error("Tjek forbindelsen til din hundeprofil.");
        if (!rows.length) return null;
        return { ...versionOf(rows[0]), data: readData(rows[0].data) };
      },
      async save(version, data) {
        const row = await request(
          "/rest/v1/rpc/asta_save",
          {
            p_dog_id: version.id,
            p_revision: version.revision,
            p_data: readData(data),
          },
          await token(),
        );
        const next = versionOf(row);
        if (
          (version.id && next.id !== version.id) ||
          next.revision !== version.revision + 1
        )
          throw Error("Databasen svarede med en anden version.");
        return next;
      },
      async signOut() {
        closed = true;
        await settings.persist?.(null);
        await request("/auth/v1/logout?scope=local", {}, session.access_token);
      },
    };
  }
  return { authenticate, resend, resume, exchange };
}
