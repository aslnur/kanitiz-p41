import type { NextConfig } from "next";

const ayar: NextConfig = {
  // Örnek PDF'ler public/ dışında durur; Vercel paketine ayrıca eklenir.
  outputFileTracingIncludes: { "/api/belgeler/[belgeId]/[surum]": ["./ornek-belgeler/**"] },
  async headers() {
    return [{ source: "/:yol*", headers: [{ key: "X-Content-Type-Options", value: "nosniff" }, { key: "Referrer-Policy", value: "same-origin" }] }];
  },
};
export default ayar;
