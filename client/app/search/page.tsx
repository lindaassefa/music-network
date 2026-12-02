import { Suspense } from "react";
import SearchScreen from "./SearchScreen";

export default function SearchPage() {
  return (
    <Suspense fallback={<p>Loading search...</p>}>
      <SearchScreen />
    </Suspense>
  );
}
