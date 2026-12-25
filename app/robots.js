import { NEW_HOST } from "@/components/app/moved";

export default function robots() {
  return {
    rules: { userAgent: "*", allow: "/" },
    sitemap: `https://${NEW_HOST}/sitemap.xml`,
  };
}
