# Website content (copy)

- **Status:** **Approved by the owner**. First version 2026-12-14; this version (v2, 2026-12-18) records the changes from the owner's design reviews: single page, final hero texts, macOS, Sign in and Create account.
- **Where the text lives:** every text is in `apps/website/src/content/` (one file per section or page). Components contain no typed-in text.
- **Not written here:** domain, support email, product and company name, taglines, prices, plans and trial length. Pages read them from `site.config.ts` and `plans.ts` (ADR-0010, ADR-0012).
- Only claims we can stand behind: no testimonials, user counts or ratings until they are real.

## Taglines

| Use         | Text                                                   | Where                                                     |
| ----------- | ------------------------------------------------------ | --------------------------------------------------------- |
| **Primary** | **Your notes. Your sketches. Your PDFs. One harbour.** | Hero headline ("One harbour." has a hand-drawn underline) |
| Short       | **Where your learning lives.**                         | footer, Sign in brand panel                               |
| Study       | Study smarter — everything in one place, even offline. | Features lead, Download section title                     |
| Action      | Think it. Sketch it. Keep it.                          | "How it works" heading                                    |

## Home (`/`): one scrolling page

Header links: Features · Pricing · FAQ · Download, plus the theme switch and **Sign in** (opens `/sign-in`).

### Hero

- H1 = primary tagline
- **Lead:** "Notes Harbour brings rich notes, whiteboards, A4 note sheets and annotated PDFs together in one private workspace on your computer."
- **Buttons:** **Download** (scrolls to Download) and **See pricing**
- **Highlights:** "Ask AI about your notes · Free plan available · Works offline"
- **Floating cards around the app illustration:** "Revise chapter 3 ✓", a PDF highlight, "Saved locally"

### Features (`#features`)

- **Heading:** "Everything you study, in one place". Lead = the study tagline.
- **Bento tiles:**
  1. **Rich notes**: Write in Markdown with live preview: headings, tables, code, maths, diagrams and callouts.
  2. **Infinite whiteboard**: Sketch ideas, draw diagrams and connect shapes on a canvas that never runs out.
  3. **A4 note sheets**: Handwrite and draw on real pages: lined, grid, dotted or Cornell.
  4. **Read and annotate PDFs**: Highlight, draw and search inside your course PDFs without changing the original.
  5. **Find anything**: Search every page instantly and pick up exactly where you left off.
  6. **Private and offline**: Your notes stay on your computer and work without the internet.
  7. **AI for Pro** (badge "Coming soon"): Ask anything from your notes, generate AI notes and get a handwriting helper.

### How it works (`#how-it-works`)

- **Heading** = the action tagline
- **Steps:**
  1. **Create a subject**: one for each course or topic.
  2. **Write, sketch and annotate**: pages, boards and PDFs side by side.
  3. **Review and revise**: with bookmarks, progress ticks and search.
- **Built for focus:** Light and dark themes · Pen and touch support · Keyboard shortcuts · Automatic saving.

### Pricing (`#pricing`)

"Simple pricing" · "Start free. Upgrade when you need more." · Monthly / Yearly switch ("Save 26%" on Yearly) · footnote "Prices in INR. Taxes as applicable."

| Plan                  | Tagline              | Features (from `plans.ts`)                                                                                       | Button                                |
| --------------------- | -------------------- | ---------------------------------------------------------------------------------------------------------------- | ------------------------------------- |
| **Free**              | Get started          | Up to 2 subjects · notes, whiteboard and note sheets · search and bookmarks                                      | Download                              |
| **Basic**             | For serious learners | Everything in Free · unlimited subjects · notes backup · PDF reading and annotation                              | Start 30-day free trial · Coming soon |
| **Pro** (Recommended) | For power users      | Everything in Basic · Ask anything from your notes · Generate AI notes · Handwriting helper (each "Coming soon") | Start 30-day free trial · Coming soon |

### FAQ (`#faq`)

**Questions and answers:**

1. **What is Notes Harbour?** A Windows app that keeps your notes, whiteboards, A4 note sheets and PDFs together in one private workspace.
2. **Does it work offline?** Yes. After you activate it once online, it works without the internet until your plan's licence period ends.
3. **Where are my notes stored?** On your own computer, as ordinary files. We never upload your notes.
4. **Is there a free plan?** Yes. The Free plan is free forever, with up to 2 subjects. Every new account can also try paid features free for 30 days.
5. **What's the difference between Basic and Pro?** Basic adds unlimited subjects, notes backup and PDF annotation. Pro adds AI features as they arrive.
6. **When do the AI features arrive?** They're in development and marked "Coming soon". Pro subscribers get them as soon as they're released.
7. **Which devices are supported?** Windows at launch, with pen and touch support. A macOS version is coming soon.
8. **Can I cancel any time?** Yes. Your notes stay on your computer whatever you decide. _(Final cancellation and refund terms come with the legal pages.)_
9. **How do I get help?** Email our support team; the address is just below these questions.

**Contact card** (replaces the old Contact page): "Still have a question?" · "Email us and we'll get back to you. We usually reply within 2 working days." · the support email as a button.

### Download (`#download`)

- **Badge and title:** "Coming soon" badge · title = study tagline
- **Text:** "The app is on its way. Start with a 30-day free trial when it lands."
- **Buttons:** **Download for Windows** · **Download for macOS** (both inactive)
- **System requirements**, one card per OS:

  | Windows                            | macOS                                             |
  | ---------------------------------- | ------------------------------------------------- |
  | Operating system: Windows (64-bit) | Operating system: macOS 10.15 (Catalina) or later |
  | Memory: 4 GB RAM                   | Processor: Apple silicon or Intel                 |
  |                                    | Memory: 4 GB RAM                                  |

  macOS is a later release; release 1.0 is Windows.

## Sign in (`/sign-in`): design only until Step 5

- **Brand panel:** the short tagline (with a small ship) · "Your account keeps your subscription, licence and downloads in one place." · ticks: Works offline after activation · Your notes stay on your PC · Notes, boards and PDFs together.
- **Card:**
  - "Welcome back" · "Sign in to manage your plan, licence and downloads."
  - Email address · Password (show/hide)
  - Remember me · Forgot password? (inactive)
  - **Sign in**
  - "New to Notes Harbour? Create an account"

## Create account (`/create-account`): design only until Step 5

- **Lamp scene:** "Pull the cord to switch on the light" (lamp button: "Turn the lamp on/off").
- **Card:**
  - "Create your account" · "Start your study harbour in under a minute."
  - Full name · Email address · Password ("At least 8 characters")
  - "I agree to the Terms and Privacy Policy" (links inactive until the legal pages exist)
  - **Create account** · "30-day free trial included"
  - "Already have an account? Sign in"

## 404

"404" · "This page doesn't exist." · "The link may be old or mistyped." · "Back to the home page".

## SEO

| Page           | Title                                                    | Description                                                                                                                                                                 | Indexed          |
| -------------- | -------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| Home           | Notes Harbour — notes, whiteboards and PDFs in one place | A private, offline-first workspace for Windows (macOS coming soon): rich notes, an infinite whiteboard, A4 note sheets and PDF annotation. Free plan and 30-day free trial. | yes (production) |
| Sign in        | Sign in — Notes Harbour                                  | Sign in to your Notes Harbour account.                                                                                                                                      | no               |
| Create account | Create account — Notes Harbour                           | Create your Notes Harbour account.                                                                                                                                          | no               |
| 404            | Page not found — Notes Harbour                           | This page doesn't exist.                                                                                                                                                    | no               |
