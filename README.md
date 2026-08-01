# MeghShare

**Upload. Organize. Share.**

A modern, responsive full-stack file sharing web application where anyone can upload, browse, preview, and download files without creating an account.

[![Live Demo](https://img.shields.io/badge/🚀-Live%20Demo-blue?style=for-the-badge)](https://megh-share.vercel.app/)

---

## Features

- **Drag & Drop Upload** — Upload files by dragging them into the browser or clicking to browse
- **File Preview** — Preview PDFs, images, text files, markdown, and code with syntax highlighting
- **Smart Search** — Search files by name, uploader, or file type
- **Category Filtering** — Browse files by Documents, Programming, or Images
- **Sorting** — Sort by newest, oldest, largest, smallest, most downloaded, or alphabetically
- **Dark Mode** — Toggle between light and dark themes
- **File Deduplication** — SHA-256 hashing prevents storing duplicate files
- **Download Counter** — Track how many times each file has been downloaded
- **Copy Link** — Share direct download links with one click
- **Responsive** — Works beautifully on desktop, tablet, and mobile

## Allowed File Types

| Category | Extensions |
|----------|-----------|
| Documents | pdf, docx, txt, md |
| Programming | java, py, c, cpp, js, html, css, json |
| Images | png, jpg, jpeg, webp, gif |

**Max file size:** 25 MB

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React, Tailwind CSS v4, Vite |
| Backend | Node.js, Express.js |
| Database | MongoDB Atlas |
| File Storage | Vercel Blob |
| Deployment | Vercel |

## Project Structure

```
MeghShare/
├── client/          # React frontend
│   ├── src/
│   │   ├── components/   # UI components
│   │   ├── hooks/        # Custom React hooks
│   │   ├── pages/        # Page components
│   │   └── utils/        # Utilities
│   └── ...
├── server/          # Express backend
│   ├── api/         # Serverless entry point
│   ├── config/      # Database config
│   ├── controllers/ # Route handlers
│   ├── middleware/   # Validation, rate limiting
│   ├── models/      # Mongoose schemas
│   ├── routes/      # API routes
│   └── utils/       # Helpers
└── vercel.json      # Deployment config
```

## Getting Started

### Prerequisites

- Node.js 18+
- MongoDB Atlas account
- Vercel account (for Blob storage)

### Setup

1. Clone the repository:
   ```bash
   git clone <repo-url>
   cd MeghShare
   ```

2. Create a `.env` file in the root directory:
   ```
   MONGODB_URI=your_mongodb_connection_string
   BLOB_READ_WRITE_TOKEN=your_vercel_blob_token
   CLIENT_URL=http://localhost:5173
   PORT=5000
   ```

3. Install dependencies:
   ```bash
   cd server && npm install
   cd ../client && npm install
   ```

4. Start development servers:
   ```bash
   # Terminal 1 - Backend
   cd server && npm run dev

   # Terminal 2 - Frontend
   cd client && npm run dev
   ```

5. Open [http://localhost:5173](http://localhost:5173)

## API Endpoints

| Method | Endpoint | Description |
|--------|---------|-------------|
| POST | `/api/upload` | Upload a file |
| GET | `/api/files` | List files (with search, filter, sort, pagination) |
| GET | `/api/files/:id` | Get file metadata |
| GET | `/api/files/:id/download` | Download a file |
| GET | `/api/files/:id/preview` | Get preview data |
| GET | `/api/stats` | Get upload statistics |

## Deployment

Deploy to Vercel:

```bash
vercel --prod
```

Set environment variables in Vercel dashboard:
- `MONGODB_URI`
- `BLOB_READ_WRITE_TOKEN`

## License

MIT

---

Built with ❤️ by Meghnath
