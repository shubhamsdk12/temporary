"""Module 2: Technical Threat Assessment prompt template."""

VERSION = "1.0"

TEMPLATE = """Generate a Technical Threat Assessment for the following APK analysis findings.

## TARGET AUDIENCE
- SOC Analysts
- Cybersecurity Engineers
- Incident Response Teams
- Threat Intelligence Teams

## REQUIREMENTS
- Use professional SOC/DFIR language
- Be detailed but concise — focus on actionable intelligence
- Evidence-based: every claim must reference specific findings
- Organize by threat category

## STRUCTURE YOUR RESPONSE AS FOLLOWS:

### 1. Application Overview
Brief identification of the analyzed APK, package name, and hash.

### 2. Permission Analysis
Analyze the requested permissions. Identify which are dangerous, which combinations are suspicious, and what capabilities they enable. Focus on permissions relevant to banking fraud.

### 3. Runtime Behavior Analysis
Detail the dynamic analysis findings: SMS access, clipboard monitoring, overlay behavior, network activity, and any other runtime indicators.

### 4. Network Indicators
List and assess all network IOCs (domains, IPs, URLs). Note any indicators of C2 communication, data exfiltration endpoints, or phishing infrastructure.

### 5. Accessibility Service Abuse
If accessibility abuse is detected, explain the attack surface this enables — credential theft, screen reading, automated actions.

### 6. Credential and OTP Theft Assessment
Assess indicators of credential harvesting and OTP interception capabilities based on evidence.

### 7. Certificate Analysis
Assess the signing certificate findings and what they indicate about the APK's legitimacy.

### 8. Summary of Findings
Concise summary table of all indicators and their severity.

## APK ANALYSIS FINDINGS
{{evidence}}

Generate the technical threat assessment now. Base ALL analysis on the provided evidence only."""
