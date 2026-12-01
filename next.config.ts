import type { NextConfig } from "next";
import createMDX from "@next/mdx";

const nextConfig: NextConfig = {
  pageExtensions: ["js", "jsx", "md", "mdx", "ts", "tsx"],
  turbopack: {
    root: process.cwd(),
  },
  redirects() {
    return [
      {
        source: "/ged0065/processes-in-the-natural-world",
        destination: "/ged0065/module-01",
        permanent: true,
      },
      {
        source: "/ged0065/effects-of-human-population",
        destination: "/ged0065/module-01",
        permanent: true,
      },
      {
        source: "/ged0065/earth-sun-and-moon",
        destination: "/ged0065/module-01",
        permanent: true,
      },
      {
        source: "/cs0081/cia-triad",
        destination: "/cs0081/module-03",
        permanent: true,
      },
    ];
  },
};

const withMDX = createMDX({
  options: {
    remarkPlugins: ["remark-gfm"],
    rehypePlugins: [],
  },
});

export default withMDX(nextConfig);
