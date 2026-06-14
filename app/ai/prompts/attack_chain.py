"""Module 5: Attack Chain Reconstruction prompt template."""

VERSION = "1.0"

TEMPLATE = """Reconstruct the probable attack chain for the following APK analysis findings.

## OBJECTIVE
Build a logical, evidence-based attack flow showing how this APK could be used in a banking fraud attack.

## REQUIREMENTS
- Each step must be supported by at least one piece of evidence from the findings
- The chain must be logical — each step should follow naturally from the previous one
- Include evidence references for each step
- Generate BOTH a human-readable text version AND a structured JSON version

## OUTPUT FORMAT

### TEXT VERSION
Present the attack chain as a numbered sequence:

Step 1: [Action] — [Brief description]
↓
Step 2: [Action] — [Brief description]
↓
...continue for all steps...

### JSON VERSION
After the text version, output the following JSON block wrapped in ```json and ``` markers:

```json
{
  "attack_chain": [
    {
      "step_number": 1,
      "action": "Short action name",
      "description": "Detailed description of what happens at this step",
      "evidence": "Specific finding that supports this step"
    }
  ],
  "total_steps": N,
  "final_objective": "The ultimate goal of the attack chain"
}
```

## GUIDELINES
- Start from initial APK installation/delivery
- Progress through privilege escalation and data collection
- End with the final fraud objective (unauthorized transaction, data exfiltration, etc.)
- Only include steps that are evidenced by the findings
- If the full chain cannot be determined, note gaps explicitly

## APK ANALYSIS FINDINGS
{{evidence}}

Generate the attack chain reconstruction now. Every step must reference specific evidence."""
