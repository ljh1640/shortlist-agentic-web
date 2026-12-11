// Mounts the assistant in the page's assistant section. The page loads it with
//   <script type="module" src="site.js"></script>
// The mount markup is the #assistant section in index.html.
//
// Nothing here is required for the page to work: if the runtime or the network fails to
// load, the status line says so and the table, filters and shortlist keep working.

/**
 * Boots the browser runtime in the page's assistant section.
 *
 * The runtime loads the manifest, the network and this site's actions from this folder, so
 * the assistant runs on the visitor's own LLM key in the visitor's browser.
 */
export class AssistantMount {
  /**
   * The first chat message once an answer is possible: what the assistant can do here.
   */
  static GREETING =
    "I'm the Shortlist planner. Tell me about your film or use the profile above, and I can say which festivals are still open, whether this cut qualifies, what each one wants from you, and put festivals on your shortlist.";

  /**
   * Boot the runtime and report the result in the status line.
   *
   * @return: The runtime engine, or null when boot failed.
   */
  static async start() {
    const status = document.querySelector("#assistant-status");
    const siteBase = new URL("./", import.meta.url).href;
    try {
      // Load the runtime here, so a missing or broken runtime is reported too.
      const { boot } = await import("./runtime/index.js");
      const booted = await boot("#agent-app", {
        originUrl: siteBase,
        sandboxWorkerUrl: new URL("runtime/sandbox-worker.js", siteBase).href,
      });
      AssistantMount.engine = booted.engine;
      const needsKey = AssistantMount.needsKey(booted.engine);
      if (status) {
        status.textContent = needsKey
          ? "The assistant needs an AI provider key. Add one in AI model settings below, and it can read this page and plan with you."
          : "Assistant connected to this page.";
      }
      if (!needsKey) {
        AssistantMount.greet();
      }
      return booted.engine;
    } catch (error) {
      // The page must keep working without the assistant.
      if (status) {
        status.textContent = "The assistant could not load. You can still use the page directly.";
      }
      console.error("Assistant startup failed", error);
      return null;
    }
  }

  /**
   * Tell whether the chat needs the visitor's key before it can answer, the same test the
   * runtime uses for its "API key required" badge.
   *
   * @param engine: The runtime's engine.
   * @return: True when the network uses a real model and has no key.
   */
  static needsKey(engine) {
    return !engine.mockLLM
      && !engine.publisherFundedLLM
      && (!engine.byokKey || engine.byokKey === "demo");
  }

  /**
   * Replace the runtime's general first chat message with GREETING.
   */
  static greet() {
    const first = document.querySelector("#ns-msgs .ns-msg.bot");
    if (first) {
      first.textContent = AssistantMount.GREETING;
    }
  }
}

// Boot only in a browser. Node tests import this file to reach the class.
if (typeof window !== "undefined") {
  await AssistantMount.start();
}
