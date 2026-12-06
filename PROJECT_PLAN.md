# MuseLink Project Plan

Open-ended final project, Fall 2026. MuseLink is a professional networking site for musicians, producers, and music-industry professionals. Artists keep a portfolio and apply for work. Producers post collaboration opportunities and review applicants. Industry professionals, such as A&R, managers, and bookers, look for talent and post paid opportunities.

Track search, artwork, and audio previews come from the iTunes Search API. Artist discovery, genres, discographies, and collaboration credits come from the MusicBrainz API. Accounts, follows, portfolios, opportunities, applications, bookmarks, reviews, and the activity feed are stored in MongoDB. MusicBrainz artists are catalog records, not MuseLink accounts.

This is a graduate project, so the data model needs three user roles, three domain objects, two one-to-many relationships, and two many-to-many relationships.

Requirements: https://webdev-client.vercel.app/2026/fall/webdev/project/open-ended

The navigation diagram on that page is an image, and the labels are not readable as text. The routes below cover the six required screens: Login/Register, Home, Profile, Search/results, and Details. Opportunities, applications, and a privacy page are additional screens.

This file is the plan only. Application code comes after it.

| Item | Status |
| --- | --- |
| GitHub UML Design wiki | The diagram is ready. GitHub has not created the wiki repository yet, so the page named `Design` is not live. |
| Database relationship requirements | Clarified in section 2. Each association is counted once. |

## Stack

The stack matches what we have been using for Kambaz this semester.

- Frontend: Next.js, TypeScript, and Tailwind CSS, deployed on Vercel. The assignment mentions Bootstrap as an example from the older write-up. This term's client already uses Tailwind, so MuseLink will too. Padding, margins, alignment, and consistent dates still need to be visible in the UI.
- Backend: Node.js, Express, and TypeScript, deployed on Render. The API is a separate app, the same way `webdev-server` is separate from the Next client.
- Database: MongoDB Atlas and Mongoose.
- External APIs: iTunes Search API for tracks, albums, artwork, and 30-second previews. MusicBrainz for artist search, artist details, genres, discographies, and collaboration credits. Cover Art Archive supplies release artwork when MusicBrainz has a cover. All three are free and read-only. The local database is still required.

## Structure, following Kambaz

The server and the client data layer follow Kambaz. The screen URLs follow the assignment.

- `client/` and `server/` live in this repository. Vercel uses `client` as its root. Render uses `server`.
- `server/index.ts` sets up CORS, `express-session`, JSON parsing, and Mongoose, then registers one routes function per feature.
- Each feature folder has `schema.ts`, `model.ts`, `dao.ts`, and `routes.ts`.
- Documents use a string `_id` from `uuid`, and relationships store that string, as in Kambaz.
- A DAO is a function that returns create, read one, read all, read by predicate, update, and delete. Routes call the DAO with `async`/`await`.
- The signed-in user is stored on `req.session.currentUser`.
- Account routes use the course names: `POST /api/users/signup`, `POST /api/users/signin`, `POST /api/users/signout`, and `POST /api/users/profile`.
- The client uses one Axios instance with `withCredentials: true` and `NEXT_PUBLIC_HTTP_SERVER`. Pages call a `client.ts` module for that feature, the same pattern as `account/client.ts` in Kambaz.
- `AccountContext` holds the current user. A `Session` component calls `POST /api/users/profile` on load and restores the session.
- `seed.ts` runs after Mongo connects so Home has real records to show.
- Production cookies follow the Kambaz setup: `sameSite: "none"` and `secure: true` when `SERVER_ENV` is not `development`. The session is stored in MongoDB through `connect-mongo`, so a server restart keeps the login. `SESSION_SECRET` and `CLIENT_URL` are required in production. CORS in production allows only `CLIENT_URL`. In development it also allows localhost on ports 3000 and 3001.

Kambaz sends users to `/account/signin` and then `/dashboard`, and many of its pages require login. The assignment asks for `/` as the first page, along with `/login`, `/profile`, `/profile/{profileId}`, `/search`, and `/details/{id}`. Most MuseLink pages stay available to anonymous visitors. Reusing the Kambaz page map would miss those requirements, so only the server pattern is reused.

Profile ids, iTunes ids, MusicBrainz ids, search text, page offsets, and opportunity ids belong in the URL, so a reload shows the same page. Closing the privacy banner can use `localStorage`, since that is a browser preference and not page content.

## Catalog data

iTunes stays the source for `/search` and `/details/{itunesId}`. The browser still does not call `itunes.apple.com` directly. Express proxies the search and the lookup. iTunes does not honor `offset`, so the server requests enough rows for the current page, up to 200, and returns 12 at a time. Song results include `previewUrl`, and the details page plays that preview. A track document is still created only when someone bookmarks or reviews it.

MusicBrainz is a second read-only source, used for people and groups in the public music catalog. Express proxies it and sends the User-Agent MusicBrainz requires. Requests are queued so the app stays near one request per second. A 503 or 429 from MusicBrainz is returned to the client as a busy message, and the page keeps the search text so the user can try again.

`/discover` searches artists. `/discover?criteria={name}&offset={n}` is the result page. `/artists/{mbid}` shows the MusicBrainz name, type, country, genres, a page of release groups, and artist-to-artist relationship credits such as collaboration or band membership. Release covers, when they exist, come from Cover Art Archive. The page states that the listing is not a MuseLink profile. Bookmarking an artist stores a `CatalogArtist` snapshot and an `ArtistBookmark`. It does not create a user, and the name is not matched to a registered account.

Seed data is still the four test accounts and their follows, portfolios, opportunities, and applications. Those records are for authentication and role checks. The seeded track bookmark and review point at a real iTunes recording when the lookup succeeds.

Search, Discover, details, and artist pages show a loading line while a request is in flight and an error line when it fails. Result lists use Next and Previous. The offset stays in the URL.

```text
music-network/
  PROJECT_PLAN.md
  client/
    app/
      layout.tsx
      page.tsx
      login/page.tsx
      register/page.tsx
      profile/page.tsx
      profile/[profileId]/page.tsx
      search/page.tsx
      discover/page.tsx
      artists/[mbid]/page.tsx
      details/[itunesId]/page.tsx
      opportunities/page.tsx
      opportunities/new/page.tsx
      opportunities/[opportunityId]/page.tsx
      applications/page.tsx
      privacy/page.tsx
      (muselink)/
        Navigation.tsx
        account/AccountContext.tsx
        account/Session.tsx
        account/client.ts
        itunes/client.ts
        musicbrainz/client.ts
        portfolio/client.ts
        opportunities/client.ts
        applications/client.ts
        follows/client.ts
        bookmarks/client.ts
        reviews/client.ts
        feed/client.ts
  server/
    index.ts
    MuseLink/
      seed.ts
      Users/
      PortfolioItems/
      Opportunities/
      Applications/
      Follows/
      Tracks/
      Bookmarks/
      Reviews/
      Activities/
      Itunes/
      MusicBrainz/
      CatalogArtists/
      ArtistBookmarks/
```

## Requirements to settle before building

The original feature list covers accounts, three roles, profiles, iTunes search, portfolios, follow, a feed, opportunities, and applications. Reading the assignment against that list turns up several items that are easy to miss. They are part of the plan so they are not left until the demo.

1. Graduate work asks for three user models, each with at least one field of its own. A single User schema with a `role` string would not meet that. MuseLink will use one base schema and three Mongoose discriminators: Artist, Producer, and IndustryProfessional. Signup and the session can still work the way they do in Kambaz.

2. The three domain objects are PortfolioItem, Opportunity, and Review. Reviews were not in the original feature list. The details page has to show related records from the local database and link to the users who created them. Reviews are that related data. Bookmarks do not provide an author list.

3. The external-API section also requires bookmarks. A bookmark is stored locally, listed on the profile, and linked to `/details/{itunesId}`. iTunes cannot store it.

4. Home is dynamic for anonymous visitors and for the signed-in user. Anonymous visitors see the newest members, open opportunities, and recent public activity. A signed-in user sees that content plus their own latest portfolio item, application, or posted opportunity. Home is `/`, and it is the first page. Visiting the site does not redirect to login.

5. Search, details, public profiles, and opportunity pages work while signed out. Follow, bookmark, review, apply, and create ask the user to log in, then return them to the page they were on. The assignment also says at least one page is unavailable until login. That will be `/applications` and `/opportunities/new`.

6. The three roles need different screens. Changing a badge on the same interface would not satisfy the role requirement. The differences are in section 5.

7. Routes:
   - `/` for Home
   - `/login` and `/register` as separate pages
   - `/profile` for the current user
   - `/profile/{profileId}` for someone else, including anonymous visitors
   - `/search` before a search, with the form and no results
   - `/search?criteria={term}&entity={song|album|musicArtist}` after a search
   - `/details/{itunesId}`

8. Email and phone appear only on the owner's `/profile`. Other visitors receive the public profile. A private profile still opens for anonymous visitors and shows name, role, and bio. It does not redirect them away.

9. Username cannot be changed after registration. The field is read-only, and the update DAO ignores `username` if a request includes it.

10. Login collects username and password. There is no email field on the sign-in form. That is my reading of "Login without email" on the assignment page.

11. Password inputs stay masked unless the user turns on show. Passwords are left out of cards, public profiles, and API responses.

12. Sign out is in the navigation and calls `POST /api/users/signout`. The session has to survive refresh, through `express-session` and the `Session` component.

13. A privacy notice appears on the first visit. After it is dismissed, `/privacy` stays linked in the footer.

14. Every page includes the main navigation and a way back to Home. Details links back to the search that opened it. Opportunity details link back to the list.

15. Form errors stay next to the field, and the values the user typed remain in the form. A failed login shows a message. The current Kambaz sign-in screen hides that error, so MuseLink should not copy that part.

16. The styling section asks for currency with a symbol and two decimals, and for numbers to be right aligned. Opportunity compensation is stored as a dollar amount and displayed as `$1,200.00`, right aligned. Follower and application counts are right aligned. Text is left aligned. Dates use one format everywhere: `Nov 30, 2026`.

17. Every input has a visible label and a placeholder. Clicking the label focuses the field or toggles the radio or checkbox. Search cards and profile rows are clickable as a whole, so the user is not limited to a small text link.

18. The assignment page ends abruptly after "Field Validation." The remaining lines are field validation, cannot update username, login without email, logout, maintain session, password hidden unless requested, and no dead ends. I am treating those as requirements. I should check with the staff before submission in case more items were cut off when the page was ported.

19. Search results and detail records come from iTunes. The local `tracks` collection is only a snapshot created when someone bookmarks or reviews a result. Express proxies iTunes because the browser cannot call `itunes.apple.com` from the Vercel origin. Local review and bookmark counts can be added next to the iTunes fields.

20. Registration asks for one role with a required radio button. The assignment allows multiple roles if the user is only in one role at a time, or a toggle between roles. One role per account is enough, provided the three interfaces are actually different. A role switcher is out of scope.

## 1. Assignment requirements and the MuseLink feature

### Pages

| Requirement | MuseLink feature |
| --- | --- |
| At least six screens: Login/Register, Home, Profile, Search/results, Details | `/login`, `/register`, `/`, `/profile`, `/profile/{profileId}`, `/search`, `/details/{itunesId}`. Also opportunities, applications, and privacy |
| Home at `/` or `/home`, and it is the first page | `/` |
| Anonymous Home shows the latest data | Newest members, open opportunities, and public activity, each with a link |
| Signed-in Home shows that user's recent data | A "Your latest" section |
| The purpose of the site is clear | The name, a short description, the three roles, and the live sections |
| A signed-in user can view and edit personal information, including email and phone | The form on `/profile` |
| Profiles are open to other users, including anonymous visitors | `/profile/{profileId}` |
| Private information is hidden from other visitors | Public responses omit password, email, and phone |
| `/profile` is the current user | The Profile link in the nav. Signed out, that link is Sign in |
| `/profile/{profileId}` is another user | Follower lists, review authors, applicants, and member links use this route |
| Related information is grouped | About, Portfolio, Following, Followers, Bookmarks, Opportunities, and Reviews. Applications are visible to the owner |
| Followed users are listed and linked | The Following section links to `/profile/{profileId}` |
| Bookmarks are listed and linked | Each bookmark links to `/details/{itunesId}` |
| Created content is summarized and linked | Portfolio items, reviews, and opportunities |
| Search submits to a remote API | The form calls the Express iTunes proxy |
| Results are a summary from that API | Artwork, name, artist, and album |
| A result links to details | The card links to `/details/{itunesId}` |
| `/search` before any search | The form, with no result list |
| The search criteria stay in the URL | `/search?criteria={term}&entity={entity}`. Reload repeats the search |
| Local data may be added to results | Review count and bookmark count |
| Details load from the remote API by id | iTunes lookup through the proxy |
| Details include related local data | Reviews for that iTunes id |
| Related records link to users | Each review links to the author's profile |
| Details URL | `/details/{itunesId}` |
| Users can register | `/register` calls `POST /api/users/signup` and starts a session |
| Users choose a role | Required radio on the registration form |
| Users can log in | `/login` calls `POST /api/users/signin` |
| At least one page requires login | `/applications` and `/opportunities/new` |
| The other pages work while signed out | Home, search, details, profiles, the opportunity list and detail, and privacy |
| Home and Profile change with login | Home adds the personal section. The profile editor and private fields render for the owner |
| Login is requested only when identity is required | Follow, bookmark, review, apply, and create go to `/login?return={path}` |
| Login and register routes | Separate pages at `/login` and `/register` |

### Layout and interaction

| Requirement | MuseLink feature |
| --- | --- |
| Usable on desktop, tablet, and phone | One column below 768px and multiple columns above it. I will check phone, tablet, and desktop widths |
| No unintentional overlap, wrapping, or scrollbars | Flexible widths, and no nested scroll regions |
| A CSS library | Tailwind CSS |
| Padding and margin | Page padding, padding inside cards, and space between cards and fields |
| Justification | Text on the left. Counts and compensation on the right |
| Currency | `$1,200.00` |
| Dates | `Nov 30, 2026`, from one shared formatter |
| Navigation, including a way back | Global nav. Details returns to search. An opportunity returns to the list |
| Contrast | Dark text on a light background, with one accent color |
| Labels | A label and a placeholder on every control |
| A consistent, finished look | One card style, one button style, one form style, and one type scale |
| Master and detail navigation is clear | Search opens details, the opportunity list opens an opportunity, and people open a profile |
| The current user is identifiable | Name and role in the nav, or Sign in and Register |
| Click targets are large | The whole card or row is the link. The label toggles a radio or checkbox |
| Errors are clear and can be corrected | The message sits by the field, and the entered values stay |
| Home and Profile are easy to find | Both are in the nav. The site name links to Home |
| URLs are meaningful | The routes in this plan |
| Privacy policy on the first visit, and afterward | A first-visit banner, and a footer link to `/privacy` |

### Architecture, services, and data

| Requirement | MuseLink feature |
| --- | --- |
| Variables and functions stay out of the global namespace | Feature modules and DAO functions |
| Pages load without a full reload | Next.js `Link` and `router.push` |
| Components handle events and provide data to the view | Pages call the client modules and render the result |
| Reloading shows the same content | Ids and search criteria are in the path or query string |
| Web service calls are centralized | Feature `client.ts` modules share one Axios instance |
| File structure matches the course | `schema.ts`, `model.ts`, `dao.ts`, `routes.ts` |
| URLs express relationships | `/api/users/:userId/portfolio`, `/api/opportunities/:opportunityId/applications`, `/api/users/:userId/followers` |
| Path and query parameters are used appropriately | Ids in the path. Search text, entity, role, and name in the query |
| HTTP methods match the operation | GET, POST, PUT, DELETE |
| Services use a model | Route, then DAO, then Mongoose |
| Routes live in separate files | One routes file per folder, registered from `index.ts` |
| Asynchronous work uses promises | `async`/`await` |
| Mongoose and MongoDB | `DATABASE_CONNECTION_STRING` points at Atlas |
| CRUD plus a predicate read | Each DAO |
| Three domain models | PortfolioItem, Opportunity, and Review. Activity and Track are additional collections the features need |
| Three user models | Artist, Producer, and IndustryProfessional |
| Two one-to-many relationships and two many-to-many relationships | Section 2. Each association is listed there once |
| UML on a wiki page named Design, with at least five classes | Diagram is ready. The wiki page is not live yet. |
| External API supports search, bookmark, and details | iTunes search and lookup, with bookmarks stored in Mongo |
| A read-only API requires the local database | Users and relationships are in Mongo. iTunes is only the catalog |

### Notes at the bottom of the assignment

These lines are listed without explanation. This is how I am implementing them.

| Assignment line | Implementation |
| --- | --- |
| Field validation | Registration requires username, password, name, and a role. An opportunity requires a title and compensation. A review requires text. A duplicate username returns an error on the form |
| Cant update username | The field is read-only, and the server ignores a submitted username |
| Login without email | The login form collects username and password |
| Logout | Sign out in the nav calls `POST /api/users/signout` |
| Maintain session | `express-session`, restored by `Session.tsx` on load |
| Password must not be seen, unless requested | A masked input with a show control on login, registration, and the owner's profile |
| No dead ends | Navigation, a Home link, and a back link on detail pages |

## 2. Schemas and relationships

Ids are strings from `uuid`, matching Kambaz. Schemas use Mongoose timestamps. Passwords are stored as bcrypt hashes. Signup, password changes, and the first startup after this change hash any password that is still plain text, so the seed accounts keep working with `password123`. The password is removed before a user is sent to the client. A private profile returns an empty list from the follow, review, portfolio, bookmark, and posted-opportunity routes unless the viewer is the owner.

### User, collection `users`

Shared fields: `_id`, `username`, `password`, `firstName`, `lastName`, `email`, `phone`, `bio`, `location`, `profileImage`, `role`, `profileVisibility` (`PUBLIC` or `PRIVATE`), `createdAt`, `updatedAt`.

`role` is the discriminator key.

| Model | Role | Fields specific to this role |
| --- | --- | --- |
| Artist | `ARTIST` | `stageName`, `genres` (string array), `instruments` (string array), `seeking` (boolean) |
| Producer | `PRODUCER` | `studioName`, `daw`, `specialties` (string array, such as mixing, mastering, and production) |
| IndustryProfessional | `INDUSTRY` | `organization`, `jobTitle`, `focusArea` (A&R, management, booking, or sync) |

A public profile omits `password`, `email`, and `phone`. The owner's profile omits `password`.

### PortfolioItem, collection `portfolioItems`

`_id`, `user` (ref User), `title`, `description`, `roleOnTrack`, `year`, `audioUrl`, `itunesId` (optional), `createdAt`.

### Opportunity, collection `opportunities`

`_id`, `postedBy` (ref User), `title`, `description`, `kind` (`COLLABORATION` for a producer, `PROFESSIONAL` for an industry professional), `genres` (string array), `compensation` (number, US dollars), `deadline`, `status` (`OPEN` or `CLOSED`), `createdAt`.

### Application, collection `applications`

`_id`, `opportunity` (ref Opportunity), `applicant` (ref User), `message`, `status` (`PENDING`, `ACCEPTED`, or `DECLINED`), `createdAt`.

Unique index on `opportunity` and `applicant`.

### Follow, collection `follows`

`_id`, `follower` (ref User), `followee` (ref User), `createdAt`.

Unique index on `follower` and `followee`. A user cannot follow themselves.

### Track, collection `tracks`

`_id`, `itunesId` (unique), `kind`, `name`, `artistName`, `artworkUrl`, `collectionName`.

A track document is created the first time someone bookmarks or reviews that iTunes id. Search does not read this collection.

### Bookmark, collection `bookmarks`

`_id`, `user` (ref User), `track` (ref Track), `createdAt`.

Unique index on `user` and `track`. This is the track bookmark relationship. It is unchanged.

### CatalogArtist, collection `catalogArtists`

`_id`, `mbid` (unique), `name`, `sortName`, `disambiguation`, `artistType`, `country`, `genres` (string array).

A document is created the first time someone bookmarks that MusicBrainz artist. Discover does not read this collection for its results.

### ArtistBookmark, collection `artistBookmarks`

`_id`, `user` (ref User), `artist` (ref CatalogArtist), `createdAt`.

Unique index on `user` and `artist`. This is an additional many-to-many join. It is not a second copy of `bookmarks`, and it is not one of the two relationships counted above.

### Review, collection `reviews`

`_id`, `author` (ref User), `track` (ref Track), `itunesId`, `body`, `createdAt`.

### Activity, collection `activities`

`_id`, `actor` (ref User), `verb` (`JOINED`, `POSTED_OPPORTUNITY`, `ADDED_PORTFOLIO`, `REVIEWED`, `BOOKMARKED`, or `APPLIED`), `objectType`, `objectId`, `summary`, `createdAt`.

A separate collection is easier to sort by date than combining the other collections on the client. Creating an account, opportunity, portfolio item, review, bookmark, or application also writes an activity.

`JOINED`, `POSTED_OPPORTUNITY`, `ADDED_PORTFOLIO`, and `REVIEWED` appear on the public feed. `APPLIED` and `BOOKMARKED` appear only in that user's own Home section.

### Relationship requirements

The assignment asks for two one-to-many relationships and two many-to-many relationships. Each association is counted once. Application is a one-to-many record, not a second many-to-many.

One-to-many means the child stores a single parent id.

| Relationship | Child field | Rule |
| --- | --- | --- |
| User to PortfolioItem | `portfolioItems.user` | A portfolio item has one owner. A user has many portfolio items. |
| Opportunity to Application | `applications.opportunity` | An application belongs to one opportunity. An opportunity has many applications. |

`applications.applicant` is the same kind of link: one user submits many applications, and each application has one applicant. It is not counted again.

Many-to-many means a join collection with two references and a unique pair.

| Relationship | Join collection | Rule |
| --- | --- | --- |
| User to User | `follows` | `follower` and `followee`. A user can follow many users, and a user can have many followers. |
| User to Track | `bookmarks` | `user` and `track`. A user can bookmark many tracks, and a track can be bookmarked by many users. |

Review, a posted opportunity, and Activity are also one parent to many children. They support the details page and the feed. They are not a third required pair.

### Class diagram

The diagram matches the tables above.

```mermaid
classDiagram
  class User {
    string _id
    string username
    string role
    string profileVisibility
  }
  class Artist {
    string stageName
    string[] genres
    string[] instruments
    boolean seeking
  }
  class Producer {
    string studioName
    string daw
    string[] specialties
  }
  class IndustryProfessional {
    string organization
    string jobTitle
    string focusArea
  }
  class PortfolioItem {
    string title
    string roleOnTrack
    number year
  }
  class Opportunity {
    string title
    string kind
    number compensation
    string status
  }
  class Application {
    string message
    string status
  }
  class Follow {
    date createdAt
  }
  class Track {
    string itunesId
    string name
    string artistName
  }
  class Bookmark {
    date createdAt
  }
  class Review {
    string body
  }
  class Activity {
    string verb
    string summary
  }
  class CatalogArtist {
    string mbid
    string name
    string artistType
    string country
  }
  class ArtistBookmark {
    date createdAt
  }

  User <|-- Artist
  User <|-- Producer
  User <|-- IndustryProfessional
  User "1" --> "*" PortfolioItem : owns
  User "1" --> "*" Opportunity : posts
  User "1" --> "*" Review : writes
  User "1" --> "*" Activity : performs
  Opportunity "1" --> "*" Application : receives
  User "1" --> "*" Application : submits
  User "follower" --> "*" Follow
  User "followee" --> "*" Follow
  User "1" --> "*" Bookmark
  Track "1" --> "*" Bookmark
  Track "1" --> "*" Review
  User "1" --> "*" ArtistBookmark
  CatalogArtist "1" --> "*" ArtistBookmark
```

`CatalogArtist` and `ArtistBookmark` are the MusicBrainz bookmark. They are drawn here so the diagram matches the collections. They are not a third counted many-to-many pair. The two counted many-to-many relationships remain Follow and Bookmark.

## 3. Frontend pages

Every page uses the same shell: navigation, the current user or the sign-in links, the page content, the first-visit privacy banner, and a footer with Home and Privacy.

| Route | Available signed out | Contents |
| --- | --- | --- |
| `/` | Yes | A short description of MuseLink. Anonymous visitors see new members, open opportunities, and public activity. A signed-in user also sees their latest portfolio item, application, or opportunity |
| `/login` | Yes | Username, a password field with show and hide, an error message, and a link to register. A `return` query sends the user back after a successful login |
| `/register` | Yes | Name, username, password with show and hide, email, a required role radio, validation errors, and a link to login. Success opens `/profile` with the session started |
| `/profile` | No | The current user's profile. With no session, the page goes to `/login?return=/profile`. It includes the editor, private fields, role-specific fields, and sign out |
| `/profile/[profileId]` | Yes | The public profile and the groups listed above. Email and phone are omitted. A private profile shows name, role, and bio |
| `/search` | Yes | The search form. Results appear only after `criteria` is in the URL |
| `/search?criteria=&entity=&offset=` | Yes | iTunes results for that query. Reload keeps them. Next and Previous change `offset`. Each card opens details |
| `/discover` | Yes | Artist search form. No results until `criteria` is in the URL |
| `/discover?criteria=&offset=` | Yes | MusicBrainz artist results. Each card opens `/artists/{mbid}` and is labeled as a catalog listing |
| `/artists/[mbid]` | Yes | MusicBrainz artist, genres, discography, and collaboration credits. Bookmark requires a session. The page is not a user profile |
| `/details/[itunesId]` | Yes | The iTunes lookup, artwork, and audio preview, then local reviews with profile links. Bookmark and review actions. An artist can add the track to their portfolio. Signed-out actions go to login |
| `/opportunities` | Yes | Open opportunities. Producers and industry professionals can open the create page. Artists can apply |
| `/opportunities/new` | No | Producers and industry professionals only |
| `/opportunities/[opportunityId]` | Yes, for reading | The full posting, compensation, deadline, and a link to the poster. Artists can apply. The poster can accept or decline applicants |
| `/applications` | No | Artists see the applications they submitted. Producers and industry professionals see applications to their postings. Signed-out visitors go to `/login?return=/applications` |
| `/privacy` | Yes | What the site stores, what is public, and what stays on the owner's profile |

Navigation:

- Signed out: Home, Search, Discover, Opportunities, Sign in, Register
- Artist: Home, Search, Discover, Opportunities, Applications, Profile, name and role, Sign out
- Producer: Home, Search, Discover, Opportunities, New opportunity, Applications, Profile, name and role, Sign out
- Industry professional: Home, Search, Discover, Opportunities, Post opportunity, Applications, Profile, name and role, Sign out

`/opportunities/new` is one page. The heading and the default `kind` depend on the role. Artists do not see the link.

## 4. Backend API

The base URL is the Render server. The client sends the session cookie.

Responses omit `password`. Responses for someone other than the owner also omit `email` and `phone`.

### Users

| Method and path | Behavior |
| --- | --- |
| `POST /api/users/signup` | Create the discriminator for `role`, reject a duplicate username, store `currentUser`, and return the user |
| `POST /api/users/signin` | Find the user by username and password. Return 401 with a message when the credentials do not match |
| `POST /api/users/signout` | Destroy the session |
| `POST /api/users/profile` | Return `currentUser`, or 401. This matches the Kambaz session check |
| `GET /api/users` | Users, newest first. `role` and `name` query parameters filter the list, as in Kambaz |
| `GET /api/users/:userId` | The public user. When the session user is that id, include email and phone |
| `PUT /api/users/:userId` | The owner only. Ignore `username` and `role`. Update `password` only when a new value is submitted |
| `DELETE /api/users/:userId` | The owner only |

### Follows

| Method and path | Behavior |
| --- | --- |
| `GET /api/users/:userId/following` | Users this person follows |
| `GET /api/users/:userId/followers` | Users who follow this person |
| `POST /api/users/:userId/follows` | The session user follows `:userId`. Return 401 when there is no session |
| `DELETE /api/users/:userId/follows` | The session user unfollows `:userId` |

### Portfolio

| Method and path | Behavior |
| --- | --- |
| `GET /api/users/:userId/portfolio` | That user's items. Omit them when the profile is private and the viewer is not the owner |
| `POST /api/users/:userId/portfolio` | The owner creates an item and an activity |
| `PUT /api/portfolio/:itemId` | The owner updates the item |
| `DELETE /api/portfolio/:itemId` | The owner deletes the item |

### Opportunities and applications

| Method and path | Behavior |
| --- | --- |
| `GET /api/opportunities` | Open opportunities. `postedBy` limits the list to one user |
| `POST /api/opportunities` | A producer or industry professional creates an opportunity and an activity |
| `GET /api/opportunities/:opportunityId` | The opportunity and the poster's public profile |
| `PUT /api/opportunities/:opportunityId` | The poster updates it |
| `DELETE /api/opportunities/:opportunityId` | The poster deletes it |
| `GET /api/opportunities/:opportunityId/applications` | The poster reads the applications |
| `POST /api/opportunities/:opportunityId/applications` | An artist applies once. The activity is visible to the applicant, not on the public feed |
| `PUT /api/applications/:applicationId` | The poster sets `ACCEPTED` or `DECLINED` |
| `GET /api/users/:userId/applications` | The owner only. Artists receive the applications they sent. Posters receive the applications they received |
| `DELETE /api/applications/:applicationId` | The applicant withdraws an application that is still `PENDING` |

### iTunes, tracks, bookmarks, and reviews

| Method and path | Behavior |
| --- | --- |
| `GET /api/itunes/search?term=&entity=&offset=` | Call iTunes and return those results, with `reviewCount` and `bookmarkCount` added. The result list is not read from Mongo |
| `GET /api/itunes/lookup/:itunesId` | Call iTunes lookup and include the local reviews |
| `GET /api/tracks/:itunesId/reviews` | Reviews, with each author's id and public name |
| `POST /api/tracks/:itunesId/reviews` | Requires a session. Create the Track snapshot if needed, then the review and an activity |
| `DELETE /api/reviews/:reviewId` | The author only |
| `GET /api/users/:userId/bookmarks` | That user's bookmarks, with enough track data to link to `/details/{itunesId}` |
| `POST /api/tracks/:itunesId/bookmarks` | Requires a session. Create the Track snapshot if needed, then the bookmark |
| `DELETE /api/tracks/:itunesId/bookmarks` | The session user removes their bookmark |

The proxy calls:

- `https://itunes.apple.com/search?term={term}&entity={song|album|musicArtist}&limit={offset+13, capped at 200}`
- `https://itunes.apple.com/lookup?id={itunesId}`

### MusicBrainz and artist bookmarks

| Method and path | Behavior |
| --- | --- |
| `GET /api/musicbrainz/artists?query=&offset=` | Search MusicBrainz artists. Empty query returns no results |
| `GET /api/musicbrainz/artists/:mbid` | Artist details, genres, and collaboration credits |
| `GET /api/musicbrainz/artists/:mbid/releases?offset=` | One page of that artist's release groups |
| `GET /api/users/:userId/artist-bookmarks` | Saved catalog artists. Hidden when the profile is private and the viewer is not the owner |
| `POST /api/artists/:mbid/bookmarks` | Requires a session. Upsert the catalog artist, then create the artist bookmark |
| `DELETE /api/artists/:mbid/bookmarks` | The session user removes their artist bookmark |

MusicBrainz calls:

- `https://musicbrainz.org/ws/2/artist/?query=artist:"{name}"&fmt=json&limit=12&offset={offset}`
- `https://musicbrainz.org/ws/2/artist/{mbid}?inc=genres+tags+artist-rels&fmt=json`
- `https://musicbrainz.org/ws/2/release-group?artist={mbid}&fmt=json&limit=12&offset={offset}`

### Feed

| Method and path | Behavior |
| --- | --- |
| `GET /api/feed` | The latest public activities |
| `GET /api/feed/me` | 401 when signed out. Activities whose actor is the session user |

## 5. Role-specific behavior

Every signed-in user can edit their own profile, follow and unfollow, bookmark, review a track, and sign out. Every visitor, signed in or not, can use Home, search, details, public profiles, and open opportunities.

| | Artist | Producer | Industry professional |
| --- | --- | --- | --- |
| Profile fields | Stage name, genres, instruments, seeking work | Studio, DAW, specialties | Organization, job title, focus area |
| Portfolio | Create, update, and delete their own items, including adding the open iTunes track | Can keep a credit list. Cannot apply | Can keep a credit list. Cannot apply |
| Opportunities | Browse and apply. Cannot open `/opportunities/new` | Create `COLLABORATION` opportunities, edit and close their own, accept or decline applicants | Create `PROFESSIONAL` opportunities, edit and close their own, accept or decline applicants |
| Applications page | Applications they submitted, with withdraw while pending | Applications to their opportunities, with accept and decline | Same as Producer, for their own postings |
| Navigation | Applications | New opportunity, Applications | Post opportunity, Applications |
| Home, personal section | Latest portfolio item or application | Latest opportunity they posted | Latest opportunity they posted |

The server enforces the same limits. `POST /api/opportunities` returns 403 for an artist. `POST /api/opportunities/:id/applications` returns 403 for a producer or an industry professional.

## 6. Implementation order

Each step should run in the browser before the next one starts.

1. **Project setup.** Create `client/` and `server/` with the course versions of Next.js, Express 5, Mongoose, and `tsx`. Add `GET /api/hello`. Set `NEXT_PUBLIC_HTTP_SERVER`, `DATABASE_CONNECTION_STRING`, `CLIENT_URL`, `SESSION_SECRET`, and `SERVER_ENV`. Add the Home shell and navigation.

2. **Accounts.** Add the user discriminators, signup, signin, signout, and the session profile. Seed one user of each role. Build `/register`, `/login`, and `/profile`. Keep username read-only, mask the password with a show control, and leave email off the login form.

3. **Public profiles and follows.** Add `/profile/[profileId]`, the public profile response, follow and unfollow, and the Following and Followers sections. Anonymous visitors can read a profile. Follow sends them to login.

4. **iTunes search and details.** Proxy search and lookup. Build `/search`, `/search?criteria=&entity=`, and `/details/[itunesId]`. A reload keeps the same results.

5. **Bookmarks and reviews.** Create a Track on the first bookmark or review. Show reviews on the details page with links to the authors. List bookmarks on the profile.

6. **Portfolios.** Add owner create, update, and delete. Show the section on the profile. Let an artist add the current iTunes track.

7. **Opportunities and applications.** Add the list, detail, create for producers and industry professionals, apply for artists, and accept or decline. Redirect `/applications` when there is no session. Format compensation and dates.

8. **Feed and Home.** Write activities from the actions above. Home reads the public feed, and a signed-in user also sees their own latest item.

9. **Finish and deploy.** Add the privacy banner and `/privacy`, form errors, and a responsive check. Seed enough data that Home is clearly live. Deploy to Vercel and Render, and confirm the session cookie in a browser.

## 7. Testing and submission checklist

I will walk through these in the browser before submitting.

### Anonymous visitor

- [ ] Opening the site lands on `/` and stays there.
- [ ] Home shows newest members, open opportunities, and public activity from the database, and the links work.
- [ ] `/search` shows the form and no results.
- [ ] A search puts the term in the URL. Refresh shows the same iTunes results.
- [ ] A result opens `/details/{itunesId}` with more information than the result card.
- [ ] Reviews appear on the details page, and each author links to a profile.
- [ ] Bookmark, review, follow, and apply send the visitor to login and return them afterward.
- [ ] Another user's profile shows no email, phone, or password.
- [ ] `/applications` and `/opportunities/new` redirect to login.
- [ ] An opportunity detail page still opens.
- [ ] The privacy banner appears on the first visit. After it is closed, Privacy remains in the footer.
- [ ] Every page can reach Home, and details can return to search.

### Account

- [ ] Registration requires a role and rejects a duplicate username.
- [ ] Login uses username and password.
- [ ] A wrong password shows an error and keeps the username.
- [ ] The password stays hidden until show is turned on.
- [ ] Refresh keeps the user signed in.
- [ ] Sign out remains in effect after a refresh.
- [ ] The owner can edit email and phone on `/profile`.
- [ ] Username does not change, including when the request is edited to send a new one.
- [ ] A different account viewing that profile does not see email or phone.

### Roles

- [ ] An artist can add portfolio items and apply, and cannot post an opportunity.
- [ ] A producer can post a collaboration, review applicants, and accept or decline, and cannot apply.
- [ ] An industry professional can post a professional opportunity and review applicants, and cannot apply.
- [ ] The three navigation bars are not the same set of links.
- [ ] Each seeded profile shows that role's own fields.

### Data

- [ ] Search results and detail content come from iTunes. The `tracks` collection is not the search result.
- [ ] A bookmark appears on that user's profile and opens the same details page.
- [ ] Two users can bookmark one track, and one user can bookmark many tracks.
- [ ] Following and Followers link to those profiles.
- [ ] Applications are visible to the user who posted the opportunity.
- [ ] Compensation renders as `$1,200.00`, right aligned. Dates use the same format on every page.
- [ ] Text is left aligned. Labels and placeholders are present. Clicking a label focuses the field or toggles the control.

### Graduate requirements

- [ ] Three discriminators exist, each with a field the others do not have.
- [ ] PortfolioItem, Opportunity, and Review are separate models.
- [ ] The four relationships in section 2 exist, each counted once.

### Deployment

- [ ] The client is on Vercel, the server is on Render, and the database is on Atlas.
- [ ] Login on the deployed site survives a refresh.
- [ ] Deployed search returns iTunes results.
- [ ] `CLIENT_URL` is the Vercel origin, and the browser sends the session cookie.

### Submission

- [ ] GitHub repository link.
- [ ] Vercel URL and Render URL.
- [ ] GitHub UML Design wiki. Page name is `Design`. The diagram is ready. The wiki repository is not created yet.
- [ ] Seed accounts for one artist, one producer, and one industry professional, with passwords documented for grading.
- [ ] The bottom of the assignment page checked again, in case the missing field-validation items were added back.
