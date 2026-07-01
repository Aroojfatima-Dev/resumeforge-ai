import os
import json
from flask import Flask, render_template, request, jsonify
from groq import Groq
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)

GROQ_API_KEY = os.environ.get("GROQ_API_KEY")
client = Groq(api_key=GROQ_API_KEY) if GROQ_API_KEY else None

MODEL = "llama-3.3-70b-versatile"


def build_prompt(full_name, job_title, job_description, background, tone, output_type):
    tone_map = {
        "professional": "formal, polished, and results-driven",
        "confident": "confident, assertive, and achievement-focused",
        "friendly": "warm, approachable, but still professional",
    }
    tone_desc = tone_map.get(tone, "professional")

    sections = []
    if output_type in ("bullets", "both"):
        sections.append(
            "1. RESUME_BULLETS: 6-8 ATS-optimized resume bullet points. "
            "Each bullet must start with a strong action verb, include measurable "
            "impact where plausible, and naturally weave in keywords from the job description."
        )
    if output_type in ("cover_letter", "both"):
        sections.append(
            "2. COVER_LETTER: A complete, ready-to-send cover letter (3-4 paragraphs) "
            "addressed generically (\"Dear Hiring Manager\"), tailored to the job description, "
            f"written in a {tone_desc} tone, signed off with the candidate's name."
        )

    instructions = "\n".join(sections)

    prompt = f"""You are an expert resume writer and career coach who has helped thousands of candidates land interviews at top companies.

CANDIDATE NAME: {full_name}
TARGET JOB TITLE: {job_title}

JOB DESCRIPTION (target role):
\"\"\"{job_description}\"\"\"

CANDIDATE BACKGROUND / EXISTING EXPERIENCE (raw notes, may be messy):
\"\"\"{background}\"\"\"

TASK:
Generate the following, tailored specifically to the job description above:
{instructions}

Respond ONLY with a valid JSON object, no markdown fences, no preamble, in this exact shape:
{{
  "resume_bullets": ["bullet 1", "bullet 2", ...],
  "cover_letter": "full cover letter text with \\n for paragraph breaks"
}}
Omit keys that were not requested by leaving them as an empty array or empty string.
"""
    return prompt


@app.route("/")
def index():
    return render_template("index.html")


@app.route("/api/generate", methods=["POST"])
def generate():
    if not client:
        return jsonify({"error": "Server is missing GROQ_API_KEY. Add it to your .env file."}), 500

    data = request.get_json(force=True)
    full_name = (data.get("full_name") or "Candidate").strip()
    job_title = (data.get("job_title") or "").strip()
    job_description = (data.get("job_description") or "").strip()
    background = (data.get("background") or "").strip()
    tone = (data.get("tone") or "professional").strip()
    output_type = (data.get("output_type") or "both").strip()

    if not job_title or not job_description or not background:
        return jsonify({"error": "Please fill in job title, job description, and your background."}), 400

    prompt = build_prompt(full_name, job_title, job_description, background, tone, output_type)

    try:
        completion = client.chat.completions.create(
            model=MODEL,
            messages=[{"role": "user", "content": prompt}],
            temperature=0.7,
            max_tokens=1800,
        )
        raw_text = completion.choices[0].message.content.strip()

        # Strip accidental markdown fences
        if raw_text.startswith("```"):
            raw_text = raw_text.strip("`")
            if raw_text.lower().startswith("json"):
                raw_text = raw_text[4:].strip()

        result = json.loads(raw_text)

    except json.JSONDecodeError:
        return jsonify({"error": "AI response could not be parsed. Please try again."}), 502
    except Exception as e:
        return jsonify({"error": f"Generation failed: {str(e)}"}), 500

    return jsonify(result)


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5000))
    app.run(host="0.0.0.0", port=port, debug=True)
