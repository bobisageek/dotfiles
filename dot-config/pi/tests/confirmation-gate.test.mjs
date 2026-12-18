import assert from "node:assert/strict";
import test from "node:test";
import confirmationGate from "../extensions/confirmation-gate.ts";

function setup(approved = false) {
  const events = new Map();
  const commands = new Map();
  const notifications = [];
  const statuses = new Map();
  const confirmations = [];
  const ctx = {
    hasUI: true,
    ui: {
      confirm: async (...args) => { confirmations.push(args); return approved; },
      notify: (...args) => notifications.push(args),
      setStatus: (key, value) => statuses.set(key, value),
    },
  };
  confirmationGate({
    on: (name, handler) => events.set(name, handler),
    registerCommand: (name, command) => commands.set(name, command),
  });
  return {
    ctx, notifications, statuses, confirmations,
    call: (toolName) => events.get("tool_call")({ toolName }, ctx),
    command: (args = "") => commands.get("confirmation-gate").handler(args, ctx),
    start: () => events.get("session_start")({}, ctx),
    manualBash: () => events.get("user_bash")({ command: "echo hello" }, ctx),
  };
}

for (const tool of ["write", "edit", "bash"]) {
  test(`defaults on and blocks denied ${tool}`, async () => {
    const gate = setup();
    assert.deepEqual(await gate.call(tool), { block: true, reason: "Blocked by user confirmation" });
    assert.equal(gate.confirmations.length, 1);
  });
  test(`off bypasses ${tool} confirmation`, async () => {
    const gate = setup();
    await gate.command("off");
    assert.equal(await gate.call(tool), undefined);
    assert.equal(gate.confirmations.length, 0);
  });
}

test("allows approved tools, reads, and manual bash", async () => {
  const gate = setup(true);
  assert.equal(await gate.call("write"), undefined);
  assert.equal(await gate.call("read"), undefined);
  assert.equal(await gate.manualBash(), undefined);
  assert.equal(gate.confirmations.length, 1);
});

test("bare command toggles off and back on", async () => {
  const gate = setup();
  await gate.command();
  assert.equal(await gate.call("bash"), undefined);
  await gate.command();
  assert.equal((await gate.call("bash")).block, true);
});

test("explicit on/off are idempotent and normalize arguments", async () => {
  const gate = setup();
  await gate.command("off");
  await gate.command(" OFF ");
  assert.equal(await gate.call("edit"), undefined);
  await gate.command("on");
  await gate.command(" ON ");
  assert.equal((await gate.call("edit")).block, true);
});

test("status reports without toggling; invalid input keeps state", async () => {
  const gate = setup();
  await gate.command("status");
  assert.match(gate.notifications.at(-1)[0], /on/);
  await gate.command("invalid");
  assert.match(gate.notifications.at(-1)[0], /Usage:/);
  assert.equal((await gate.call("bash")).block, true);
  await gate.command("off");
  await gate.command("status");
  assert.match(gate.notifications.at(-1)[0], /off/);
  assert.equal(await gate.call("bash"), undefined);
});

test("footer shows the current gate state", async () => {
  const gate = setup();
  await gate.start();
  assert.equal(gate.statuses.get("confirmation-gate"), "gate: on");
  await gate.command("off");
  assert.equal(gate.statuses.get("confirmation-gate"), "gate: off");
});
