"""Tests for prompt template management."""

import pytest

from app.ai.prompt_manager import PromptManager, PromptTemplate


class TestPromptTemplate:
    """Tests for individual prompt template."""

    def test_render_replaces_variables(self):
        """render() should substitute {{variables}}."""
        template = PromptTemplate(
            name="test",
            version="1.0",
            template="Analyze: {{evidence}}\nQuestion: {{question}}",
        )
        result = template.render(evidence="SMS detected", question="Is it dangerous?")
        assert "SMS detected" in result
        assert "Is it dangerous?" in result
        assert "{{evidence}}" not in result
        assert "{{question}}" not in result

    def test_render_preserves_unreplaced(self):
        """Unreferenced placeholders should remain unchanged."""
        template = PromptTemplate(
            name="test",
            version="1.0",
            template="Data: {{evidence}} Extra: {{other}}",
        )
        result = template.render(evidence="test data")
        assert "test data" in result
        assert "{{other}}" in result


class TestPromptManager:
    """Tests for the prompt manager."""

    @pytest.fixture
    def manager(self):
        return PromptManager()

    def test_loads_all_templates(self, manager):
        """Manager should load all 10 prompt templates."""
        templates = manager.list_templates()
        expected = [
            "system", "executive_summary", "technical_assessment",
            "risk_assessment", "fraud_impact", "attack_chain",
            "malware_behavior", "recommendations", "investigation_report",
            "chat_analyst",
        ]
        for name in expected:
            assert name in templates, f"Template '{name}' not loaded"

    def test_get_system_prompt(self, manager):
        """System prompt should be non-empty and contain key directives."""
        prompt = manager.get_system_prompt()
        assert len(prompt) > 100
        assert "Senior Banking Cybersecurity Analyst" in prompt
        assert "hallucin" in prompt.lower() or "evidence" in prompt.lower()

    def test_get_template_by_name(self, manager):
        """Should return template by exact name."""
        template = manager.get_template("executive_summary")
        assert template.name == "executive_summary"
        assert template.version == "1.0"
        assert "Executive Summary" in template.template

    def test_get_unknown_template_raises(self, manager):
        """Requesting unknown template should raise KeyError."""
        with pytest.raises(KeyError, match="Unknown prompt template"):
            manager.get_template("nonexistent_module")

    def test_render_with_evidence(self, manager):
        """render() should substitute evidence into templates."""
        result = manager.render("executive_summary", evidence="Test evidence data")
        assert "Test evidence data" in result
        assert "{{evidence}}" not in result

    def test_get_version(self, manager):
        """get_version() should return the template version string."""
        version = manager.get_version("executive_summary")
        assert version == "1.0"

    def test_all_templates_have_evidence_placeholder(self, manager):
        """All analysis templates should accept {{evidence}} variable."""
        analysis_templates = [
            "executive_summary", "technical_assessment", "risk_assessment",
            "fraud_impact", "attack_chain", "malware_behavior", "recommendations",
        ]
        for name in analysis_templates:
            template = manager.get_template(name)
            assert "{{evidence}}" in template.template, (
                f"Template '{name}' missing {{{{evidence}}}} placeholder"
            )

    def test_chat_template_has_question_placeholder(self, manager):
        """Chat template should accept {{question}} variable."""
        template = manager.get_template("chat_analyst")
        assert "{{question}}" in template.template
        assert "{{evidence}}" in template.template
