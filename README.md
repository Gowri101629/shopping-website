# MarketNest Storefront

An Amazon-style storefront demo built with Django for the backend and React + Redux for the frontend. The project includes a seeded catalog of 50 products, Axios-powered API requests, and clean pagination so the backend-to-frontend data flow is easy to demonstrate.

## Stack
- Django backend
- PostgreSQL database
- React + Vite frontend
- Redux Toolkit for frontend state
- Axios for API communication

## What is included
- `GET /api/catalog/` for homepage metadata and featured products
- `GET /api/products/?page=1&category=Audio&search=headphones` for paginated catalog data
- A seeded `Product` table with 50 demo products
- Pagination controls with page numbers, previous and next actions
- Category filtering and search

## Run the project
From [/Users/gowrimahesh/Documents/Playground/parallel-universe-game](/Users/gowrimahesh/Documents/Playground/parallel-universe-game):

```bash
npm install
pip install -r requirements.txt
npm run migrate:postgres
npm run dev
```

This starts:
- One combined Django app at `http://127.0.0.1:8001`

If you want the old split setup with Vite and Django running separately, use:

```bash
npm run dev:stack
```

## PostgreSQL setup
The project is configured to use a local PostgreSQL database named `marketnest` when you run:

```bash
npm run migrate:postgres
npm run dev
```

If you need to override the PostgreSQL defaults, these environment variables are supported:

```bash
export POSTGRES_DB=marketnest
export POSTGRES_USER=$(whoami)
export POSTGRES_PASSWORD=
export POSTGRES_HOST=127.0.0.1
export POSTGRES_PORT=5432
```

## Verify
Backend tests:

```bash
cd backend
python manage.py test
```

Frontend production build:

```bash
npm run build --workspace frontend
```
