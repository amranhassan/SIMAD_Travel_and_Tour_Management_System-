const oracledb = require('oracledb');
const { getConnection } = require('./db');

(async () => {
  let conn;
  try {
    conn = await getConnection();
    const count = await conn.execute(
      'SELECT COUNT(*) AS CNT FROM TOURS',
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('TOURS_COUNT', JSON.stringify(count.rows));

    const rows = await conn.execute(
      'SELECT tour_id, tour_name, destination, price, max_seats FROM TOURS FETCH FIRST 5 ROWS ONLY',
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('TOURS_ROWS', JSON.stringify(rows.rows));

    const pkg = await conn.execute(
      "SELECT OBJECT_NAME, STATUS FROM USER_OBJECTS WHERE OBJECT_NAME = 'TRAVEL_MGMT_PKG'",
      [],
      { outFormat: oracledb.OUT_FORMAT_OBJECT }
    );
    console.log('PACKAGE_STATUS', JSON.stringify(pkg.rows));
  } catch (err) {
    console.error('ERROR', err.message || err);
    process.exit(1);
  } finally {
    if (conn) await conn.close();
    process.exit(0);
  }
})();
