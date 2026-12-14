import type { NextConfig } from "next";

const statique = process.env.NEXT_PUBLIC_EXPORT_STATIQUE === "1";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  ...(statique && {
    output: "export",
    trailingSlash: true,
    // Les pages sont en .tsx. La seule route .ts lit le pipeline local depuis Node.
    pageExtensions: ["tsx"],
  }),
};

export default nextConfig;
