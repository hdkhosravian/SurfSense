"use client";

import React from "react";
import {
  FileSpreadsheet,
  FileText,
  Globe,
  Headphones,
  Image as ImageIcon,
  Presentation,
  StickyNote,
} from "lucide-react";
import type { DocumentFormat } from "@/lib/types";

interface FormatIconProps {
  format: DocumentFormat;
  className?: string;
}

export const FormatIcon = React.memo(function FormatIcon({
  format,
  className = "h-4 w-4 text-primary shrink-0",
}: FormatIconProps) {
  switch (format) {
    case "xlsx":
    case "csv":
      return <FileSpreadsheet className={className} />;
    case "pptx":
      return <Presentation className={className} />;
    case "audio":
      return <Headphones className={className} />;
    case "image":
      return <ImageIcon className={className} />;
    case "web":
      return <Globe className={className} />;
    case "note":
      return <StickyNote className={className} />;
    default:
      return <FileText className={className} />;
  }
});
