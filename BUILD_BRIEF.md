# CAC Audit 2026 — Build Brief (handoff)

You are completing a **bespoke web presentation** for the *Creative & Applied Computation (CAC)* department audit at **Srishti Manipal Institute of Art, Design & Technology** (a constituent unit of MAHE, Manipal). The foundation/engine is built. **Your job: pour ALL the content (verbatim) into the existing engine, build the data-viz slides, and assign each slide a background state.** Do not redesign the engine or the shader unless asked.

Presenter: Mr. Ujjwal Agarwal (also a co-presenter, technical, shader-fluent — judges design closely). Hard deadline: **tonight**. He runs the server himself (`python3 -m http.server 8000` in `web/`) — do **not** use preview/screenshot tools, just edit files and let him test.

---

## 1. How to run
```
cd web && python3 -m http.server 8000   # → http://localhost:8000
```
Navigate: scroll / trackpad / arrow keys / space. Each slide change runs a text out→in fade and morphs the background.

## 2. Architecture (already built — work WITH it)
```
web/
  index.html          stacked <section class="slide" data-state="…"> + chrome footer
  css/styles.css       design system + layout
  js/background.js      Three.js "Silent Night" shader field (DON'T rewrite; tune PRESETS only)
  js/app.js             state engine: GSAP Observer (wheel/touch) + arrows; out→in fade; calls
                        window.generativeBackground.changeVisualState(slide.dataset.state)
  lib/                  vendored offline: three, gsap, Observer, ScrollTrigger, d3, p5, html2canvas
  assets/logo.png       Srishti+Manipal lockup (1000×141)
```
**To add a slide:** copy a `<section class="slide" data-slide="N" data-state="STATE"><div class="slide-inner">…</div></section>` into `#deck` in `index.html`. The engine auto-discovers `.slide` nodes. Update the chrome count (`#idx` shows `NN / TOTAL`) — it's computed from `slides.length`, so just keep markup consistent. Content goes inside `.slide-inner`; the engine animates `.slide-inner > *` (so make each block a direct child to get the stagger).

**Background morph is automatic:** set each section's `data-state`; the engine tweens the field to that preset on enter. No JS needed per slide.

## 3. Design system
- **Ground: white `#ffffff`. NEVER use a black/dark background** (boss-mandated). Dark text is fine.
- Colors (in `styles.css` `:root`): `--ink #16130d`, `--saffron #e8820c`, `--gold #f6b21a`, `--maroon #6e1a12`, `--muted #8a8079`.
- **Fonts: currently Inter + Space Mono as a NEUTRAL PLACEHOLDER.** The user rejected Bricolage Grotesque AND serif (Fraunces). **Ask him for the final font** before mass-styling; the swap point is `--font` in `styles.css`. Keep `--mono` (Space Mono) for kickers/indices.
- Type classes available: `.kicker` (mono saffron eyebrow), `.h-xl` (title), `.h-lg` (section), `.lede` (body), `.meta` (muted), `.accent` (saffron span). Add more as needed but stay sans-serif, generous, left-aligned.
- **Logo: `assets/logo.png` sits in the `.chrome` footer on EVERY slide, full-colour, untouched.** It's already there globally — don't put it inside slides.

## 4. Background states (set via `data-state`)
`default` (calm saffron), `evolution` (streaming gold — for the architecture/timeline slides), `collapse` (turbulent maroon — for AI-sameness / model-collapse / risk slides), `convergence` (smooth gold — for road-ahead / DPI / stakeholder / synthesis slides). Tune look in `background.js` `PRESETS` or live via `generativeBackground.PRESETS.<state>`.

## 5. Hard constraints
- **All text & data VERBATIM** from the source (below). Fix only obvious typos: `Anual`→`Annual`, `Data Chian`→`Data Chain`, `Learning Unt`→`Learning Unit`, `Refered form`→`Referred from`.
- White ground, logo every slide, sans-serif, offline (libs already local — if you add Google Fonts, also self-host woff2 in `lib/` for the venue).
- Provide a **static PDF fallback** at the end (print stylesheet or a generated PDF) in case WebGL misbehaves on the venue machine.

---

## 6. FULL DECK CONTENT (verbatim — from `Audit_Findngs - ver_4.pptx`)
Build these in order. Suggested `data-state` in brackets — adjust to taste.

1. **[default] Title** — kicker "Srishti Manipal · Audit 2026"; H1 "Creative & Applied Computation"; lede "Audit Report"; meta "Mr. Vivek Garady · Mr. Ujjwal Agarwal · Dr. Venkata Chilukuri"; "30 June 2026".
2. **[default] Agenda** — Background · Evolution of Software Architecture · CAC curriculum coverage · Understanding the CAC program · Program Highlights · Road Ahead · Equipping Students for the Future · Stakeholder Engagement · Audit Report.
3. **[evolution] Section: Evolution of Software Architecture.**
4. **[evolution] Eras table** (Era → Dominant Architecture / Trend):
   - 1980s — Mainframes & Monolithic Applications
   - 1990s — Client–Server Architecture & Enterprise Integration (APIs, EDI, CORBA, COM)
   - 2000s — Service-Oriented Architecture (SOA), Web Services & Early Cloud Computing
   - 2010s — Cloud-Native Applications, Microservices, Containers, DevOps
   - 2020–2024 — AI Integration, Data Platforms, APIs, MLOps, Generative AI
   - 2025+ — AI-Native Applications, Agentic AI, Multi-Agent Systems
5. **[evolution] 2020–2024: AI Integration Era** (Examples) — Data foundation: Data Engineering, Data Lakes, Data Warehouses, Data Fabric, Data Mesh · Data Science & Analytics: Data Science, Business Intelligence, Predictive Analytics, Statistical Modelling · Machine Learning: Machine Learning, Deep Learning, Computer Vision, NLP, Recommendation Systems · MLOps & AI Engineering: MLOps, Feature Stores, Model Registry, Model Monitoring, CI/CD for ML · Generative AI: Foundation Models, Large Language Models (LLMs), Prompt Engineering, Retrieval-Augmented Generation (RAG), Fine-tuning · Integration & Platforms: APIs, Microservices, Event Streaming, Cloud AI Services, AI APIs.
6. **[evolution] 2025+: AI-Native Enterprise** — Foundation Models · AI Agents · Multi-Agent Systems · AI Copilots · Agent Orchestration · Vector Databases & Knowledge Graphs · AI Governance · Autonomous Business Processes. (Curriculum mapping labels seen: Introduction / Fundamentals / Intermediate.)
7. **[default] Section: Understanding the CAC Program.**
8. **[convergence] Design Principles / CAC Blueprint** — Computer Science × Domains: Domain 1 Nature conservation, Domain 2 Supply Chain Systems, Domain 3 Sociology, Domain 4 Medicine, … Domain n. Inter-Disciplinary / Multi-Disciplinary / Trans-Disciplinary. Research Design flow: Problem Definition → Hypothesis Formulation → Sampling Strategy → Data Collection → Cleaning → Data Analysis → Qualitative Analysis → Validation & Verification → Interpretation of Results → Findings & Insights → Conclusions.
9. **[default] Section: Program Highlights.**
10. **[default] Annual Student Intake** — D3 line/area chart. Data 2019→2026: **11, 9, 18, 25, 21, 21, 21, 33**. Stats: "+200% growth, 2019–2026", "33 students · 2026 cohort".
11. **[evolution] Observations & Challenges** — three stages: **Stage I (< 2020):** Emphasis on Programming, Skills, Design. **Stage II (2020–2023):** Emphasis on Programming, Skills, Design. **Stage III (2023+):** Emphasis on Programming, Skills, Design, **Gen AI** — with a "?" (open question).
12. **[collapse] An Experiment** — "A classroom exercise revealed that students relying primarily on generative AI produced remarkably similar solutions, with little originality or differentiation. This highlights the importance of human curiosity, critical thinking, and design-led exploration to create innovative solutions beyond AI-generated patterns." · **What is the issue?** "People are adopting an AI-first approach, aiming to automate decisions, reduce costs, and increase speed." "Let the model decide. Human cognition is treated as latency, a tax on speed." "When intelligence becomes cheap and ubiquitous, judgment becomes the only durable source of competitive advantage." "Organizations that fail to internalize this are not racing toward dominance. They are racing toward an algorithmic ceiling: a point where speed increases, differentiation collapses, and risk compounds invisibly."
13. **[collapse] Data Provenance / Lineage** — Three commonly used AI training data sets: **C4** (Colossal, Cleaned, Crawled Corpus), **Refined Web**, **Dolma**. "Emerging crisis…." "Over 14,000 web domains are included in the three data sets." "Many have revoked consent for data harvest." The **"Data wall"** — the point at which all of the training data on the public internet has been exhausted. Or the **"Paywall"** — Data hidden behind paywalls. Quote: "For a decade, AI systems fed on a rare and valuable resource: human-generated data. The organic internet, messy, adversarial, creative, grounded in lived reality, provided variance. That variance mattered… The raw material of judgment. That era is ending." "As documented by researchers at Rice University and Stanford, generative models increasingly train on outputs produced by other models, a recursive failure mode known as **model autophagy** (Rice Magazine; Stanford research on model collapse). In biological terms, this is inbreeding. In statistical terms, it is variance loss, statistical inbreeding, etc."
14. **[convergence] Road Ahead** — "Learning loops on top of AI models — Referred from Industry (Microsoft, Google, etc)": **Human Capital** (Knowledge, judgment, relationships, ingenuity, pattern recognition, etc) → Business / Workflow / Process → **AI Model**. "The human capital is the training data." "Synthetic Data." "Fed back to the workflow / process / core business processes."
15. **[convergence] Equipping Students for the Future** — **Digital Public Infrastructure (DPI)** (Identity, Payment & Data Exchange) · **Open Network for Digital Commerce (ONDC)** · **Agri Stack**.
16. **[convergence] Stakeholder Engagement Activities** — "Collaborating with Industry, Alumni, and Academia to Shape Future-Ready Skills": Stakeholders Identification → Consultation → Skill Gap Analysis → Curriculum Mapping → Validation → Implementation → Continuous Review.
17. **[default] Q & A.**
18. **[default] Section: Annexure.**
19. **[evolution] 2025–2026 — UGPP Year 2** (intro/divider for the Year-2 data).
20. **[evolution] 2025–2026 — UGPP Year 3** (intro/divider for the Year-3 data).
21. **[default] 2025 Audit Report** (section).
22. **[collapse] Challenges** — Expectation mismatch: students must clearly be informed of course prerequisites · Mechanisms to prevent students from disengaging or aimlessly participating · Strategies to reduce mid-course attrition · Student attention deficit · The existing exercises and tasks are uninspiring and need to be redesigned · Impact of AI tools on the originality of student work · Immediate feedback on student progress and learning is absent · Design training is essential, as students currently have no grasp of the subject.
23. **[convergence] Action items** — The cycle 1 mandatory **Learning Unit (LU)** needs to address: Programming concepts (OOPs, etc) · Industry applications · IT Ecosystem – need to jump-start them · Relevancy of the LU in industry/domain/practice (address at the very beginning) · Infusing Critical Thinking · Look at local issues/problems · Contemporary issues/problems · Encourage experimentation · Data collection and analysis · Conclusion · **Problem-Driven Learning + Project-Based Learning** · Need better and effective formative assessment methods.
24–26. **[evolution] Annexure data** — UGPP ODD SEM 2022 & 2023; UGPP Even SEM 2022; UGPP Even SEM 2023 (the bar charts below).

## 7. Companion content to WEAVE IN (from the two companion decks)
Place around **Road Ahead / Equipping Students** to justify the program's value (and the medium itself).
- **What Creative Coding Builds for Industry** — "Creative coding makes CAC graduates hybrid practitioners — people who can both design and build." Four pillars: **Computational + Design Fluency** (UX/Product · creative-tech studios) · **Generative & Systems Thinking** (design systems · games · motion) · **Rapid Prototyping** (product design · R&D · innovation labs) · **Data & Real-Time Interactivity** (data viz · installations · AR/VR · frontend).
- **Creative Coding in the Wild** — "Where the code does real work": **The Pudding** (pudding.cool) · **Stripe** (stripe.com) · **GitHub** live WebGL globe (github.com) · **Bruno Simon** drivable 3D portfolio (bruno-simon.com) · **Apple** scroll-driven 3D (apple.com). Tagline worth using: "the medium proves the skill" — this whole web deck IS that argument.

## 8. DATA-VIZ (use D3 — `lib/d3.min.js`; render on slide enter)
- **Annual intake** (slide 10): line+area, saffron line, gold dots, maroon dashed least-squares trend. Data above.
- **Course selection radial** (great hero viz): rebuild `../cac_students_course_selection.svg` as a live D3 radial/sunburst. Counts: **CAC 41, HCD 25, DMA 24, VCSB 14, BSSD 12, IAIDP 9, IADP 5, CAP 4, FILM 3, CE 2, PSD 2**.
- **Annexure bar charts** (slides 24–26) — 8 distributions (course **labels not yet extracted**; re-extract from the pptx or ask the user). Values:
  - UGPP Y2 Studio (ODD): 32, 12, 7, 6, 2, 1
  - UGPP Y2 Studio (EVEN): 37, 10, 4, 4, 2, 2, 2, 1, 1
  - UGPP Y2 Workshop (ODD): 8, 4, 4, 2, 1, 1
  - UGPP Y2 Workshop (EVEN): 10, 4, 2, 2, 2
  - UGPP Y3 Studio (ODD): 36, 10, 5, 4, 3, 1
  - UGPP Y3 Workshop (ODD): 14, 3, 2, 1
  - UGPP Y3 Studio (EVEN): 21, 13, 12, 10, 7, 4, 2, 1
  - UGPP Y3 Workshop (EVEN): 10, 6, 3, 2
  Present as small multiples / ranked bars. To get the category (course) labels, unzip the pptx and read `ppt/charts/chartN.xml` `<c:cat>` cached strings.

## 9. Build checklist
- [ ] Confirm final **font** with the user; set `--font`.
- [ ] Build slides 2–26 in `index.html` with verbatim content + `data-state`.
- [ ] Weave in the two companion sections.
- [ ] D3: intake line, course radial, annexure small-multiples (get labels).
- [ ] Per-slide entrance: ensure each content block is a direct child of `.slide-inner` so the stagger reads; for tables/long lists, animate rows.
- [ ] Fix the 4 typos listed in §5.
- [ ] Self-host fonts + add a **PDF/print fallback**.
- [ ] Keep it subtle behind text — if the field fights legibility on a content-heavy slide, lower that state's `alpha` in `PRESETS`.

Source decks live one level up: `../Audit_Findngs - ver_4.pptx`, `../creative-coding-industry-value.pptx`, `../creative-coding-in-the-wild.pptx`, `../cac_students_course_selection.svg`.
