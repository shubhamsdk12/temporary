"""Prompt template management with versioning and audit support."""

from __future__ import annotations

import logging
from typing import Dict, Optional

from app.ai.prompts import (
    system as system_prompt,
    executive_summary as exec_prompt,
    technical_assessment as tech_prompt,
    risk_assessment as risk_prompt,
    fraud_impact as fraud_prompt,
    attack_chain as chain_prompt,
    malware_behavior as malware_prompt,
    recommendations as rec_prompt,
    investigation_report as report_prompt,
    chat_analyst as chat_prompt,
)

logger = logging.getLogger(__name__)


class PromptTemplate:
    """A versioned prompt template."""

    def __init__(self, name: str, version: str, template: str) -> None:
        self.name = name
        self.version = version
        self.template = template

    def render(self, **kwargs: str) -> str:
        """Render the template with variable substitution."""
        result = self.template
        for key, value in kwargs.items():
            placeholder = f"{{{{{key}}}}}"  # {{key}}
            result = result.replace(placeholder, str(value))
        return result


class PromptManager:
    """
    Central registry for all prompt templates.

    Handles loading, versioning, and rendering of prompts.
    Prompt versions are tracked for audit and reproducibility.
    """

    def __init__(self) -> None:
        self._templates: Dict[str, PromptTemplate] = {}
        self._load_all_templates()
        logger.info("PromptManager initialized with %d templates", len(self._templates))

    def _load_all_templates(self) -> None:
        """Load all prompt templates from the prompts package."""
        templates = {
            "system": (system_prompt.VERSION, system_prompt.TEMPLATE),
            "executive_summary": (exec_prompt.VERSION, exec_prompt.TEMPLATE),
            "technical_assessment": (tech_prompt.VERSION, tech_prompt.TEMPLATE),
            "risk_assessment": (risk_prompt.VERSION, risk_prompt.TEMPLATE),
            "fraud_impact": (fraud_prompt.VERSION, fraud_prompt.TEMPLATE),
            "attack_chain": (chain_prompt.VERSION, chain_prompt.TEMPLATE),
            "malware_behavior": (malware_prompt.VERSION, malware_prompt.TEMPLATE),
            "recommendations": (rec_prompt.VERSION, rec_prompt.TEMPLATE),
            "investigation_report": (report_prompt.VERSION, report_prompt.TEMPLATE),
            "chat_analyst": (chat_prompt.VERSION, chat_prompt.TEMPLATE),
        }
        for name, (version, template) in templates.items():
            self._templates[name] = PromptTemplate(name, version, template)

    def get_system_prompt(self) -> str:
        """Get the core system prompt."""
        return self._templates["system"].template

    def get_template(self, name: str) -> PromptTemplate:
        """Get a prompt template by name."""
        if name not in self._templates:
            raise KeyError(f"Unknown prompt template: {name}")
        return self._templates[name]

    def render(self, name: str, **kwargs: str) -> str:
        """Render a prompt template with variables."""
        template = self.get_template(name)
        return template.render(**kwargs)

    def get_version(self, name: str) -> str:
        """Get the version of a prompt template."""
        return self.get_template(name).version

    def list_templates(self) -> Dict[str, str]:
        """List all template names and their versions."""
        return {name: t.version for name, t in self._templates.items()}
