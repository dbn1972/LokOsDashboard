"""SynapseClient — loads flat tables from Azure Synapse Analytics.

In dummy mode, returns small in-code DataFrames with no network calls.
IMPORTANT: Never log SYNAPSE_PASSWORD. Use SecretStr throughout.
"""
from __future__ import annotations

import sys
from typing import Optional

import numpy as np
import pandas as pd

from lakhpati_json_generator.config import Settings
from lakhpati_json_generator.logger import get_logger

log = get_logger(__name__)

FY_TABLE_MAP: dict[str, str] = {
    "2024-2025": "dbo.dar_fy_24_25",
    "2025-2026": "dbo.dar_fy_25_26",
}


class SynapseClient:
    def __init__(self, settings: Settings, dummy: bool = False) -> None:
        self.settings = settings
        self.dummy = dummy

    def load(self, financial_year: str) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Return (fy_df, survey_df, profile_df).

        Raises SystemExit on connection failure (fail-fast).
        """
        if financial_year not in FY_TABLE_MAP:
            log.error(
                "Unsupported financial year: %r. Supported: %s",
                financial_year,
                list(FY_TABLE_MAP.keys()),
            )
            sys.exit(1)

        if self.dummy:
            log.info("Dummy mode: returning in-code DataFrames (no Synapse connection)")
            return self._dummy_dataframes()

        table = FY_TABLE_MAP[financial_year]
        log.info("Connecting to Synapse: server=%s db=%s table=%s",
                 self.settings.synapse_server, self.settings.synapse_database, table)
        try:
            import pyodbc
            conn_str = self._build_connection_string()
            conn = pyodbc.connect(conn_str, timeout=60)
            fy_df = pd.read_sql_query(f"SELECT * FROM {table}", conn)
            survey_df = pd.read_sql_query("SELECT * FROM dbo.dar_survey_data", conn)
            profile_df = pd.read_sql_query(
                "SELECT member_id, member_code, member_name, gender, social_category, "
                "highest_education_level, age, disability_details, is_active, is_verified, "
                "is_complete, member_image, state_id FROM dbo.member_profile",
                conn,
            )
            conn.close()
            log.info("Loaded %d rows from %s", len(fy_df), table)
            return fy_df, survey_df, profile_df
        except Exception as exc:
            # Never log the password — exc message may contain connection string fragments
            log.error("Synapse connection failed: %s", type(exc).__name__)
            sys.exit(1)

    def _build_connection_string(self) -> str:
        """Build ODBC connection string. Uses .get_secret_value() — never logged."""
        s = self.settings
        return (
            f"DRIVER={{{s.synapse_driver}}};"
            f"SERVER={s.synapse_server};"
            f"DATABASE={s.synapse_database};"
            f"UID={s.synapse_username};"
            f"PWD={s.synapse_password.get_secret_value()};"
            "Encrypt=yes;TrustServerCertificate=no;Connection Timeout=60;"
        )

    def _dummy_dataframes(self) -> tuple[pd.DataFrame, pd.DataFrame, pd.DataFrame]:
        """Return minimal DataFrames for dummy/test mode.

        Covers ≥2 states, ≥2 districts, ≥2 blocks.
        Includes at least one member satisfying each special flag.
        """
        fy_data = [
            # state UP, district D001, block B001
            {"member_id": "1", "member_code": "M001", "member_name": "Sunita Devi",
             "shg_code": "SHG001", "shg_name": "Shakti SHG",
             "state_id": "9", "state_name": "Uttar Pradesh",
             "district_id": "D001", "district_name": "Lucknow",
             "block_id": "B001", "block_name": "Sarojini Nagar",
             "panchayat_id": "P001", "panchayat_name": "Rampur GP",
             "village_id": "V001", "village_name": "Rampur",
             "age": 38, "gender": "Female", "pvtg": 0, "pwd": 0,
             "social_category": "OBC", "Highest_Education_Level": "Primary",
             "active_status": "Active",
             "is_lakhpati_verified": 1, "is_pld": 1, "pld_approve_date": "2025-09-15",
             "q1_income": 28000, "q2_income": 30000, "q3_income": 33000, "q4_income": 34000,
             "annual_income": 125000, "quarters_entered": 4,
             "q1_approve_date": "2025-07-01", "q2_approve_date": "2025-10-01",
             "q3_approve_date": "2026-01-01", "q4_approve_date": "2026-04-01",
             "ah_q1_income": 20000, "ah_q2_income": 22000, "ah_q3_income": 25000, "ah_q4_income": 26000,
             "af_q1_income": 0, "af_q2_income": 0, "af_q3_income": 0, "af_q4_income": 0,
             "cb_q1_income": 8000, "cb_q2_income": 8000, "cb_q3_income": 8000, "cb_q4_income": 8000,
             "ntfp_q1_income": 0, "ntfp_q2_income": 0, "ntfp_q3_income": 0, "ntfp_q4_income": 0,
             "manufacturing_q1_income": 0, "manufacturing_q2_income": 0, "manufacturing_q3_income": 0, "manufacturing_q4_income": 0,
             "trading_q1_income": 0, "trading_q2_income": 0, "trading_q3_income": 0, "trading_q4_income": 0,
             "services_q1_income": 0, "services_q2_income": 0, "services_q3_income": 0, "services_q4_income": 0,
             "wages_q1_income": 0, "wages_q2_income": 0, "wages_q3_income": 0, "wages_q4_income": 0,
             "regular_source_q1_income": 0, "regular_source_q2_income": 0, "regular_source_q3_income": 0, "regular_source_q4_income": 0,
             "involved_in_farming": 0, "involved_in_non_farming": 1, "involved_in_other": 0,
             "involved_in_animal_husbandry": 1, "involved_in_crop_based": 1, "involved_in_aqua_farming": 0,
             "involved_in_ntfp": 0, "involved_in_manufacturing": 0, "involved_in_trading": 0,
             "involved_in_services": 0, "involved_in_wages": 0, "involved_in_regular_source": 0},
            # state UP, district D001, block B001 — pvtg member
            {"member_id": "2", "member_code": "M002", "member_name": "Lakshmi Bai",
             "shg_code": "SHG001", "shg_name": "Shakti SHG",
             "state_id": "9", "state_name": "Uttar Pradesh",
             "district_id": "D001", "district_name": "Lucknow",
             "block_id": "B001", "block_name": "Sarojini Nagar",
             "panchayat_id": "P001", "panchayat_name": "Rampur GP",
             "village_id": "V001", "village_name": "Rampur",
             "age": 42, "gender": "Female", "pvtg": 1, "pwd": 0,
             "social_category": "SC", "Highest_Education_Level": "Middle",
             "active_status": "Active",
             "is_lakhpati_verified": 1, "is_pld": 1, "pld_approve_date": "2025-08-10",
             "q1_income": 25000, "q2_income": 27000, "q3_income": 30000, "q4_income": 30000,
             "annual_income": 112000, "quarters_entered": 4,
             "q1_approve_date": "2025-07-01", "q2_approve_date": "2025-10-01",
             "q3_approve_date": "2026-01-01", "q4_approve_date": "2026-04-01",
             "ah_q1_income": 0, "ah_q2_income": 0, "ah_q3_income": 0, "ah_q4_income": 0,
             "af_q1_income": 0, "af_q2_income": 0, "af_q3_income": 0, "af_q4_income": 0,
             "cb_q1_income": 0, "cb_q2_income": 0, "cb_q3_income": 0, "cb_q4_income": 0,
             "ntfp_q1_income": 0, "ntfp_q2_income": 0, "ntfp_q3_income": 0, "ntfp_q4_income": 0,
             "manufacturing_q1_income": 0, "manufacturing_q2_income": 0, "manufacturing_q3_income": 0, "manufacturing_q4_income": 0,
             "trading_q1_income": 25000, "trading_q2_income": 27000, "trading_q3_income": 30000, "trading_q4_income": 30000,
             "services_q1_income": 0, "services_q2_income": 0, "services_q3_income": 0, "services_q4_income": 0,
             "wages_q1_income": 0, "wages_q2_income": 0, "wages_q3_income": 0, "wages_q4_income": 0,
             "regular_source_q1_income": 0, "regular_source_q2_income": 0, "regular_source_q3_income": 0, "regular_source_q4_income": 0,
             "involved_in_farming": 0, "involved_in_non_farming": 1, "involved_in_other": 0,
             "involved_in_animal_husbandry": 0, "involved_in_crop_based": 0, "involved_in_aqua_farming": 0,
             "involved_in_ntfp": 0, "involved_in_manufacturing": 0, "involved_in_trading": 1,
             "involved_in_services": 0, "involved_in_wages": 0, "involved_in_regular_source": 0},
            # state UP, district D002, block B002 — pwd member
            {"member_id": "3", "member_code": "M003", "member_name": "Radha Kumari",
             "shg_code": "SHG002", "shg_name": "Pragati SHG",
             "state_id": "9", "state_name": "Uttar Pradesh",
             "district_id": "D002", "district_name": "Varanasi",
             "block_id": "B002", "block_name": "Arajiline",
             "panchayat_id": "P002", "panchayat_name": "Sarnath GP",
             "village_id": "V002", "village_name": "Sarnath",
             "age": 35, "gender": "Female", "pvtg": 0, "pwd": 1,
             "social_category": "OBC", "Highest_Education_Level": "Primary",
             "active_status": "Active",
             "is_lakhpati_verified": 0, "is_pld": 1, "pld_approve_date": "2025-07-20",
             "q1_income": 22000, "q2_income": 24000, "q3_income": 26000, "q4_income": 26000,
             "annual_income": 98000, "quarters_entered": 4,
             "q1_approve_date": "2025-07-01", "q2_approve_date": "2025-10-01",
             "q3_approve_date": "2026-01-01", "q4_approve_date": None,
             "ah_q1_income": 0, "ah_q2_income": 0, "ah_q3_income": 0, "ah_q4_income": 0,
             "af_q1_income": 0, "af_q2_income": 0, "af_q3_income": 0, "af_q4_income": 0,
             "cb_q1_income": 22000, "cb_q2_income": 24000, "cb_q3_income": 26000, "cb_q4_income": 26000,
             "ntfp_q1_income": 0, "ntfp_q2_income": 0, "ntfp_q3_income": 0, "ntfp_q4_income": 0,
             "manufacturing_q1_income": 0, "manufacturing_q2_income": 0, "manufacturing_q3_income": 0, "manufacturing_q4_income": 0,
             "trading_q1_income": 0, "trading_q2_income": 0, "trading_q3_income": 0, "trading_q4_income": 0,
             "services_q1_income": 0, "services_q2_income": 0, "services_q3_income": 0, "services_q4_income": 0,
             "wages_q1_income": 0, "wages_q2_income": 0, "wages_q3_income": 0, "wages_q4_income": 0,
             "regular_source_q1_income": 0, "regular_source_q2_income": 0, "regular_source_q3_income": 0, "regular_source_q4_income": 0,
             "involved_in_farming": 1, "involved_in_non_farming": 0, "involved_in_other": 0,
             "involved_in_animal_husbandry": 0, "involved_in_crop_based": 1, "involved_in_aqua_farming": 0,
             "involved_in_ntfp": 0, "involved_in_manufacturing": 0, "involved_in_trading": 0,
             "involved_in_services": 0, "involved_in_wages": 0, "involved_in_regular_source": 0},
            # state AP, district D003, block B003
            {"member_id": "4", "member_code": "M004", "member_name": "Geeta Sharma",
             "shg_code": "SHG003", "shg_name": "Nari Shakti SHG",
             "state_id": "28", "state_name": "Andhra Pradesh",
             "district_id": "D003", "district_name": "Visakhapatnam",
             "block_id": "B003", "block_name": "Bheemunipatnam",
             "panchayat_id": "P003", "panchayat_name": "Bheemunipatnam GP",
             "village_id": "V003", "village_name": "Bheemunipatnam",
             "age": 45, "gender": "Female", "pvtg": 0, "pwd": 0,
             "social_category": "SC", "Highest_Education_Level": "Secondary",
             "active_status": "Active",
             "is_lakhpati_verified": 1, "is_pld": 1, "pld_approve_date": "2025-10-01",
             "q1_income": 32000, "q2_income": 35000, "q3_income": 38000, "q4_income": 30000,
             "annual_income": 135000, "quarters_entered": 4,
             "q1_approve_date": "2025-07-01", "q2_approve_date": "2025-10-01",
             "q3_approve_date": "2026-01-01", "q4_approve_date": "2026-04-01",
             "ah_q1_income": 0, "ah_q2_income": 0, "ah_q3_income": 0, "ah_q4_income": 0,
             "af_q1_income": 0, "af_q2_income": 0, "af_q3_income": 0, "af_q4_income": 0,
             "cb_q1_income": 0, "cb_q2_income": 0, "cb_q3_income": 0, "cb_q4_income": 0,
             "ntfp_q1_income": 0, "ntfp_q2_income": 0, "ntfp_q3_income": 0, "ntfp_q4_income": 0,
             "manufacturing_q1_income": 32000, "manufacturing_q2_income": 35000, "manufacturing_q3_income": 38000, "manufacturing_q4_income": 30000,
             "trading_q1_income": 0, "trading_q2_income": 0, "trading_q3_income": 0, "trading_q4_income": 0,
             "services_q1_income": 0, "services_q2_income": 0, "services_q3_income": 0, "services_q4_income": 0,
             "wages_q1_income": 0, "wages_q2_income": 0, "wages_q3_income": 0, "wages_q4_income": 0,
             "regular_source_q1_income": 0, "regular_source_q2_income": 0, "regular_source_q3_income": 0, "regular_source_q4_income": 0,
             "involved_in_farming": 0, "involved_in_non_farming": 1, "involved_in_other": 0,
             "involved_in_animal_husbandry": 0, "involved_in_crop_based": 0, "involved_in_aqua_farming": 0,
             "involved_in_ntfp": 0, "involved_in_manufacturing": 1, "involved_in_trading": 0,
             "involved_in_services": 0, "involved_in_wages": 0, "involved_in_regular_source": 0},
            # state AP, district D003, block B003 — low income
            {"member_id": "5", "member_code": "M005", "member_name": "Savitri Devi",
             "shg_code": "SHG003", "shg_name": "Nari Shakti SHG",
             "state_id": "28", "state_name": "Andhra Pradesh",
             "district_id": "D003", "district_name": "Visakhapatnam",
             "block_id": "B003", "block_name": "Bheemunipatnam",
             "panchayat_id": "P003", "panchayat_name": "Bheemunipatnam GP",
             "village_id": "V003", "village_name": "Bheemunipatnam",
             "age": 28, "gender": "Female", "pvtg": 0, "pwd": 0,
             "social_category": "General", "Highest_Education_Level": "Higher Secondary",
             "active_status": "Active",
             "is_lakhpati_verified": 0, "is_pld": 0, "pld_approve_date": None,
             "q1_income": 18000, "q2_income": 20000, "q3_income": 22000, "q4_income": 27000,
             "annual_income": 87000, "quarters_entered": 4,
             "q1_approve_date": "2025-07-01", "q2_approve_date": "2025-10-01",
             "q3_approve_date": "2026-01-01", "q4_approve_date": None,
             "ah_q1_income": 0, "ah_q2_income": 0, "ah_q3_income": 0, "ah_q4_income": 0,
             "af_q1_income": 0, "af_q2_income": 0, "af_q3_income": 0, "af_q4_income": 0,
             "cb_q1_income": 0, "cb_q2_income": 0, "cb_q3_income": 0, "cb_q4_income": 0,
             "ntfp_q1_income": 0, "ntfp_q2_income": 0, "ntfp_q3_income": 0, "ntfp_q4_income": 0,
             "manufacturing_q1_income": 0, "manufacturing_q2_income": 0, "manufacturing_q3_income": 0, "manufacturing_q4_income": 0,
             "trading_q1_income": 0, "trading_q2_income": 0, "trading_q3_income": 0, "trading_q4_income": 0,
             "services_q1_income": 0, "services_q2_income": 0, "services_q3_income": 0, "services_q4_income": 0,
             "wages_q1_income": 18000, "wages_q2_income": 20000, "wages_q3_income": 22000, "wages_q4_income": 27000,
             "regular_source_q1_income": 0, "regular_source_q2_income": 0, "regular_source_q3_income": 0, "regular_source_q4_income": 0,
             "involved_in_farming": 0, "involved_in_non_farming": 0, "involved_in_other": 0,
             "involved_in_animal_husbandry": 0, "involved_in_crop_based": 0, "involved_in_aqua_farming": 0,
             "involved_in_ntfp": 0, "involved_in_manufacturing": 0, "involved_in_trading": 0,
             "involved_in_services": 0, "involved_in_wages": 1, "involved_in_regular_source": 0},
        ]

        fy_df = pd.DataFrame(fy_data)
        survey_df = pd.DataFrame({"member_id": ["1", "2", "3", "4", "5"], "total_income": [125000, 112000, 98000, 135000, 87000]})
        profile_df = pd.DataFrame({
            "member_id": ["1", "2", "3", "4", "5"],
            "member_code": ["M001", "M002", "M003", "M004", "M005"],
            "member_name": ["Sunita Devi", "Lakshmi Bai", "Radha Kumari", "Geeta Sharma", "Savitri Devi"],
            "is_active": [1, 1, 1, 1, 1],
            "state_id": ["9", "9", "9", "28", "28"],
        })
        return fy_df, survey_df, profile_df
