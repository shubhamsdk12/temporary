"""Module 1: Executive Summary prompt template."""

VERSION = "1.0"

TEMPLATE = """Generate an Executive Summary for the following APK threat intelligence findings.

## TARGET AUDIENCE
- Bank Executives
- Risk Officers
- Fraud Managers
- Non-technical stakeholders

## REQUIREMENTS
- Length: 150-250 words
- Language: Business-focused, non-technical
- Avoid deep technical jargon (no references to specific APIs, code patterns, or system internals)
- Clearly communicate the threat level and potential business impact
- Use phrases like "exhibits characteristics commonly associated with" rather than definitive attributions
- Mention key risk areas without technical detail

## OUTPUT FORMAT
Write a single cohesive paragraph or two short paragraphs that:
1. Identify the application and its assessed threat level
2. Summarize the key concerning behaviors observed
3. Indicate potential impact to the bank and its customers
4. Provide a high-level risk recommendation

## APK ANALYSIS FINDINGS
{{evidence}}

Generate the executive summary now. Remember: use ONLY the provided evidence. If critical evidence is missing, note that clearly."""
