"""Report generation service — orchestrates all AI analysis modules."""

from __future__ import annotations

import asyncio
import json
import logging
import re
import uuid
from dataclasses import dataclass
from typing import Optional

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.ai.provider import AIProvider, AIResponse
from app.ai.prompt_manager import PromptManager
from app.config import Settings
from app.models.audit import ModelResponse
from app.models.report import Report, ReportStatus
from app.schemas.analysis_input import APKAnalysisInput
from app.schemas.report import (
    AttackChainResponse,
    AttackChainStep,
    ExecutiveSummaryResponse,
    FraudImpactResponse,
    MalwareBehaviorResponse,
    RecommendationsResponse,
    RiskExplanationResponse,
    TechnicalAssessmentResponse,
)

logger = logging.getLogger(__name__)


@dataclass(slots=True)
class ModuleGenerationResult:
    """AI output plus metadata for audit logging."""

    template_name: str
    prompt_version: str
    prompt: str
    response: AIResponse


class ReportService:
    """
    Orchestrates threat intelligence report generation.

    Calls the AI provider for each analysis module, stores results,
    and maintains a full audit trail of every AI invocation.
    """

    def __init__(
        self,
        ai_provider: AIProvider,
        prompt_manager: PromptManager,
        settings: Settings,
    ) -> None:
        self._ai = ai_provider
        self._prompts = prompt_manager
        self._settings = settings

    # ------------------------------------------------------------------
    # Full report generation
    # ------------------------------------------------------------------

    async def generate_full_report(
        self,
        analysis: APKAnalysisInput,
        db: AsyncSession,
    ) -> Report:
        """
        Generate a complete investigation report with all modules.

        Runs Modules 1-7 in parallel, then compiles Module 8.
        """
        # Create the report record
        report = Report(
            apk_name=analysis.apk_name,
            package_name=analysis.package_name,
            sha256=analysis.sha256,
            risk_score=analysis.risk_score,
            severity=analysis.severity.value,
            input_data=analysis.model_dump(),
            status=ReportStatus.GENERATING,
        )
        db.add(report)
        await db.flush()
        logger.info("Report %s created for %s — generating...", report.id, analysis.apk_name)

        system_prompt = self._prompts.get_system_prompt()
        semaphore = asyncio.Semaphore(self._settings.ai_report_concurrency_limit)

        try:
            # Run modules 1-7 in parallel
            results = await asyncio.gather(
                self._run_module("executive_summary", analysis, system_prompt, semaphore),
                self._run_module("technical_assessment", analysis, system_prompt, semaphore),
                self._run_module("risk_assessment", analysis, system_prompt, semaphore),
                self._run_module("fraud_impact", analysis, system_prompt, semaphore),
                self._run_module("attack_chain", analysis, system_prompt, semaphore),
                self._run_module("malware_behavior", analysis, system_prompt, semaphore),
                self._run_module("recommendations", analysis, system_prompt, semaphore),
                return_exceptions=True,
            )

            # Unpack results, handling any individual failures
            module_names = [
                "executive_summary", "technical_assessment", "risk_assessment",
                "fraud_impact", "attack_chain", "malware_behavior", "recommendations",
            ]
            module_results = {}
            for name, result in zip(module_names, results):
                if isinstance(result, Exception):
                    logger.error("Module %s failed: %s", name, str(result))
                    module_results[name] = f"[Generation failed: {str(result)}]"
                else:
                    module_results[name] = result.response.content
                    self._store_module_audit(db, report.id, result)

            # Store individual sections
            report.executive_summary = module_results.get("executive_summary", "")
            report.technical_assessment = module_results.get("technical_assessment", "")
            report.risk_explanation = module_results.get("risk_assessment", "")
            report.fraud_impact = module_results.get("fraud_impact", "")
            report.malware_behavior = module_results.get("malware_behavior", "")
            report.recommendations = module_results.get("recommendations", "")

            # Parse attack chain
            attack_chain_raw = module_results.get("attack_chain", "")
            report.attack_chain_text = attack_chain_raw
            report.attack_chain_json = self._parse_attack_chain_json(attack_chain_raw)
            if report.attack_chain_json is None:
                report.attack_chain_json = self._build_attack_chain_json(analysis)

            report.full_report_markdown = self._build_investigation_report_markdown(
                analysis=analysis,
                sections=module_results,
                attack_chain_json=report.attack_chain_json,
            )
            report.status = ReportStatus.COMPLETED

        except Exception as e:
            logger.exception("Full report generation failed for %s", report.id)
            report.status = ReportStatus.FAILED
            report.error_message = str(e)

        await db.flush()
        await db.refresh(report)
        logger.info("Report %s — status: %s", report.id, report.status.value)
        return report

    # ------------------------------------------------------------------
    # Individual module methods (for single-endpoint calls)
    # ------------------------------------------------------------------

    async def generate_executive_summary(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> ExecutiveSummaryResponse:
        """Module 1: Generate executive summary."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("executive_summary", analysis, system_prompt)
        return ExecutiveSummaryResponse(
            summary=content.response.content,
            apk_name=analysis.apk_name,
            severity=analysis.severity,
            risk_score=analysis.risk_score,
        )

    async def generate_technical_assessment(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> TechnicalAssessmentResponse:
        """Module 2: Generate technical threat assessment."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("technical_assessment", analysis, system_prompt)
        return TechnicalAssessmentResponse(
            assessment=content.response.content,
            apk_name=analysis.apk_name,
            severity=analysis.severity,
        )

    async def generate_risk_explanation(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> RiskExplanationResponse:
        """Module 3: Generate explainable risk assessment."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("risk_assessment", analysis, system_prompt)
        return RiskExplanationResponse(
            explanation=content.response.content,
            risk_score=analysis.risk_score,
            severity=analysis.severity,
        )

    async def generate_fraud_impact(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> FraudImpactResponse:
        """Module 4: Generate banking fraud impact assessment."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("fraud_impact", analysis, system_prompt)
        return FraudImpactResponse(impact_assessment=content.response.content)

    async def generate_attack_chain(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> AttackChainResponse:
        """Module 5: Generate attack chain reconstruction."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("attack_chain", analysis, system_prompt)
        chain_json = self._parse_attack_chain_json(content.response.content)
        if chain_json is None:
            chain_json = self._build_attack_chain_json(analysis)
        steps = []
        if chain_json and "attack_chain" in chain_json:
            for step_data in chain_json["attack_chain"]:
                steps.append(AttackChainStep(
                    step_number=step_data.get("step_number", 0),
                    action=step_data.get("action", ""),
                    description=step_data.get("description", ""),
                    evidence=step_data.get("evidence", ""),
                ))
        return AttackChainResponse(
            attack_chain_text=content.response.content,
            attack_chain_steps=steps,
        )

    async def generate_malware_behavior(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> MalwareBehaviorResponse:
        """Module 6: Generate malware behavior summary."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("malware_behavior", analysis, system_prompt)
        return MalwareBehaviorResponse(summary=content.response.content)

    async def generate_recommendations(
        self,
        analysis: APKAnalysisInput,
        db: Optional[AsyncSession] = None,
    ) -> RecommendationsResponse:
        """Module 7: Generate actionable recommendations."""
        system_prompt = self._prompts.get_system_prompt()
        content = await self._run_module("recommendations", analysis, system_prompt)
        return RecommendationsResponse(recommendations_text=content.response.content)

    # ------------------------------------------------------------------
    # Report retrieval
    # ------------------------------------------------------------------

    async def get_report(
        self,
        report_id: uuid.UUID,
        db: AsyncSession,
    ) -> Optional[Report]:
        """Retrieve a report by ID."""
        result = await db.execute(select(Report).where(Report.id == report_id))
        return result.scalar_one_or_none()

    # ------------------------------------------------------------------
    # Internal helpers
    # ------------------------------------------------------------------

    async def _run_module(
        self,
        template_name: str,
        analysis: APKAnalysisInput,
        system_prompt: str,
        semaphore: asyncio.Semaphore | None = None,
    ) -> ModuleGenerationResult:
        """Run a single AI module and return metadata for later audit storage."""
        user_prompt = self._prompts.render(
            template_name,
            evidence=self._build_module_evidence(analysis, template_name),
        )
        temperature = self._settings.ai_temperature_report
        max_tokens = self._get_max_tokens(template_name)

        async def _invoke() -> AIResponse:
            return await self._ai.generate(
                system_prompt=system_prompt,
                user_prompt=user_prompt,
                temperature=temperature,
                max_tokens=max_tokens,
            )

        response = await (_invoke() if semaphore is None else self._with_semaphore(semaphore, _invoke))

        logger.info(
            "Module [%s] completed: %d input / %d output tokens, %dms",
            template_name,
            response.input_tokens,
            response.output_tokens,
            response.latency_ms,
        )
        return ModuleGenerationResult(
            template_name=template_name,
            prompt_version=self._prompts.get_version(template_name),
            prompt=user_prompt,
            response=response,
        )

    async def _with_semaphore(
        self,
        semaphore: asyncio.Semaphore,
        coro_factory,
    ) -> AIResponse:
        async with semaphore:
            return await coro_factory()

    def _store_module_audit(
        self,
        db: AsyncSession,
        report_id: uuid.UUID,
        module_result: ModuleGenerationResult,
    ) -> None:
        """Store one model response audit entry."""
        audit = ModelResponse(
            report_id=report_id,
            prompt_template=module_result.template_name,
            prompt_version=module_result.prompt_version,
            model_name=module_result.response.model,
            input_tokens=module_result.response.input_tokens,
            output_tokens=module_result.response.output_tokens,
            latency_ms=module_result.response.latency_ms,
            raw_prompt=module_result.prompt[:5000],
            raw_response=module_result.response.content[:10000],
        )
        db.add(audit)

    def _get_max_tokens(self, template_name: str) -> int:
        """Apply smaller per-module token budgets to reduce cost and rate pressure."""
        budgets = {
            "executive_summary": 450,
            "technical_assessment": 900,
            "risk_assessment": 650,
            "fraud_impact": 750,
            "attack_chain": 700,
            "malware_behavior": 800,
            "recommendations": 650,
            "investigation_report": 1200,
            "chat_analyst": self._settings.ai_max_tokens,
        }
        return budgets.get(template_name, self._settings.ai_max_tokens)

    def _build_module_evidence(self, analysis: APKAnalysisInput, template_name: str) -> str:
        """Build a compact evidence bundle tailored for the target module."""
        base = analysis.to_compact_evidence_summary()
        module_lines: list[str] = []

        if template_name == "executive_summary":
            module_lines.append("Focus: business impact, fraud exposure, and urgency.")
        elif template_name == "technical_assessment":
            module_lines.append("Focus: permissions, runtime behaviors, network IOCs, and certificate findings.")
        elif template_name == "risk_assessment":
            contributors = self._primary_contributors(analysis)
            if contributors:
                module_lines.append(f"Primary Contributors: {', '.join(contributors)}")
        elif template_name == "fraud_impact":
            module_lines.append("Assess only OTP theft, credential theft, account takeover, customer exposure, and transaction risk.")
        elif template_name == "attack_chain":
            module_lines.append("Build only steps directly supported by the evidence; state gaps explicitly when needed.")
        elif template_name == "malware_behavior":
            module_lines.append("Categorize only behaviors evidenced in the input and explain banking relevance.")
        elif template_name == "recommendations":
            module_lines.append("Recommend only actions tied to observed indicators and IOCs.")
        elif template_name == "chat_analyst":
            module_lines.append("Answer only from the supplied evidence and cite the exact indicators when possible.")

        if module_lines:
            return f"{base}\n\n" + "\n".join(module_lines)
        return base

    @staticmethod
    def _primary_contributors(analysis: APKAnalysisInput) -> list[str]:
        """Derive the main risk contributors from observed indicators."""
        contributors: list[str] = []
        da = analysis.dynamic_analysis
        mi = analysis.malware_indicators

        if mi.accessibility_abuse or "BIND_ACCESSIBILITY_SERVICE" in analysis.permissions:
            contributors.append("Accessibility abuse")
        if mi.otp_theft or da.sms_access or "READ_SMS" in analysis.permissions:
            contributors.append("OTP interception capability")
        if mi.credential_harvesting or da.overlay_detected or da.clipboard_access:
            contributors.append("Credential harvesting indicators")
        if da.network_activity or analysis.network_indicators:
            contributors.append("Suspicious network activity")
        if analysis.certificate_analysis.self_signed:
            contributors.append("Self-signed certificate")
        return contributors

    def _build_attack_chain_json(self, analysis: APKAnalysisInput) -> dict | None:
        """Build a conservative fallback attack chain from observed evidence."""
        steps: list[dict[str, str | int]] = []
        step = 1

        if analysis.permissions or analysis.dynamic_analysis.network_activity:
            steps.append({
                "step_number": step,
                "action": "Delivery",
                "description": "User installs the APK and the app begins communication or capability setup.",
                "evidence": "APK metadata and runtime/network findings present.",
            })
            step += 1

        if analysis.malware_indicators.accessibility_abuse or "BIND_ACCESSIBILITY_SERVICE" in analysis.permissions:
            steps.append({
                "step_number": step,
                "action": "Accessibility Abuse",
                "description": "The app can abuse accessibility access to observe or control UI interactions.",
                "evidence": "BIND_ACCESSIBILITY_SERVICE or accessibility abuse indicator present.",
            })
            step += 1

        if analysis.malware_indicators.credential_harvesting or analysis.dynamic_analysis.overlay_detected:
            steps.append({
                "step_number": step,
                "action": "Credential Harvesting",
                "description": "The app may capture credentials through overlay or form interaction.",
                "evidence": "credential_harvesting or overlay_detected present.",
            })
            step += 1

        if analysis.malware_indicators.otp_theft or analysis.dynamic_analysis.sms_access or "READ_SMS" in analysis.permissions:
            steps.append({
                "step_number": step,
                "action": "OTP Interception",
                "description": "The app may intercept one-time passwords from SMS messages.",
                "evidence": "otp_theft, sms_access, or READ_SMS present.",
            })
            step += 1

        if analysis.dynamic_analysis.network_activity or analysis.network_indicators:
            steps.append({
                "step_number": step,
                "action": "Exfiltration",
                "description": "Observed network indicators suggest data could be sent to a remote endpoint.",
                "evidence": "Network activity or suspicious indicators present.",
            })

        if not steps:
            return None

        final_objective = "Unauthorized banking activity"
        if analysis.malware_indicators.otp_theft or analysis.malware_indicators.credential_harvesting:
            final_objective = "Unauthorized financial transaction"

        return {
            "attack_chain": steps,
            "total_steps": len(steps),
            "final_objective": final_objective,
        }

    def _build_analyst_notes(self, analysis: APKAnalysisInput, sections: dict[str, str]) -> str:
        """Produce deterministic analyst notes without another model call."""
        notes = ["## 8. Analyst Notes", ""]
        contributors = self._primary_contributors(analysis)
        if contributors:
            notes.append(f"- Overall threat classification: {analysis.severity.value}")
            notes.append(f"- Confidence: Elevated due to {', '.join(contributors).lower()}.")
        else:
            notes.append(f"- Overall threat classification: {analysis.severity.value}")
            notes.append("- Confidence: Moderate; available evidence is limited.")

        gaps = []
        if not analysis.dynamic_analysis.keylogging_detected:
            gaps.append("No keylogging evidence")
        if not analysis.dynamic_analysis.screen_capture:
            gaps.append("No screen-capture evidence")
        if not analysis.dynamic_analysis.device_admin_request:
            gaps.append("No device-admin evidence")
        if not analysis.malware_indicators.remote_control:
            gaps.append("No remote-control evidence")
        if gaps:
            notes.append(f"- Evidence gaps: {', '.join(gaps)}.")

        next_steps = self._next_steps_from_evidence(analysis)
        if next_steps:
            notes.append(f"- Suggested next steps: {', '.join(next_steps)}.")
        else:
            notes.append("- Suggested next steps: Insufficient evidence available.")

        if sections.get("attack_chain") and not sections["attack_chain"].startswith("[Generation failed"):
            notes.append("- Attack chain: Supported by the observed evidence and reconstructed conservatively.")
        if sections.get("recommendations") and not sections["recommendations"].startswith("[Generation failed"):
            notes.append("- Recommendations: Bound to the indicators observed in the provided analysis.")

        return "\n".join(notes)

    @staticmethod
    def _next_steps_from_evidence(analysis: APKAnalysisInput) -> list[str]:
        """Turn observed indicators into concrete next actions."""
        next_steps: list[str] = []
        if analysis.sha256:
            next_steps.append("block the APK hash")
        if analysis.network_indicators:
            next_steps.append("blacklist suspicious domains/IPs")
        if analysis.malware_indicators.otp_theft or analysis.dynamic_analysis.sms_access:
            next_steps.append("increase OTP and transaction monitoring")
        if analysis.malware_indicators.credential_harvesting or analysis.dynamic_analysis.overlay_detected:
            next_steps.append("alert fraud response teams")
        return next_steps

    def _build_investigation_report_markdown(
        self,
        analysis: APKAnalysisInput,
        sections: dict[str, str],
        attack_chain_json: dict | None,
    ) -> str:
        """Assemble the final report markdown without another LLM call."""
        report_lines = [
            "# APK Threat Intelligence Investigation Report",
            "",
            "## Report Metadata",
            f"- APK Name: {analysis.apk_name}",
            f"- Package Name: {analysis.package_name}",
            f"- SHA-256: {analysis.sha256}",
            f"- Risk Score: {analysis.risk_score}/100",
            f"- Severity: {analysis.severity.value}",
            "",
            "## 1. Executive Summary",
            sections.get("executive_summary", "Not available."),
            "",
            "## 2. Risk Overview",
            sections.get("risk_assessment", "Not available."),
            "",
            "## 3. Technical Findings",
            sections.get("technical_assessment", "Not available."),
            "",
            "## 4. Behavioral Analysis",
            sections.get("malware_behavior", "Not available."),
            "",
            "## 5. Banking Fraud Impact Assessment",
            sections.get("fraud_impact", "Not available."),
            "",
            "## 6. Attack Chain Reconstruction",
            sections.get("attack_chain", "Not available."),
        ]

        if attack_chain_json:
            report_lines.extend([
                "",
                "### Attack Chain JSON",
                "```json",
                json.dumps(attack_chain_json, indent=2, ensure_ascii=False),
                "```",
            ])

        report_lines.extend([
            "",
            "## 7. Recommendations",
            sections.get("recommendations", "Not available."),
            "",
            self._build_analyst_notes(analysis, sections),
        ])
        return "\n".join(report_lines)

    @staticmethod
    def _parse_attack_chain_json(raw_text: str) -> Optional[dict]:
        """Extract JSON block from attack chain response."""
        try:
            match = re.search(r"```json\s*(.*?)\s*```", raw_text, re.DOTALL)
            if match:
                json_str = match.group(1).strip()
                return json.loads(json_str)
            # Try parsing the entire text as JSON
            return json.loads(raw_text)
        except (ValueError, json.JSONDecodeError):
            logger.debug("Could not parse attack chain JSON from AI response")
            return None
