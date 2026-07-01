set heading off feedback off pagesize 0 linesize 200 trimspool on
set define off
whenever sqlerror exit sql.sqlcode
SELECT user FROM dual;
@sql/package_spec.sql
@sql/package_body.sql
@sql/triggers.sql
SELECT object_name || ' ' || object_type || ' ' || status FROM user_objects WHERE object_name='TRAVEL_MGMT_PKG';
SELECT line || '|' || position || '|' || text FROM user_errors WHERE name='TRAVEL_MGMT_PKG' ORDER BY sequence;
exit
