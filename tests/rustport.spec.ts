import { test, expect } from "@playwright/test";

test("overview map, prerequisites and forged advance", async ({ page }) => {
  await page.goto("/learn/rust?advance=1");
  await expect(
    page.getByRole("region", { name: "Rustport learning route" }),
  ).toBeVisible();
  await expect(page).toHaveURL(/\/learn\/rust$/);
  await page.keyboard.press("m");
  const map = page.getByRole("dialog", { name: /Rustport/ });
  await expect(map).toBeVisible();
  await map
    .getByRole("button", { name: /Worker queues/ })
    .last()
    .click();
  await expect(
    map.getByText("Complete the preceding lesson to unlock this stop."),
  ).toBeVisible();
  await map.getByRole("button", { name: "+" }).click();
  await map.getByRole("button", { name: "Fit route" }).click();
  await page.keyboard.press("Escape");
  await expect(map).toHaveCount(0);
  await expect(page).toHaveURL(/\/learn\/rust$/);
});

test("accepted Rust pass opens the next lesson and refresh stays there", async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/onboarding");
  await page.getByLabel("Display name").fill("Harbor test");
  await page.getByText("Create local profile").click();
  await page.goto("/workspace/rust-0");
  await page.getByRole("radio", { name: "It retains ownership" }).check();
  await page.getByLabel("Parameter").selectOption("&str");
  await page.getByLabel("Argument").selectOption("&name");
  await page.getByRole("button", { name: "Submit", exact: true }).click();
  await page.getByRole("button", { name: "Submit work" }).click();
  await expect(page).toHaveURL(/\/learn\/rust\/1$/, { timeout: 20000 });
  await page.reload();
  await expect(
    page.getByRole("heading", { name: "2. Ownership and moves" }),
  ).toBeVisible();
  await page.goto("/learn/rust");
  await expect(page).toHaveURL(/\/learn\/rust$/);
});

test("other surfaces have no harbor canvas", async ({ page }) => {
  for (const path of [
    "/learn",
    "/learn/agents",
    "/learn/fde",
    "/learn/rust/0",
    "/workspace/rust-0",
  ]) {
    await page.goto(path);
    await expect(page.locator(".rustport")).toHaveCount(0);
    await expect(page.locator(".rustportShell")).toHaveCount(0);
  }
});
