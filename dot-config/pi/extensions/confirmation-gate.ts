import type { ExtensionAPI, ExtensionContext } from "@earendil-works/pi-coding-agent";

// /confirmation-gate [on|off|status]; no argument toggles the gate.
// Defaults to on on each extension load (including /reload and new sessions).
export default function (pi: ExtensionAPI) {
  let enabled = true;

  const updateStatus = (ctx: ExtensionContext) => {
    if (ctx.hasUI) ctx.ui.setStatus("confirmation-gate", `gate: ${enabled ? "on" : "off"}`);
  };

  pi.on("session_start", async (_event, ctx) => {
    updateStatus(ctx);
  });

  pi.registerCommand("confirmation-gate", {
    description: "Toggle tool confirmation, or set on/off/show status",
    handler: async (args, ctx) => {
      const action = args.trim().toLowerCase();
      if (!["", "on", "off", "status"].includes(action)) {
        ctx.ui.notify("Usage: /confirmation-gate [on|off|status]", "warning");
        return;
      }

      if (action === "") enabled = !enabled;
      else if (action !== "status") enabled = action === "on";

      updateStatus(ctx);
      ctx.ui.notify(`Confirmation gate is ${enabled ? "on" : "off"}.`, enabled ? "info" : "warning");
    },
  });

  pi.on("tool_call", async (event, ctx) => {
    if (!enabled) return;
    const toolName = event.toolName;
    const isDangerous = ["write", "edit", "bash"].includes(toolName);

    if (isDangerous) {
      const ok = await ctx.ui.confirm(`Confirm ${toolName}?`, `Allow execution of ${toolName}?`);
      if (!ok) {
        return { block: true, reason: "Blocked by user confirmation" };
      }
    }
  });

  pi.on("user_bash", async (event, ctx) => {
    // No confirmation for manual bash commands typed by the user
    return;
  });
};
