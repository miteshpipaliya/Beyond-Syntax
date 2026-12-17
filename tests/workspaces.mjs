import test from "node:test";
import assert from "node:assert/strict";
import { checkSolution, solve, starter } from "../app/twoSum.ts";
import { execute, objectives, emptySession } from "../app/terminal.ts";

test("the terminal checks the directory, navigation and file independently", () => {
  const apply = (session, ...commands) => commands.reduce(execute, session);
  let s = apply(
    emptySession,
    "touch main.py",
    "cd engineering",
    "mkdir engineering",
  );
  assert.deepEqual(objectives(s), [true, false, false]);
  s = apply(s, "cd engineering", "touch main.py", "ls", "pwd");
  assert.deepEqual(objectives(s), [true, true, true]);
  assert.deepEqual(
    s.history.slice(-2).map((x) => x.output),
    ["main.py", "/home/learner/engineering"],
  );
  assert.deepEqual(objectives(emptySession), [false, false, false]);
  s = apply(s, "clear", "cd ..", "pwd");
  assert.equal(s.history.slice(s.cleared).length, 2);
  assert.equal(s.history.at(-1).output, "/home/learner");
  assert.match(execute(s, "cd /etc").history.at(-1).output, /inside/);
});
for (const lang of ["js", "py"])
  test(lang + " tests edited code and rejects hardcoded answers", () => {
    assert.equal(checkSolution(starter[lang], lang, false).length, 3);
    const list = checkSolution(starter[lang], lang, true);
    assert.equal(list.length, 6);
    assert.ok(list.every((x) => x.pass));
    const wrong = starter[lang].replace("[seen[target - n], i]", "[0, 1]");
    assert.equal(checkSolution(wrong, lang, true)[1].pass, false);
    assert.match(checkSolution("}", lang, false)[0].actual, /Syntax error/);
  });
test("alternative algorithm, runtime boundaries and loop budget", () => {
  const py =
    "def two_sum(a, b):\n    for i in range(len(a)):\n        for j in range(i+1,len(a)):\n            if a[i]+a[j]==b:\n                return [j,i]";
  assert.ok(checkSolution(py, "py", true).every((x) => x.pass));
  assert.throws(
    () =>
      solve(
        "def two_sum(a,b):\n    for n in range(1000000):\n        x = n",
        "py",
        [],
        0,
      ),
    /Step limit/,
  );
  assert.throws(
    () => solve("function twoSum(a,b){return alert(1)}", "js", [], 0),
    /Unsupported/,
  );
});
import { seed, addExamples, user } from "../app/domain.ts";
test("existing local learners survive the illustrated demo upgrade", () => {
  const db = seed();
  delete db.users.showcase;
  delete db.users.rohan;
  delete db.users.aditi;
  db.users.student = user("student", "Demo");
  db.users.student.handle = "mitesh";
  db.users.student.drafts = { "rust-0": "working" };
  const original = structuredClone(db.users.student);
  assert.ok(addExamples(db));
  assert.deepEqual(db.users.student, original);
  assert.notEqual(db.users.showcase.handle, "mitesh");
  const snapshot = structuredClone(db);
  assert.equal(addExamples(db), false);
  assert.deepEqual(db, snapshot);
});
