import { test, expect } from "@playwright/test";
import { initialState } from "../../src/state/storage";
import { items, courses } from "../../src/content";

test("warm course switch preserves the paused exercise and completed content", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "adult";
  state.progress.completed = ["routine"];
  state.progress.current = { id: "name", step: 1 };
  await page.addInitScript(s => {
    if (!localStorage.getItem("asta.local.v1")) localStorage.setItem("asta.local.v1", JSON.stringify(s));
  }, state);
  await page.goto("/journey");
  const picker = page.getByRole("button", { name: /^Skift forløb:/ });
  await expect(picker).toHaveAttribute("aria-expanded", "false");
  const adult = page.getByRole("button", { name: courses.find(c => c.id === "adult")!.title, exact: true });
  await expect(picker).toContainText("Hverdagen med en voksen hund");
  await expect(page.getByText(/Gemt fra Hvalpens hverdag/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Genoptag øvelsen", exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("progressbar", { name: "Forløbets fremgang" })).toHaveAttribute("aria-valuenow", "33");
  await picker.click();
  await expect(adult).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Hvalpens hverdag", exact: true }).click();
  await page.reload();
  await expect(picker).toContainText("Hvalpens hverdag");
  await expect(picker).toHaveAttribute("aria-expanded", "false");
  let saved = await page.evaluate(() => JSON.parse(localStorage.getItem("asta.local.v1")!));
  expect(saved.progress.completed).toEqual(["routine"]);
  expect(saved.progress.current).toEqual({ id: "name", step: 1 });
  const resume = page.getByRole("button", { name: "Genoptag øvelsen", exact: true });
  await expect(resume).toBeInViewport({ ratio: 1 });
  await resume.click();
  await expect(page).toHaveURL(/content\/name.*design=warm/);
  await expect(page.getByText(items.name.steps[1], { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Pause og tilbage", exact: true }).click();
  await expect(page).toHaveURL(/journey/);
});

test("warm journey opens next unfinished item directly", async ({ page }) => {
  const errors: string[] = [];
  page.on("console", message => { if (message.type() === "error") errors.push(message.text()); });
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy";
  state.progress.completed = ["name"];
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/journey");
  const next = page.getByRole("button", { name: `Næste lektion: ${items.settle.title}`, exact: true });
  await expect(next).toBeInViewport({ ratio: 1 });
  await next.click();
  await expect(page).toHaveURL(/content\/settle.*design=warm/);
  await expect(page.getByRole("button", { name: "Start øvelsen", exact: true })).toBeVisible();
  expect(errors).toEqual([]);
});

test("compact journey exposes the path and chapter navigation remains available", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  const state = initialState();
  state.onboarding.completed = true;
  state.progress.selectedCourse = "puppy";
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/journey");
  const firstStation = page.getByRole("button", { name: `${items.name.title}, næste lektion`, exact: true });
  await expect(firstStation).toBeInViewport({ ratio: 1 });
  await firstStation.click();
  await expect(page).toHaveURL(/content\/name.*design=warm/);
  await page.getByRole("button", { name: "Tilbage", exact: true }).click();
  const chapters = page.getByRole("button", { name: "Vis kapitelgenveje", exact: true });
  await expect(chapters).toHaveAttribute("aria-expanded", "false");
  await chapters.click();
  const chapter = courses.find(c => c.id === "puppy")!.chapters[1];
  await page.getByRole("button", { name: `Kapitel 2: ${chapter.title}`, exact: true }).click();
  await expect(page.getByRole("heading", { name: chapter.title, exact: true })).toBeInViewport({ ratio: 1 });
  await expect(page.getByRole("button", { name: "Dagens aktiviteter, åbn ugeoversigt", exact: true })).toBeInViewport({ ratio: 1 });
});

test("journey distinguishes read articles from completed exercises", async ({ page }) => {
  const state = initialState(); state.onboarding.completed = true;
  state.progress.selectedCourse = "adult";
  state.progress.completed = ["routine", "adult-mat"];
  await page.addInitScript(s => localStorage.setItem("asta.local.v1", JSON.stringify(s)), state);
  await page.goto("/journey");
  const article = page.getByRole("button", { name: `${items.routine.title}, læst`, exact: true });
  const exercise = page.getByRole("button", { name: `${items["adult-mat"].title}, gennemført`, exact: true });
  await expect(article).toContainText("Artikel · 1 min · Læst");
  await expect(exercise).toContainText("Øvelse · 3 min · Gennemført");
});
