# Northstar Mini CRM — Client Lead Management System

A full-stack CRM starter project built with **Node.js, Express, MongoDB, HTML, CSS and JavaScript**.

## Features

- Public website contact form that saves enquiries as leads
- Admin login with bcrypt password hashing and an HTTP-only JWT cookie
- Dashboard cards for total, new, contacted and converted leads
- Lead CRUD: create, list, update and delete
- Lead status: New, Contacted, Converted
- Notes/activity history and follow-up date for each lead
- Search by name, email or company; filter by status
- Responsive layout for desktop and mobile
- Basic security headers and login rate limiting

## Requirements

- Node.js 18 or later
- MongoDB Community Server running locally, or a MongoDB Atlas connection string
- npm

## Setup (Windows / macOS / Linux)

1. Extract the ZIP and open this project folder in VS Code.
2. Install dependencies:

   ```bash
   npm install
   ```

3. Copy `.env.example` to a new file named `.env`.
4. Update `MONGODB_URI`, `JWT_SECRET`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `.env`.
   - Use a long, random value for `JWT_SECRET`.
   - Choose a strong admin password. Do not commit `.env` to GitHub.
5. Make sure MongoDB is running.
6. Create or update the admin account:

   ```bash
   npm run create-admin
   ```

7. Start the app:

   ```bash
   npm run dev
   ```

8. Open:
   - Public contact form: http://localhost:5000/
   - Admin login: http://localhost:5000/login.html

## Default admin configuration

The project does **not** contain a hard-coded default login. The account is created from the values in your `.env` file by running `npm run create-admin`.

## MongoDB Atlas

If you use Atlas, replace `MONGODB_URI` with your Atlas connection string, for example:

```text
mongodb+srv://USERNAME:PASSWORD@YOUR-CLUSTER.mongodb.net/mini_crm
```

Replace the placeholders with your own database credentials. Never share or commit the connection string.

## API overview

| Method | Endpoint | Access | Purpose |
|---|---|---|---|
| POST | `/api/leads/public` | Public | Submit website enquiry |
| POST | `/api/auth/login` | Public | Admin login |
| POST | `/api/auth/logout` | Public | Clear login cookie |
| GET | `/api/auth/me` | Admin | Current admin |
| GET | `/api/leads` | Admin | List/search/filter leads |
| GET | `/api/leads/stats` | Admin | Dashboard counts |
| POST | `/api/leads` | Admin | Create a lead |
| PATCH | `/api/leads/:id` | Admin | Update lead fields/status |
| POST | `/api/leads/:id/notes` | Admin | Add a note |
| DELETE | `/api/leads/:id` | Admin | Delete a lead |

## Suggested GitHub upload

Create an empty GitHub repository, then run these commands from the project folder:

```bash
git init
git add .
git commit -m "Build client lead management CRM"
git branch -M main
git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPOSITORY.git
git push -u origin main
```

Check that `.env` is not staged before pushing. The `.gitignore` excludes it.

## Notes before production deployment

This is an educational mini CRM. Before public production use, add CSRF protection for cookie-authenticated state-changing routes, stronger input validation, HTTPS, secure secret management, audit logging, pagination, and account recovery / admin management. Configure the cookie's `secure` option through `NODE_ENV=production` when deployed behind HTTPS.
