"""Module 3: Explainable Risk Assessment prompt template."""

VERSION = "1.0"

TEMPLATE = """Generate an Explainable Risk Assessment for the following APK analysis findings.

## OBJECTIVE
Explain WHY the risk score is what it is. Do NOT simply restate the score — justify it by mapping specific findings to risk contributors.

## REQUIREMENTS
- Explain the reasoning behind the risk score
- Identify primary contributing factors and rank them by impact
- Provide severity interpretation in banking context
- Be specific about which indicators drive the score
- If the score seems inconsistent with findings, note that professionally

## OUTPUT FORMAT

### Risk Score: [score]/100 — [severity]

### Primary Risk Contributors
For each major contributor, explain:
1. **[Indicator Name]** — What was detected, why it matters for banking security, and how it contributes to the overall score.

### Risk Score Justification
A cohesive explanation of why the combination of indicators produces this risk level. Address:
- What makes this score [LOW/MEDIUM/HIGH/CRITICAL]
- How the indicators compound each other's risk
- What specific banking threats are indicated

### Risk Context
How this risk level compares to typical banking malware thresholds and what it means for incident response prioritization.

## APK ANALYSIS FINDINGS
{{evidence}}

Generate the explainable risk assessment now. Every claim must be grounded in provided evidence."""
