import { createRoot, type Root } from "react-dom/client";
import type { ReactNode } from "react";
import { useEffect, useState } from "react";
import Constellation from "./Constellation";
import ScanGridButton from "./ScanGridButton";

const NAV_ITEMS = [
  { label: "About", href: "#about" },
  { label: "Work", href: "#work" },
  { label: "Notes", href: "#notes" },
  { label: "Contact", href: "#contact" },
];

declare global {
  interface Window {
    __ananyaPortfolioRoots?: WeakMap<HTMLElement, Root>;
  }
}

const rootRegistry =
  window.__ananyaPortfolioRoots ?? new WeakMap<HTMLElement, Root>();
window.__ananyaPortfolioRoots = rootRegistry;

function renderRoot(container: HTMLElement, content: ReactNode) {
  let root = rootRegistry.get(container);
  if (!root) {
    root = createRoot(container);
    rootRegistry.set(container, root);
  }
  root.render(content);
}

function useIsDarkTheme() {
  const [isDark, setIsDark] = useState(
    () => document.documentElement.dataset.theme === "dark"
  );

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setIsDark(document.documentElement.dataset.theme === "dark");
    });
    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["data-theme"],
    });
    return () => observer.disconnect();
  }, []);

  return isDark;
}

function ThemedConstellation() {
  const isDark = useIsDarkTheme();

  return (
    <Constellation
      dot={isDark ? "#c7a6ff" : "#8fb4e3"}
      line={isDark ? "#8b70b4" : "#c1d3e8"}
      dotHover={isDark ? "#f5ebff" : "#ff6a2b"}
      lineHover={isDark ? "#d2b7ff" : "#ff6a2b"}
      nodes={8}
      reach={10}
      lineWidth={0.7}
      lineGlow={isDark ? 12 : 8}
      dotSize={3}
      drift={5}
      parallax={4}
      cursor={12}
      style={{ width: "100%", height: "100%", minWidth: 0, minHeight: 0 }}
    />
  );
}

function ThemedNavigation() {
  const isDark = useIsDarkTheme();
  const colors = isDark
    ? {
        fill: "transparent",
        hoverFill: "#2d1c42",
        textColor: "#f7f3ff",
        hoverTextColor: "#f7f3ff",
      }
    : {
        fill: "transparent",
        hoverFill: "#eaf1fa",
        textColor: "#0d1a33",
        hoverTextColor: "#0d1a33",
      };
  const borderColor = isDark
    ? "rgba(241, 233, 255, 0.2)"
    : "rgba(13, 26, 51, 0.16)";
  const scanColor = isDark ? "#b99ce8" : "#ff6a2b";
  const iconColor = isDark ? "#f1e9ff" : "#0d1a33";
  const iconHoverColor = isDark ? "#d6b7ff" : "#ff6a2b";

  return (
    <>
      {NAV_ITEMS.map(({ label, href }) => (
        <ScanGridButton
          key={href}
          label={label}
          link={href}
          font={{
            fontFamily: '"DM Sans", Arial, sans-serif',
            fontSize: 12,
            fontWeight: 600,
            lineHeight: "1",
            letterSpacing: "0.02em",
          }}
          padding="9px 10px"
          rounded={100}
          colors={colors}
          border={{
            borderWidth: 1,
            borderStyle: "solid",
            borderColor,
          }}
          scan={{ color: scanColor, speed: 50 }}
          transition={{ type: "tween", duration: 0.24, ease: "easeInOut" }}
          style={{ minHeight: 36, whiteSpace: "nowrap" }}
          addIcon
          icon={{
            type: "symbol",
            symbol: "↗",
            color: iconColor,
            hoverColor: iconHoverColor,
            size: 12,
            side: "right",
          }}
        />
      ))}
    </>
  );
}

const backgroundMount = document.getElementById("background-root");
if (backgroundMount instanceof HTMLElement) {
  renderRoot(backgroundMount, <ThemedConstellation />);
}

const navigationMount = document.getElementById("main-navigation");
if (navigationMount instanceof HTMLElement) {
  renderRoot(navigationMount, <ThemedNavigation />);
}

