-- ==========================================================
-- CONSOLIDATED DATABASE INITIALIZATION SCRIPT
-- Run this script to completely rebuild and populate the DB.
-- ==========================================================

SET FEEDBACK ON;
SET ECHO ON;

PROMPT ====================================================
PROMPT 1. CREATING TABLES AND CONSTRAINTS (schema.sql)
PROMPT ====================================================
@@schema.sql;

PROMPT ====================================================
PROMPT 2. CREATING TRIGGERS (triggers.sql)
PROMPT ====================================================
@@triggers.sql;

PROMPT ====================================================
PROMPT 3. CREATING PACKAGE SPECIFICATION (package_spec.sql)
PROMPT ====================================================
@@package_spec.sql;

PROMPT ====================================================
PROMPT 4. CREATING PACKAGE BODY (package_body.sql)
PROMPT ====================================================
@@package_body.sql;

PROMPT ====================================================
PROMPT 5. INSERTING SEED DATA (seed_data.sql)
PROMPT ====================================================
@@seed_data.sql;

PROMPT ====================================================
PROMPT DATABASE SETUP COMPLETE! ALL OBJECTS CREATED.
PROMPT ====================================================
