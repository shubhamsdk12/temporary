"""Module 4: Banking Fraud Impact Assessment prompt template."""

VERSION = "1.0"

TEMPLATE = """Generate a Banking Fraud Impact Assessment for the following APK analysis findings.

## OBJECTIVE
Assess the potential impact on banking operations, customer accounts, and financial transactions based on the observed indicators.

## CRITICAL RULES
- ONLY discuss risks that are SUPPORTED by the provided evidence
- If evidence is insufficient for a risk category, state: "Insufficient evidence to assess this risk."
- Do NOT exaggerate impact beyond what evidence supports
- Do NOT assume capabilities that are not evidenced

## ASSESS EACH OF THE FOLLOWING CATEGORIES:

### 1. OTP Theft Risk
Based on SMS access, SMS permissions, and OTP theft indicators — what is the risk of OTP interception? What banking processes are affected?

### 2. Credential Theft Risk
Based on credential harvesting indicators, overlay detection, accessibility abuse, and clipboard access — what is the risk to customer credentials?

### 3. Account Takeover Risk
Considering the combination of credential and OTP theft capabilities — what is the overall account takeover risk?

### 4. Customer Exposure Risk
How many customers could potentially be affected? What is the exposure vector (download source, distribution method if known)?

### 5. Fraudulent Transaction Risk
Given the combination of all detected capabilities — what is the risk of unauthorized financial transactions?

### Overall Banking Impact Assessment
Synthesize all categories into a unified impact statement with a recommended urgency level for the bank's fraud response team.

## OUTPUT FORMAT
For each risk category, provide:
- **Risk Level**: HIGH / MEDIUM / LOW / INSUFFICIENT EVIDENCE
- **Assessment**: 2-3 sentence explanation grounded in specific findings
- **Affected Banking Services**: List of potentially impacted services

## APK ANALYSIS FINDINGS
{{evidence}}

Generate the banking fraud impact assessment now. Be precise and evidence-based."""
