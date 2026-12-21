# Resume data format

One JSON file holds everything. Every field is optional except `basics.name`.
Older v1 exports from the Resume Builder website (`personalInfo`, `startDate`,
comma-separated skills) and JSON Resume files (`work`, `basics.profiles`) are
read as they are; there is no need to convert them.

```json
{
  "basics": {
    "name": "John Doe",
    "title": "Full-Stack Software Engineer",
    "email": "john.doe@example.com",
    "phone": "+91 00000 00000",
    "location": "Bengaluru, India",
    "linkedin": "linkedin.com/in/johndoe",
    "github": "github.com/johndoe",
    "website": "johndoe.example.com",
    "photo": "photo.jpg"
  },
  "summary": "Two or three lines aimed at the target role.",
  "experience": [
    {
      "position": "Software Engineer II",
      "company": "Acme Payments",
      "location": "Bengaluru",
      "start": "2023-04",
      "end": "",
      "current": true,
      "bullets": ["Cut p95 API latency from 820 ms to 310 ms by ..."]
    }
  ],
  "education": [
    {
      "institution": "Example Institute of Technology",
      "degree": "B.Tech",
      "field": "Computer Science",
      "location": "",
      "start": "2017-08",
      "end": "2021-05",
      "gpa": "8.7 / 10",
      "details": ["Optional bullet, e.g. thesis or honors"]
    }
  ],
  "skills": [
    { "category": "Languages", "items": ["TypeScript", "Python"] },
    { "category": "Cloud", "items": ["AWS", "Docker"] }
  ],
  "projects": [
    {
      "name": "Sample Project",
      "link": "github.com/johndoe/sample-project",
      "technologies": ["Next.js", "PostgreSQL"],
      "start": "", "end": "",
      "bullets": ["Built ... used by 14 libraries"]
    }
  ],
  "certifications": [
    { "name": "AWS Certified Developer – Associate", "issuer": "Amazon Web Services", "date": "2024-02", "link": "" }
  ],
  "languages": [{ "language": "Hindi", "level": "Native" }],
  "coverPage": {
    "tagline": "One sentence about what you do best.",
    "highlights": ["Up to 4 short achievements"]
  },
  "coverLetter": {
    "recipient": "Jane Smith",
    "recipientTitle": "Engineering Manager",
    "company": "Example Corp",
    "address": "Koramangala, Bengaluru",
    "role": "Senior Full-Stack Engineer",
    "date": "2026-12-21",
    "greeting": "",
    "body": ["Paragraph one.", "Paragraph two.", "Paragraph three."],
    "closing": "Sincerely,"
  },
  "meta": { "template": "modern", "paper": "a4", "accent": "#2563eb", "parts": ["resume"] }
}
```

## Notes

- **Dates**: `YYYY-MM` (or `YYYY`). For a current role set `"current": true`
  and leave `end` empty. `"Apr 2023"`, `"04/2023"` and `"2023-04-15"` are also
  accepted and converted.
- **Bullets** may also be given as one string with one bullet per line.
- **Skills** may be a flat list (`["React", "Node.js"]`) or a comma-separated
  string; they then show without a category.
- **Cover letter**: `body` can be one string with blank lines between
  paragraphs. `greeting` defaults to "Dear <recipient>," or
  "Dear Hiring Manager,". `date` defaults to today.
- **meta** sets defaults for `render.mjs`; command-line options override it.
- **photo**: a path relative to the JSON file, an `https://` URL, or a
  `data:image/...` URL. Shown only by the Creative template and cover pages.
