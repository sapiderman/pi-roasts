import { truncateToWidth } from "@earendil-works/pi-tui";

// ─── Widget ─────────────────────────────────────────────────────────────────────

/**
 * Widget module — owns setWidget rendering.
 * Hides the "🔥 " prefix, the setWidget closure shape, and the WIDGET_KEY constant.
 */

export type ThemeFgColor =
  | "text" | "accent" | "muted" | "dim"
  | "success" | "error" | "warning"
  | "border" | "borderAccent" | "borderMuted";

export interface WidgetPort {
  setWidget(key: string, widget: any, options?: any): void;
}

export interface Widget {
  render(insult: string, color: ThemeFgColor): void;
  clear(): void;
}

const WIDGET_KEY = "pi-roast";

/**
 * Creates a Widget that renders roasts via the pi UI.
 * The port is a narrow slice of ExtensionAPI.ui — only setWidget is needed.
 */
export function createWidget(port: WidgetPort): Widget {
  function render(insult: string, color: ThemeFgColor): void {
    const text = "🔥 " + insult;
    port.setWidget(WIDGET_KEY, (_tui: unknown, theme: { fg: (color: string, text: string) => string }) => ({
      // pi exits on any rendered line wider than the pane, so cut the roast to the width it hands us.
      render: (width: number) => [truncateToWidth(theme.fg(color, text), width, theme.fg(color, "..."))],
      invalidate: () => {},
    }));
  }

  function clear(): void {
    port.setWidget(WIDGET_KEY, undefined);
  }

  return { render, clear };
}
