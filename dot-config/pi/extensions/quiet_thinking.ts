import { type ExtensionAPI } from "@earendil-works/pi-coding-agent";

// State for the extension
let isThinkingVisible = false;

export default function (pi: ExtensionAPI) {
  // Handle message updates to suppress thinking blocks
  pi.on("message_update", async (event, ctx) => {
    // If thinking is NOT visible, skip rendering the thinking blocks
    if (!isThinkingVisible && event.assistantMessageEvent.type === "thinking") {
      return;
    }

    // Fallback for models that embed <thought> tags in the text delta
    if (!isThinkingVisible && 
        typeof event.assistantMessageEvent.delta === "string" && 
        event.assistantMessageEvent.delta.includes("<thought>")) {
      return;
    }
  });

  // Command to toggle the display of thinking blocks
  pi.registerCommand("show-thinking", {
    description: "Toggle the visibility of thinking blocks in the TUI",
    handler: async (args, ctx) => {
      const arg = (args as any).path || (Object.values(args)[0] as string);

      if (!arg) {
        const status = isThinkingVisible ? "visible" : "hidden";
        ctx.ui.notify(`Thinking is currently ${status}`, "info");
        return;
      }

      const command = arg.toLowerCase();
      if (command === "on") {
        isThinkingVisible = true;
        ctx.ui.notify("Thinking is now visible", "info");
      } else if (command === "off") {
        isThinkingVisible = false;
        ctx.ui.notify("Thinking is now hidden", "info");
      } else {
        ctx.ui.notify("Usage: /show-thinking [on|off]", "error");
      }
    },
  });
}
