import React, { useState, useEffect } from "react";
import { cn } from "../utils/cn";

interface TextShimmerProps {
  children: React.ReactNode;
  as?: React.ElementType;
  className?: string;
  duration?: number;
  spread?: number;
  delay?: number;
}

function TextShimmerComponent({
  children,
  as: Component = "p",
  className,
  delay = 0,
}: TextShimmerProps) {
  const [shouldAnimate, setShouldAnimate] = useState(delay === 0);

  useEffect(() => {
    if (delay > 0) {
      const timer = setTimeout(() => {
        setShouldAnimate(true);
      }, delay * 1_000);
      return () => clearTimeout(timer);
    }
  }, [delay]);

  return (
    <Component
      className={cn(
        "an-text-shimmer",
        shouldAnimate && "an-text-shimmer--active",
        className,
      )}
    >
      {children}
    </Component>
  );
}

export const TextShimmer = React.memo(TextShimmerComponent);
