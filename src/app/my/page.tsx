import { Suspense } from "react";
import { MyCards } from "@/components/dashboard/MyCards";

export default function MyCardsPage() {
  return (
    <Suspense fallback={<p role="status">Opening your invitations…</p>}>
      <MyCards />
    </Suspense>
  );
}
