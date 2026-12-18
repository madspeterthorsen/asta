import { test, expect } from "@playwright/test";
import { resolve, sep } from "node:path";
import { localDate } from "../../src/domain/rules";
// Can run against Expo or an offline Expo web export without a development server.
test.beforeEach(async ({ page }) => {
  const folder = process.env.ASTA_WEB_EXPORT;
  if (!folder) return;
  const root = resolve(folder);
  await page.route("http://localhost:8081/**", async (route) => {
    const path = decodeURIComponent(new URL(route.request().url()).pathname);
    const target = resolve(root, "." + (path === "/" ? "/index.html" : path));
    if (!target.startsWith(root + sep)) return route.abort();
    await route.fulfill({ path: target }).catch(() => route.abort());
  });
});
test("ny hvalp, træning, gemt feedback og genstart", async ({ page }) => {
  const errors: string[] = [];
  page.on("pageerror", (err) => errors.push(err.message));
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Kom i gang").click();
  await page.getByLabel("Hvalpens navn").fill("Luna");
  await page.getByLabel("Dit fornavn").fill("Liv");
  await button("Vælg alder").click();
  const dob = new Date();
  dob.setDate(dob.getDate() - 70);
  await button(localDate(dob)).click();
  await button("Vælg hjemkomst").click();
  await button(localDate(new Date())).click();
  await button("Lidt om jeres hverdag").click();
  await page.getByLabel("Race eller blanding").fill("Maltipoo");
  await button("Hun").click();
  await button("Alene hjemme").click();
  await button("Ingen have").click();
  await button("Se jeres plan").click();
  await expect(page.getByText("Første dag hjemme")).toBeVisible();
  await button("Åbn At være alene").click();
  await page.getByRole("button", { name: /Start øvelse/ }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: /Næste trin/ }).click();
  await page.getByRole("button", { name: /Afslut øvelse/ }).click();
  await page.getByText("Svært", { exact: true }).click();
  await page.getByRole("button", { name: /Gem og se min rejse/ }).click();
  await expect(
    page.getByText("Vi tager et mindre skridt næste gang."),
  ).toBeVisible();
  await page.reload();
  await button("Åbn At være alene").click();
  await expect(
    page.getByText("Et mindre skridt i dag", { exact: true }),
  ).toBeVisible();
  await page.reload();
  await page.getByRole("tab", { name: "Profil" }).click();
  await expect(page.getByText("Ingen have", { exact: true })).toBeVisible();
  await expect(page.getByText("Maltipoo", { exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("Spørg Asta · gæst, frit spørgsmål, kilde, øvelse og næste forsøg", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  const contacted: string[] = [];
  page.on("request", (r) => {
    if (/api\.openai\.com|functions\/v1\/asta-chat|:8787\/chat/.test(r.url()))
      contacted.push("attempt");
  });
  await page.goto("/");
  const button = (name: string) =>
    page.getByRole("button", { name, exact: true });
  await button("Kom i gang").click();
  await page.getByLabel("Hvalpens navn").fill("Luna");
  await page.getByLabel("Dit fornavn").fill("Liv");
  await button("Vælg alder").click();
  const dob = new Date();
  dob.setDate(dob.getDate() - 70);
  await button(localDate(dob)).click();
  await button("Vælg hjemkomst").click();
  await button(localDate(new Date())).click();
  await button("Lidt om jeres hverdag").click();
  await button("Hun").click();
  await button("Alene hjemme").click();
  await button("Ingen have").click();
  await button("Se jeres plan").click();
  await button("Spørg Asta").click();
  await page.getByLabel("Skriv til Asta").fill("Hun gør det stadig.");
  await button("Send besked").click();
  await button("Hun piver, når jeg går").click();
  await button("Læs rådet Tryghed før tid alene").click();
  await expect(
    page.getByText("Gå kun et lille skridt", { exact: true }),
  ).toBeVisible();
  await button("Tilbage til svaret").click();
  await page.getByRole("button", { name: /Start øvelse/ }).click();
  for (let i = 0; i < 3; i++)
    await page.getByRole("button", { name: /Næste trin/ }).click();
  await page.getByRole("button", { name: /Afslut øvelse/ }).click();
  await page.getByText("Svært", { exact: true }).click();
  await page
    .getByRole("button", { name: /Gem og gå tilbage til chatten/ })
    .click();
  await expect(page.getByText(/Gemt · Start i det små · Svært/)).toBeVisible();
  await button("Ny chat").click();
  await button("Hun piver stadig, når jeg går.").click();
  await button("Prøv første trin").click();
  await expect(page.getByText(/TRIN 1 AF 1/)).toBeVisible();
  expect(contacted).toEqual([]);
  expect(errors).toEqual([]);
});
