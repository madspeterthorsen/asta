import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { items } from "../../src/content";

test("warm coach preserves search and links to full results without implying a live chat", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState(); state.onboarding.completed = true;
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/");
  await page.getByRole("tab", { name: "Min coach", exact: true }).click();
  const search = page.getByRole("textbox", { name: "Søg efter et emne", exact: true });
  await expect(search).toBeInViewport({ ratio: 1 });
  await page.getByRole("button", { name: "Alene hjemme", exact: true }).click();
  await expect(search).toHaveValue("Alene hjemme");
  const alone = page.getByRole("button", { name: items.alone.title, exact: true });
  await expect(alone).toBeInViewport();
  await alone.click();
  await expect(page).toHaveURL(/content\/alone.*design=warm/);
  await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  await expect(search).toHaveValue("Alene hjemme");
  await page.reload();
  await expect(search).toHaveValue("Alene hjemme");
  await page.getByRole("button", { name: "Ryd søgning", exact: true }).click();
  await search.pressSequentially("ro", { delay: 20 });
  await page.getByRole("button", { name: "Se alle resultater", exact: true }).click();
  await expect(page).toHaveURL(/library.*query=ro/);
  await expect(page.getByRole("textbox", { name: "Søg i biblioteket", exact: true })).toHaveValue("ro");
  await page.goto("/coach?query=xyzxyz");
  await expect(page.getByText(/Ingen match/)).toBeVisible();
  await expect(page.getByText("Personlig chat kommer senere", { exact: true })).toBeVisible();
});
