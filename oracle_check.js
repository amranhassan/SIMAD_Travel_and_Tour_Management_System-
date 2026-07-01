const oracledb = require('oracledb');
const { getConnection } = require('./db');

(async () => {
  let conn;
  try {
    conn = await getConnection();
    console.log('Connected to Oracle.');

    const pkgStatus = await conn.execute(
      `SELECT object_name, object_type, status
       FROM user_objects
       WHERE object_name = 'TRAVEL_MGMT_PKG'`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('PACKAGE STATUS:', JSON.stringify(pkgStatus.rows, null, 2));

    const currentUser = await conn.execute(
      `SELECT USER AS current_user, SYS_CONTEXT('USERENV','CURRENT_SCHEMA') AS current_schema FROM dual`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('CURRENT USER:', JSON.stringify(currentUser.rows, null, 2));

    const allPkgStatus = await conn.execute(
      `SELECT owner, object_name, object_type, status
       FROM all_objects
       WHERE object_name = 'TRAVEL_MGMT_PKG'
       ORDER BY owner, object_type`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('ALL PACKAGE STATUS:', JSON.stringify(allPkgStatus.rows, null, 2));

    const pkgErrors = await conn.execute(
      `SELECT line, position, text
       FROM user_errors
       WHERE name = 'TRAVEL_MGMT_PKG'
       ORDER BY sequence`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('PACKAGE ERRORS:', JSON.stringify(pkgErrors.rows, null, 2));

    const testQuery = await conn.execute(
      `SELECT owner, object_name, object_type
       FROM all_objects
       WHERE object_name = 'TOURS'`,
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('TOURS OBJECTS:', JSON.stringify(testQuery.rows, null, 2));
  } catch (err) {
    console.error('ERROR:', err);
    process.exit(1);
  } finally {
    if (conn) {
      try { await conn.close(); } catch (e) { console.error('CLOSE ERR', e); }
    }
  }
})();