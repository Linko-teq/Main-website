import { productCatalog } from "@/lib/product-catalog";

export const dynamic = "force-static";
export function GET() {
  return Response.json(productCatalog(), { headers: { "Cache-Control": "public, max-age=300, s-maxage=3600", "X-Robots-Tag": "noindex" } });
}
