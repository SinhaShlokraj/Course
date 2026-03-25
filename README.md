# Student Course Registration Web Application

This is a web application for students to register, log in, view available courses, and enroll in them.

## Features

- User registration and login
- View available courses
- Enroll in courses
- View enrolled courses

## Technologies

- Backend: Node.js, Express.js, MongoDB
- Frontend: HTML5, CSS3, JavaScript

## Setup

1. Install dependencies: `npm install`
2. Start MongoDB
3. Run the server: `npm start`

## Usage

- Visit http://localhost:3000
- Register or login  
- View and enroll in courses (15+ courses available)

## Seeding Courses

To reset and seed demo courses (recommended for first run):

```bash
curl -X POST http://localhost:3000/api/courses/seed
```

Or use Postman/Insomnia: POST `http://localhost:3000/api/courses/seed`
