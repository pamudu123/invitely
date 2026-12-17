import type { Metadata } from "next";
import "@/components/site/frost/frost.css";
import "@/components/site/gallery.css";
import { SiteFooter, SiteHeader } from "@/components/site/chrome";
import { TemplateGallery } from "@/components/site/TemplateGallery";

export const metadata: Metadata = {
  title: "Invitation designs",
  description:
    "Digital invitation designs for weddings, homecomings, mehendi nights, birthdays, Avurudu, Christmas and more. Preview each one live on a phone and make it yours.",
};

export default function TemplatesPage() {
  return (
    <>
      <SiteHeader />
      <main className="frost-page frost-section-end">
        <div className="frost-in">
          <TemplateGallery />
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
