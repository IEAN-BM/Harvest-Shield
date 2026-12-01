"use client";

import { useState } from "react";
import HarvestShieldDemo from "@/components/HarvestShieldDemo";
import PresentationAdditions from "@/components/PresentationAdditions";
import PresentationSections from "@/components/PresentationSections";

type View = "website" | "app";

export default function HarvestShieldExperience() {
  const [view, setView] = useState<View>("website");

  return (
    <div className="hs-experience">
      <nav className="hs-view-switch" aria-label="Choose a layout">
        <button type="button" aria-pressed={view === "website"} onClick={() => setView("website")}>
          Website view
        </button>
        <button type="button" aria-pressed={view === "app"} onClick={() => setView("app")}>
          App view
        </button>
      </nav>

      <section aria-label="Website layout" hidden={view !== "website"}>
        <HarvestShieldDemo />
      </section>
      <section aria-label="App layout" hidden={view !== "app"}>
        <PresentationSections showPartFour={false} />
        <PresentationAdditions />
      </section>

      <style jsx>{`
        .hs-view-switch{display:flex;justify-content:center;gap:8px;padding:14px;background:#f4f7f4}
        .hs-view-switch button{border:1px solid #20513e;border-radius:999px;padding:9px 18px;background:#fff;color:#20513e;font:600 14px Arial,Helvetica,sans-serif;cursor:pointer}
        .hs-view-switch button[aria-pressed="true"]{background:#20513e;color:#fff}
        .hs-view-switch button:focus-visible{outline:3px solid #f5a234;outline-offset:2px}
      `}</style>
    </div>
  );
}
