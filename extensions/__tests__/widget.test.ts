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

  it("cuts a long roast to the pane width, because pi exits on any wider line", () => {
    const port = createFakePort();
    const widget = createWidget(port);
    widget.render(
      "You asked the AI the same question four different ways hoping for a different answer. This is not how truth works.",
      "accent",
    );

    const factory = port.lastWidget as (tui: unknown, theme: { fg: (c: string, t: string) => string }) => { render: (width: number) => string[] };
    const fakeTheme = { fg: (_c: string, t: string) => t };
    const line = factory(null, fakeTheme).render(20)[0];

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
