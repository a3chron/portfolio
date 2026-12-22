"use client";

import { Atom, Braces, Check, Rss, RssIcon, X } from "lucide-react";
import { useState } from "react";

const links = [
  { name: "rss", url: "https://a3chron.dev/feed.xml", icon: Rss },
  { name: "atom", url: "https://a3chron.dev/atom.xml", icon: Atom },
  { name: "json", url: "https://a3chron.dev/feed.json", icon: Braces },
];

export default function RSSLinks() {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  const copyToClipboard = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch (err) {
      console.error("Failed to copy: ", err);
    }
  };

  return (
    <div className="absolute hidden md:block z-10 right-2 bottom-14 overflow-hidden pt-9">
      {/* Clicks on the buttons inside bubble up and toggle the list. */}
      {/* biome-ignore lint/a11y/noStaticElementInteractions: the buttons are what's interactive */}
      {/* biome-ignore lint/a11y/useKeyWithClickEvents: keyboard clicks on them bubble up too */}
      <div
        title="Click to copy rss link"
        onClick={() => setIsOpen((prevBool) => !prevBool)}
        className="rounded-3xl bg-ink text-mantle p-2"
      >
        <div
          className={`absolute flex top-1 text-ink right-3 cursor-pointer duration-500 ${
            !isOpen && "translate-x-full opacity-0 transition-transform"
          }`}
        >
          <span className="text-xs -translate-y-2">Click to copy url</span>
          <X className="shrink-0" />
        </div>
        {isOpen ? (
          <ul className="space-y-2 p-2 px-4">
            {links.map((link) => (
              <li key={link.url}>
                <button
                  type="button"
                  onClick={() => copyToClipboard(link.url)}
                  className="cursor-pointer flex items-center gap-2"
                >
                  <link.icon size={12} />
                  {link.name}
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <button type="button" aria-label="Show feed links" className="block">
            {copied ? <Check /> : <RssIcon />}
          </button>
        )}
      </div>
    </div>
  );
}
