import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { cx } from "@/lib/utils";

interface TooltipProps {
  content: string;
  children: ReactNode;
  className?: string;
  position?: "top" | "bottom";
}

const VIEWPORT_PADDING = 8;
const GAP = 6;

export function Tooltip({
  content,
  children,
  className,
  position = "top",
}: TooltipProps) {
  const id = useId();
  const triggerRef = useRef<HTMLSpanElement>(null);
  const tooltipRef = useRef<HTMLSpanElement>(null);
  const [visible, setVisible] = useState(false);
  const [style, setStyle] = useState<{ top: number; left: number }>({
    top: 0,
    left: 0,
  });

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    const tooltip = tooltipRef.current;
    if (!trigger) return;

    const rect = trigger.getBoundingClientRect();
    const tooltipWidth = tooltip?.offsetWidth ?? 0;
    const half = tooltipWidth / 2;

    let left = rect.left + rect.width / 2;
    left = Math.max(
      VIEWPORT_PADDING + half,
      Math.min(left, window.innerWidth - VIEWPORT_PADDING - half),
    );

    setStyle({
      top: position === "top" ? rect.top - GAP : rect.bottom + GAP,
      left,
    });
  }, [position]);

  useLayoutEffect(() => {
    if (!visible) return;
    updatePosition();
    const frame = requestAnimationFrame(() => updatePosition());
    return () => cancelAnimationFrame(frame);
  }, [visible, content, updatePosition]);

  useEffect(() => {
    if (!visible) return;

    const handleChange = () => updatePosition();
    window.addEventListener("scroll", handleChange, true);
    window.addEventListener("resize", handleChange);
    return () => {
      window.removeEventListener("scroll", handleChange, true);
      window.removeEventListener("resize", handleChange);
    };
  }, [visible, updatePosition]);

  return (
    <>
      <span
        ref={triggerRef}
        className={cx("inline-flex", className)}
        onMouseEnter={() => setVisible(true)}
        onMouseLeave={() => setVisible(false)}
        onFocus={() => setVisible(true)}
        onBlur={() => setVisible(false)}
        aria-describedby={visible ? id : undefined}
      >
        {children}
      </span>

      {visible &&
        createPortal(
          <span
            ref={tooltipRef}
            id={id}
            role="tooltip"
            style={{
              position: "fixed",
              top: style.top,
              left: style.left,
              transform:
                position === "top" ? "translate(-50%, -100%)" : "translate(-50%, 0)",
              zIndex: 9999,
            }}
            className="pointer-events-none max-w-none whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-xs font-medium text-white shadow-md dark:bg-slate-700"
          >
            {content}
          </span>,
          document.body,
        )}
    </>
  );
}
