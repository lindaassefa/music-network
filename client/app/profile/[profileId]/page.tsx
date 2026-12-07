"use client";

import { useParams } from "next/navigation";
import ProfileScreen from "../../(music-network)/profile/ProfileScreen";

export default function PublicProfilePage() {
  const params = useParams<{ profileId: string }>();
  return <ProfileScreen profileId={params.profileId} />;
}
