import { test, expect } from "@playwright/test";
test("complete adaptive session, exact draft restoration, hidden transfer and local backup", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/mission");
  await expect(
    page.getByRole("heading", { name: "Mission 2000", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Commencer un bloc", exact: true })
    .click();
  await expect(
    page.getByText("I got your message this morning.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("J’ai reçu ton message ce matin.", { exact: true }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "J’ai identifié le sens — répondre" })
    .click();
  await page.getByTestId("answer").fill("J’ai reçu ton message ce matin.");
  await expect(
    page.getByText("Enregistré sur cet appareil", { exact: false }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByTestId("answer")).toHaveValue(
    "J’ai reçu ton message ce matin.",
  );
  await page.getByRole("button", { name: "Comparer ma réponse" }).click();
  await page.getByRole("button", { name: "Sens juste", exact: true }).click();
  await page.getByRole("button", { name: "Suivant", exact: true }).click();
  await expect(
    page.getByText("It gets cold after sunset.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Il fait froid après le coucher du soleil.", {
      exact: true,
    }),
  ).toHaveCount(0);
  await page
    .getByRole("button", { name: "J’ai identifié le sens — répondre" })
    .click();
  await page
    .getByTestId("answer")
    .fill("Il fait froid après le coucher du soleil.");
  await page.getByRole("button", { name: "Comparer ma réponse" }).click();
  await page.getByRole("button", { name: "Sens juste", exact: true }).click();
  await page.getByRole("button", { name: "Suivant", exact: true }).click();
  await expect(
    page.getByText("I cannot figure out this question.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(page.getByText("La lecture peut attendre.")).toBeVisible();
  await page.reload();
  await expect(page.getByText("La lecture peut attendre.")).toBeVisible();
  await page.getByRole("link", { name: "Aujourd’hui", exact: true }).click();
  await page.getByText("Sauvegarde locale et import", { exact: true }).click();
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: "Exporter ma progression" }).click();
  expect((await download).suggestedFilename()).toBe("dli-mission-backup.json");
  expect(errors).toEqual([]);
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    ),
  ).toBeTruthy();
});
test("full path supports discovery, reconstruction and personal self-evaluation", async ({
  page,
}) => {
  await page.goto("/mission");
  await page
    .getByRole("button", { name: "Commencer un bloc", exact: true })
    .click();
  await page.getByRole("button", { name: "Approfondir cette unité" }).click();
  await page
    .getByRole("button", { name: "J’ai identifié le sens — répondre" })
    .click();
  await page.getByTestId("answer").fill("Je ne sais pas");
  await page.getByRole("button", { name: "Comparer ma réponse" }).click();
  await page
    .getByRole("button", { name: "À retravailler", exact: true })
    .click();
  await page.getByRole("button", { name: "Suivant", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "get", exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Masquer et rappeler le sens" })
    .click();
  for (let i = 0; i < 2; i++) {
    await page
      .getByRole("button", { name: "J’ai identifié le sens — répondre" })
      .click();
    await page.getByTestId("answer").fill("Ma traduction");
    await page.getByRole("button", { name: "Comparer ma réponse" }).click();
    await page.getByRole("button", { name: "Sens juste", exact: true }).click();
    await page.getByRole("button", { name: "Suivant", exact: true }).click();
  }
  await expect(
    page.getByText("Reconstruire en anglais", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "J’ai identifié le sens — répondre" })
    .click();
  await page.getByTestId("answer").fill("It gets cold after sunset");
  await page.getByRole("button", { name: "Comparer ma réponse" }).click();
  await page.getByRole("button", { name: "Suivant", exact: true }).click();
  await expect(
    page.getByText("Votre phrase personnelle", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "J’ai identifié le sens — répondre" })
    .click();
  await page.getByTestId("answer").fill("I get tired after work.");
  await page.getByRole("button", { name: "Comparer ma réponse" }).click();
  await page.getByRole("button", { name: "Incertain", exact: true }).click();
  await page.getByRole("button", { name: "Suivant", exact: true }).click();
  await expect(
    page.getByText("I cannot figure out this question.", { exact: true }),
  ).toBeVisible();
});
test("library, contrasts, decomposition and blind assessment are functional", async ({
  page,
}) => {
  await page.goto("/mission/library");
  await page.getByRole("searchbox").fill("figure");
  await page
    .getByRole("button", { name: "Ouvrir la fiche 2", exact: true })
    .click();
  await page.getByRole("button", { name: "Garder dans mes favoris" }).click();
  await page
    .getByLabel("Votre carnet", { exact: true })
    .fill("Pronom entre le verbe et out.");
  await expect(
    page.getByText("Enregistré sur cet appareil", { exact: false }),
  ).toBeVisible();
  await page.reload();
  await expect(page.getByLabel("Votre carnet", { exact: true })).toHaveValue(
    "Pronom entre le verbe et out.",
  );
  await page.goto("/mission/grammar");
  await page.getByRole("button", { name: "For ou since", exact: true }).click();
  await page.getByRole("button", { name: "for", exact: true }).click();
  await expect(
    page.getByText("Bonne distinction.", { exact: false }),
  ).toBeVisible();
  await page.goto("/mission/reading");
  await page
    .getByRole("button", { name: "Décomposer en blocs de sens" })
    .click();
  await expect(
    page.getByText("J’ai fini par la lire deux fois.", { exact: true }),
  ).toBeVisible();
  await page
    .getByRole("button", {
      name: "Pour renouer une relation après avoir retrouvé une ancienne lettre.",
    })
    .click();
  await page.goto("/mission/results");
  await page
    .getByRole("button", { name: "Commencer 12 questions inédites" })
    .click();
  await expect(
    page.getByText("I got a parcel from my aunt this afternoon.", {
      exact: true,
    }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Un colis a été reçu.", exact: true })
    .click();
  await page.getByRole("button", { name: "Question suivante" }).click();
  await expect(
    page.getByText(
      "After comparing the maps, Lena figured out which road led to the lake.",
      { exact: true },
    ),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByText(
      "After comparing the maps, Lena figured out which road led to the lake.",
      { exact: true },
    ),
  ).toBeVisible();
  expect(
    await page.evaluate(
      () => document.documentElement.scrollWidth <= innerWidth,
    ),
  ).toBeTruthy();
});
test("historical routes and HTML rewrites still load", async ({ page }) => {
  for (const path of [
    "/",
    "/fiction",
    "/correspondence",
    "/classic?book=wuthering-heights",
    "/excerpt?book=atonement",
    "/fiction.html",
    "/classic.html?book=wuthering-heights",
  ]) {
    const r = await page.goto(path);
    expect(r?.status()).toBe(200);
    if (
      await page
        .getByRole("button", { name: "Ouvrir la navigation", exact: true })
        .isVisible()
    )
      await page
        .getByRole("button", { name: "Ouvrir la navigation", exact: true })
        .click();
    await expect(
      page.getByRole("link", { name: "Mission 2000", exact: true }),
    ).toBeVisible();
    await expect(page.locator("main h1").first()).toBeVisible();
  }
});

test("offline prepared session survives a reload without network", async ({
  page,
  context,
}) => {
  await page.goto("/mission");
  await page.getByText("Travailler hors ligne", { exact: true }).click();
  await page
    .getByRole("button", { name: "Préparer la mission hors ligne" })
    .click();
  await expect(
    page.getByText(/\d+ unités et les pages Mission sont prêtes hors ligne\./),
  ).toBeVisible({ timeout: 35000 });
  await page.reload();
  await page
    .getByRole("button", { name: "Commencer un bloc", exact: true })
    .click();
  await expect(
    page.getByText("I got your message this morning.", { exact: true }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Pause", exact: true }).click();
  await expect(
    page.getByText("Enregistré sur cet appareil", { exact: false }),
  ).toBeVisible();
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByText("La lecture peut attendre.")).toBeVisible();
  await page.getByRole("button", { name: "Reprendre", exact: true }).click();
  await expect(
    page.getByText("I got your message this morning.", { exact: true }),
  ).toBeVisible();
});

test("a complete bounded block reaches summary without counting skips as successes", async ({
  page,
}) => {
  await page.goto("/mission");
  await page
    .getByText("Réglages de lecture et de charge", { exact: true })
    .click();
  await page
    .getByLabel("Limite quotidienne", { exact: true })
    .selectOption("10");
  await page
    .getByRole("button", { name: "Commencer un bloc", exact: true })
    .click();
  for (let i = 0; i < 10; i++) {
    await page
      .getByRole("button", { name: "Passer sans valider", exact: true })
      .click();
    await page.getByRole("button", { name: "Suivant", exact: true }).click();
  }
  await expect(
    page.getByRole("heading", { name: "Un passage de plus.", exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("0 réponses correctes sans aide sur 0 réponses évaluées.", {
      exact: false,
    }),
  ).toBeVisible();
});

test("validated backup restores notes and rejects unsupported versions without data loss", async ({
  page,
}) => {
  const { initialState } =
    await import("../../src/features/mission/engine/session");
  const backup = initialState();
  backup.saved = [
    {
      unitId: "m0004",
      favorite: true,
      note: "Habitude passée, distincte de be used to.",
    },
  ];
  await page.goto("/mission");
  await page.getByText("Sauvegarde locale et import", { exact: true }).click();
  await page.getByLabel("Choisir une sauvegarde JSON").setInputFiles({
    name: "valid.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify(backup)),
  });
  await expect(
    page.getByText("Sauvegarde vérifiée.", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Fusionner et reprendre la session importée" })
    .click();
  await page.getByLabel("Choisir une sauvegarde JSON").setInputFiles({
    name: "future.json",
    mimeType: "application/json",
    buffer: Buffer.from(JSON.stringify({ ...backup, version: 99 })),
  });
  await expect(
    page.getByText("version non prise en charge", { exact: false }),
  ).toBeVisible();
  await page.goto("/mission/library?unit=m0004");
  await expect(page.getByLabel("Votre carnet", { exact: true })).toHaveValue(
    backup.saved[0].note,
  );
  await page.getByRole("link", { name: "be used to", exact: true }).click();
  await expect(
    page.getByRole("heading", { name: "be used to", exact: true }),
  ).toBeVisible();
});

test("new complete batch exposes unit 250 and separability without content errors", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  await page.goto("/mission/library?unit=m0250");
  await expect(
    page.getByRole("heading", { name: "through", exact: true }),
  ).toBeVisible();
  await expect(page.locator("#unit-detail article")).toHaveCount(6);
  await expect(
    page.getByText("We walked through the park.", { exact: true }),
  ).toBeVisible();
  await expect(
    page.getByText("Nous avons traversé le parc à pied.", { exact: true }),
  ).toBeVisible();
  await page.goto("/mission/library?unit=m0216");
  await expect(
    page.getByRole("heading", { name: "come back", exact: true }),
  ).toBeVisible();
  await expect(
    page
      .locator("#unit-detail")
      .getByText("Construction : intransitive", { exact: false }),
  ).toBeVisible();
  await expect(page.locator("#unit-detail article")).toHaveCount(6);
  expect(errors).toEqual([]);
});

test("Core 400 additions load complete bilingual examples across all new batches", async ({
  page,
  request,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (error) => errors.push(error.message));
  for (const [id, canonical, construction] of [
    ["m0251", "be able to", ""],
    ["m0339", "whose + nom", ""],
    ["m0349", "check in", "intransitive"],
    ["m0355", "come across", "inséparable"],
    ["m0400", "according to", ""],
  ]) {
    const response = await request.get(`/mission/content/${id}`);
    expect(response.ok()).toBeTruthy();
    const data = await response.json();
    const examples = Array.isArray(data) ? data : data.examples;
    expect(examples).toHaveLength(6);
    for (const cycle of [1, 2, 3]) {
      expect(
        examples.filter(
          (example: { cycle: number }) => example.cycle === cycle,
        ),
      ).toHaveLength(2);
    }
    await page.goto(`/mission/library?unit=${id}`);
    await expect(
      page.getByRole("heading", { name: canonical, exact: true }),
    ).toBeVisible();
    await expect(page.locator("#unit-detail article")).toHaveCount(6);
    await expect(
      page.locator("#unit-detail").getByText(examples[0].en, { exact: true }),
    ).toBeVisible();
    await expect(
      page.locator("#unit-detail").getByText(examples[0].fr, { exact: true }),
    ).toBeVisible();
    if (construction) {
      await expect(
        page
          .locator("#unit-detail")
          .getByText(`Construction : ${construction}`, { exact: false }),
      ).toBeVisible();
    }
  }
  expect(errors).toEqual([]);
});
