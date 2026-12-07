import { type ExtensionAPI, isToolCallEventType } from "@earendil-works/pi-coding-agent";

export default function (pi: ExtensionAPI) {
  pi.on("tool_call", async (event, ctx) => {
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
