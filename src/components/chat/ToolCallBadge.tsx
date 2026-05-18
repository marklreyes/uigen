"use client";

import type { ToolInvocation } from "ai";
import { Loader2 } from "lucide-react";

function basename(path: unknown): string {
  if (typeof path !== "string" || path.length === 0) return "";
  return path.split("/").filter(Boolean).pop() ?? path;
}

export function getToolCallLabel(
  toolName: string,
  args: Record<string, unknown>
): string {
  const cmd = typeof args.command === "string" ? args.command : null;

  if (toolName === "str_replace_editor") {
    const name = basename(args.path);
    switch (cmd) {
      case "create":
        return `Creating ${name}`;
      case "str_replace":
      case "insert":
        return `Editing ${name}`;
      case "view":
        return `Reading ${name}`;
      case "undo_edit":
        return `Undoing edit in ${name}`;
      default:
        return toolName;
    }
  }

  if (toolName === "file_manager") {
    const name = basename(args.path);
    switch (cmd) {
      case "rename": {
        const newName = basename(args.new_path);
        return newName ? `Renaming ${name} → ${newName}` : `Renaming ${name}`;
      }
      case "delete":
        return `Deleting ${name}`;
      default:
        return toolName;
    }
  }

  return toolName;
}

interface ToolCallBadgeProps {
  toolInvocation: ToolInvocation;
}

export function ToolCallBadge({ toolInvocation }: ToolCallBadgeProps) {
  const label = getToolCallLabel(
    toolInvocation.toolName,
    toolInvocation.args as Record<string, unknown>
  );
  const isDone = toolInvocation.state === "result";

  return (
    <div className="inline-flex items-center gap-2 mt-2 px-3 py-1.5 bg-neutral-50 rounded-lg text-xs font-mono border border-neutral-200">
      {isDone ? (
        <div className="w-2 h-2 rounded-full bg-emerald-500" />
      ) : (
        <Loader2 className="w-3 h-3 animate-spin text-blue-600" />
      )}
      <span className="text-neutral-700">{label}</span>
    </div>
  );
}
