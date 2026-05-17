"use client";

import { useEffect, useState } from "react";
import { defaultPortalContent } from "@/data/portal";
import { fetchPortalContent } from "@/lib/portalContent";

export function usePortalContent() {
  const [content, setContent] = useState(defaultPortalContent);

  useEffect(() => {
    let isMounted = true;

    fetchPortalContent().then((nextContent) => {
      if (isMounted) {
        setContent(nextContent);
      }
    });

    return () => {
      isMounted = false;
    };
  }, []);

  return content;
}
