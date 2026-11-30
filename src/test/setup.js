import { cleanup } from "@testing-library/react";
import "@testing-library/jest-dom/vitest";
import { afterEach } from "vitest";

class TestPointerEvent extends window.MouseEvent {
  constructor(type, init = {}) {
    super(type, init);
    Object.defineProperty(this, "pointerId", {
      value: init.pointerId ?? 1,
    });
  }
}

Object.defineProperty(window, "PointerEvent", {
  configurable: true,
  value: TestPointerEvent,
});

Object.defineProperty(HTMLElement.prototype, "setPointerCapture", {
  configurable: true,
  value() {},
});

afterEach(cleanup);
