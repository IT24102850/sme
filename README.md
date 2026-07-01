# Kadey Business Ledger

Kadey is a modern, full-stack business ledger application designed for small and medium-sized enterprises. It features a multi-step user onboarding flow, a secure authentication system, and a flexible backend capable of running with a local JSON file or a production-ready Supabase (PostgreSQL) database.

## Tech Stack

- **Frontend**: React 19, Vite, React Router, Tailwind CSS
- **Backend**: Node.js, Express.js
- **Database/BaaS**: Supabase (PostgreSQL)
- **Development**: Concurrently, ESLint (recommended)

## Project Structure

The project is organized into a clean, scalable structure that separates frontend, backend, and database concerns.

```
.
├── data/
│   └── kadey.json            # Local JSON database for development
├── server/
│   ├── db.js                 # Database connection logic (Supabase or local)
│   └── index.js              # Express.js API server
├── src/
│   ├── api.js                # Centralized frontend API client
│   ├── lib/
│   │   └── business.js       # Business logic and presets
│   └── pages/
│       └── SignUp.jsx        # React component for the sign-up page
├── supabase/
│   └── schema.sql            # SQL schema for the Supabase database
├── .env                      # Environment variables (API keys, URLs)
├── package.json              # Project dependencies and scripts
├── postcss.config.js         # PostCSS configuration
├── README.md                 # This file
├── tailwind.config.js        # Tailwind CSS configuration
└── vite.config.js            # Vite configuration
```

## Getting Started

1.  **Install Dependencies**:
    ```bash
    npm install
    ```
2.  **Run Frontend and Backend**:
    ```bash
    npm run dev:full
    ```