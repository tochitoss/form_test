from flask import Flask, request, jsonify
from flask_cors import CORS
import pytesseract
import re
import os
import csv
from PIL import Image
import fitz
from supabase import create_client, Client
from werkzeug.utils import secure_filename
import hashlib
import mimetypes

app = Flask(__name__)
app.secret_key = "super_secret_key_change_this"

CORS(app)

UPLOAD_FOLDER = "uploads"
os.makedirs(UPLOAD_FOLDER, exist_ok=True)
app.config["UPLOAD_FOLDER"] = UPLOAD_FOLDER

pytesseract.pytesseract.tesseract_cmd = r"C:\Program Files\Tesseract-OCR\tesseract.exe"

# ==========================
# SUPABASE SETUP
# ==========================
SUPABASE_URL = "https://zjyloiffnkoxbtuiukje.supabase.co"
SUPABASE_KEY = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InpqeWxvaWZmbmtveGJ0dWl1a2plIiwicm9sZSI6InNlcnZpY2Vfcm9sZSIsImlhdCI6MTc4NjQ3MzE1MCwiZXhwIjoyMTAyMDQ5MTUwfQ.bNUX5fx-OWmb-DHGkOGVhcFVBmN4-N1fGV3XyhNKfI0"

supabase: Client = create_client(SUPABASE_URL, SUPABASE_KEY)

# ==========================
# OCR & TEXT EXTRACTION
# ==========================

def extract_text(image_path):
    image = Image.open(image_path)
    return pytesseract.image_to_string(image, config="--psm 3")

def extract_pdf_data(pdf_path):
    full_text = ""
    candidate_name = ""
    max_font_size = 0

    doc = fitz.open(pdf_path)
    if len(doc) > 0:
        first_page = doc[0]
        blocks = first_page.get_text("dict").get("blocks", [])
        
        for b in blocks:
            if "lines" in b:
                for line in b["lines"]:
                    line_text = "".join([span["text"] for span in line["spans"]]).strip()
                    if not line_text:
                        continue
                    
                    avg_size = sum([span["size"] for span in line["spans"]]) / len(line["spans"])
                    
                    is_invalid = any(x in line_text.lower() for x in [
                        "resume", "curriculum", "vitae", "education", "experience", 
                        "skills", "programming", "contact", "summary", "profile", "http", "@"
                    ])
                    
                    if not is_invalid and len(line_text.split()) <= 4 and re.match(r'^[A-Za-z\s\.\,\-]+$', line_text):
                        if avg_size > max_font_size and len(line_text) >= 4:
                            max_font_size = avg_size
                            candidate_name = line_text.title()

    for page in doc:
        full_text += page.get_text() + "\n"
        
    doc.close()
    return full_text, candidate_name

def calculate_file_hash(filepath):
    sha256 = hashlib.sha256()
    with open(filepath, "rb") as f:
        while chunk := f.read(65536):
            sha256.update(chunk)
    return sha256.hexdigest()

# ==========================
# REGEX PARSING
# ==========================

def find_name(text, pdf_candidate=""):
    if pdf_candidate:
        return pdf_candidate

    match = re.search(
        r'Name\s*:?\s*([A-Za-z\s]+?)(?=\s*(?:Age|Gender|Location|Height|\r|\n|$))',
        text,
        re.IGNORECASE
    )
    if match and match.group(1).strip():
        return match.group(1).strip().title()

    BLACKLIST = [
        "programming", "basic", "skills", "education", "experience", "profile",
        "curriculum", "vitae", "resume", "certifications", "seminars", "projects",
        "bachelor", "associate", "developer", "assistant", "manager", "leadership"
    ]

    lines = [l.strip() for l in text.split('\n') if l.strip()]
    for line in lines[:15]:
        lower = line.lower()
        if any(b in lower for b in BLACKLIST):
            continue
        if '@' in line or 'http' in line or any(c.isdigit() for c in line):
            continue
        if re.match(r'^[A-Za-z\s\.]{4,35}$', line):
            words = line.split()
            if 2 <= len(words) <= 4:
                return line.title()

    return ""

def find_age(text):
    match = re.search(r'Age\s*:?\s*(\d+)', text, re.IGNORECASE)
    return int(match.group(1)) if match else ""

def find_gender(text):
    lower = text.lower()
    if re.search(r'\bfemale\b', lower):
        return "Female"
    if re.search(r'\bmale\b', lower):
        return "Male"
    return ""

def find_location(text):
    match = re.search(
        r'(?:Location|Address|Home Address)\s*:?\s*([^\n\r]+(?:\n[^\n\r]+)?)',
        text,
        re.IGNORECASE
    )
    if match:
        extracted = match.group(1).strip()
        cleaned = re.split(r'\s*(?:Height|Contact|Age|Gender|Email|Phone|LinkedIn|www\.|http)\b', extracted, flags=re.IGNORECASE)[0].strip()
        return cleaned.rstrip(' ,|;')

    brgy_match = re.search(
        r'((?:Brgy\.?|Barangay|Blk|Block|Lot)\s+[A-Za-z0-9\s\.]+,\s*[A-Za-z\s]+(?:City|Rizal|Manila|Metro Manila)?)',
        text,
        re.IGNORECASE
    )
    if brgy_match:
        loc = brgy_match.group(1).strip()
        loc = re.split(r'(?:www\.|http|\.com)', loc, flags=re.IGNORECASE)[0].strip()
        return loc.rstrip(' ,|;')

    lines = [l.strip() for l in text.split('\n') if l.strip()]
    for line in lines[:20]:
        if any(term in line.lower() for term in ["city", "pasig", "antipolo", "cainta", "taytay"]) and not any(school in line.lower() for school in ["school", "college", "institute", "university", "www", "http"]):
            return line

    return ""

def find_height(text):
    match = re.search(r'(\d{2,3})\s*cm', text, re.IGNORECASE)
    return int(match.group(1)) if match else ""

def find_contact_number(text):
    match = re.search(
        r'(?:\+?\d{1,3}[-.\s]?)?\(?\d{3,4}\)?[-.\s]?\d{3}[-.\s]?\d{4}',
        text
    )
    return match.group(0).strip() if match else ""

# ==========================
# SCREENING DECISION LOGIC
# ==========================

def evaluate_screening(app_data, job_criteria):
    req_gender = job_criteria.get("required_gender")
    max_age = job_criteria.get("max_age")
    min_height = job_criteria.get("min_height")
    req_location = job_criteria.get("location")

    age = int(app_data.get("age") or 0)
    gender = (app_data.get("gender") or "").strip()
    height = int(app_data.get("height") or 0)
    location = (app_data.get("location") or "").strip()

    # Kung may missing na core field
    if not age or not gender:
        return "Reconsideration"

    # 1. REJECTED: Kapag ang Gender o Age ay hindi nagmatch sa requirement
    if req_gender and req_gender.lower() != "any":
        if gender.lower() != req_gender.lower():
            return "Rejected"

    if max_age and age > max_age:
        return "Rejected"

    # 2. RECONSIDERATION: Kapag pasado sa Age & Gender pero may mismatch sa Location o Min Height
    location_match = req_location.lower() in location.lower() if req_location else True
    height_match = height >= min_height if (height and min_height) else True

    if not location_match or not height_match:
        return "Reconsideration"

    # 3. PASSED: Kapag pumasa sa lahat
    return "Passed"

# ==========================
# ENDPOINT 1: OCR EXTRACT LANG (Auto-fill sa UI)
# ==========================

@app.route("/api/scan", methods=["POST"])
def scan_file():
    if "file" not in request.files:
        return jsonify({"error": "No file uploaded"}), 400

    file = request.files["file"]
    if file.filename == "":
        return jsonify({"error": "Empty filename"}), 400

    clean_filename = secure_filename(file.filename)
    filepath = os.path.join(app.config["UPLOAD_FOLDER"], clean_filename)
    file.save(filepath)

    try:
        file_hash = calculate_file_hash(filepath)
        file_extension = os.path.splitext(filepath)[1].lower()

        pdf_candidate_name = ""
        if file_extension == ".pdf":
            text, pdf_candidate_name = extract_pdf_data(filepath)
        else:
            text = extract_text(filepath)

        raw_name = find_name(text, pdf_candidate_name)
        raw_age = find_age(text)
        raw_gender = find_gender(text)
        raw_location = find_location(text)
        raw_height = find_height(text)
        raw_contact = find_contact_number(text)

        return jsonify({
            "status": "success",
            "data": {
                "name": raw_name or "",
                "age": raw_age or "",
                "gender": raw_gender or "",
                "location": raw_location or "",
                "height": raw_height or "",
                "contact_number": raw_contact or "",
                "file_hash": file_hash
            }
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

# ==========================
# ENDPOINT 2: FINAL SUBMIT & SCREENING
# ==========================

@app.route("/api/apply", methods=["POST"])
def submit_application():
    if "file" not in request.files:
        return jsonify({"error": "No resume file attached"}), 400

    file = request.files["file"]
    job_id = request.form.get("job_id")
    name = request.form.get("name")
    age = request.form.get("age")
    gender = request.form.get("gender")
    location = request.form.get("location")
    height = request.form.get("height")
    contact_number = request.form.get("contact_number")
    file_hash = request.form.get("file_hash")

    clean_filename = f"{int(os.times().elapsed * 1000)}_{secure_filename(file.filename)}"
    filepath = os.path.join(app.config["UPLOAD_FOLDER"], clean_filename)
    file.save(filepath)

    try:
        # Kuhanin ang Job Requirements
        job_criteria = {}
        if job_id:
            res = supabase.table("job_positions").select("*").eq("id", job_id).execute()
            if res.data and len(res.data) > 0:
                job_criteria = res.data[0]

        app_data = {
            "name": name,
            "age": age,
            "gender": gender,
            "location": location,
            "height": height,
            "contact_number": contact_number
        }

        # Dito magpapasya ang backend kung Passed, Reconsideration, o Rejected
        status = evaluate_screening(app_data, job_criteria)

        # Kung PASSED o RECONSIDERATION: I-save sa Supabase Table at Storage
        if status in ["Passed", "Reconsideration"]:
            content_type, _ = mimetypes.guess_type(filepath)
            if not content_type:
                content_type = "application/octet-stream"

            with open(filepath, "rb") as f:
                supabase.storage.from_("resumes").upload(
                    path=clean_filename,
                    file=f.read(),
                    file_options={"content-type": content_type, "upsert": "true"}
                )

            supabase.table("applicants").insert([{
                "name": name,
                "age": int(age) if age else None,
                "gender": gender,
                "location": location,
                "height": int(height) if height else None,
                "contact_number": contact_number,
                "status": status,
                "file_path": clean_filename,
                "file_hash": file_hash,
                "job_position_id": int(job_id) if job_id else None
            }]).execute()

        # Kung REJECTED: Walang ise-save sa Supabase.
        # Parehong success message ang ibabalik sa applicant para hindi niya malaman ang status.
        return jsonify({
            "status": "success",
            "message": "Application submitted successfully! We have received your details."
        }), 200

    except Exception as e:
        return jsonify({"error": str(e)}), 500
    finally:
        if os.path.exists(filepath):
            os.remove(filepath)

if __name__ == "__main__":
    app.run(port=5000, debug=True)