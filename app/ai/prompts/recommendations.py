"""Module 7: Recommendation Engine prompt template."""

VERSION = "1.0"

TEMPLATE = """Generate actionable security recommendations based on the following APK analysis findings.

## OBJECTIVE
Produce specific, evidence-tied recommendations that a banking security team can immediately act upon.

## CRITICAL RULES
- Every recommendation MUST be directly tied to an observed finding
- NO generic recommendations — each must reference specific evidence
- Prioritize by urgency: IMMEDIATE / HIGH / MEDIUM
- Include the specific indicators (hashes, domains, IPs) to act upon where available

## RECOMMENDATION CATEGORIES TO CONSIDER

1. **Blocking Actions**: APK hash blocking, domain blacklisting, IP blocking
2. **Monitoring Actions**: Account monitoring, transaction surveillance, anomaly detection
3. **Alert Actions**: Customer alerts, SOC notifications, fraud team escalation
4. **Sharing Actions**: IOC sharing with industry partners, CERT notifications
5. **Process Actions**: Enhanced verification, transaction limits, authentication changes

## OUTPUT FORMAT

For each recommendation, provide:

### [PRIORITY] Recommendation Title
- **Action**: Specific action to take
- **Rationale**: Why this action is needed, referencing the specific finding
- **Related Finding**: The exact indicator or behavior that triggered this recommendation
- **Implementation**: Brief guidance on how to implement

After all individual recommendations, provide:

### Summary Action Matrix
A brief prioritized list of all recommendations in order of urgency.

## APK ANALYSIS FINDINGS
{{evidence}}

Generate the recommendations now. Ensure every recommendation is grounded in specific evidence."""
