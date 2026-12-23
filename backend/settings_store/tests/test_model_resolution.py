from __future__ import annotations

import asyncio
import os
import unittest
from unittest.mock import patch

from rag_core.llm_client import choose_text_model
from security_guard.ssrf import validate_safe_http_url
from settings_store.egress_rules import GEMINI_HOST, MODEL_CATEGORIES, WEB_CATEGORIES, allowed_hosts
from settings_store.model_resolution import flatten_rag_config, merge_model_layers, text_slot_layer

LOCAL = {"providerKind": "openai_compatible", "baseUrl": "http://127.0.0.1:9001/v1", "modelId": "small", "enabled": True}
NO_KEYS = {"GEMINI_API_KEY": "", "OPENAI_COMPATIBLE_BASE_URL": "", "EMBEDDING_BASE_URL": "", "VLM_BASE_URL": "", "RERANKER_BASE_URL": ""}


class FlattenTests(unittest.TestCase):
    def test_screen_settings_become_the_keys_that_the_pipeline_reads(self) -> None:
        flat = flatten_rag_config(
            {
                "utilityLlm": LOCAL,
                "visionParseLlm": {**LOCAL, "modelId": "eyes"},
                "reranker": {"providerKind": "external_rerank", "baseUrl": "http://127.0.0.1:8080/rerank", "modelId": "bge", "enabled": True},
                "childMaxTokens": 256,
                "enableContextualChunking": True,
                "topK": 5,
            }
        )
        self.assertEqual(flat["utilityLlmModelId"], "small")
        self.assertEqual(flat["vlmModelId"], "eyes")
        self.assertEqual(flat["rerankerBaseUrl"], "http://127.0.0.1:8080")
        self.assertEqual((flat["childTargetTokens"], flat["enableContextualLlm"], flat["topK"]), (256, True, 5))
        self.assertNotIn("reranker", flat)

    def test_gemini_entry_never_carries_the_local_address(self) -> None:
        flat = flatten_rag_config({"utilityLlm": {**LOCAL, "providerKind": "gemini", "modelId": "gemini-2.5-flash"}})
        self.assertEqual(flat["utilityLlmProviderKind"], "gemini")
        self.assertNotIn("utilityLlmBaseUrl", flat)

    def test_disabled_entries_are_off(self) -> None:
        flat = flatten_rag_config(
            {
                "utilityLlm": {**LOCAL, "enabled": False},
                "visionParseLlm": {**LOCAL, "enabled": False},
                "reranker": {"providerKind": "external_rerank", "baseUrl": "http://x", "modelId": "m", "enabled": False},
            }
        )
        self.assertNotIn("utilityLlmModelId", flat)
        self.assertEqual(flat["vlmProviderKind"], "disabled")
        self.assertEqual(flat["enableLlmRerank"], False)
        self.assertNotIn("rerankerBaseUrl", flat)

    def test_fast_profile_calls_no_planner_and_no_reranker(self) -> None:
        flat = flatten_rag_config({"profile": "fast", "reranker": {"providerKind": "llm_listwise", "enabled": True}})
        self.assertEqual((flat["enableLlmPlanner"], flat["enableLlmRerank"]), (False, False))


class MergeTests(unittest.TestCase):
    def test_an_address_and_a_model_never_come_from_two_layers(self) -> None:
        merged = merge_model_layers(
            {"llmBaseUrl": "http://owner/v1", "llmModelId": "owner", "topK": 8}, {"llmModelId": "workspace"}
        )
        self.assertEqual(merged, {"llmModelId": "workspace", "topK": 8})

    def test_text_choice_needs_an_enabled_connection(self) -> None:
        connections = [{"id": "conn_1", "kind": "ollama", "baseUrl": "http://127.0.0.1:11434"}]
        self.assertEqual(
            text_slot_layer({"text_gen": "big"}, {"text_gen": "conn_1"}, connections),
            {"llmBaseUrl": "http://127.0.0.1:11434/v1", "llmModelId": "big"},
        )
        self.assertEqual(text_slot_layer({"text_gen": "big"}, {"text_gen": "conn_1"}, []), {})
        self.assertEqual(text_slot_layer({"text_gen": "big"}, {}, connections), {})
        self.assertEqual(
            text_slot_layer({"text_gen": "gemini-2.5-pro"}, {"text_gen": "gemini"}, []),
            {"llmProviderKind": "gemini", "llmModelId": "gemini-2.5-pro"},
        )


class TextModelChoiceTests(unittest.TestCase):
    cfg = {
        "llmBaseUrl": "http://127.0.0.1:9000/v1",
        "llmModelId": "big",
        "utilityLlmBaseUrl": "http://127.0.0.1:9001/v1",
        "utilityLlmModelId": "small",
    }

    def test_answers_and_helper_steps_use_their_own_models(self) -> None:
        with patch.dict(os.environ, NO_KEYS):
            self.assertEqual(choose_text_model(self.cfg, air_gapped=True).model_id, "big")
            self.assertEqual(choose_text_model(self.cfg, air_gapped=True, utility=True).model_id, "small")

    def test_one_model_serves_both_when_the_other_is_missing(self) -> None:
        only_big = {"llmBaseUrl": "http://a/v1", "llmModelId": "big"}
        only_small = {"utilityLlmBaseUrl": "http://a/v1", "utilityLlmModelId": "small"}
        with patch.dict(os.environ, NO_KEYS):
            self.assertEqual(choose_text_model(only_big, air_gapped=True, utility=True).model_id, "big")
            self.assertEqual(choose_text_model(only_small, air_gapped=True).model_id, "small")

    def test_gemini_is_skipped_offline_and_without_a_key(self) -> None:
        cfg = {**self.cfg, "utilityLlmProviderKind": "gemini", "utilityLlmBaseUrl": "", "utilityLlmModelId": "gemini-2.5-flash"}
        with patch.dict(os.environ, {**NO_KEYS, "GEMINI_API_KEY": "k"}):
            self.assertEqual(choose_text_model(cfg, air_gapped=False, utility=True).provider, "gemini")
            self.assertEqual(choose_text_model(cfg, air_gapped=True, utility=True).model_id, "big")
        with patch.dict(os.environ, NO_KEYS):
            self.assertEqual(choose_text_model(cfg, air_gapped=False, utility=True).model_id, "big")


class EgressRuleTests(unittest.TestCase):
    def test_switching_every_rule_off_does_not_open_the_network(self) -> None:
        with patch.dict(os.environ, NO_KEYS):
            hosts = allowed_hosts([{"host": "localhost", "category": "local_llm", "enabled": False}], MODEL_CATEGORIES)
        result = asyncio.run(validate_safe_http_url("http://8.8.8.8/v1", user_allowlist=hosts))
        self.assertFalse(result.valid)
        local = asyncio.run(validate_safe_http_url("http://localhost:1/v1", allow_loopback_only=True, user_allowlist=hosts))
        self.assertFalse(local.valid)

    def test_a_new_person_starts_with_local_servers_only(self) -> None:
        with patch.dict(os.environ, NO_KEYS):
            self.assertEqual(allowed_hosts([], MODEL_CATEGORIES), {"localhost", "127.0.0.1"})
            self.assertIsNone(allowed_hosts([], WEB_CATEGORIES))
        with patch.dict(os.environ, {**NO_KEYS, "GEMINI_API_KEY": "k"}):
            self.assertIn(GEMINI_HOST, allowed_hosts([], MODEL_CATEGORIES) or set())

    def test_operator_server_works_until_the_person_switches_it_off(self) -> None:
        rules = [{"host": "localhost", "category": "local_llm", "enabled": True}]
        off = [*rules, {"host": "llm.corp", "category": "cloud_llm", "enabled": False}]
        with patch.dict(os.environ, {**NO_KEYS, "OPENAI_COMPATIBLE_BASE_URL": "http://llm.corp:8000/v1"}):
            self.assertIn("llm.corp", allowed_hosts(rules, MODEL_CATEGORIES) or set())
            self.assertNotIn("llm.corp", allowed_hosts(off, MODEL_CATEGORIES) or set())


if __name__ == "__main__":
    unittest.main()
