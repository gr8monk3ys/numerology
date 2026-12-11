import { describe, it, expect } from "vitest";
import { isValidElement, type ReactNode } from "react";
import { DemoVideo } from "./DemoVideo";

type Props = { children?: ReactNode; src?: string; "aria-label"?: string; controls?: boolean; playsInline?: boolean; preload?: string };

const isNodeArray = (node: ReactNode): node is ReactNode[] => Array.isArray(node);

/** Every element in the tree DemoVideo returns, with its type, depth first. */
function elements(node: ReactNode): { type: unknown; props: Props }[] {
  if (isNodeArray(node)) return node.flatMap(elements);
  if (!isValidElement<Props>(node)) return [];
  return [{ type: node.type, props: node.props }, ...elements(node.props.children)];
}

describe("DemoVideo", () => {
  const tree = elements(DemoVideo());

  it("renders a section with the demo video", () => {
    expect(tree[0]?.type).toBe("section");
    const video = tree.find((e) => e.type === "video");
    expect(video?.props.src).toBe("/videos/numen-demo.mp4");
    expect(video?.props["aria-label"]).toBe("Numen demo video");
  });

  it("lets the visitor start it, without autoplay or a full download", () => {
    const video = tree.find((e) => e.type === "video");
    expect(video?.props.controls).toBe(true);
    expect(video?.props.playsInline).toBe(true);
    expect(video?.props.preload).toBe("metadata");
  });
});
