export default function PrivacyPage() {
  return (
    <div className="max-w-2xl">
      <h1 className="text-3xl text-ink">Privacy policy</h1>
      <p className="mt-4">
        music-network stores the account you create, the portfolio items and opportunities you post,
        applications, follows, bookmarks, and reviews.
      </p>
      <p className="mt-3">
        Your name, role, bio, portfolio, and public activity can be seen by other people, including
        visitors who are not signed in. If you set your profile to private, other people see your
        name, role, and bio only.
      </p>
      <p className="mt-3">
        Email and phone are shown on your own profile and are left out of everyone else’s view.
        Passwords are not shown. Your username cannot be changed after you register.
      </p>
      <p className="mt-3">
        Track search, artwork, and audio previews come from the iTunes Search API. Artist
        discovery comes from MusicBrainz. A local copy is saved only when someone bookmarks or
        reviews a track, or bookmarks a catalog artist. A catalog artist is not a music-network account.
      </p>
    </div>
  );
}
