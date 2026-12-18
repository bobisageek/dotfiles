---
name: scope-brief
description: Produce a concise, stakeholder-ready high-level design and scope report (Markdown + optional PDF) without detailed implementation tasks.
---

# High-Level Scope & Architecture Brief

When asked to create a scope report, high-level design, or design brief:

1. **Explore First, No Implementation**: Read relevant codebase entry points and constraints, but do NOT generate file-level task breakdowns, diffs, or boilerplate code.
2. **Structure the Report**: Output a clean, executive-readable document with these exact sections:
   - **Problem & Objectives**: Why we are doing this and measurable success criteria.
   - **In Scope vs. Out of Scope**: Explicit boundaries and non-goals to prevent scope creep.
   - **High-Level Architecture**: System components, data flow, and an ASCII or Mermaid architecture diagram.
   - **Key Technical Decisions & Trade-offs**: Options considered, chosen approach, and why.
   - **Risks, Dependencies & Open Questions**: Unknowns, external blockers, and complexity drivers (T-shirt size: S/M/L/XL).
3. **Exporting to PDF**:
   - Write the report to `~/Documents/<slug>/<slug>-scope-brief.md` (keeping the repository clean).
   - Alongside the Markdown, generate HTML and PDF versions of the report in the same directory using pandoc and weasyprint.
   - In the same directory, create a `build.sh` script that runs the export commands, so stakeholders can edit the MD and regenerate the HTML and PDF.
