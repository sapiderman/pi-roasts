import { describe, it, expect, vi } from "vitest";
import { visibleWidth } from "@earendil-works/pi-tui";
import { createWidget, type WidgetPort } from "../widget.js";

function createFakePort(): WidgetPort & { lastWidget: unknown } {
  const port = {
    lastWidget: undefined as unknown,
    setWidget(_key: string, widget: unknown) {
      this.lastWidget = widget;
    },
  };
  return port;
}

describe("Widget", () => {
  it("render calls setWidget with a widget whose render() returns themed text", () => {
    const port = createFakePort();
    const widget = createWidget(port);

    widget.render("you're bad at this", "accent");

    // The widget is a factory function that receives (tui, theme)
    const factory = port.lastWidget as (tui: unknown, theme: { fg: (c: string, t: string) => string }) => { render: (width: number) => string[] };
    const fakeTheme = { fg: (c: string, t: string) => `[${c}]${t}` };
    const rendered = factory(null, fakeTheme);

    expect(rendered.render(80)).toEqual(["[accent]🔥 you're bad at this"]);
  });

  // pi's theme.fg wraps text in ANSI codes, which the truncator handles on a separate path from plain text.
  it.each([
    { name: "plain", fg: (_color: string, text: string) => text },
    { name: "ANSI-coloured", fg: (_color: string, text: string) => `\x1b[36m${text}\x1b[0m` },
  ])("cuts a long $name roast to the pane width, because pi exits on any wider line", ({ fg }) => {
    const port = createFakePort();
    const widget = createWidget(port);
    widget.render(
      "You asked the AI the same question four different ways hoping for a different answer. This is not how truth works.",
      "accent",
    );

    const factory = port.lastWidget as (tui: unknown, theme: { fg: (c: string, t: string) => string }) => { render: (width: number) => string[] };
    const line = factory(null, { fg }).render(20)[0];

    expect(visibleWidth(line)).toBeLessThanOrEqual(20);
    expect(line).toContain("🔥 You asked");
    expect(line).not.toContain("truth works");
  });

  it("clear calls setWidget with undefined", () => {
    const port = createFakePort();
    const widget = createWidget(port);

    widget.render("test", "accent");
    expect(port.lastWidget).toBeDefined();

    widget.clear();
    expect(port.lastWidget).toBeUndefined();
  });
});
