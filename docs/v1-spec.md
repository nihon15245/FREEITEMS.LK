# freeitems.lk — V1 Specification

## Scope (V1 Features)
- User Authentication
  - Email/password login & registration
  - Google Sign-In
  - Protected pages
- Item Management (CRUD)
  - Create item: title, description, image, location
  - View all items
  - View single item
  - Delete item (owner only)
- Profile Page
  - List own items
  - Delete own items

## Excluded Features (Optional for Later)
- Search & filters
- Edit items
- Chat / messaging
- Ratings / reviews
- Item expiry or archiving

## Data Structure (Firestore)
### Users Collection
- uid (document)
  - name: string
  - email: string
  - createdAt: timestamp

### Items Collection
- itemId (document)
  - title: string
  - description: string
  - imageUrl: string
  - location: string
  - userId: string
  - createdAt: timestamp

## Relationships / Notes
- Each item references a user via `userId`
- Only `userId` determines delete permissions
- User info is fetched separately for item pages