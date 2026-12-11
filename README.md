# Shyamsundar Dudhbhate — SRE Portfolio

A responsive, static portfolio for site reliability, cloud operations, observability, automation, and incident response. It uses the existing HTML/CSS/JavaScript project structure and requires no package installation or build step.

## Run locally

From this directory, start the built-in Python web server:

```sh
python3 -m http.server 8080
```

Open [http://localhost:8080](http://localhost:8080). If port 8080 is already in use, choose another port, for example `python3 -m http.server 8081`.

## Update portfolio content

- Edit the hero, terminal transcript, dashboard labels, case studies, project cards, experience timeline, skills, education, and contact links in `index.html`.
- Edit layout, colors, responsive breakpoints, focus states, and motion in `styles.css`; final hero, readability, and project-evidence refinements are in `portfolio-refinements.css`.
- Edit terminal panel styling in `portrait.css` and its responsive/reference refinements in `styles.css`; shared type defaults are in `readability.css`.
- Edit mobile navigation, case-study filters, the fictional dashboard sample data and filter calculations, active navigation, and reveal behavior in `script.js`.
- Replace the resume PDF, portrait, AWS GameDay award photo, or social-cover images in `assets/`, keeping the referenced filenames or updating their paths in `index.html`.

## Content and privacy notes

- Career history and skills are based on `assets/Shyam-Dudhbhate-Resume.pdf`.
- QueueGuard details are generalized from the available Dev workflow notes. The portfolio states that purge is disabled and the current Dev flow is dry-run only; it does not publish internal deployment identifiers, secrets, logs, or network details.
- The New Relic signal diagram is explicitly illustrative and contains no production telemetry or internal application names.
- Dashboard status categories, signal shapes, relative latency bars, and activity patterns are illustrative only. The page does not show fabricated uptime, latency, MTTR, or throughput figures.
- The S3 project describes an access-frequency review and owner feedback. It makes no savings or performance claim.
- The incident knowledge assistant is labeled as a prototype and is not shown as a production service.
- Certifications are omitted because none are listed in the supplied resume.
