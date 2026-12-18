import { act } from "react";
import { createRoot } from "react-dom/client";
import { describe, expect, it } from "vitest";
import { Snowfall } from "../src/react";

// Tells React this is a test environment, so act() works
(globalThis as { IS_REACT_ACT_ENVIRONMENT?: boolean }).IS_REACT_ACT_ENVIRONMENT = true;

describe("<Snowfall />", () => {
  it("adds the snow while mounted and takes it away with enabled={false}", async () => {
    const host = document.createElement("div");
    document.body.appendChild(host);
    const root = createRoot(host);

    await act(() => root.render(<Snowfall />));
    expect(document.querySelector(".encrivo-snow-toggle")).not.toBeNull();
    expect(host.innerHTML).toBe("");

    await act(() => root.render(<Snowfall enabled={false} />));
    expect(document.querySelector(".encrivo-snow-toggle")).toBeNull();

    await act(() => root.unmount());
  });
});
