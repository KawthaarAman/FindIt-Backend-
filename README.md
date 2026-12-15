# FindIt Backend API

## Overview

This repository contains the Node.js, Express, and MongoDB backend for **FindIt**, a Lost and Found platform that helps people reconnect with their lost belongings and return found items to their rightful owners.

Users can create accounts, report lost or found items, browse reported items, upload item images, and submit claims for found items they believe belong to them.

The person who reported a found item can review incoming claims and accept or reject them. Once a claim is accepted, the item is automatically marked as returned, and any other pending claims for the same item are rejected.

The platform also allows users to select item locations using an interactive map and stores the corresponding latitude and longitude coordinates.

The main goal of FindIt is to make it easier for people to report, find, and return lost belongings.

## Related Links

The application has not been deployed yet.

- **Backend API:** Not deployed yet
- **Frontend Application:** Not deployed yet
- **Frontend Repository:** [FindIt Frontend Repository](https://github.com/KawthaarAman/FindIt-Frontend-.git)
- **Backend Repository:** [FindIt Backend Repository](https://github.com/KawthaarAman/FindIt-Backend-.git)

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- dotenv
- Morgan
- CORS
- Multer

## Features

- User registration and login
- Password hashing and secure authentication
- JWT authentication middleware
- Lost and found item reports
- Create, read, update, and delete item reports
- Browse all reported items
- View individual item details
- Upload item images using Multer
- Store uploaded images locally on the backend
- Serve uploaded images through Express static files
- Interactive maps using Leaflet
- Select item locations directly on the map
- Store item latitude and longitude coordinates
- View reported item locations on a map
- Submit claims for found items
- Accept or reject claims (item owner only)
- Prevent users from claiming their own items
- Prevent duplicate claims for the same item
- Update item status to Returned when a claim is accepted
- Automatically reject other pending claims for the same item after acceptance
- Ownership-based authorization
- Restrict claim access to the requester and the owner of the related item
- MongoDB relationships between users, items, and claims
- Error handling with appropriate HTTP status codes

## Project Structure

```text
backend/
├── config/
│   └── db.js
├── controllers/
│   ├── auth.controller.js
│   ├── item.controller.js
│   └── claim.controller.js
├── middleware/
│   ├── rateLimiters.js
│   ├── validateObjectId.js
│   ├── verifyToken.js
│   └── upload.js
├── models/
│   ├── User.js
│   ├── Item.js
│   └── Claim.js
├── routes/
│   ├── auth.routes.js
│   ├── item.routes.js
│   └── claim.routes.js
├── uploads/
├── .env
├── .gitignore
├── ERD.png
├── package.json
├── package-lock.json
├── README.md
└── server.js
```

### Folder Responsibilities

| Folder | Purpose |
|---|---|
| `config` | Database connection and configuration |
| `controllers` | Handle HTTP requests and responses |
| `middleware` | Authentication, request protection, and image uploads |
| `models` | Define Mongoose schemas and models |
| `routes` | Define API endpoints |
| `uploads` | Store uploaded item images |
| `server.js` | Configure and start the Express server |

## Getting Started

### Prerequisites

Make sure you have the following installed:

- Node.js
- MongoDB locally or a MongoDB Atlas account
- Git

### Installation

#### 1. Clone the repository

```bash
git clone https://github.com/KawthaarAman/FindIt-Backend-.git
cd FindIt-Backend-
```

#### 2. Install dependencies

```bash
npm install
```

#### 3. Create the environment file

Create a `.env` file in the root directory:

```env
PORT=3000
MONGODB_URI=your-mongodb-connection-string
CLIENT_URL=http://localhost:5173
JWT_SECRET=your-secret-key
```

Replace the placeholder values with your actual configuration.

**Important:** Never commit your `.env` file or expose your database connection string or JWT secret.

#### 4. Start the development server

```bash
npm run dev
```

The API should be available at:

```text
http://localhost:3000
```

## Database Models

FindIt uses three main MongoDB models: User, Item, and Claim.

### User

Stores registered user information.

| Field | Type | Rules |
|---|---|---|
| `username` | String | Required, unique, trimmed, lowercase |
| `email` | String | Required, unique, trimmed, lowercase |
| `hashedPassword` | String | Required, stores hashed password |
| `createdAt` | Date | Generated automatically |
| `updatedAt` | Date | Generated automatically |

### Item

Stores information about lost and found items.

| Field | Type | Rules |
|---|---|---|
| `user` | ObjectId | Required, references `User` |
| `title` | String | Required, trimmed |
| `description` | String | Required, trimmed |
| `imageUrl` | String | Optional, stores the uploaded image URL |
| `category` | String | Required, trimmed |
| `location` | String | Required, stores the item's location as text |
| `latitude` | Number | Required, stores the item's map latitude |
| `longitude` | Number | Required, stores the item's map longitude |
| `date` | Date | Required, lost or found date |
| `type` | String | Required: `Lost` or `Found` |
| `status` | String | `Open` or `Returned`, defaults to `Open` |
| `createdAt` | Date | Generated automatically |
| `updatedAt` | Date | Generated automatically |

### Claim

Stores claims submitted by users for found items.

| Field | Type | Rules |
|---|---|---|
| `item` | ObjectId | Required, references `Item` |
| `requester` | ObjectId | Required, references `User` |
| `message` | String | Required, trimmed |
| `status` | String | `Pending`, `Accepted`, or `Rejected`; defaults to `Pending` |
| `createdAt` | Date | Generated automatically |
| `updatedAt` | Date | Generated automatically |

## Entity Relationships

![FindIt ERD](ERD.png)

- A **User** can report many **Items**.
- An **Item** belongs to one **User**.
- A **User** can submit many **Claims**.
- An **Item** can receive multiple **Claims**.
- Each **Claim** belongs to one **User** (requester) and one **Item**.

## Claim Workflow

1. A user reports an item as Lost or Found.
2. Other users can browse reported items.
3. A user can submit a claim for an available Found item.
4. The item owner reviews the submitted claim.
5. The owner can accept or reject the claim.
6. When a claim is accepted, the item status changes to `Returned`.
7. Other pending claims for the same item are automatically rejected.

Only the owner of the found item can accept or reject claims.

## Image Upload

FindIt uses **Multer** to handle image uploads.

- Users can upload item images through the item reporting form.
- Uploaded images are stored locally in the backend `uploads` directory.
- The backend generates unique filenames for uploaded images.
- The database stores the image URL used to retrieve each uploaded image.
- Uploaded images are served through the `/uploads` static route.
- Image uploads support image files with a maximum file size of 5 MB.

**Note:** Uploaded images are stored locally during development. Production deployment may require persistent file storage depending on the hosting provider.

## Interactive Map and Location

FindIt uses Leaflet and React Leaflet on the frontend to provide interactive maps.

- Users can select an item's location directly on the map.
- The selected location is stored as latitude and longitude coordinates.
- The location field stores a readable place name.
- Reported item locations can be displayed on the map.

## API Base URL

Local development:

```text
http://localhost:3000
```

Production:

Not deployed yet.

## API Endpoints

### Authentication

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `POST` | `/auth/sign-up` | Public | Register a new user |
| `POST` | `/auth/sign-in` | Public | Log in and receive an access token |
| `GET` | `/auth/me` | Authenticated | Get the current user's information |

### Items

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/items` | Public | Get all reported items |
| `GET` | `/items/:id` | Public | Get one item by ID |
| `POST` | `/items` | Authenticated | Create a new item report with an optional image |
| `PUT` | `/items/:id` | Authenticated | Update an item report (owner only) |
| `DELETE` | `/items/:id` | Authenticated | Delete an item report (owner only) |

### Claims

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/claims` | Authenticated | Get claims submitted by the user and claims related to items they own |
| `GET` | `/claims/:id` | Authorized User | Get one claim by ID |
| `POST` | `/claims` | Authenticated | Submit a claim for a found item |
| `PUT` | `/claims/:id` | Item Owner Only | Accept or reject a claim |
| `DELETE` | `/claims/:id` | Authorized User | Delete a pending claim |

**Note:** Claim access is restricted. Users can only view claims they submitted or claims related to items they own. Only the item owner can accept or reject a claim. Pending claims can be deleted by the requester or the item owner.

## Authentication

FindIt uses JSON Web Tokens (JWT) to protect private API routes.

After signing in, the server returns an access token. The frontend sends the token in the Authorization header:

```text
Authorization: Bearer YOUR_TOKEN
```

The authentication middleware verifies the token before allowing access to protected routes.

## Status Codes

| Status | Meaning |
|---|---|
| `200` | Successful request |
| `201` | Resource created |
| `400` | Invalid request |
| `401` | Authentication required or invalid token |
| `403` | Authenticated but not authorized |
| `404` | Resource not found |
| `409` | Conflict, such as a duplicate claim |
| `500` | Unexpected server error |

## Future Enhancements

- **Advanced Search and Filters:** Allow users to search and filter items by keywords, category, type, date, and location.
- **Potential Item Matching:** Suggest possible matches between lost and found items based on their descriptions, categories, and locations.
- **Notifications:** Notify users when a claim is submitted, accepted, or rejected.
- **In-App Messaging:** Allow item owners and claim requesters to communicate directly through the platform.

## Team Members

| Name | GitHub | Responsibilities |
|---|---|---|
| Kawthar Aman | [GitHub](https://github.com/KawthaarAman) | Backend and frontend development |

## Credits

- [Node.js](https://nodejs.org/) – JavaScript runtime environment.
- [Express.js](https://expressjs.com/) – Backend web framework.
- [MongoDB](https://www.mongodb.com/) – NoSQL database.
- [Mongoose](https://mongoosejs.com/) – MongoDB object modeling tool.
- [JSON Web Tokens](https://jwt.io/) – Token-based authentication.
- [bcrypt](https://www.npmjs.com/package/bcrypt) – Password hashing.
- [Multer](https://www.npmjs.com/package/multer) – Middleware for handling file uploads.
- [Leaflet](https://leafletjs.com/) – Interactive maps.
- [React Leaflet](https://react-leaflet.js.org/) – React components for Leaflet maps.
- [OpenStreetMap](https://www.openstreetmap.org/) – Map tile data.
