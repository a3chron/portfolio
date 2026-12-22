"use client";

import { useEffect } from "react";

const setFavicon = (href: string) => {
  const link = document.querySelector<HTMLLinkElement>("link[rel~='icon']");
  if (link) link.href = href;
};

// Greys out the favicon while the tab isn't focused.
const ToggleFavicon = () => {
  useEffect(() => {
    const onBlur = () => setFavicon("/favicon.png");
    const onFocus = () => setFavicon("/a3-active.png");
    window.addEventListener("blur", onBlur);
    window.addEventListener("focus", onFocus);
    return () => {
      window.removeEventListener("blur", onBlur);
      window.removeEventListener("focus", onFocus);
    };
  }, []);
  return null;
};

export default ToggleFavicon;
