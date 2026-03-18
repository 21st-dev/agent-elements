import React from "react";
import { motion, AnimatePresence } from "motion/react";

export function PopoverShell({
  open,
  onClose,
  anchor = "right",
  width = "w-[200px]",
  children,
}: {
  open: boolean;
  onClose: () => void;
  anchor?: "left" | "right";
  width?: string;
  children: React.ReactNode;
}) {
  return (
    <AnimatePresence>
      {open && (
        <>
          <motion.div
            className="fixed inset-0 z-40"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />
          <motion.div
            className={`absolute bottom-full ${anchor === "right" ? "right-0" : "left-0"} mb-2 ${width} overflow-auto rounded-[10px] border border-an-border-color bg-an-background text-an-foreground shadow-[0_4px_12px_rgba(0,0,0,0.1)] text-sm z-50`}
            initial={{ opacity: 0, scale: 0.95, y: 4 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 4 }}
            transition={{ duration: 0.15 }}
          >
            <div className="p-1 flex flex-col gap-px">{children}</div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
