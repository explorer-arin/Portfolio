# Portfolio API (FastAPI + MongoDB)

## Setup
```bash
cd server
python -m venv .venv && source .venv/bin/activate      # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # then edit MONGODB_URI and ADMIN_API_KEY
python seed.py                                         # loads your current skills + projects
uvicorn app.main:app --reload                          # http://127.0.0.1:8000/docs
```

Then run the client (`cd client && npm install && npm run dev`). In dev, Vite proxies `/api` to the server.

## Endpoints
Reads are public. Writes need the header `X-API-Key: <ADMIN_API_KEY>`.

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/projects` | list projects (sorted by `order`) |
| POST / PATCH / DELETE | `/api/projects[/{id}]` | add / edit / remove a project |
| GET / POST / DELETE | `/api/projects/{id}/image` | view / upload (PNG, JPG, WebP, 2 MB max) / remove a project image |
| POST | `/api/projects/upload-image` | upload a project image to Cloudinary, returns `{url}` |
| DELETE | `/api/projects/image` | discard an uploaded image that was never saved (body: `{"url": ...}`) |
| GET | `/api/skills` | list skills |
| POST / PATCH / DELETE | `/api/skills[/{id}]` | add / edit / remove a skill |
| POST | `/api/skills/upload-icon` | upload a skill icon to Cloudinary, returns `{url}` |
| DELETE | `/api/skills/icon` | discard an uploaded icon that was never saved |
| GET | `/api/resume` | resume info (label + download link) |
| GET | `/api/resume/download` | serves the uploaded PDF (or redirects to external URL) |
| POST | `/api/resume/upload` | upload a new resume PDF (multipart field `file`) |
| PUT | `/api/resume` | change label or set an external resume URL |

## Updating content
Easiest: open `http://127.0.0.1:8000/docs`, click **Authorize**-less "Try it out" and add the `X-API-Key` header, or use curl:
```bash
curl -X POST localhost:8000/api/resume/upload -H "X-API-Key: YOUR_KEY" -F "file=@resume.pdf"
curl -X POST localhost:8000/api/skills -H "X-API-Key: YOUR_KEY" -H "Content-Type: application/json" \
     -d '{"name":"LangChain","icon":"Bot","order":99}'
```
You can also edit documents directly in MongoDB Compass / Atlas (collections: `projects`, `skills`, `resume`).

A project has: `title`, `description`, `image_url`, `link` (repository). A skill has: `name`, `icon_url`.

## Deploying
Set `CORS_ORIGINS` to your site's URL on the server, and `VITE_API_URL` to the API URL when building the client.

## Project images (Cloudinary)
Put your Cloudinary cloud name, API key and API secret in `server/.env`. The admin page uploads images through
`POST /api/projects/upload-image`, so the secret never reaches the browser.
Deleting a project, or removing / replacing its image, also deletes the old file from Cloudinary.
