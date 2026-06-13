# Task Manager

This project is split into two apps:

- `backend`: Laravel 12 API connected to MySQL.
- `frontend`: React + Vite client that consumes the Laravel API.

## Backend

```bash
cd backend
composer install
copy .env.example .env
php artisan key:generate
php artisan migrate
php artisan serve
```

The backend API runs at `http://127.0.0.1:8000/api`.

Make sure MySQL has a database named `task_manager_app`, or change these values in `backend/.env`:

```env
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=task_manager_app
DB_USERNAME=root
DB_PASSWORD=
```

## Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs at `http://127.0.0.1:5173` and uses `VITE_API_BASE_URL=http://127.0.0.1:8000/api`.
