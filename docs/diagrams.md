# ReClaim project diagrams

## Application architecture

```mermaid
flowchart LR
  UI[React components] --> Hooks[React Query hooks]
  Hooks --> Client[Frontend API services]
  Client --> Routes[Next.js Route Handlers]
  Routes --> Services[Backend services]
  Services --> Prisma[Prisma ORM]
  Prisma --> Mongo[(MongoDB)]
  Services --> Cloud[Cloudinary image storage]
```

## Entity relationships

```mermaid
erDiagram
  USER ||--o{ ITEM : posts
  USER ||--o{ ITEM_RESPONSE : submits
  ITEM ||--o{ ITEM_RESPONSE : receives
  USER {
    string id
    string name
    string email
    string passwordHash
    string role
    boolean isActive
    string phone
  }
  ITEM {
    string id
    string title
    string type
    string category
    string location
    datetime occurredAt
    string[] imageUrls
    string status
    string postedById
  }
  ITEM_RESPONSE {
    string id
    string message
    string proofDetails
    string responseType
    string status
    string itemId
    string responderId
    datetime reviewedAt
  }
```

## Response workflow

```mermaid
flowchart TD
  Start[User opens an item] --> Open{Item status OPEN?}
  Open -- No --> Stop[Response is unavailable]
  Open -- Yes --> Owner{Is the user the item owner?}
  Owner -- Yes --> Stop
  Owner -- No --> Type{Item type}
  Type -- FOUND --> Claim[Create CLAIM response]
  Type -- LOST --> Match[Create FOUND_MATCH response]
  Claim --> Pending[Response PENDING]
  Match --> Pending
  Pending --> Review[Item owner reviews]
  Review --> Accept{Accept?}
  Accept -- Yes --> Resolve[Accept response and resolve item in a transaction]
  Resolve --> RejectOther[Reject other pending responses]
  Accept -- No --> Reject[Reject response; item remains open]
```

## Image lifecycle

```mermaid
sequenceDiagram
  actor Student
  participant Browser
  participant API as Item Route Handler
  participant Service as Item Service
  participant Cloudinary
  participant DB as MongoDB via Prisma
  Student->>Browser: Select up to 3 valid images
  Browser->>API: Multipart item request
  API->>API: Validate form, MIME, size, and image signature
  API->>Service: Authenticated user + validated files
  Service->>Cloudinary: Signed upload
  Cloudinary-->>Service: secure_url
  Service->>DB: Save item with imageUrls
  DB-->>Service: Saved item
  Service-->>Browser: Item response
  Note over Service,Cloudinary: Replaced or deleted images are removed after the database change
```
