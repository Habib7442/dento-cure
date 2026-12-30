/**
 * One-off: replace the doctor's photo and avatar in Sanity, then delete the old image assets
 * if nothing uses them anymore. Changes only the "doctor" document's photo and avatar fields.
 *
 *   npx tsx scripts/update-doctor-photos.ts <photo.webp> <avatar.webp>
 */
import { readFile } from "node:fs/promises";
import path from "node:path";
import { createClient } from "@sanity/client";
import { apiVersion, sanityProject, sanityWriteToken } from "../sanity/env";

process.loadEnvFile(path.join(process.cwd(), ".env.local"));
const client = createClient({ ...sanityProject(), apiVersion, token: sanityWriteToken(), useCdn: false });

const ALT = "Dr. Dibyojyoti Majumder, dental surgeon at Dent-O-Care";

async function upload(file: string) {
  const asset = await client.assets.upload("image", await readFile(file), { filename: path.basename(file) });
  console.log(`uploaded ${path.basename(file)} -> ${asset._id}`);
  return asset._id;
}

async function main() {
  const [photoFile, avatarFile] = process.argv.slice(2);
  if (!photoFile || !avatarFile) throw new Error("Usage: tsx scripts/update-doctor-photos.ts <photo> <avatar>");

  const before = await client.fetch<{ photo?: string; avatar?: string }>(
    `*[_id == "doctor"][0]{ "photo": photo.asset._ref, "avatar": avatar.asset._ref }`,
  );

  const photoId = await upload(path.resolve(photoFile));
  const avatarId = await upload(path.resolve(avatarFile));

  await client
    .patch("doctor")
    .set({
      photo: {
        _type: "image",
        asset: { _type: "reference", _ref: photoId },
        alt: ALT,
        // Focus on his face: top-centre, about 30% from the top
        hotspot: { _type: "sanity.imageHotspot", x: 0.5, y: 0.3, width: 0.5, height: 0.4 },
        crop: { _type: "sanity.imageCrop", top: 0, bottom: 0, left: 0, right: 0 },
      },
      avatar: { _type: "image", asset: { _type: "reference", _ref: avatarId }, alt: ALT },
    })
    .commit();
  console.log("doctor document updated");

  // Remove the previous assets from the media library, but only if nothing else uses them
  for (const old of [before.photo, before.avatar]) {
    if (!old || old === photoId || old === avatarId) continue;
    const refs = await client.fetch<number>(`count(*[references($id)])`, { id: old });
    if (refs === 0) {
      await client.delete(old);
      console.log(`deleted unused asset ${old}`);
    } else {
      console.log(`kept ${old} (still used by ${refs} document(s))`);
    }
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
