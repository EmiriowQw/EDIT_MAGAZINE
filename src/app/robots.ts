import type { MetadataRoute } from "next";
import { store } from "@/lib/config/store";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/admin", "/api", "/checkout", "/cart", "/wishlist"],
    },
    sitemap: new URL("/sitemap.xml", store.url).toString(),
  };
}
