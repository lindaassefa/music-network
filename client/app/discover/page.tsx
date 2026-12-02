import { Suspense } from "react";
import DiscoverScreen from "./DiscoverScreen";

export default function DiscoverPage() {
  return (
    <Suspense fallback={<p>Loading discover...</p>}>
      <DiscoverScreen />
    </Suspense>
  );
}
