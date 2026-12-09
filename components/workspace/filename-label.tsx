import React from "react";
import { formatFilenameParts } from "@/lib/research-engine";
import { cn } from "@/lib/utils";

interface FilenameLabelProps {
  title: string;
  className?: string;
  showExtension?: boolean;
}

/**
 * Renders Persian filenames alongside Latin extensions without RTL BiDi reversal.
 */
export function FilenameLabel({
  title,
  className,
  showExtension = true,
}: FilenameLabelProps) {
  const { base, ext } = formatFilenameParts(title);

  return (
    <span className={cn("inline-flex items-baseline gap-1.5 min-w-0 max-w-full", className)}>
      <span className="truncate">{base}</span>
      {showExtension && ext && (
        <span
          dir="ltr"
          className="font-mono text-[10px] font-medium text-muted-foreground shrink-0 uppercase"
        >
          .{ext}
        </span>
      )}
    </span>
  );
}
