# Tailoring a resume to a job post

Goal: the same true facts, framed around what this job asks for, so both the
ATS keyword filter and the recruiter's 10-second scan find the match.

## Steps

1. **Save the job post** to `job.txt` (the full text, including requirements).
2. **Score before**:
   `node <skill>/scripts/ats.mjs resume.json job.txt`
   Note the score, the missing keywords and any "listed only under Skills" tip.
3. **Read the job post** for the top 3–5 requirements (often repeated, or
   listed first) and any wording the company uses for them.
4. **Ask about missing keywords.** Show the user the missing list and ask which
   they have really used. Add only those. For a keyword they know a little,
   it can go in Skills, but not in a bullet that overstates it.
5. **Rewrite**, in a copy saved as `resume-<company>.json`:
   - **Title and summary**: match the job title where honest; lead with the
     experience the job cares about most.
   - **Bullets**: move the most relevant bullets to the top of each role;
     reword them to use the job's terms for the same thing ("REST APIs" rather
     than "endpoints" if the post says REST APIs). Show keywords in experience,
     not only in Skills.
   - **Skills**: put the job's skills first in each category; drop unrelated ones
     if space is tight.
   - **Projects**: keep the ones that match; cut the rest if needed for length.
6. **Check and score after**:
   `node <skill>/scripts/check.mjs resume-<company>.json`
   `node <skill>/scripts/ats.mjs resume-<company>.json job.txt`
7. **Report** the before and after scores, the keywords added, and the main
   changes, in a short list. A score of about 70–85 is strong; 100 is not the
   goal, and keyword stuffing reads badly to humans.
8. **Offer a cover letter** for this job (see the writing guide), then render.

## Rules

- Never add a skill, tool, title, employer or metric the user does not have.
- Do not copy whole sentences from the job post.
- Do not hide keywords in white text or tiny fonts; ATS vendors and recruiters
  treat it as cheating.
- Use standard section names (Experience, Education, Skills) so parsers find them.
- For online portals, use an ATS-safe template (Classic, Modern, Minimal,
  Elegant) and no cover page.
