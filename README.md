# SGHRSI-website

A website project of SGHRSI's interns

## Dependencies

This project uses `react-router-dom` for client-side routing. To install it, run:

````bash
npm install react-router-dom


This project uses 'supabase-js. To install it, run:

 ''bash
npm install @supabase/supabase-js


## NOTE

add .env file for the supabasekey




## Version Alpha 1.1 - A Major Revision

# 🏢 Saint Gabrielle HR Solutions, Inc. (SGHRSI)

> A modern manpower recruitment & applicant tracking system with integrated automated OCR screening and client position management.

---

## 🚀 Key Features & Latest Revisions

- **🎨 Modern Applicant Portal:**
  - Responsive **Hero Section** with brand mountain logo and dynamic scroll-spy navbar.
  - Interactive **Open Opportunities** board with direct resume OCR scanning & auto-fill parsing.
  - Complete **About Page** including Vision, Mission, Team, Purpose Timeline, Dynamic Partnerships Grid, and Core Values.
  - Reusable unified **Footer** and smooth micro-interactions.

- **🛡️ Admin & Client Management Portal:**
  - **Dynamic Job Positions CRUD:** Create, update, and manage openings mapped directly to Supabase (`job_positions` and `clients`).
  - **OCR Screening Rule Configuration:** Real-time criteria matching for Age, Gender, and Height.
  - **Applicant Tracker & Document Verification:** Direct preview and verification modal for uploaded applicant resumes (`file_path`).

---

## 🛠️ Tech Stack

- **Frontend:** React (Vite), Tailwind CSS, Lucide Icons, Recharts
- **Backend:** Python (Flask), EasyOCR / PDF Parsing Engine
- **Database & Storage:** Supabase (PostgreSQL & Bucket Storage)

---

## ⚙️ Getting Started / Setup Guide

### 1. Clone the Repository
```bash
git clone [https://github.com/your-username/SGHRSI.git](https://github.com/your-username/SGHRSI.git)
cd SGHRSI
````

# Install NPM dependencies

npm install

# Configure Environment Variables

# Create a .env file and add your Supabase credentials:

# VITE_SUPABASE_URL=your_supabase_project_url

# VITE_SUPABASE_ANON_KEY=your_supabase_anon_key

# Run frontend development server

npm run dev

cd Backend

# Create & activate virtual environment

python -m venv venv

# On Windows:

venv\Scripts\activate

# On macOS/Linux:

source venv/bin/activate

# Install required Python packages

pip install flask flask-cors easyocr PyPDF2 supabase python-dotenv

# Run the Flask API server

python app.py
