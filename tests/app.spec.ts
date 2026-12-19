import { test, expect, Page } from "@playwright/test";
const click = (p: Page, t: string) =>
  p.getByText(t, { exact: true }).first().click();
async function rustList(p: Page) {
  await expect(
    p.getByRole("region", { name: "Rustport learning route" }),
  ).toBeVisible();
  if (await p.getByRole("button", { name: "List view" }).isVisible())
    await p.getByRole("button", { name: "List view" }).click();
}
async function peer(p: Page) {
  const q = await p.context().newPage();
  await q.goto("/home");
  await click(q, "Local demo");
  await q
    .getByRole("dialog")
    .getByRole("button", { name: /Noah Kim/ })
    .click();
  await expect(q.getByText("Welcome back, Noah")).toBeVisible();
  return q;
}
test("join, locked road, ask, receive reply, fail, pass, reload", async ({
  page: p,
}) => {
  await p.goto("/");
  await click(p, "Start fresh");
  await p.getByLabel("Display name").fill("Sky");
  await click(p, "Create local profile");
  await rustList(p);
  await expect(p.locator("#n0")).toBeVisible();
  await p.locator("#n1").click();
  await click(p, "Go to required level");
  await click(p, "Open workspace →");
  await click(p, "It retains ownership");
  await p.getByLabel("Parameter").selectOption("String");
  await p.getByLabel("Argument").selectOption("&name");
  await click(p, "Ask the community");
  await p.getByPlaceholder("Post title").fill("Which borrow?");
  await p.locator("textarea").fill("Help with Rust");
  await click(p, "Publish");
  await expect(p.getByText("Return to task")).toBeVisible();
  const q = await peer(p);
  await q.goto("/community");
  await click(q, "Which borrow?");
  await q.locator("textarea").fill("Use a shared reference");
  await click(q, "Send reply");
  await p.bringToFront();
  await p.getByLabel("Notifications").click();
  await p.getByText(/Noah Kim replied/).click();
  await click(p, "Accept answer");
  await click(p, "Return to task");
  await click(p, "Submit work");
  await expect(p.getByText(/Needs revision/)).toBeVisible();
  await click(p, "Return to practice");
  await p.getByLabel("Parameter").selectOption("&str");
  await click(p, "Submit work");
  await expect(p).toHaveURL(/\/learn\/rust$/);
  await p.goto("/learn/rust");
  await rustList(p);
  await expect(p.locator("#n1")).toContainText("Available");
  await p.reload();
  await rustList(p);
  await expect(p.locator("#n0")).toContainText("Passed");
  await expect(p.getByText("100 XP", { exact: true })).toBeVisible();
});
test("chat and retry", async ({ page: p }) => {
  await p.goto("/chat/general");
  const q = await peer(p);
  await q.goto("/chat/general");
  await click(p, "Local demo");
  await click(p, "Fail next chat send");
  await expect(p.getByText("Cancel failure", { exact: true })).toBeVisible();
  await p.keyboard.press("Escape");
  await p.locator("textarea").fill("Can you review this?");
  await p.locator("textarea").press("Enter");
  await click(p, "Retry");
  await expect(
    q.locator(".scroll").getByText("Can you review this?", { exact: true }),
  ).toHaveCount(1);
  await q.getByPlaceholder("Search this chat").fill("review");
  await expect(
    q.locator(".scroll").getByText("Can you review this?", { exact: true }),
  ).toBeVisible();
});
test("project applications and capacity", async ({ page: p }) => {
  await p.goto("/projects/new");
  for (const name of ["title", "role", "body", "skills", "hours"])
    await p.locator("input[name=" + name + "]").fill("Orbit " + name);
  await click(p, "Save project");
  await expect(p.getByText("Open team room")).toBeVisible();
  const q = await peer(p);
  await q.goto(p.url());
  await q.locator("textarea").fill("Here is my pitch");
  await click(q, "Apply");
  await click(p, "Accept");
  await expect(q.getByText(/· Full/)).toBeVisible();
  await click(q, "Open team room");
  await expect(q.locator("textarea")).toBeVisible();
});
test("claim once and disable public profile", async ({ page: p }) => {
  await p.goto("/rewards");
  await click(p, "Local demo");
  await click(p, "Load rewards fixture");
  await p.keyboard.press("Escape");
  await click(p, "Claim demo reward");
  await expect(p.getByText("Claimed", { exact: true })).toBeDisabled();
  await p.goto("/settings");
  await p.getByLabel("Show Passport to demo profiles").uncheck();
  await click(p, "Save settings");
  await expect(p.getByText("Welcome back, Maya")).toBeVisible();
  await p.goto("/leaderboard");
  await expect(p.locator("main")).not.toContainText("Maya Patel");
});

test("chat drafts never replace private exercise answers", async ({
  page: p,
}) => {
  await p.goto("/workspace/rust-1");
  await click(p, "Plain editor");
  await p.getByLabel("Plain answer").fill("private answer");
  await click(p, "Level room");
  await click(p, "Join room");
  await expect(p.locator("textarea")).toHaveValue("");
  await p.locator("textarea").fill("public question");
  await p.goBack();
  await expect(p.getByLabel("Plain answer")).toHaveValue("private answer");
  await p.reload();
  await expect(p.getByLabel("Plain answer")).toHaveValue("private answer");
});

test("private new learner can pass all 18 guided checkpoints", async ({
  page: p,
}) => {
  test.setTimeout(110000);
  await p.emulateMedia({ reducedMotion: "reduce" });
  await p.goto("/onboarding");
  await p.getByLabel("Display name").fill("Lee");
  await click(p, "Create local profile");
  await rustList(p);
  await expect(p.locator("#n0")).toBeVisible();
  await p.goto("/workspace/rust-5");
  await expect(p.getByText("Worker queues is locked")).toBeVisible();
  const answers = {
    rust: ["&str", "b", "7", "9", "2", "2"],
    fde: [
      "/home/student/src",
      "add commit push",
      "[4,8]",
      '{"id":8}',
      "404",
      '{"limit":2}',
    ],
    agents: ["ect", '{"ready":true}', "sum", "B", "0.75", '{"attempts":3}'],
  };
  for (const [track, values] of Object.entries(answers)) {
    for (const [index, value] of values.entries()) {
      await p.goto("/workspace/" + track + "-" + index);
      if (track === "fde" && index === 0) {
        for (const command of [
          "mkdir engineering",
          "cd engineering",
          "touch main.py",
          "ls",
          "pwd",
        ]) {
          await p.getByLabel("Command").fill(command);
          await p.getByLabel("Command").press("Enter");
        }
        await click(p, "Check exercise");
        await click(p, "Submit work");
        await expect(p.locator("#n0")).toContainText("Passed");
        continue;
      }
      await p
        .getByRole("radio")
        .nth(index % 2)
        .check();
      if (track === "rust" && index === 0) {
        await p.getByLabel("Parameter").selectOption("&str");
        await p.getByLabel("Argument").selectOption("&name");
      } else if (track === "fde" && index === 1) {
        for (const t of value.split(" ")) await click(p, t);
      } else {
        if (track === "rust" && index === 1) await click(p, "Plain editor");
        await p.getByLabel("Plain answer").fill(value);
      }
      await click(p, "Check exercise");
      await expect(p.locator("#n" + index)).toHaveCount(0);
      await click(p, "Submit work");
      if (track === "rust") {
        await expect(p).toHaveURL(/\/learn\/rust$/);
        await rustList(p);
      }
      await expect(p.locator("#n" + index)).toContainText("Passed");
    }
  }
  await p.reload();
  await expect(p.getByText("1800 XP")).toBeVisible();
  await p.getByLabel("My Passport").click();
  await expect(p.locator(".heat .yes")).toHaveCount(1);
  await expect(p.locator('progress[value="6"]')).toHaveCount(3);
});

test("inaccessible storage and declined alerts show useful warnings", async ({
  page: p,
}) => {
  await p.addInitScript(() => {
    Object.defineProperty(window, "indexedDB", {
      get() {
        throw new Error("disabled");
      },
    });
    Object.defineProperty(window, "Notification", {
      value: { requestPermission: async () => "denied" },
    });
  });
  await p.goto("/settings");
  await expect(p.getByText(/Memory only/)).toBeVisible();
  await click(p, "Enable browser alerts");
  await expect(p.getByText(/Browser notifications unavailable/)).toBeVisible();
});
test("keyboard search, deleted target, unread and undo", async ({
  page: p,
}) => {
  await p.goto("/home");
  await expect(p.getByText("Welcome back, Maya")).toBeVisible();
  await p.keyboard.press("Control+k");
  await p.getByRole("searchbox").fill("ownership and moves");
  await p.getByRole("searchbox").press("ArrowDown");
  await p.keyboard.press("Enter");
  await expect(p.getByText("2. Ownership and moves")).toBeVisible();
  await p.goto("/notifications");
  await click(p, "Dismiss");
  await expect(p.getByText("No notifications here.")).toBeVisible();
  await click(p, "Undo");
  await click(p, "Mark all read");
  await click(p, "Mark unread");
  const q = await p.context().newPage();
  await q.goto("/home");
  await click(q, "Local demo");
  await q
    .getByRole("dialog")
    .getByRole("button", { name: /Leo Chan/ })
    .click();
  await expect(q.getByText("Welcome back, Leo")).toBeVisible();
  await q.goto("/community/posts/rust0");
  await q.locator("summary").first().click();
  q.once("dialog", (dialog) => dialog.accept());
  await click(q, "Delete");
  await expect(
    q.getByRole("heading", { name: "Community", exact: true }),
  ).toBeVisible();
  await click(p, "Leo asked about Rust ownership");
  await expect(p.getByText("This item is unavailable")).toBeVisible();
});

test("responsive shell and route recovery", async ({ page: p }) => {
  const errors: string[] = [];
  p.on("pageerror", (e) => errors.push(e.message));
  for (const [width, path] of [
    [360, "/workspace/rust-1"],
    [390, "/learn/rust"],
    [768, "/community"],
    [1024, "/home"],
    [1440, "/projects"],
    [360, "/chat/general"],
    [390, "/passport/maya"],
    [360, "/settings"],
    [360, "/learn/unknown"],
  ] as const) {
    await p.setViewportSize({ width, height: 840 });
    await p.goto(path);
    await expect(p.getByText("Local demo", { exact: true })).toBeVisible();
    expect(
      await p.evaluate(() => document.documentElement.scrollWidth),
    ).toBeLessThanOrEqual(width);
    if (path === "/chat/general") {
      await p.getByLabel("Rooms", { exact: true }).click();
      await expect(p.getByPlaceholder("Find a room")).toBeVisible();
    }
  }
  await expect(p.getByText("This item is unavailable")).toBeVisible();
  expect(errors).toEqual([]);
});

test("chat typing expires, Markdown, editing, mute and block", async ({
  page: p,
}) => {
  await p.goto("/chat/general");
  const q = await peer(p);
  await q.goto("/chat/general");
  await expect(q.locator("textarea")).toBeVisible();
  await p
    .locator("textarea")
    .fill(["```js", "const sum = 5", "```"].join("\n"));
  await expect(q.getByText(/Maya Patel is typing/)).toBeVisible();
  await expect(q.getByText(/Maya Patel is typing/)).toHaveCount(0);
  await p.getByLabel("Send", { exact: true }).click();
  await expect(q.locator(".scroll code")).toContainText("const sum = 5");
  const own = p.locator(".scroll > div").last();
  await own.locator("summary").click();
  p.once("dialog", (d) => d.accept("Revised text"));
  await own.getByText("Edit", { exact: true }).click();
  await expect(q.locator(".scroll")).toContainText("Revised text");
  await q.getByLabel("Room options").click();
  await click(q, "mute");
  await expect(q.getByText("Unmute", { exact: true })).toBeVisible();
  await q.getByLabel("Room options").click();
  await q.locator(".scroll > div").last().locator("summary").click();
  await q.getByText("Block Maya Patel", { exact: true }).last().click();
  await expect(q.locator(".scroll")).not.toContainText("Revised text");
  await q.goto("/settings");
  await click(q, "Unblock Maya Patel");
  await q.goto("/chat/general");
  await expect(q.locator(".scroll")).toContainText("Revised text");
});

test("rich editor JSON and JS syntax feedback", async ({ page: p }) => {
  await p.goto("/home");
  await click(p, "Local demo");
  await p
    .getByRole("dialog")
    .getByRole("button", { name: /Noah Kim/ })
    .click();
  await expect(p.getByText("Welcome back, Noah")).toBeVisible();
  for (const [key, good] of [
    ["fde-2", "[4,8]"],
    ["fde-3", '{"id":8}'],
  ]) {
    await p.goto("/workspace/" + key);
    const cm = p.locator(".cm-content");
    await cm.fill("}");
    await p.getByRole("button", { name: /Line 1, column/ }).click();
    await expect(cm).toBeFocused();
    await cm.fill(good);
    await expect(p.getByText("Syntax OK")).toBeVisible();
  }
});

test("navigation, theme, public preview and journey switching", async ({
  page: p,
}) => {
  await p.goto("/home");
  for (const label of [
    "Learn",
    "Community",
    "Chat",
    "Projects",
    "Leaderboard",
    "Rewards",
    "Saved",
    "Passport",
    "Settings",
    "Home",
  ]) {
    await p.locator("aside").getByTitle(label, { exact: true }).click();
    await expect(p).toHaveURL(
      new RegExp("/" + label.toLowerCase() + "(/maya)?$"),
    );
  }
  await p.goto("/settings");
  await p.getByLabel("Theme").selectOption("light");
  await expect(p.locator("html")).toHaveAttribute("data-theme", "light");
  await expect(p.locator("body")).toHaveCSS(
    "background-color",
    "rgb(245, 247, 250)",
  );
  await p.getByLabel("Include Activity").uncheck();
  await expect(p.getByLabel("Include Activity")).not.toBeChecked();
  await p.getByLabel("My Passport").click();
  await expect(p.locator(".heat")).toHaveCount(1);
  await click(p, "Preview");
  await expect(p.locator(".heat")).toHaveCount(0);
  await p.goto("/learn/agents");
  await click(p, "List view");
  await expect(p.locator(".list #n0")).toBeVisible();
  await p.reload();
  await expect(p.locator(".list #n0")).toContainText("Python slicing");
  await p.goto("/home");
  await click(p, "Resume lesson");
  await click(p, "Resume");
  await expect(p.getByText("1. Python slicing")).toBeVisible();
  await p.goto("/learn/rust");
  await rustList(p);
  await expect(p.locator("#n0")).toContainText("Passed");
});
