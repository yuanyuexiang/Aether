# Copilot Instructions

## Repository purpose

This repository maintains documentation and presentation artifacts for the Aether commercial and industrial energy storage EMS. It is not an application source repository: there is no package manifest, build system, source-code test suite, or lint configuration.

The main artifacts are:

- `Aether_EMS_江苏鸿博_储能软件与管理平台技术方案_客户版.docx`: maintained customer-facing EMS technical proposal and the primary document source.
- `Aether_EMS_江苏鸿博_储能软件与管理平台技术方案_客户版.html`: browser/PDF-oriented rendering of the technical proposal.
- `Aether_工商业储能EMS厂商技术调研报告.html`: internal vendor research report and supporting rationale.
- `work/ems-strategy-lesson.html`: standalone interactive lesson for non-specialists that follows one strategy from customer requirement to PCS readback. It explains the strategy engine (types, instances, per-round arbitration, state machine and hysteresis) and includes engineer views of each record, a Modbus register decoder and a parameter dictionary.

The `通讯协议及策略/` directory is ignored by Git in this checkout but is the intended location for vendor equipment manuals and the operating/protection strategy document. New references belong in the equipment subfolder that matches the cited role.

## Build, test, and lint

There are no build, test, or lint commands to run.

For HTML work, open the changed file directly in a browser or serve the repository with `python3 -m http.server 8000` and navigate to `http://localhost:8000/`. Use print/PDF preview for proposal-layout checks.

Validation is manual:

- Open changed Word documents and HTML files locally; verify tables, diagrams, embedded images, Chinese typography, print/PDF layout, and responsive behavior.
- For protocol or register changes, verify interface details, register addresses, units, scaling, mode requirements, and firmware applicability against the cited vendor revision.
- For control or protection changes, review the affected conditions and actions against `通讯协议及策略/运行策略及保护策略.doc` and the signed site point table.
- Run `rg --files` from the repository root to discover reference files and verify changed paths.

## Architecture and design model

The proposal defines an edge-plus-cloud EMS:

- A local industrial computer (FCU2601) remains the autonomous control point. It reads PCS/BMS/meter/fire-protection and other available I/O over Ethernet, RS485, or confirmed I/O.
- The local runtime consolidates a consistent **site snapshot**, applies strategy `Objective`, `Constraint`, and `Override` rules, validates commands, sends them to PCS or another approved target, and reads back actual values.
- The remote management platform provides browser access for status, history, alarms, access control, templates, strategy publication, and traceability. MQTT/TLS carries edge-to-cloud communication; EMQX/database and Web/API services support centralized operation and offline reconciliation.
- The control chain is: **site snapshot -> strategy target and constraints -> command validation -> PCS/device write -> setpoint and measurement readback**.

Strategy behavior must remain traceable end to end: **customer requirement -> published version -> locally effective version -> snapshot -> decision -> command -> device readback**. A target carries its source, priority, validity, controlled object, and the constraint that limits it.

The proposal separates responsibilities:

- Strategy types are registered by engineering.
- Strategy instances are configured per site.
- Runtime decisions consume a versioned snapshot and use the effective strategy and device template versions.
- Remote publication is checked against point references, units, ranges, applicable modes, and site capability before it becomes effective.

For control/fault design, preserve the full chain of control ownership, handover, exit action, timeout behavior, data-quality state, command confirmation, and recovery. Important fallback cases include internet loss, PCC invalidation, stale BMS permission, PCS loss, and local/remote/manual control switching.

## Repository-specific conventions

- Preserve Chinese company, vendor, equipment, and PCS/BMS terminology exactly. Do not translate names or normalize version numbers.
- Preserve original vendor filenames and cite the document, revision, and page or section. If a cited manual is in one of the 安科瑞 folders, include the folder name because role-specific copies may share a filename.
- Keep `Aether_EMS_..._客户版.docx` and its HTML rendering synchronized where the change affects the maintained technical proposal. Track the customer document version in the document header; the current design is V1.14, dated 2026-12-02.
- Treat the DOCX as the maintained proposal source and update the HTML presentation alongside it. Do not claim the HTML is independently generated unless the repository has a verified conversion workflow.
- Keep the interactive lesson in `work/ems-strategy-lesson.html` consistent with the proposal example: 60 kW request, 44 kW site allowance, 30 kW BMS allowance, and final 30 kW target when that example is relevant.
- Record project-specific interpretations in the proposal or strategy document instead of modifying vendor originals.
- For protocol tables and device interfaces, distinguish measured engineering values, control targets, power direction, units, and data quality. Example sign and constraint conventions in the proposal and vendor research must be verified against the signed site point table rather than guessed.
- Use short, descriptive Git subjects, for example `Clarify PCS register scaling`. Identify changed documents and affected equipment or strategy in the PR, cite the source revision, and include a screenshot for layout changes.
