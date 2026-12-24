# ExamTrack India 2027–2028

A modern SaaS-inspired entrance examination, deadline, and counselling dashboard built for Indian Class 12 PCM students.

## Features
- **Homepage Dashboard**: Live IST clock, 5 auto-computed stat cards, urgent deadlines (`Closing Today`, `Tomorrow`, `Within 7 Days`, `Within 30 Days`), next 10 upcoming examinations, and 8 career pathway cards.
- **Comprehensive 2027–2028 Database**: Covers National Engineering, State Engineering, Private Universities, Defence, Merchant Navy (clearly distinguishing IMU CET, Institute Exams, and Company Sponsorships), Science & Research, Architecture & Design, Management, and Counselling Portals.
- **IST (Asia/Kolkata) Status Engine**: Automatically computes all 10 statuses (`NOTIFICATION NOT RELEASED`, `UPCOMING`, `REGISTRATION OPEN`, `CLOSING SOON`, `CLOSING TODAY`, `REGISTRATION CLOSED`, `ADMIT CARD AVAILABLE`, `EXAMINATION UPCOMING`, `EXAM COMPLETED`, `COUNSELLING OPEN`).
- **Accuracy First**: Every date carries a confidence badge (`CONFIRMED`, `TENTATIVE`, `NOT ANNOUNCED`, `UNVERIFIED`), official source, and never invents unannounced closing times.
- **Interactive Calendar**: Monthly, Weekly, Upcoming Deadlines, and Exam Dates views.
- **My Exams (Local Privacy)**: Bookmark, shortlist, favourite, track application status, and store private application numbers & notes in `localStorage`.
- **Browser Reminders & Database Manager**: Configurable browser notifications and an admin interface to add/edit exams and export JSON.

## Running Locally
Requires **Node.js 18+** and **npm**:
```bash
npm install
npm run dev
```
To type-check and build for production:
```bash
npm run build
```
