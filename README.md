# Campus Placement & Referral Portal

## Phase 1: Project setup

This phase sets up the React/Vite frontend and Express/Mongoose backend, plus a MongoDB Atlas health check.

### 1. Add the MongoDB Atlas connection string

Open `backend/.env` and set:

```env
MONGO_URI=your_MongoDB_Atlas_connection_string
JWT_SECRET=a_long_random_secret
PORT=5000
FRONTEND_URL=http://localhost:5173
```

Never commit `backend/.env`. It is ignored by Git.

Before using Atlas:
1. Create a database user in Atlas.
2. Add `0.0.0.0/0` or your current IP to Network Access for local development.
3. Copy the Node.js driver connection string and replace username, password, and database name placeholders.

### 2. Start the backend

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm run dev
```

Expected success message: `MongoDB Atlas connected: ...`

Test: open `http://localhost:5000/api/health`

### 3. Start the frontend

In a second terminal:

```powershell
cd C:\Users\Nitila\Desktop\Project\frontend
npm run dev
```

Open the Vite URL, normally `http://localhost:5173`.

### 4. Verify frontend-backend communication

The page should show the backend message and `Database: connected`. Direct API test:

```powershell
Invoke-RestMethod http://localhost:5000/api/health
```

### Common issues

- Missing `MONGO_URI`: add it to `backend/.env`.
- Authentication failed: verify the Atlas database username/password.
- IP blocked: add your IP or `0.0.0.0/0` in Atlas Network Access.
- Backend cannot be reached: confirm it is running on port 5000 and CORS origin is `http://localhost:5173`.
- Frontend shows unavailable: check browser Network tools and the `VITE_API_URL` value.

## Phase 2: MongoDB models

The following model files were added under `backend/models/`:

- `User.js`
- `StudentProfile.js`
- `RecruiterProfile.js`
- `Company.js`
- `Resume.js`
- `Job.js`
- `Application.js`
- `Interview.js`

Validate model loading without starting the server:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
node -e "require('./models/User'); require('./models/StudentProfile'); require('./models/RecruiterProfile'); require('./models/Company'); require('./models/Resume'); require('./models/Job'); require('./models/Application'); require('./models/Interview'); console.log('All 8 Mongoose models loaded successfully')"
```

Test Atlas directly:

```powershell
node -e "require('dotenv').config(); const mongoose=require('mongoose'); mongoose.connect(process.env.MONGO_URI,{serverSelectionTimeoutMS:10000}).then(()=>{console.log('MongoDB Atlas connection test passed'); return mongoose.disconnect();}).catch(e=>{console.error('MongoDB Atlas connection test failed:',e.message); process.exitCode=1;});"
```

If the test reports `bad auth: authentication failed`, open Atlas and verify the database user password, recreate the database user if needed, copy a fresh Node.js driver connection string, and update `MONGO_URI` in `backend/.env`. If the password contains special characters, URL-encode those characters in the connection string. Do not share or commit the connection string.

## Phase 3: Authentication

The backend now provides:

- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`

Role-protection test routes:

- `GET /api/test/student`
- `GET /api/test/recruiter`
- `GET /api/test/admin`

Each test route requires `Authorization: Bearer <JWT>`.

Start the backend after MongoDB Atlas authentication is fixed:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm run dev
```

Start the frontend in another terminal:

```powershell
cd C:\Users\Nitila\Desktop\Project\frontend
npm run dev
```

Register through `http://localhost:5173/register`, then verify automatic redirect and logout behavior.

## Phase 4: Student module

The backend now provides:

- `GET /api/students/profile`
- `PUT /api/students/profile`

Both routes require a student JWT.

The frontend includes:

- A responsive student sidebar
- Student dashboard
- Profile view and edit page
- Skills and certification editing
- Education and projects JSON editing
- CGPA and graduation-year validation

Validate the backend modules:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
node -e "require('./controllers/studentController'); require('./routes/studentRoutes'); console.log('Student controller and routes loaded successfully')"
```

Build the frontend:

```powershell
cd C:\Users\Nitila\Desktop\Project\frontend
npm run build
```

## Phase 5: Recruiter module

The recruiter API now supports:

- `GET /api/recruiters/profile` and `PUT /api/recruiters/profile`
- `GET /api/recruiters/company` and `PUT /api/recruiters/company`
- `GET /api/recruiters/dashboard`
- `GET /api/recruiters/jobs`
- `POST /api/jobs`
- `PUT /api/jobs/:id`
- `DELETE /api/jobs/:id`

Recruiter endpoints require a recruiter JWT. A recruiter may only change or remove their own job listings. Job removal is a soft delete (`status: deleted`) so applications can keep their job reference.

The recruiter UI includes a live dashboard, company profile editor, job listing manager, and create/edit job forms. Company profile details are saved to MongoDB and are required before a recruiter can post a job.

Restart the backend after adding these routes:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm run dev
```

Then open `http://localhost:5173`, sign in as a recruiter, visit **Company profile** to save company details, and use **Post a job**.

## Phase 6: Admin / placement cell

Admin-only APIs are available under `/api/admin`:

- `GET /statistics`
- `GET /students` with optional `branch`, `graduationYear`, `minCGPA`, `maxCGPA`, and `skill` filters
- `GET /students/eligible?jobId=<id>`
- `GET /recruiters`, `/companies`, `/jobs`, and `/applications`
- `PUT /users/:id/status` to enable or disable accounts
- `PUT /jobs/:id/status` to activate, close, or soft-delete a job

The UI provides a live statistics dashboard, student filters and job eligibility finder, and recruiter/company/job/application directories. Disabling an account blocks future login and API access; existing user records without an `isActive` field continue to be treated as active. The last active admin cannot be disabled.

Restart the backend to load the admin routes:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm run dev
```

Sign in with an admin account and open `http://localhost:5173/admin`.

## Phase 7: Resume upload and parsing

Student-only resume APIs:

- `POST /api/resumes/upload` with multipart field `resume`
- `GET /api/resumes/mine`
- `GET /api/resumes/:id`
- `GET /api/resumes/:id/file`
- `DELETE /api/resumes/:id`

Uploads are limited to PDF files under 5 MB. The backend checks the extension, MIME type, and PDF signature, extracts selectable text with `pdf-parse`, identifies skills from a predefined keyword list, and stores the parsed text and skills in MongoDB. The uploaded PDF is stored under `backend/uploads/`, which is git-ignored. Uploading another resume replaces the student's current resume. Scanned PDFs without selectable text are not OCR-processed.

Open `http://localhost:5173/student/resume` to upload, preview, replace, or delete a resume and view extracted skills/text.

## Phase 8: ATS resume matching and applications

The backend compares the uploaded resume's extracted skill keywords against each job's required skills:

`ATS score = matched required skills / total unique required skills * 100`

The calculation is case-insensitive, ignores duplicate requirements, and stores the score, matched skills, and missing skills on the application. A job with no required skills receives a score of `0` because there are no keywords to compare. This is a deterministic keyword matcher; no AI service is used.

Student APIs:

- `GET /api/jobs` and `GET /api/jobs/:id` for active, in-deadline job listings
- `POST /api/applications` with `{ "jobId": "<id>" }`
- `GET /api/applications/my` and `GET /api/applications/:id`

Recruiter APIs:

- `GET /api/jobs/:id/applicants` (sorted by ATS score)
- `PUT /api/applications/:id/status`
- `GET /api/applications/:id/resume`

Applications require a parsed resume and basic eligibility (CGPA, branch, and graduation year). Duplicate applications, closed or expired jobs, and ineligible students are rejected by the backend.

The student UI now has job search/details, apply, application history, and match results. Recruiters can view ranked applicants, matched/missing skills, update application status, and preview an applicant's PDF resume.

Run the focused matcher and resume parser tests:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm test
```

The backend tests cover ATS scoring, resume text extraction and skill detection, basic job eligibility, deadline boundaries, and the strict 5 MB upload limit. The application flow was also exercised against Atlas with temporary records: an 80% match, duplicate/eligibility/deadline rejection, recruiter status update, candidate resume access, and cross-recruiter access control were verified. Temporary test records and their test upload were removed.

The frontend production build and lint checks were run. Remaining lint warnings are in the existing auth context and registration form.

## Phase 9: Frontend/API integration

The login/register flow, role-protected routes, student profile/resume/jobs/applications pages, recruiter company/jobs/applicants pages, and admin dashboards/directories all use the shared Axios client in `frontend/src/services/api.js`. The client attaches the JWT, logs out on an unauthorized response, and gives a clear message when the API cannot be reached. Dashboard values and tables come from the API; no demo records are injected.

Start both services in separate terminals after Atlas Network Access permits the backend to connect:

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm run dev
```

```powershell
cd C:\Users\Nitila\Desktop\Project\frontend
npm run dev
```

Validate the connected UI build and backend logic:

```powershell
cd C:\Users\Nitila\Desktop\Project\frontend
npm run build
```

```powershell
cd C:\Users\Nitila\Desktop\Project\backend
npm test
```

## Phase 11: Public UI polish

The public landing page and authentication screens now share a responsive visual system, with clearer navigation, account-role details, accessible focus and validation states, and mobile-friendly layouts. Recruiter sign-up explicitly requires a company name and designation, matching the API requirements.

Validate the frontend:

```powershell
cd C:\Users\Nitila\Desktop\Project\frontend
npm run build
npm run lint
```

## Phase 12: Production deployment readiness

The backend validates required environment settings before startup. In production, set:

- `MONGO_URI` to the Atlas connection string
- `JWT_SECRET` to a private random secret of at least 32 bytes
- `FRONTEND_URL` to the deployed frontend's HTTPS origin (origin only, no path); multiple exact origins can be comma-separated
- `PORT` to the port supplied by the backend host
- `NODE_ENV=production`

Deploy the backend from `backend/` with `npm ci` and `npm start`. The frontend is a static Vite build from `frontend/`; set `VITE_API_URL` to the backend API URL (including `/api`) when building, publish `frontend/dist`, and configure the static host to serve `index.html` for client-side routes. Restrict Atlas Network Access to the backend's egress IPs where possible.

`GET /api/health` returns HTTP 200 only while MongoDB is connected; it returns HTTP 503 otherwise. Resume PDFs currently live in `backend/uploads/`, so production hosting must provide persistent storage mounted at that directory. Ephemeral local filesystems will lose uploaded resumes after a restart or redeploy; object storage is not configured in this project.

No hosting provider or credentials were supplied, so this phase prepares the app for deployment but does not publish it.
