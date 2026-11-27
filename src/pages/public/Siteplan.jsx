import React, { Suspense, lazy } from "react";
import { useSearchParams } from "react-router-dom";

const DenahPeta = lazy(() => import("../../denah/DenahPeta"));

export default function Siteplan() {
  // Link yang dibagikan (?kavling=<id>) langsung membuka kavlingnya.
  const [searchParams] = useSearchParams();

  return (
    <section className="pl-mappage">
      <h1 className="sr-only">Denah kavling</h1>
      <Suspense fallback={<p className="pl-mappage__wait" role="status">Membuka denah…</p>}>
        <DenahPeta sharedLotId={searchParams.get("kavling") ?? ""} />
      </Suspense>
    </section>
  );
}
