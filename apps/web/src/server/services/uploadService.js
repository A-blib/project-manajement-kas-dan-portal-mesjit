import { hasSupabaseServerEnv } from "@/lib/env";
import { createAdminClient } from "@/lib/supabase/admin";

const PORTAL_BUCKET = "portal-assets";
const MAX_IMAGE_SIZE = 4 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"];

export async function uploadPortalImage(file, folder = "portal") {
  if (!hasSupabaseServerEnv()) {
    throw new Error("Supabase belum dikonfigurasi untuk upload file.");
  }

  if (!file) {
    throw new Error("File gambar wajib dipilih.");
  }

  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    throw new Error("Format gambar harus JPG, PNG, WEBP, atau GIF.");
  }

  if (file.size > MAX_IMAGE_SIZE) {
    throw new Error("Ukuran gambar maksimal 4MB.");
  }

  const supabase = createAdminClient();
  const extension = file.name.split(".").pop()?.toLowerCase() || "jpg";
  const cleanFolder = folder.replace(/[^a-z0-9-]/gi, "-").toLowerCase();
  const filePath = `${cleanFolder}/${Date.now()}-${crypto.randomUUID()}.${extension}`;
  const buffer = Buffer.from(await file.arrayBuffer());

  const { error } = await supabase.storage
    .from(PORTAL_BUCKET)
    .upload(filePath, buffer, {
      cacheControl: "31536000",
      contentType: file.type,
      upsert: false,
    });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from(PORTAL_BUCKET).getPublicUrl(filePath);

  return {
    path: filePath,
    publicUrl: data.publicUrl,
  };
}
