import { describe, it, expect } from "vitest";
import { existsSync } from "node:fs";
import { join } from "node:path";
import { isValidElement, type ReactNode } from "react";
import { DemoVideo } from "./DemoVideo";

type Props = {
  children?: ReactNode;
  src?: string;
  type?: string;
  kind?: string;
  srcLang?: string;
  default?: boolean;
  poster?: string;
  "aria-label"?: string;
  controls?: boolean;
  playsInline?: boolean;
  preload?: string;
};

const isNodeArray = (node: ReactNode): node is ReactNode[] => Array.isArray(node);

/** Every element in the tree DemoVideo returns, with its type, depth first. */
function elements(node: ReactNode): { type: unknown; props: Props }[] {
  if (isNodeArray(node)) return node.flatMap(elements);
  if (!isValidElement<Props>(node)) return [];
  return [{ type: node.type, props: node.props }, ...elements(node.props.children)];
}

const publicFile = (url: string) => join(process.cwd(), "public", url);

describe("DemoVideo", () => {
  const tree = elements(DemoVideo());
  const video = tree.find((e) => e.type === "video");
  const source = tree.find((e) => e.type === "source");
  const track = tree.find((e) => e.type === "track");

  it("renders a section with the demo video, its poster and English captions", () => {
    expect(tree[0]?.type).toBe("section");
    expect(video?.props["aria-label"]).toBe("Numen demo video");
    expect(source?.props.src).toBe("/videos/numen-demo-v2.mp4");
    expect(source?.props.type).toBe("video/mp4");
    expect(video?.props.poster).toBe("/videos/numen-demo-v2-poster.jpg");
    expect(track?.props.kind).toBe("captions");
    expect(track?.props.src).toBe("/videos/numen-demo-v2.vtt");
    expect(track?.props.srcLang).toBe("en");
    expect(track?.props.default).toBe(true);
  });

  it("points at files that exist", () => {
    for (const url of [source?.props.src, video?.props.poster, track?.props.src]) {
      expect(url && existsSync(publicFile(url))).toBe(true);
    }
  });

  it("lets the visitor start it, without autoplay or downloading it up front", () => {
    expect(video?.props.controls).toBe(true);
    expect(video?.props.playsInline).toBe(true);
    expect(video?.props.preload).toBe("none");
  });
});
