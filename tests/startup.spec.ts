import { expect, test } from "@playwright/test";

test("landing page and real links are present before any client scripts run", async ({
  browser,
  baseURL,
}) => {
  const page = await browser.newPage({ javaScriptEnabled: false, baseURL });
  try {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: /Every level/ }),
    ).toBeVisible();
    await expect(page.getByText(/Enable JavaScript/)).toBeVisible();
    await page.getByRole("link", { name: "Start fresh" }).click();
    await expect(page).toHaveURL(/\/onboarding$/);
    await page.getByText("Return to the start page", { exact: false }).click();
    await expect(page.getByText("Choose your journey")).toBeVisible();
  } finally {
    await page.close();
  }
});

test("normal startup hydrates the landing page and restores a local learner", async ({
  page,
}) => {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (e) => {
    if (e.type() === "error") errors.push(e.text());
  });
  await page.goto("/");
  await expect(page.getByText("1 / 6 sample checkpoints")).toBeVisible();
  await page.getByRole("link", { name: "Start fresh" }).click();
  await page.getByLabel("Display name").fill("River");
  await page.getByText("Create local profile").click();
  await expect(page.getByRole("region",{name:"Rustport learning route"})).toBeVisible();
  await page.goto("/home");
  await expect(page.getByText("Welcome back, River")).toBeVisible();
  await page.reload();
  await expect(page.getByText("Welcome back, River")).toBeVisible();
  await expect(page.getByText(/Memory only/)).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const phase of ["open", "read"] as const) {
  test(
    "stalled storage during " +
      phase +
      " falls back and a late result never replaces the session",
    async ({ page }) => {
      const errors: string[] = [];
      page.on("pageerror", (e) => errors.push(e.message));
      // Hold the first real IndexedDB success notification until after the deadline.
      await page.addInitScript((phase) => {
        function delay(request: IDBRequest) {
          request.addEventListener(
            "success",
            (event) => {
              event.stopImmediatePropagation();
              window.addEventListener(
                "release-storage",
                () => request.dispatchEvent(new Event("success")),
                { once: true },
              );
            },
            { once: true },
          );
        }
        if (phase === "open") {
          const open = IDBFactory.prototype.open;
          IDBFactory.prototype.open = function (name, version) {
            const request = open.call(this, name, version);
            if (name === "road-local") delay(request);
            return request;
          };
        } else {
          const get = IDBObjectStore.prototype.get;
          IDBObjectStore.prototype.get = function (key) {
            const request = get.call(this, key);
            if (this.name === "state" && key === "data") delay(request);
            return request;
          };
        }
      }, phase);
      await page.goto(phase === "open" ? "/" : "/onboarding");
      await expect(page.getByText(/Memory only/)).toBeVisible();
      if (phase === "open") await page.getByText("Start fresh").click();
      await page.getByLabel("Display name").fill("Nova");
      await page.getByText("Create local profile").click();
      await expect(page.getByRole("region",{name:"Rustport learning route"})).toBeVisible();
      await page.evaluate(() =>
        window.dispatchEvent(new Event("release-storage")),
      );
      await page.locator("aside").getByTitle("Home").click();
      await expect(page.getByText("Welcome back, Nova")).toBeVisible();
      await expect(page.getByText(/Memory only/)).toBeVisible();
      expect(errors).toEqual([]);
    },
  );
}
