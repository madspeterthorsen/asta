import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";

test("long course button keeps its text inside on a compact screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.dog.name = "Prinsesse Mille Bella";
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  state.progress.selectedCourse = "young";
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/journey");
  const button = page.getByRole("button", { name: "Hverdagen med en voksen hund", exact: true }).last();
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeVisible();
  const enlarged = await button.evaluate(el => {
    for (const child of Array.from(el.querySelectorAll<HTMLElement>('[dir="auto"]'))) {
      child.style.fontSize = "24px";
    }
    return el.querySelectorAll('[dir="auto"]').length;
  });
  expect(enlarged).toBeGreaterThan(0);
  const overflow = await button.evaluate(el => {
    const box = el.getBoundingClientRect();
    return Array.from(el.querySelectorAll("*")).some(child => {
      const range = document.createRange();
      range.selectNodeContents(child);
      return Array.from(range.getClientRects()).some(r => r.left < box.left - 1 || r.right > box.right + 1);
    });
  });
  expect(overflow).toBe(false);
  await button.click();
  await expect(page.getByText("Hverdagen med en voksen hund", { exact: true }).first()).toBeVisible();
});

test("long dog name keeps the home action visible on a compact screen", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.dog.name = "Prinsesse Mille Bella af Søndergården";
  state.onboarding.completed = true;
  state.membership = { kind: "development_demo" };
  state.progress.selectedCourse = "puppy";
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/");
  await expect(page.getByText(new RegExp(`${state.dog.name}.*Alder ukendt`))).toBeVisible();
  const button = page.getByRole("button", { name: "Åbn næste lektion", exact: true });
  await expect(button).toBeInViewport({ ratio: 1 });
  await button.click();
  await expect(page.getByRole("button", { name: "Start øvelsen", exact: true })).toBeVisible();
});
