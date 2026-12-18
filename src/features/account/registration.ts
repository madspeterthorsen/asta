import { readData, type Data } from "../astal/model";
import type { Account } from "./supabase";
export const callback = "asta://bekraeftet";
export type Pending = { data: Data; email: string };
export function normalizeMail(mail: string) {
  return mail.trim().toLowerCase();
}
export function readPending(raw: string | null): Pending | null {
  if (!raw) return null;
  const v = JSON.parse(raw);
  if (typeof v?.email !== "string")
    throw Error("Kunne ikke åbne dine midlertidige svar.");
  return { data: readData(v.data), email: v.email };
}
export function callbackCode(url: string | null) {
  if (!url || !/^asta:\/\/bekraeftet\/?\?/.test(url)) return null;
  const code = new URLSearchParams(url.split("?")[1].split("#")[0]).get("code");
  return code && /^[a-zA-Z0-9._~-]{6,512}$/.test(code) ? code : null;
}
export async function attachPending(account: Account, pending: Pending | null) {
  if (
    !pending?.email ||
    normalizeMail(account.email) !== normalizeMail(pending.email)
  )
    return "unrelated";
  const saved = await account.load();
  if (saved) return "existing";
  await account.save({ id: null, revision: 0 }, pending.data);
  return "created";
}
