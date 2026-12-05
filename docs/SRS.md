# Software Requirements Specification

## 1. Purpose and scope

ReClaim is a university lost-and-found portal. It lets campus members post lost or found belongings, search reports, submit claims or found matches, and resolve an item after its owner reviews a response. Administrators can monitor usage and moderate accounts and item posts.

## 2. User classes

- **USER:** register, sign in, manage their own item posts, submit responses, review responses received on their posts, and update their profile.
- **ADMIN:** view system statistics, search users and items, deactivate/reactivate accounts, and remove inappropriate posts. Admins cannot create item posts through the app.
- **Visitor:** browse and search public posts and item details without signing in.

## 3. Functional requirements

1. Registration validates input, normalizes email, rejects duplicates, and stores only a bcrypt password hash.
2. Credentials login rejects invalid credentials and inactive users. Logout clears the Auth.js session.
3. Server APIs resolve the authenticated user from the session and database; client-submitted user IDs and roles are not trusted.
4. Visitors can search, filter, paginate, and view item posts.
5. Users can create, edit, and delete their own item posts. Administrators cannot create item posts through the app.
6. Item uploads accept at most three JPEG, PNG, or WEBP images of at most 5 MB each. The server uploads files to Cloudinary and stores only secure URLs in MongoDB.
7. A FOUND item accepts CLAIM responses; a LOST item accepts FOUND_MATCH responses.
8. A user cannot respond to their own post, respond twice to the same item, or respond to a resolved/closed item.
9. Only an item owner can review a response. Accepting a pending response resolves its item and closes other pending responses. Rejecting a response does not resolve the item.
10. The student dashboard provides database-backed counts, recent activity, posts, submitted/received responses, and profile editing.
11. The admin dashboard provides real user/item counts, searchable user management, account activation controls, item filters, and item removal.
12. API errors use suitable HTTP statuses for invalid input, unauthenticated/forbidden access, missing records, conflicts, and server failures.

## 4. Data entities

- **User:** identity, password hash, role, active state, optional phone number.
- **Item:** lost/found description, category, location, occurrence date, image URLs, status, and owner relation.
- **ItemResponse:** message, optional proof details, response type/status, item relation, responder relation, and review timestamp.

The Prisma schema defines unique user emails and one response per `(itemId, responderId)`.

## 5. Non-functional requirements

- Responsive layouts support desktop and mobile browsers.
- Forms provide accessible labels, validation feedback, loading states, and clear success/error messaging.
- Password hashes and Cloudinary credentials are never returned to clients.
- Database access and authorization remain on the server.
- Code is divided into presentation components, React Query hooks, API services, Route Handlers, and backend services for demonstration and maintainability.
- MongoDB replica-set support is required for the response-review transaction.

## 6. Demonstration checklist

1. Register a user, log in, and log out.
2. Submit invalid registration/login details and confirm validation or authentication errors.
3. Create a LOST and a FOUND item; test text search, filters, and pagination.
4. Upload valid JPEG/PNG/WEBP photos and confirm the three-image/5 MB limits; edit a post to replace a photo and delete a post.
5. Sign in as a different user and submit a matching response; confirm own-post and duplicate response rejection.
6. Accept a response and verify the item resolves; reject another response and verify its item stays open.
7. Review student dashboard posts, responses, counts, and profile update.
8. Sign in as an administrator, inspect live statistics, deactivate/reactivate a user, and remove an item.
9. Call protected APIs without a session and confirm they reject the request.

## 7. Assumptions and limitations

- The database follows the existing MongoDB Prisma schema.
- Cloudinary credentials are supplied through environment variables; no local image-binary storage is used.
- Admin creation is done by the seed script on a fresh demo database or by a trusted database administrator. Public registration always creates a USER.
- Email verification and password reset are outside this university-project scope.
