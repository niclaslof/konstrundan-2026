import type { MetadataRoute } from "next";
import { IS_PUBLIC } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return { rules: IS_PUBLIC ? { userAgent: "*", allow: "/" } : { userAgent: "*", disallow: "/" } };
}
