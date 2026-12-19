import { test, expect } from "@playwright/test";

test("illustrated demo, weekly plan, road selection and saved posts", async ({
  page: p,
}) => {
  await p.goto("/");
  await p
    .getByRole("link", { name: "Explore demo", exact: true })
    .first()
    .click();
  await expect(p.getByText("Welcome back, Mitesh")).toBeVisible();
  await expect(p.getByText("MiniKV", { exact: true })).toBeVisible();
  await p.getByText("Build a small CLI in Rust").click();
  await expect(p.getByLabel("Weekly plan")).toHaveAttribute("value", "2");
  await p.reload();
  await expect(p.getByLabel("Weekly plan")).toHaveAttribute("value", "2");
  await p.getByText("Resume lesson").click();
  await expect(p.getByRole("link", { name: "Start lesson" })).toHaveAttribute(
    "href",
    "/learn/rust/2",
  );
  await expect(p.getByText("03 · Ownership")).toBeVisible();
  await p.getByRole("button", { name: "Route map", exact: true }).click();
  const map = p.getByRole("dialog", { name: /Rustport/ });
  await map
    .getByRole("button", { name: /Result handling/ })
    .last()
    .click();
  await expect(map.getByText("Go to required level")).toBeVisible();
  await map.getByLabel("Chapter").selectOption("1");
  await expect(
    map.getByRole("button", { name: /Worker queues/ }).last(),
  ).toBeVisible();
  await p.keyboard.press("Escape");
  await p.getByText("List view").click();
  await expect(p.locator(".rpList button[id^=n]")).toHaveCount(6);
  await p.goto("/community");
  const post = p.locator(".discussion").first();
  await expect(post).toContainText("Why does borrowing");
  await post.getByText("Save", { exact: true }).click();
  await expect(post.getByText("Saved", { exact: true })).toBeVisible();
  await p.goto("/saved");
  await expect(p.locator(".discussion")).toContainText("Why does borrowing");
});
test("terminal error, reset and restored draft", async ({ page: p }) => {
  await p.goto("/workspace/fde-0");
  const command = p.getByLabel("Command", { exact: true });
  await command.fill("mkdir engineering");
  await command.press("Enter");
  await expect(p.getByText("1 / 3 tasks")).toBeVisible();
  await p.getByText("Check exercise").click();
  await expect(p.getByText("Complete task 2")).toBeVisible();
  await p.reload();
  await expect(p.locator(".console")).toContainText("mkdir engineering");
  await command.press("ArrowUp");
  await expect(command).toHaveValue("mkdir engineering");
  p.once("dialog", (d) => d.accept());
  await p.getByLabel("Reset terminal").click();
  await expect(p.getByText("0 / 3 tasks")).toBeVisible();
});
test("Two Sum runs edited drafts in two languages, files and first-pass credit", async ({
  page: p,
}) => {
  await p.goto("/home?demo=1");
  await expect(p.getByText("Welcome back, Mitesh")).toBeVisible();
  await p.goto("/workspace/two-sum");
  const button = (name: string) => p.getByRole("button", { name, exact: true });
  await button("Run").click();
  await expect(p.locator(".caseInfo h3")).toHaveText("Passed");
  await p.locator(".cm-content").fill("}");
  await button("Submit").click();
  await expect(p.getByText("Submission needs revision")).toBeVisible();
  await p.getByLabel("Language").selectOption("js");
  await button("Submit").click();
  await expect(p.getByText("Submitted · All passed")).toBeVisible();
  await button("Submit").click();
  await expect(p.locator(".caseList button")).toHaveCount(6);
  await button("Output").click();
  await expect(p.locator(".results pre")).toContainText("Case 6");
  p.once("dialog", (d) => d.accept("alternate"));
  await button("Add file").click();
  await button("Close alternate.js").click();
  await expect(button("main.js")).toBeVisible();
  await p.goto("/passport/mitesh");
  await expect(p.locator(".stats")).toContainText("1,300 XP");
  await p.goto("/workspace/two-sum");
  await p.getByLabel("Language").selectOption("py");
  await expect(p.locator(".cm-content")).toHaveText("}");
});
test("small screens keep the six studio views within the viewport", async ({
  page: p,
}) => {
  await p.setViewportSize({ width: 360, height: 800 });
  for (const slug of [
    "home",
    "learn/rust",
    "community",
    "passport/maya",
    "workspace/fde-0",
    "workspace/two-sum",
  ]) {
    await p.goto("/" + slug);
    await expect(p.locator("main h1").first()).toBeVisible();
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
      slug,
    ).toBeLessThanOrEqual(360);
  }
});

