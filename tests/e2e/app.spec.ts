import { test, expect } from "@playwright/test";
test("onboarding, exercise, restart, tabs, search and compact layout", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") errors.push(message.text());
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Kom i gang" }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByLabel("Hundens navn", { exact: true }).fill("Luna");
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.reload();
  await expect(page.getByText("En ny begyndelse?")).toBeVisible();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("radio", { name: "0–4 måneder", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("radio", { name: "Maltipoo", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("checkbox", { name: "Katte", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await page.getByRole("button", { name: "Fortsæt", exact: true }).click();
  await expect(page.getByText("Udvalgt til Luna")).toBeVisible();
  await page.getByRole("button", { name: "Se medlemskab" }).click();
  await page.getByRole("button", { name: "Prøv demoen" }).click();
  await expect(
    page.getByRole("button", { name: "Åbn næste lektion", exact: true }),
  ).toBeVisible();
  await page.screenshot({ path: "test-results/home-390.png", fullPage: true });
  await page
    .getByRole("button", { name: "Åbn Min rejse", exact: true })
    .click();
  await expect(page).toHaveURL(/\/journey$/);
  await expect(
    page.getByRole("heading", { name: "En god forbindelse", exact: true }),
  ).toBeVisible();
  await page.screenshot({
    path: "test-results/journey-390.png",
    fullPage: true,
  });
  await page
    .getByRole("button", {
      name: "Et navn, der betyder noget godt, næste lektion",
    })
    .click();
  await page.getByRole("button", { name: "Start øvelsen" }).click();
  await page.getByRole("button", { name: "Næste trin" }).click();
  await page.reload();
  await expect(page.getByText("Trin 2 af 4", { exact: true })).toBeVisible();
  await page
    .getByRole("button", { name: "Pause og tilbage", exact: true })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await expect(
    page.getByRole("button", { name: "Genoptag øvelsen", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Åbn Min rejse", exact: true })
    .click();
  await expect(
    page.getByText("Trin 2 af 4 · Jeres plads er gemt"),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Genoptag øvelsen", exact: true })
    .click();
  await expect(page.getByText("Trin 2 af 4", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Næste trin" }).click();
  await page.getByRole("button", { name: "Næste trin" }).click();
  await page.getByRole("button", { name: "Afslut", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: /Godt klaret/ }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Tilbage til Hjem", exact: true })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await page
    .getByRole("button", { name: "Åbn Min rejse", exact: true })
    .click();
  await expect(
    page
      .getByRole("button", {
        name: "Dagens aktiviteter, åbn ugeoversigt",
        exact: true,
      })
      .getByText("Dagens aktiviteter 1/3"),
  ).toBeVisible();
  await page.reload();
  await expect(
    page
      .getByRole("button", {
        name: "Dagens aktiviteter, åbn ugeoversigt",
        exact: true,
      })
      .getByText("Dagens aktiviteter 1/3"),
  ).toBeVisible();
  await page.goto("/library");
  await page.getByLabel("Søg i biblioteket").fill("første nat");
  await expect(
    page.getByRole("button", { name: "En tryg første nat" }),
  ).toBeVisible();
  await page.getByLabel("Søg i biblioteket").fill("zzzz");
  await expect(
    page.getByRole("heading", { name: "Ingen resultater", exact: true }),
  ).toBeVisible();
  await page.goto("/wellbeing");
  await expect(page.getByText("Mad og trivsel", { exact: true })).toBeVisible();
  await page.goto("/coach");
  await expect(page.getByText("Personlig chat kommer senere")).toBeVisible();
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/journey");
  await page.screenshot({
    path: "test-results/journey-320.png",
    fullPage: true,
  });
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBe(true);
  await page
    .getByRole("button", { name: "En hånd, man kan sige nej til, øvelse" })
    .scrollIntoViewIfNeeded();
  await expect
    .poll(() =>
      page
        .getByRole("button", { name: "En hånd, man kan sige nej til, øvelse" })
        .evaluate((el) => {
          let opacity = 1;
          let node: Element | null = el;
          while (node) {
            opacity *= Number(getComputedStyle(node).opacity);
            node = node.parentElement;
          }
          return opacity;
        }),
    )
    .toBe(1);
  await page.screenshot({ path: "test-results/path-bottom-320.png" });
  const last = await page
    .getByRole("button", { name: "En hånd, man kan sige nej til, øvelse" })
    .boundingBox();
  const daily = await page
    .getByRole("button", { name: "Dagens aktiviteter, åbn ugeoversigt" })
    .boundingBox();
  expect(last!.y + last!.height).toBeLessThanOrEqual(daily!.y);
  await page.setViewportSize({ width: 430, height: 932 });
  await page.screenshot({
    path: "test-results/journey-430.png",
    fullPage: true,
  });
  await page.goto("/topics");
  await page.getByRole("checkbox", { name: "Ro", exact: true }).click();
  await page.reload();
  await expect(
    page.getByRole("checkbox", { name: "Ro", exact: true }),
  ).toBeChecked();
  await page.goto("/profile");
  await page.getByRole("button", { name: "Rediger alder", exact: true }).click();
  await page.getByRole("radio", { name: "Over 2 år", exact: true }).click();
  await page.getByRole("button", { name: "Gem profil", exact: true }).click();
  await expect(
    page.getByText("✓ Profilen er gemt. Anbefalingerne er opdateret."),
  ).toBeVisible();
  await page.goto("/");
  await expect(page.getByText(/Luna.*4 år/)).toBeVisible();
  const raw = await page.evaluate(() => localStorage.getItem("asta.local.v1"));
  expect(JSON.parse(raw!).progress.completed).toContain("name");
  for (const id of ["settle", "contact"]) {
    await page.goto(`/content/${id}?design=warm`);
    await page
      .getByRole("button", { name: "Start øvelsen", exact: true })
      .click();
    for (let n = 0; n < 3; n++)
      await page
        .getByRole("button", { name: "Næste trin", exact: true })
        .click();
    await page.getByRole("button", { name: "Afslut", exact: true }).click();
    await expect(
      page.getByRole("heading", { name: /Godt klaret/ }),
    ).toBeVisible();
  }
  await page.goto("/content/prepare?design=warm");
  const beforeRead = JSON.parse(
    (await page.evaluate(() => localStorage.getItem("asta.local.v1")))!,
  );
  expect(beforeRead.progress.completed).not.toContain("prepare");
  await page
    .getByRole("button", { name: "Markér som læst", exact: true })
    .click();
  await expect(
    page.getByRole("heading", { name: "Læst og gemt", exact: true }),
  ).toBeVisible();
  await page.goto("/activity");
  await expect(page.getByText("Dagens aktiviteter: 3/3")).toBeVisible();
  expect(errors).toEqual([]);
});
