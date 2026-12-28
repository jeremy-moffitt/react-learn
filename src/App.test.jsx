import { fireEvent, render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import App from "./App.jsx";
import { courses, lessons } from "./lessons.js";

describe("lesson data", () => {
  it("uses unique IDs and assigns each lesson to a learning track", () => {
    const ids = lessons.map((lesson) => lesson.id);

    expect(new Set(ids).size).toBe(lessons.length);
    expect(lessons.every((lesson) => lesson.track)).toBe(true);
    expect(lessons.filter((lesson) => lesson.track === "getting-started")).toHaveLength(5);
    expect(lessons.filter((lesson) => lesson.track === "intermediate")).toHaveLength(6);
    expect(courses.python.lessons).toHaveLength(10);
    expect(courses.java.lessons).toHaveLength(10);
  });
});

describe("course navigation", () => {
  it("switches between React, Python, and Java courses", () => {
    render(<App />);

    const selector = screen.getByRole("combobox", { name: "Choose course" });
    fireEvent.change(selector, { target: { value: "python" } });

    expect(screen.getByRole("heading", { name: "Run your first Python program" })).toBeInTheDocument();
    expect(screen.getByText("0 of 10 lessons complete")).toBeInTheDocument();

    fireEvent.change(selector, { target: { value: "java" } });

    expect(screen.getByRole("heading", { name: "Run your first Java program" })).toBeInTheDocument();
    expect(screen.getByText("0 of 10 lessons complete")).toBeInTheDocument();
  });

  it("collapses and expands lesson groups, and opens a selected lesson", () => {
    render(<App />);

    const intermediateToggle = screen.getByRole("button", {
      name: /Intermediate Lessons/,
    });
    fireEvent.click(intermediateToggle);

    expect(intermediateToggle).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("button", { name: /Effects/ })).not.toBeInTheDocument();

    fireEvent.click(intermediateToggle);
    fireEvent.click(screen.getByRole("button", { name: /Reorder a list/ }));

    expect(
      screen.getByRole("heading", { name: "Build a drag-and-drop ordered list" }),
    ).toBeInTheDocument();
  });

  it("marks the current lesson complete and advances the course", () => {
    render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /Mark complete/ }));

    expect(screen.getByRole("heading", { name: "The building blocks: components" })).toBeInTheDocument();
    expect(screen.getByText("1 of 11 lessons complete")).toBeInTheDocument();
  });
});

describe("lesson demos", () => {
  it("increments the counter demo", () => {
    const { container } = render(<App />);

    fireEvent.click(screen.getByRole("button", { name: /State & events/ }));
    fireEvent.click(screen.getByRole("button", { name: /Add one/ }));

    expect(container.querySelector(".demo-count")).toHaveTextContent("1");
  });

  it("previews and commits pointer-driven list reordering", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Reorder a list/ }));

    const list = container.querySelector(".reorder-list");
    const firstItem = screen.getByRole("button", { name: /Plan the feature/ });
    fireEvent.pointerDown(firstItem, {
      button: 0,
      clientY: 10,
      pointerId: 7,
    });
    fireEvent.pointerMove(list, { clientY: 80, pointerId: 7 });

    expect(list.querySelector(".is-drop-target")).toBeInTheDocument();
    expect(list.querySelector(".is-impacted")).toBeInTheDocument();

    fireEvent.pointerUp(list, { clientY: 80, pointerId: 7 });

    const order = within(list)
      .getAllByRole("button")
      .map((button) => button.querySelector("span:nth-child(2)").textContent);
    expect(order).toEqual([
      "Build the interface",
      "Test the interaction",
      "Ship the improvement",
      "Plan the feature",
    ]);
  });

  it("moves list entries with the arrow keys", () => {
    const { container } = render(<App />);
    fireEvent.click(screen.getByRole("button", { name: /Reorder a list/ }));

    const list = container.querySelector(".reorder-list");
    fireEvent.keyDown(screen.getByRole("button", { name: /Plan the feature/ }), {
      key: "ArrowDown",
    });

    const order = within(list)
      .getAllByRole("button")
      .map((button) => button.querySelector("span:nth-child(2)").textContent);
    expect(order).toEqual([
      "Build the interface",
      "Plan the feature",
      "Test the interaction",
      "Ship the improvement",
    ]);
  });
});
