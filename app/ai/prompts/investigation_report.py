"""Module 8: Full Investigation Report prompt template."""

VERSION = "1.0"

TEMPLATE = """Compile a complete Investigation Report from the following individual analysis sections and APK findings.

## OBJECTIVE
Produce a comprehensive, professional investigation report that synthesizes all analysis modules into a unified document.

## REPORT STRUCTURE

# APK Threat Intelligence Investigation Report

## Report Metadata
- APK Name, Package Name, SHA-256
- Analysis Date
- Risk Score and Severity Classification
- Report Status

## 1. Executive Summary
{{executive_summary}}

## 2. Risk Overview
{{risk_explanation}}

## 3. Technical Findings
{{technical_assessment}}

## 4. Behavioral Analysis
{{malware_behavior}}

## 5. Banking Fraud Impact Assessment
{{fraud_impact}}

## 6. Attack Chain Reconstruction
{{attack_chain}}

## 7. Recommendations
{{recommendations}}

## 8. Analyst Notes
Generate additional analyst observations that synthesize the overall findings:
- Overall threat classification
- Confidence assessment of the analysis
- Gaps in evidence that should be investigated further
- Comparison to known banking malware patterns (without attributing to specific families unless evidenced)
- Suggested next steps for the investigation

## REQUIREMENTS
- Use professional Markdown formatting
- Ensure consistency across sections
- Add section transitions for readability
- Include a table of contents reference
- The Analyst Notes section should be newly generated, not a repeat of prior sections

## RAW APK ANALYSIS FINDINGS (for Analyst Notes context)
{{evidence}}

Compile the report now. The Analyst Notes section should add genuine analytical value beyond the individual sections."""
