# Repository Guidelines

## Project Structure

This workspace contains the technical design and equipment references for the Aether energy management system (EMS).

- `Aether_EMS_江苏鸿博_储能软件与管理平台技术方案_客户版.docx` is the maintained EMS technical proposal. Keep design updates traceable to the relevant equipment manual or operating strategy.
- `通讯协议及策略/运行策略及保护策略.doc` contains the operating and protection strategies.
- `通讯协议及策略/` groups vendor PDFs by equipment and role. It covers the BMS, PCS, fire protection, liquid cooling, dehumidification, and metering. The two 安科瑞 folders contain manuals with the same filename for different roles. Include the folder name when citing either manual.

## Editing and Naming

Preserve Chinese vendor and equipment names, protocol version numbers, and original manual filenames. Put new vendor references in the matching equipment folder. Update the maintained EMS proposal in place and track its version in the document. Cite the vendor document, revision, and page or section when adding technical details. Keep vendor originals intact and record project-specific interpretations in the proposal or strategy document.

## Local Review and Validation

The workspace has no application source, build scripts, lint configuration, or automated test suite. Open changed Word documents and PDFs locally and check that tables, diagrams, and Chinese text display correctly. For protocol changes, verify interface details, register addresses, units, and scaling against the cited revision. For control or protection changes, review the affected conditions and actions against the strategy document. Run `rg --files` from the workspace root to locate reference files and check updated paths.

## Change Submissions

This checkout has no Git history to establish commit conventions. When submitting changes through Git, use a short, descriptive subject such as `Clarify PCS register scaling`. In the pull request, identify the changed documents, summarize the affected equipment or strategy, and cite the source revision. Link a related issue when available and include a screenshot if a layout change needs visual review.
