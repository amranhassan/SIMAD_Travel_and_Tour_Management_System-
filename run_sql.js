const { getConnection } = require('./db');

async function run() {
    let conn;
    try {
        conn = await getConnection();
        await conn.execute(`ALTER TABLE CUSTOMERS ADD (password_hash VARCHAR2(255))`);
        console.log("Successfully added password_hash column to CUSTOMERS.");
    } catch (e) {
        if (e.message.includes('ORA-01430')) {
            console.log("Column already exists. Skipping.");
        } else {
            console.error("Error:", e.message);
        }
    } finally {
        if (conn) await conn.close();
        process.exit();
    }
}
run();
