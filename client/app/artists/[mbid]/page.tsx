"use client";

import { Suspense } from "react";
import { useParams } from "next/navigation";
import ArtistScreen from "./ArtistScreen";

export default function ArtistPage() {
  const params = useParams<{ mbid: string }>();
  return (
    <Suspense fallback={<p>Loading artist from MusicBrainz...</p>}>
      <ArtistScreen mbid={params.mbid} />
    </Suspense>
  );
}
