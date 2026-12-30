import { revalidatePath, revalidateTag } from "next/cache";
import { type NextRequest, NextResponse } from "next/server";
import { parseBody } from "next-sanity/webhook";

/**
 * Sanity webhook: called when a document is published, changed or deleted.
 * Every Sanity query is cached with its document type as the tag (see src/lib/sanity/fetch.ts),
 * so this clears just that type. Clinic and SEO settings appear on every page, so those also
 * refresh the whole site.
 *
 * Setup: sanity.io/manage → your project → API → Webhooks → Create webhook (POST to this route,
 * projection {_type, _id}, secret = SANITY_REVALIDATE_SECRET).
 */

// Types that are used everywhere (navbar, footer, metadata, JSON-LD, legal pages)
const SITE_WIDE = new Set(["clinicSettings", "seoSettings"]);

export async function POST(req: NextRequest) {
  const secret = process.env.SANITY_REVALIDATE_SECRET;
  if (!secret) {
    console.error("[revalidate] SANITY_REVALIDATE_SECRET is not set");
    return NextResponse.json({ message: "Webhook is not configured" }, { status: 500 });
  }

  try {
    // Checks the signature and waits until the change is readable from the API
    const { isValidSignature, body } = await parseBody<{ _type?: string; _id?: string }>(req, secret, true);

    if (!isValidSignature) {
      return NextResponse.json({ message: "Invalid signature" }, { status: 401 });
    }
    if (!body?._type) {
      return NextResponse.json({ message: "Missing _type in the webhook body" }, { status: 400 });
    }

    // expire: 0 → the next visitor gets the new content (no stale page served)
    revalidateTag(body._type, { expire: 0 });
    if (SITE_WIDE.has(body._type)) revalidatePath("/", "layout");

    return NextResponse.json({ revalidated: true, type: body._type, id: body._id ?? null, now: Date.now() });
  } catch (error) {
    console.error("[revalidate] Webhook failed:", error);
    return NextResponse.json({ message: "Could not revalidate" }, { status: 500 });
  }
}
