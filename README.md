# Blog API

A RESTful Blog API built with Node.js, Express and MongoDB. Users can sign up, log in, and manage their own articles. All article routes are protected with JWT authentication, and users can only edit or delete articles they created.

**Live URL:** `https://your-app.onrender.com`
**Repository:** `https://github.com/shychristian/your-repo-name`

## Features

- User signup and login with hashed passwords (bcrypt) and JWT tokens
- Full CRUD for articles, protected by a `requireAuth` middleware
- Ownership checks: only the author can update or delete an article (403 otherwise)
- Request validation with Joi on create and update
- Pagination on the article list
- Keyword search using a MongoDB `$text` index, ranked by relevance
- Centralised error handling and request logging

## Tech Stack

- Node.js and Express
- MongoDB Atlas with Mongoose
- Joi for validation
- bcryptjs for password hashing
- jsonwebtoken for authentication
- Deployed on Render

## Project Structure

```
blog api/
├── controllers/
│   ├── article.controller.js
│   └── auth.controller.js
├── database/
│   └── connectDB.js
├── middlewares/
│   ├── errorHandler.js
│   ├── logger.js
│   └── requireAuth.js
├── models/
│   ├── article.model.js
│   └── user.model.js
├── routes/
│   ├── article.routes.js
│   └── auth.routes.js
├── app.js
├── package.json
└── .env            (not committed)
```

## Getting Started

### Prerequisites

- Node.js 18 or later
- A MongoDB Atlas cluster (or a local MongoDB instance)

### Installation

```bash
git clone https://github.com/shychristian/your-repo-name.git
cd your-repo-name
npm install
```

### Environment Variables

Create a `.env` file in the project root:

```
PORT=3000
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=a_long_random_string
JWT_EXPIRES_IN=1d
```

Never commit `.env`. Make sure it is listed in `.gitignore`.

### Run the Server

```bash
npm run dev     # development with nodemon
npm start       # production
```

The API runs at `http://localhost:3000`.

## API Endpoints

### Authentication

| Method | Endpoint       | Description                      | Auth |
|--------|----------------|----------------------------------|------|
| POST   | `/auth/signup` | Create an account, returns token | No   |
| POST   | `/auth/login`  | Log in, returns token            | No   |

**Signup request body**

```json
{
  "name": "Jay",
  "email": "jay@gmail.com",
  "password": "password"
}
```

**Login request body**

```json
{
  "email": "jay@gmail.com",
  "password": "password"
}
```

**Response (both)**

```json
{
  "message": "Login successful",
  "token": "eyJhbGciOi...",
  "data": { "id": "...", "name": "Jay", "email": "jay@gmail.com" }
}
```

### Articles

All article routes require this header:

```
Authorization: Bearer <your_token>
```

| Method | Endpoint                 | Description                          | Ownership check |
|--------|--------------------------|--------------------------------------|-----------------|
| POST   | `/articles`              | Create an article                    | n/a             |
| GET    | `/articles`              | List articles (paginated)            | No              |
| GET    | `/articles/search?q=`    | Search articles by keyword           | No              |
| GET    | `/articles/:id`          | Get a single article                 | No              |
| PUT    | `/articles/:id`          | Update an article                    | Yes             |
| DELETE | `/articles/:id`          | Delete an article                    | Yes             |

**Create / update request body**

```json
{
  "title": "Getting Started with Node",
  "content": "Node.js lets you run JavaScript on the server side.",
  "author": "Jay"
}
```

**Validation rules**

- `title`: string, minimum 5 characters (required on create)
- `content`: string, minimum 20 characters (required on create)
- `author`: string, optional (defaults to `Guest`)
- On update, all fields are optional

**Pagination**

```
GET /articles?page=2&limit=5
```

Defaults to `page=1` and `limit=10`. Results are sorted newest first.

**Search**

```
GET /articles/search?q=node
```

Searches `title`, `content` and `tags` using a MongoDB text index and returns results ordered by relevance. The `q` parameter is required. Matching is on whole words, not partial ones.

## Status Codes

| Code | Meaning                                           |
|------|---------------------------------------------------|
| 200  | Success                                           |
| 201  | Resource created (signup)                         |
| 400  | Validation failed or missing required input       |
| 401  | Missing, invalid or expired token                 |
| 403  | Authenticated but not the owner of the article    |
| 404  | Article not found                                 |
| 409  | Email already registered                          |
| 500  | Server error                                      |

## Testing with Postman

1. `POST /auth/signup` to create a user and copy the `token`.
2. In the Authorization tab, choose **Bearer Token** and paste it.
3. `POST /articles` to create an article.
4. `GET /articles` without a token should return 401.
5. Sign up a second user and try `PUT` or `DELETE` on the first user's article. It should return 403.
6. The owner's own `PUT` and `DELETE` should return 200.

## Deployment (Render)

1. Push the code to GitHub.
2. Create a new Web Service on Render and connect the repository.
3. Set the build command to `npm install` and the start command to `npm start`.
4. Add the environment variables `MONGO_URI`, `JWT_SECRET` and `JWT_EXPIRES_IN` under **Environment**.
5. In MongoDB Atlas, allow Render to connect under Network Access.
6. Deploy and test the live URL with the Postman steps above.

The free tier sleeps after inactivity, so the first request may take up to a minute.

## Author

**Ukah-Nwokejiezi Nzubechukwu Christiantus**
GitHub: [shychristian](https://github.com/shychristian)

Built as part of the BeTechified backend development course.
