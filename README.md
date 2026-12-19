
# Internship Board REST API

## Project Overview

This project is developed as part of my EdVyro
Full Stack Development Internship - Task 2:
REST API and Persistent Data.

The project provides a RESTful API for managing
internship records using Node.js, Express.js
and SQLite.

## Objectives

- Build REST API endpoints
- Perform CRUD operations
- Implement persistent database storage
- Validate incoming requests
- Implement pagination and filtering
- Return consistent API responses
- Handle errors using HTTP status codes

## Technologies Used

- Node.js 22.13+
- Express.js
- SQLite
- JavaScript
- JSON
- VS Code
- REST Client
- GitHub

## Features

- List all internships
- Retrieve individual internship records
- Create new internships
- Update existing internships
- Delete internships
- Search by title and skills
- Domain and work-mode filtering
- Pagination
- Input validation
- Duplicate ID detection
- Persistent SQLite storage
- Parameterized SQL queries
- Automated API tests

## Installation

Install Node.js version 22.13 or newer.

Open the project folder in VS Code.

Run:

    npm install

## Database Setup

    npm run seed

This creates the SQLite database and imports
24 supplied fictional internship records.

Warning: Running the seed command again resets
the existing internship and application records.

Database schema: db/schema.sql

Seed script: db/seed.js

Seed data: data/internships.json

## Start the Server

    npm start

Base URL:

http://localhost:4000/api

## Environment Variables

See .env.example for configuration examples.

- PORT: API server port (default 4000)
- DB_FILE: SQLite database file path

Set these in your shell or hosting environment.
Do not commit private environment files.

## API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| GET | /api/health | Health check |
| GET | /api/internships | List internships |
| GET | /api/internships/:id | Get one internship |
| POST | /api/internships | Create internship |
| PATCH | /api/internships/:id | Update internship |
| DELETE | /api/internships/:id | Delete internship |

## Example Requests

List internships:

    GET /api/internships

Pagination:

    GET /api/internships?page=2&pageSize=5

Search:

    GET /api/internships?q=SQL

Filter:

    GET /api/internships?mode=Remote

Get a single record:

    GET /api/internships/INT-101

More examples are available in requests.http
and curl_examples.sh.

## HTTP Status Codes

| Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Record created |
| 204 | Record deleted |
| 400 | Invalid input |
| 404 | Record not found |
| 409 | Duplicate record |
| 413 | Request body too large |
| 500 | Internal server error |

## Automated Testing

Run:

    npm test

Actual test results:
- Total tests:
- Passed:
- Failed:

## Project Screenshots

### Database Setup

![Database](screenshots/database-seed.png)

### Automated Tests

![Tests](screenshots/test-results.png)

### Server Running

![Server](screenshots/server-running.png)

### GET All Internships

![GET](screenshots/get-all.png)

### Single Internship

![Detail](screenshots/get-detail.png)

### Pagination

![Pagination](screenshots/pagination.png)

### Search and Filtering

![Filter](screenshots/filter.png)

### Create Internship

![Create](screenshots/create.png)

### Update Internship

![Update](screenshots/update.png)

### Delete Internship

![Delete](screenshots/delete.png)

### Validation Error

![Validation](screenshots/validation.png)

### Not Found Error

![Not Found](screenshots/not-found.png)

### Duplicate ID

![Duplicate](screenshots/duplicate.png)

### Database Persistence

![Persistence](screenshots/persistence.png)

## API Response Examples

Add actual successful and error JSON responses
from REST Client after testing.

## Learning Outcomes

- Backend development using Express.js
- REST API architecture
- SQLite database management
- CRUD operations
- Input validation
- Error handling
- API testing
- GitHub documentation

## Project Scope

This repository implements the Task 2 internship
records API. The wider internship board frontend
and application submission workflow are outside
this API task's current scope.

The API is an educational demo, not a production
service. It does not implement authentication.

## Credits

Starter project, fictional dataset and API contract
provided by EdVyro.

## Author

Vinay Yadav

Full Stack Development Internship

Task 2 - REST API and Persistent Data
