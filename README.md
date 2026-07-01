# ResumeForge AI

AI-powered resume bullet point & cover letter generator. Paste a job description
and your background — get ATS-optimized resume bullets and a tailored cover
letter in seconds.

**Stack:** Flask (Python) + vanilla HTML/CSS/JS + Groq API (Llama 3.3 70B)

---

## 1. Run it locally in VS Code

### Step 1 — Open the project
Open the `resumeai` folder in VS Code (`File > Open Folder`).

### Step 2 — Create a virtual environment
Open the VS Code terminal (`` Ctrl+` ``) and run:

```bash
python -m venv venv
```

Activate it:
- **Windows:** `venv\Scripts\activate`
- **Mac/Linux:** `source venv/bin/activate`

### Step 3 — Install dependencies
```bash
pip install -r requirements.txt
```

### Step 4 — Get a free Groq API key
1. Go to https://console.groq.com
2. Sign up (free) and create an API key
3. Copy `.env.example` to a new file named `.env`
4. Paste your key in:
   ```
   GROQ_API_KEY=gsk_your_actual_key_here
   ```

### Step 5 — Run the app
```bash
python app.py
```py -m venv venv

Open your browser at **http://127.0.0.1:5000** — the app is live locally.

---

## 2. Publish it live (free hosting — Render.com)

Render gives you a free tier that runs a Flask app on a public URL — no
credit card needed to start.

### Step 1 — Push your code to GitHub
```bash
git init
git add .
git commit -m "Initial commit - ResumeForge AI"
```
Create a new repo on https://github.com/new (e.g. `resumeforge-ai`), then:
```bash
git remote add origin https://github.com/YOUR_USERNAME/resumeforge-ai.git
git branch -M main
git push -u origin main
```

> Your `.env` file will NOT be pushed (it's in `.gitignore`) — your API key stays private. Good.

### Step 2 — Deploy on Render
1. Go to https://render.com and sign up (free, can use GitHub login)
2. Click **New +** → **Web Service**
3. Connect your GitHub repo (`resumeforge-ai`)
4. Fill in:
   - **Name:** resumeforge-ai (this becomes part of your URL)
   - **Runtime:** Python 3
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `gunicorn app:app`
   - **Instance Type:** Free
5. Under **Environment Variables**, click **Add Environment Variable**:
   - Key: `GROQ_API_KEY`
   - Value: your Groq API key
6. Click **Create Web Service**

Render will build and deploy automatically. In 2-3 minutes you'll get a live
URL like:

```
https://resumeforge-ai.onrender.com
```

That's it — your SaaS tool is live and shareable.

> **Free tier note:** Render's free instances "sleep" after 15 minutes of no
> traffic and take ~30-50 seconds to wake up on the next visit. This is fine
> for early traction; upgrade to a paid instance ($7/mo) once you have real
> users who need instant response.

### Step 3 (optional) — Custom domain
In Render, go to your service → **Settings** → **Custom Domains** → add your
domain (e.g. from Namecheap/GoDaddy) and follow the DNS instructions shown.

---

## 3. Monetization next steps (when you're ready)

- Replace the localStorage free-generation counter with real usage tracking
  (a database like Supabase/PostgreSQL, keyed to a logged-in user)
- Add Stripe Checkout for a "Pro" plan (unlimited generations)
- Add simple email/Google login (Flask-Login or Supabase Auth)

## 4. Project structure

```
resumeai/
├── app.py                  # Flask backend + Groq API call
├── requirements.txt
├── .env.example
├── templates/
│   └── index.html          # Main page (SEO tags included)
└── static/
    ├── css/style.css
    └── js/script.js         # Form handling + API calls
```
