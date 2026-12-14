# FindIt Backend API

## Overview

This repository contains the Node.js, Express, and MongoDB backend for **FindIt**, a Lost and Found platform that helps people reconnect with their lost belongings and return found items to their rightful owners.

Users can create accounts, report lost or found items, browse available reports, and submit claims for found items they believe belong to them.

The person who reported a found item can review incoming claims and accept or reject them. Once a claim is accepted, the item is marked as returned.

## Related Links

- **Backend API:** [Deployed Backend URL]
- **Frontend Application:** [Deployed Frontend URL]
- **Frontend Repository:** [FindIt Frontend Repository](https://github.com/KawthaarAman/FindIt-Frontend-.git)

## Technologies Used

- Node.js
- Express.js
- MongoDB
- Mongoose
- JSON Web Tokens (JWT)
- bcrypt
- dotenv
- Morgan
- Axios

## Features

- User registration and login
- Password hashing and secure authentication
- JWT authentication middleware
- Lost and found item reports
- Create, read, update, and delete item reports
- Browse all reported items
- Search and filter items by location
- View individual item details
- Submit claims for found items
- Accept or reject claims (item owner only)
- Prevent users from claiming their own items
- Prevent duplicate claims for the same item
- Update item status when a claim is accepted
- Ownership-based authorization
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
│   └── verifyToken.js
├── models/
│   ├── User.js
│   ├── Item.js
│   └── Claim.js
├── routes/
│   ├── auth.routes.js
│   ├── item.routes.js
│   └── claim.routes.js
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
| `middleware` | Authentication and request protection |
| `models` | Define Mongoose schemas and models |
| `routes` | Define API endpoints |
| `server.js` | Configure and start the Express server |

## Getting Started

### Prerequisites

Install:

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
| `imageUrl` | String | Optional, defaults to an empty string |
| `category` | String | Required |
| `location` | String | Required |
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
7. Other pending claims for the same item are rejected.

Only the owner of the found item can accept or reject claims.

## API Base URL

Local development:

```text
http://localhost:3000
```

Production:

```text
[Your deployed API URL]
```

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
| `POST` | `/items` | Authenticated | Create a new item report |
| `PUT` | `/items/:id` | Authenticated | Update an item report |
| `DELETE` | `/items/:id` | Authenticated | Delete an item report |

### Claims

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/claims` | Authenticated | Get claims |
| `GET` | `/claims/:id` | Authenticated | Get one claim by ID |
| `POST` | `/claims` | Authenticated | Submit a claim |
| `PUT` | `/claims/:id` | Authenticated | Accept or reject a claim |
| `DELETE` | `/claims/:id` | Authenticated | Delete a pending claim |

**Note:** Claim access is subject to authorization rules. Users should only be able to view claims they submitted or claims related to items they own.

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
| `500` | Unexpected server error |

## Testing

Run tests using:

```bash
npm test
```

Tests should use a dedicated test database or an in-memory database to avoid modifying development data.

## Future Enhancements

- Notifications when a claim is submitted, accepted, or rejected
- Image upload instead of image URLs
- Communication between item owners and claim requesters
- Item location displayed on an interactive map

## Team Members

| Name | GitHub | Responsibilities |
|---|---|---|
| Kawthar Aman | [GitHub](https://github.com/KawthaarAman) | Backend and frontend development |

## Credits
