import { MyCards } from "@/components/dashboard/MyCards";

export default function MyCardsPage() {
  return (
    <>
      <p className="label text-brand">My cards</p>
      <h1 className="display mt-3 text-5xl sm:text-6xl">Your invitations</h1>
      <p className="mb-8 mt-4 max-w-xl text-sm leading-relaxed text-fg/85 sm:mb-10">
        Resume drafts on this device or manage your saved invitations. No account needed.
      </p>
      <MyCards />
    </>
  );
}
