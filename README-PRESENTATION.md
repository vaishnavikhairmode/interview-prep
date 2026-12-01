# Interprep – presentation build notes

## Main user flow
1. Register with a unique username, email address and password. Registration redirects to the login page; it does not automatically sign the user in.
2. Log in using email and password.
3. Enter the target job description (required).
4. Optionally upload an existing text-based PDF resume (maximum 5 MB) and/or add optional profile details.
5. Generate the interview plan: match score, technical questions, behavioral questions, skill gaps and a five-day preparation plan.
6. If a resume or profile details were supplied, open the report and use **Download Resume** to generate and download the tailored PDF.

The job description is the only required input. Candidate information is optional for role-focused interview preparation. If a PDF resume is uploaded, its extracted text is used to personalize the technical questions, behavioral questions, skill-gap analysis and roadmap. Optional profile details can supplement the resume or provide candidate information when no resume is available. If neither is supplied, the report is role-focused and the personalized resume download is unavailable because the app must not invent candidate details.

## Backend setup
From `backend/`:

```bash
npm install
npm run dev
```

Configure `backend/.env` using `.env.example`. Required: `MONGO_URI`, `JWT_SECRET`, and `GOOGLE_GENAI_API_KEY`. `GROQ_API_KEY` is optional as an AI fallback. The API health endpoint is `http://localhost:3000/api/health`.

## Frontend setup
From `frontend/`:

```bash
npm install
npm run dev
```

By default the frontend calls `http://localhost:3000`. Set `VITE_API_URL` in `frontend/.env` if your backend runs elsewhere.

## Resume file support
The current upload flow intentionally accepts PDF only. DOCX was previously advertised by the UI, but the backend only extracted PDF text. This has been corrected so the UI no longer promises unsupported DOCX parsing.

## Important test checklist before presenting
- Register a new account and verify duplicate username and duplicate email messages.
- Log out, then log in with that account.
- Refresh the page and verify the session remains authenticated.
- Generate once with only a job description (role-focused preparation).
- Generate once with a PDF resume (personalized preparation and resume PDF download).
- Generate once with optional profile details but no PDF resume (personalized preparation and new resume PDF).
- Open a saved report and test technical, behavioral and roadmap tabs.
- Download the resume PDF and open it to check content and formatting.
- Try an invalid file type and a file larger than 5 MB.

End-to-end AI, MongoDB and Puppeteer behavior still needs to be verified in the user's environment with valid environment variables and a working browser runtime.
