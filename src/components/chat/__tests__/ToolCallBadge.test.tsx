import { test, expect, afterEach } from "vitest";
import { render, screen, cleanup } from "@testing-library/react";
import { ToolCallBadge, getToolCallLabel } from "../ToolCallBadge";
import type { ToolInvocation } from "ai";

afterEach(() => {
  cleanup();
});

// Group A — getToolCallLabel pure function

test("str_replace_editor create → Creating <basename>", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "create", path: "/App.jsx" })
  ).toBe("Creating App.jsx");
});

test("str_replace_editor str_replace → Editing <basename>", () => {
  expect(
    getToolCallLabel("str_replace_editor", {
      command: "str_replace",
      path: "/components/Card.jsx",
    })
  ).toBe("Editing Card.jsx");
});

test("str_replace_editor insert → Editing <basename>", () => {
  expect(
    getToolCallLabel("str_replace_editor", {
      command: "insert",
      path: "/components/Card.jsx",
    })
  ).toBe("Editing Card.jsx");
});

test("str_replace_editor view → Reading <basename>", () => {
  expect(
    getToolCallLabel("str_replace_editor", { command: "view", path: "/App.jsx" })
  ).toBe("Reading App.jsx");
});

test("str_replace_editor undo_edit → Undoing edit in <basename>", () => {
  expect(
    getToolCallLabel("str_replace_editor", {
      command: "undo_edit",
      path: "/App.jsx",
    })
  ).toBe("Undoing edit in App.jsx");
});

test("file_manager rename → Renaming old → new", () => {
  expect(
    getToolCallLabel("file_manager", {
      command: "rename",
      path: "/old.jsx",
      new_path: "/new.jsx",
    })
  ).toBe("Renaming old.jsx → new.jsx");
});

test("file_manager delete → Deleting <basename>", () => {
  expect(
    getToolCallLabel("file_manager", { command: "delete", path: "/src/App.jsx" })
  ).toBe("Deleting App.jsx");
});

test("unknown toolName falls back to raw toolName", () => {
  expect(getToolCallLabel("some_future_tool", {})).toBe("some_future_tool");
});

// Group B — Component rendering

test("shows spinner when state is 'call'", () => {
  const toolInvocation: ToolInvocation = {
    state: "call",
    toolCallId: "1",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
  };
  const { container } = render(<ToolCallBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("Creating App.jsx")).toBeDefined();
  expect(container.querySelector(".animate-spin")).not.toBeNull();
});

test("shows spinner when state is 'partial-call'", () => {
  const toolInvocation: ToolInvocation = {
    state: "partial-call",
    toolCallId: "2",
    toolName: "str_replace_editor",
    args: { command: "view", path: "/App.jsx" },
  };
  const { container } = render(<ToolCallBadge toolInvocation={toolInvocation} />);
  expect(container.querySelector(".animate-spin")).not.toBeNull();
  expect(container.querySelector(".bg-emerald-500")).toBeNull();
});

test("shows green dot when state is 'result'", () => {
  const toolInvocation: ToolInvocation = {
    state: "result",
    toolCallId: "3",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/App.jsx" },
    result: "ok",
  };
  const { container } = render(<ToolCallBadge toolInvocation={toolInvocation} />);
  expect(container.querySelector(".bg-emerald-500")).not.toBeNull();
  expect(container.querySelector(".animate-spin")).toBeNull();
});

test("displays friendly label and hides raw toolName in result state", () => {
  const toolInvocation: ToolInvocation = {
    state: "result",
    toolCallId: "4",
    toolName: "str_replace_editor",
    args: { command: "create", path: "/components/Button.jsx" },
    result: "ok",
  };
  render(<ToolCallBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("Creating Button.jsx")).toBeDefined();
  expect(screen.queryByText("str_replace_editor")).toBeNull();
});

test("displays friendly label for file_manager in call state", () => {
  const toolInvocation: ToolInvocation = {
    state: "call",
    toolCallId: "5",
    toolName: "file_manager",
    args: { command: "delete", path: "/src/old.jsx" },
  };
  render(<ToolCallBadge toolInvocation={toolInvocation} />);
  expect(screen.getByText("Deleting old.jsx")).toBeDefined();
});

test("badge has correct visual classes", () => {
  const toolInvocation: ToolInvocation = {
    state: "call",
    toolCallId: "6",
    toolName: "str_replace_editor",
    args: { command: "view", path: "/App.jsx" },
  };
  const { container } = render(<ToolCallBadge toolInvocation={toolInvocation} />);
  const badge = container.firstChild as HTMLElement;
  expect(badge.className).toContain("inline-flex");
  expect(badge.className).toContain("font-mono");
  expect(badge.className).toContain("border-neutral-200");
  expect(badge.className).toContain("bg-neutral-50");
});

// Group C — Edge cases

test("file_manager rename with missing new_path omits arrow", () => {
  expect(
    getToolCallLabel("file_manager", { command: "rename", path: "/App.jsx" })
  ).toBe("Renaming App.jsx");
});

test("deeply nested path shows basename only", () => {
  expect(
    getToolCallLabel("str_replace_editor", {
      command: "str_replace",
      path: "/a/b/c/Deep.tsx",
    })
  ).toBe("Editing Deep.tsx");
});
