import type { Metadata } from "next";
import "@/components/site/frost/frost.css";
import { ritualInfo } from "@/lib/invitation/rituals";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { FluidCover } from "@/components/site/TemplateCover";
import { TemplateGallery, type GalleryItem } from "@/components/site/TemplateGallery";
import { galleryTemplates } from "@/lib/invitation/templates";

export const metadata: Metadata = {
  title: "Invitation designs",
  description:
    "Digital invitation designs for weddings, homecomings, mehendi nights, birthdays, Avurudu, Christmas and more. Preview each one live on a phone and make it yours.",
};

function items(): GalleryItem[] {
  return galleryTemplates().map((t) => ({
    id: t.id,
    name: t.name,
    meaning: t.meaning,
    occasion: t.occasion,
    alsoFor: t.alsoFor,
    tags: t.tags,
    opening: ritualInfo[t.theme.ritual].label,
    hasOpening: t.theme.ritual !== "none",
    cover: <FluidCover templateId={t.id} />,
  }));
}

export default function TemplatesPage() {
  return (
    <>
      <SiteHeader />
      <main className="frost-page frost-section-end">
        <div className="frost-in">
          <header className="frost-page-head">
            <h1>Find the design that feels like you.</h1>
            <p className="frost-lede">
              Every design is shown exactly as it looks on a phone. Tap one for a quick look, try the opening, then make it yours.
              Colours, lettering, ornaments and wording can all change.
            </p>
            <p className="frost-page-note">
              Tap the heart on the ones you love, as many times as you wish. No sign in. A cookie remembers your likes on
              this device.
            </p>
          </header>
          <TemplateGallery items={items()} />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
