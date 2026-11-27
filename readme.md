# Flowspace

A project management web application designed to help teams organize projects, manage tasks, and track their progress in one place.

Flowspace provides a centralized workspace where users can manage projects, monitor tasks, and collaborate through an intuitive interface.

## Screenshots

### Dashboard
<!-- Replace with your dashboard screenshot -->
![Dashboard](./screenshots/dashboard.png)

### Projects
<!-- Replace with your projects page screenshot -->
![Projects](./screenshots/projects.png)

### My Tasks
<!-- Replace with your tasks page screenshot -->
![My Tasks](./screenshots/task.png)

### Authentication
<!-- Replace with your login screenshot -->
![Login](./screenshots/login.png)

## Features

- **Authentication** — User registration and login.
- **Dashboard** — Overview of projects and task statistics.
- **Project Management** — Create, view, update, and delete projects.
- **Project Detail** — Dedicated workspace for each project.
- **Kanban Board** — Organize tasks by their status.
- **Task Management** — Create, update, and manage tasks.
- **My Tasks** — View tasks across projects.
- **Responsive Layout** — Adaptable interface for desktop and mobile screens.

## Tech Stack

### Frontend
- Angular
- TypeScript
- Tailwind CSS
- Angular Material
- RxJS
- Angular Signals

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- Mongoose
- JWT Authentication

### Testing
- Vitest

## Getting Started

### Prerequisites

Make sure you have installed:

- Node.js
- npm
- Angular CLI

### Installation

1. Clone the repository:

```bash
git clone <repository-url>
```

2. Navigate to the project directory:

```bash
cd flowspace
```

3. Install dependencies:

```bash
npm install
```

4. Configure the API URL in your Angular environment configuration:

```ts
export const environment = {
  apiUrl: 'http://localhost:3000/api/v1',
};
```

5. Start the development server:

```bash
ng serve
```

6. Open your browser at:

```text
http://localhost:4200
```

## Running Tests

Run the unit tests with:

```bash
ng test
```

## Backend

Flowspace uses a separate backend service built with Node.js, Express, TypeScript, and MongoDB.

Make sure the backend server is running and the API URL is configured correctly before using the application.

## Project Status

Flowspace is currently being developed until now

