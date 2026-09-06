import type { MDXComponents } from "mdx/types";
import { mdxComponents } from "@/lib/mdx-map";

export function useMDXComponents(): MDXComponents {
  return mdxComponents;
}
