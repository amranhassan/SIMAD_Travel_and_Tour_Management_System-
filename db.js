require('dotenv').config();
const oracledb = require('oracledb');

oracledb.outFormat = oracledb.OUT_FORMAT_OBJECT;
oracledb.autoCommit = true;

const dbUser = process.env.DB_USER || 'system';
const dbPassword = process.env.DB_PASSWORD || '123';
const dbConnectString = process.env.DB_CONNECT_STRING || 'localhost/xe';
const dbConnectStringAlt = process.env.DB_CONNECT_STRING_ALT || 'localhost/XEPDB1';

async function getConnection() {
    const primaryConfig = {
        user: dbUser,
        password: dbPassword,
        connectString: dbConnectString
    };

    try {
        return await oracledb.getConnection(primaryConfig);
    } catch (primaryErr) {
        console.warn(`⚠️ Oracle connection failed for ${dbConnectString}. Trying alternate connect string...`);
        if (dbConnectStringAlt && dbConnectStringAlt !== dbConnectString) {
            try {
                return await oracledb.getConnection({
                    user: dbUser,
                    password: dbPassword,
                    connectString: dbConnectStringAlt
                });
            } catch (altErr) {
                console.error('❌ Oracle connection failed for both connect strings.');
                console.error('Primary:', dbConnectString, 'Alternate:', dbConnectStringAlt);
                console.error('Error:', altErr.message);
                throw altErr;
            }
        }

        console.error('❌ Oracle connection failed:', primaryErr.message);
        throw primaryErr;
    }
}

module.exports = { getConnection };