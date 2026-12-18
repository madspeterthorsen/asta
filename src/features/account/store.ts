import {
  KEY,
  initial,
  fromEarlierApp,
  fromPrototype,
  readData,
  type Data,
} from "../astal/model";
import { decodeState, STORAGE_KEY } from "../../state/storage";
import {
  Reauthenticate,
  RevisionConflict,
  type Account,
  type CloudRecord,
  type Version,
} from "./supabase";

export interface Storage {
  getItem(key: string): Promise<string | null>;
  setItem(key: string, value: string): Promise<void>;
}
type RecordState = Version & { data: Data; dirty: boolean };
export const guestKey = "asta.v2.guest";
const clean = (cloud: CloudRecord): RecordState => ({ ...cloud, dirty: false });
export function errorText(error: unknown) {
  return error instanceof Error && error.message
    ? error.message
    : "Noget gik galt. Prøv igen.";
}
function readRecord(raw: string): RecordState {
  const r = JSON.parse(raw);
  if (
    !r ||
    !Number.isSafeInteger(r.revision) ||
    r.revision < 0 ||
    (r.revision > 0 ? typeof r.id !== "string" : r.id !== null) ||
    typeof r.dirty !== "boolean"
  )
    throw Error("Ukendt lokal version. Dine data er bevaret.");
  return {
    data: readData(r.data),
    revision: r.revision,
    dirty: r.dirty,
    id: r.id,
  };
}
// PostgreSQL jsonb can reorder keys. An identical snapshot after a lost response is already saved.
function canonical(x: unknown): string {
  if (Array.isArray(x)) return "[" + x.map(canonical).join(",") + "]";
  if (x && typeof x === "object")
    return (
      "{" +
      Object.entries(x)
        .sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0))
        .map(([k, v]) => JSON.stringify(k) + ":" + canonical(v))
        .join(",") +
      "}"
    );
  return JSON.stringify(x);
}
export async function guestOptions(storage: Storage): Promise<Data[]> {
  const current = await storage.getItem(guestKey);
  if (current) return [readRecord(current).data];
  const [prototype, previous] = await Promise.all([
    storage.getItem(KEY),
    storage.getItem(STORAGE_KEY),
  ]);
  const options: Data[] = [];
  if (prototype) options.push(fromPrototype(prototype));
  if (previous) {
    const old = decodeState(previous);
    if (
      old.dog.name.trim() &&
      (old.onboarding.completed || old.onboarding.step >= 2)
    )
      options.push(fromEarlierApp(old));
  }
  // Never merge or erase legacy profiles, even if the dogs happen to have the same name.
  return options;
}
type State = {
  ready: boolean;
  current: RecordState | null;
  syncing: boolean;
  conflict: CloudRecord | null;
  localError: string;
  cloudError: string;
  expired: boolean;
};
export class PuppyStore {
  private readonly key: string;
  private state: State = {
    ready: false,
    current: null,
    syncing: false,
    conflict: null,
    localError: "",
    cloudError: "",
    expired: false,
  };
  private listeners = new Set<() => void>();
  private queue: Promise<unknown> = Promise.resolve();
  private active: Promise<void> | null = null;
  private closed = false;
  constructor(
    private storage: Storage,
    readonly account: Account | null,
  ) {
    this.key = account ? "asta.v2.account." + account.namespace : guestKey;
  }
  snapshot = () => this.state;
  subscribe = (fn: () => void) => {
    this.listeners.add(fn);
    return () => {
      this.listeners.delete(fn);
    };
  };
  private show(patch: Partial<State>) {
    if (this.closed) return;
    this.state = { ...this.state, ...patch };
    this.listeners.forEach((fn) => fn());
  }
  private serialize<T>(fn: () => Promise<T>) {
    const task = this.queue.then(fn);
    this.queue = task.catch(() => {});
    return task;
  }
  private async commit(next: RecordState) {
    if (this.closed) throw Error("Sessionen er lukket.");
    readData(next.data);
    try {
      await this.storage.setItem(this.key, JSON.stringify(next));
    } catch {
      throw Error("Kunne ikke gemme på telefonen. Tjek pladsen og prøv igen.");
    }
    this.show({ current: next, localError: "", ready: true });
  }
  async open() {
    try {
      const raw = await this.storage.getItem(this.key);
      const current = raw ? readRecord(raw) : null;
      if (this.closed) return;
      this.show({ current, ready: !!current || !this.account, localError: "" });
      if (this.account) await this.sync(true);
    } catch (e) {
      this.show({ localError: errorText(e) });
    }
  }
  create = async (data: Data) => {
    if (!this.state.ready || this.state.current || this.closed) return false;
    return this.write(() => data, true);
  };
  update = (fn: (d: Data) => Data) => this.write(fn, false);
  private async write(fn: (d: Data) => Data, create: boolean) {
    try {
      const result = await this.serialize(async () => {
        const old = this.state.current;
        if (this.closed || !this.state.ready || !!old === create) return false;
        const data = fn(old?.data ?? initial());
        if (data === old?.data) return true;
        await this.commit({
          revision: old?.revision ?? 0,
          id: old?.id ?? null,
          data,
          dirty: !!this.account,
        });
        return true;
      });
      if (result && this.account) void this.sync();
      return result;
    } catch (e) {
      this.show({ localError: errorText(e) });
      return false;
    }
  }
  private async reconcile(remote: CloudRecord | null) {
    await this.serialize(async () => {
      if (this.closed) return;
      const local = this.state.current;
      if (!remote) {
        if (local?.id)
          throw Error(
            "Profilen findes ikke længere på kontoen. Din lokale kopi er bevaret.",
          );
        this.show({ ready: true });
        return;
      }
      if (!local) {
        await this.commit(clean(remote));
        return;
      }
      if (remote.id !== local.id || remote.revision !== local.revision) {
        if (canonical(remote.data) === canonical(local.data)) {
          await this.commit(clean(remote));
          return;
        }
        if (local.dirty || local.id !== remote.id) {
          this.show({ conflict: remote });
          return;
        }
        if (remote.revision > local.revision) await this.commit(clean(remote));
      }
    });
  }
  private async sendChanges(account: Account) {
    while (!this.closed && !this.state.conflict) {
      const sent = this.state.current;
      if (!sent?.dirty) return;
      try {
        const version = await account.save(
          { id: sent.id, revision: sent.revision },
          sent.data,
        );
        await this.serialize(async () => {
          const now = this.state.current;
          if (!now || this.closed) return;
          // Changes during a request stay queued, but now build on the acknowledged revision.
          await this.commit({ ...now, ...version, dirty: now !== sent });
        });
      } catch (e) {
        if (!(e instanceof RevisionConflict)) throw e;
        const latest = await account.load();
        if (!latest) throw Error("Kunne ikke finde den nye version.");
        await this.reconcile(latest);
        if (!this.state.conflict && this.state.current?.dirty)
          throw Error("Prøv at synkronisere igen.");
        return;
      }
    }
  }
  sync = (readFirst = false): Promise<void> => {
    if (this.active) return this.active;
    const account = this.account;
    if (!account || this.closed || this.state.conflict || this.state.expired)
      return Promise.resolve();
    const needsRead =
      readFirst ||
      !this.state.ready ||
      !this.state.current?.dirty ||
      !!this.state.cloudError;
    this.show({ syncing: true, cloudError: "" });
    this.active = (async () => {
      try {
        if (needsRead) await this.reconcile(await account.load());
        await this.sendChanges(account);
      } catch (e) {
        this.show({
          cloudError: errorText(e),
          expired: e instanceof Reauthenticate,
        });
      } finally {
        this.active = null;
        this.show({ syncing: false });
      }
    })();
    return this.active;
  };
  async resolve(keep: "local" | "remote") {
    const remote = this.state.conflict;
    if (!remote) return;
    try {
      await this.serialize(async () => {
        const local = this.state.current;
        if (this.closed || !local || this.state.conflict !== remote) return;
        if (keep === "local" && remote.id !== local.id)
          throw Error("To forskellige hunde kan ikke overskrive hinanden.");
        const backup = keep === "remote" ? local : clean(remote);
        await this.storage.setItem(
          this.key + ".backup." + Date.now(),
          JSON.stringify(backup),
        );
        await this.commit(
          keep === "remote"
            ? clean(remote)
            : { ...local, revision: remote.revision, dirty: true },
        );
        this.show({ conflict: null, cloudError: "" });
      });
      if (keep === "local") await this.sync();
    } catch (e) {
      this.show({ localError: errorText(e) });
    }
  }
  close() {
    this.closed = true;
    this.listeners.clear();
  }
}
