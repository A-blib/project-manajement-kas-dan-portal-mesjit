import { defaultPortalContent } from "@/data/portal";

export async function fetchPortalContent() {
  const response = await fetch("/api/portal-content", {
    cache: "no-store",
  });

  if (!response.ok) {
    return defaultPortalContent;
  }

  const result = await response.json();

  return {
    ...defaultPortalContent,
    ...result.content,
  };
}

export async function savePortalContent(content) {
  const response = await fetch("/api/portal-content", {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(content),
  });

  if (!response.ok) {
    const result = await response.json();
    throw new Error(result.message || "Gagal menyimpan konten portal.");
  }

  return response.json();
}
