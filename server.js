const express = require('express');
const cors = require('cors');
const crypto = require('crypto');
const oracledb = require('oracledb'); // Waxaan u baahanahay kan si aan u maamulno qaabka xogta (outFormat)
const { getConnection } = require('./db'); // Wuxuu isku-xirka ka soo qaadanayaa db.js

const app = express();
app.use(cors());
app.use(express.json());

async function ensureBookingDestinationColumns(conn) {
    const checks = [
        { column: 'COUNTRY', type: 'VARCHAR2(100)' },
        { column: 'REGION_PROVINCE', type: 'VARCHAR2(100)' },
        { column: 'TRANSPORTATION_METHOD', type: 'VARCHAR2(50)' }
    ];

    for (const { column, type } of checks) {
        const result = await conn.execute(
            `SELECT COUNT(*) FROM USER_TAB_COLUMNS WHERE UPPER(TABLE_NAME) = 'BOOKINGS' AND UPPER(COLUMN_NAME) = :column`,
            { column }
        );
        if (result.rows[0][0] === 0) {
            await conn.execute(`ALTER TABLE BOOKINGS ADD (${column.toLowerCase()} ${type})`, [], { autoCommit: true });
        }
    }
}

// =================================================================
// AUTH: Register User
// =================================================================
app.post('/api/auth/register', async (req, res) => {
    const { first_name, last_name, email, phone, password } = req.body;
    let conn;
    try {
        if (!first_name || !last_name || !email || !password) {
            return res.status(400).json({ error: 'Fadlan buuxi dhamaan xogta muhiimka ah.' });
        }
        
        conn = await getConnection();
        const hashed_pw = crypto.createHash('sha256').update(password).digest('hex');
        
        await conn.execute(
            `INSERT INTO CUSTOMERS (first_name, last_name, email, phone, password_hash)
             VALUES (:first_name, :last_name, :email, :phone, :password_hash)`,
            { first_name, last_name, email, phone: phone || 'N/A', password_hash: hashed_pw },
            { autoCommit: true }
        );
        res.json({ success: true, message: 'Waa lagu diiwaangeliyay si guul leh. Fadlan gal.' });
    } catch (err) {
        if (err.message.includes('unique constraint')) {
            return res.status(400).json({ error: 'Email-kan horay ayaa loo diiwaangeliyay.' });
        }
        res.status(500).json({ error: 'Qalad ayaa dhacay diiwaangelinta.', details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// AUTH: Login User
// =================================================================
app.post('/api/auth/login', async (req, res) => {
    const { email, password } = req.body;
    let conn;
    try {
        conn = await getConnection();
        const hashed_pw = crypto.createHash('sha256').update(password).digest('hex');
        
        const result = await conn.execute(
            `SELECT customer_id, first_name, last_name, email, phone 
             FROM CUSTOMERS 
             WHERE email = :email AND password_hash = :password_hash`,
            { email, password_hash: hashed_pw },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        if (result.rows && result.rows.length > 0) {
            const user = result.rows[0];
            res.json({ 
                success: true, 
                user: {
                    customer_id: user.CUSTOMER_ID,
                    first_name: user.FIRST_NAME,
                    last_name: user.LAST_NAME,
                    email: user.EMAIL,
                    phone: user.PHONE
                }
            });
        } else {
            res.status(401).json({ error: 'Email ama Password waa khalad.' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Qalad ayaa dhacay.', details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 1. GET: Soo Akhri Dhamaan Safarada (Query Screen)
// =================================================================
app.get('/api/tours', async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        
        // Query calling TRAVEL_MGMT_PKG functions inside SQL select
        const result = await conn.execute(
            `SELECT TOUR_ID, TOUR_NAME, DESTINATION, PRICE, MAX_SEATS,
                    TRAVEL_MGMT_PKG.get_tour_revenue(TOUR_ID) AS REVENUE,
                    TRAVEL_MGMT_PKG.get_available_seats(TOUR_ID) AS AVAILABLE_SEATS
             FROM TOURS`,
            [], 
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );
        
        const formattedRows = result.rows.map(row => {
            const getVal = (key) => {
                const foundKey = Object.keys(row).find(k => k.toLowerCase() === key.toLowerCase());
                return foundKey ? row[foundKey] : null;
            };

            return {
                tour_id: getVal('tour_id'),
                tour_name: getVal('tour_name'),
                destination: getVal('destination'),
                price: getVal('price'),
                max_seats: getVal('max_seats'),
                revenue: getVal('revenue') || 0,
                available_seats: getVal('available_seats') !== null ? getVal('available_seats') : getVal('max_seats')
            };
        });

        res.json(formattedRows);
    } catch (err) {
        res.status(500).json({ 
            error: "Cilad Backend: Waa la waayay xogta safarrada.", 
            details: err.message 
        });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 2. GET: Xisaabi Dakhliga Safar Kasta (Calls PL/SQL Function)
// =================================================================
app.get('/api/tour-revenue/:id', async (req, res) => {
    const tourId = parseInt(req.params.id);
    let conn;
    try {
        conn = await getConnection();
        const result = await conn.execute(
            `BEGIN :revenue := TRAVEL_MGMT_PKG.get_tour_revenue(:id); END;`,
            {
                id: tourId,
                revenue: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
            }
        );
        
        res.json({ 
            total_revenue: result.outBinds.revenue || 0,
            TOTAL_REVENUE: result.outBinds.revenue || 0 
        });
    } catch (err) {
        res.status(500).json({ error: "Function Error", details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 3. GET: Recent bookings table
// =================================================================
app.get('/api/bookings', async (req, res) => {
    let conn;
    try {
        conn = await getConnection();
        await ensureBookingDestinationColumns(conn);

        const result = await conn.execute(
            `SELECT b.booking_id,
                    c.first_name || ' ' || c.last_name AS customer_name,
                    t.tour_name,
                    b.booking_date,
                    b.status,
                    p.amount,
                    p.payment_method,
                    b.country,
                    b.region_province,
                    b.transportation_method
             FROM BOOKINGS b
             JOIN CUSTOMERS c ON c.customer_id = b.customer_id
             JOIN TOURS t ON t.tour_id = b.tour_id
             LEFT JOIN PAYMENTS p ON p.booking_id = b.booking_id
             ORDER BY b.booking_date DESC, b.booking_id DESC`,
            [],
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        const bookings = (result.rows || []).map(row => {
            const bookingDate = row.BOOKING_DATE;
            const travelDate = bookingDate instanceof Date ? bookingDate.toISOString().split('T')[0] : bookingDate;
            return {
                booking_id: row.BOOKING_ID,
                customer_name: row.CUSTOMER_NAME,
                tour_name: row.TOUR_NAME,
                booking_date: travelDate,
                travel_date: travelDate,
                status: row.STATUS,
                amount: row.AMOUNT,
                payment_method: row.PAYMENT_METHOD,
                payment_status: (row.STATUS === 'PAID' || row.STATUS === 'CONFIRMED') ? 'Paid' : 'Pending',
                country: row.COUNTRY,
                region_province: row.REGION_PROVINCE,
                transportation_method: row.TRANSPORTATION_METHOD
            };
        });

        res.json(bookings);
    } catch (err) {
        res.status(500).json({ error: 'Unable to load booking history.', details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 4. POST: Geli Ballan Safar Cusub (Calls PL/SQL Procedure)
// =================================================================
app.post('/api/book-tour', async (req, res) => {
    const { first_name, last_name, email, phone, tour_id, amount, payment_method, country, region_province, transportation_method } = req.body;
    let conn;
    try {
        if (!first_name || !last_name || !email || !tour_id || !amount) {
            return res.status(400).json({ error: 'Missing required booking details.' });
        }
        if (!country || !region_province || !transportation_method) {
            return res.status(400).json({ error: 'Country, region/province, and transportation method are required.' });
        }

        const normalizedPaymentMethod = String(payment_method || '').trim();
        const validPaymentMethods = {
            'cash': 'EVC Plus',
            'card': 'Bank Transfer',
            'transfer': 'Bank Transfer',
            'evc plus': 'EVC Plus',
            'e-dahab': 'e-Dahab',
            'premier wallet': 'Premier Wallet',
            'bank transfer': 'Bank Transfer'
        };
        const finalPaymentMethod = validPaymentMethods[normalizedPaymentMethod.toLowerCase()] || normalizedPaymentMethod || 'Bank Transfer';

        conn = await getConnection();
        await ensureBookingDestinationColumns(conn);

        const customerResult = await conn.execute(
            `SELECT customer_id FROM CUSTOMERS WHERE email = :email`,
            { email },
            { outFormat: oracledb.OUT_FORMAT_OBJECT }
        );

        let customerId;
        if (customerResult.rows && customerResult.rows.length > 0) {
            customerId = customerResult.rows[0].CUSTOMER_ID;
        } else {
            const insertCustomer = await conn.execute(
                `INSERT INTO CUSTOMERS (first_name, last_name, email, phone) VALUES (:first_name, :last_name, :email, :phone) RETURNING customer_id INTO :customer_id`,
                {
                    first_name,
                    last_name,
                    email,
                    phone: phone || 'N/A',
                    customer_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
                },
                { autoCommit: true }
            );
            customerId = insertCustomer.outBinds.customer_id[0];
        }

        const bookingResult = await conn.execute(
            `INSERT INTO BOOKINGS (customer_id, tour_id, booking_date, status, country, region_province, transportation_method)
             VALUES (:customer_id, :tour_id, SYSDATE, 'PENDING', :country, :region_province, :transportation_method)
             RETURNING booking_id INTO :booking_id`,
            {
                customer_id: customerId,
                tour_id: parseInt(tour_id, 10),
                country,
                region_province,
                transportation_method,
                booking_id: { dir: oracledb.BIND_OUT, type: oracledb.NUMBER }
            },
            { autoCommit: true }
        );
        const bookingId = bookingResult.outBinds.booking_id[0];

        await conn.execute(
            `INSERT INTO PAYMENTS (booking_id, amount, payment_method, payment_date)
             VALUES (:booking_id, :amount, :payment_method, SYSDATE)`,
            {
                booking_id: bookingId,
                amount: parseFloat(amount),
                payment_method: finalPaymentMethod
            },
            { autoCommit: true }
        );

        res.json({ success: true, message: 'Booking and payment were recorded successfully.' });
    } catch (err) {
        res.status(400).json({ 
            error: 'Booking failed.',
            details: err.message 
        });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 5. POST: Cancel a booking (Mark status as CANCELLED)
// =================================================================
app.post('/api/cancel-booking', async (req, res) => {
    const { booking_id } = req.body;
    let conn;

    try {
        if (!booking_id) {
            return res.status(400).json({ error: 'Booking ID is required.' });
        }

        conn = await getConnection();
        const result = await conn.execute(
            `UPDATE BOOKINGS
             SET status = 'CANCELLED'
             WHERE booking_id = :booking_id
               AND status != 'CANCELLED'`,
            { booking_id: parseInt(booking_id, 10) },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Booking not found or already cancelled.' });
        }

        res.json({ success: true, message: 'Booking cancelled successfully.' });
    } catch (err) {
        res.status(400).json({ error: 'Unable to cancel booking.', details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 6. DELETE: Delete a booking permanently
// =================================================================
app.delete('/api/bookings/:id', async (req, res) => {
    const bookingId = parseInt(req.params.id);
    let conn;
    try {
        conn = await getConnection();
        // The foreign key in PAYMENTS table has ON DELETE CASCADE, 
        // so deleting the booking automatically deletes the payment!
        await conn.execute(
            `DELETE FROM BOOKINGS WHERE BOOKING_ID = :id`,
            { id: bookingId },
            { autoCommit: true }
        );
        res.json({ success: true, message: 'Booking completely deleted.' });
    } catch (err) {
        res.status(500).json({ error: 'Failed to delete booking', details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// =================================================================
// 6. POST: Cancel an existing booking
// =================================================================
app.post('/api/cancel-booking', async (req, res) => {
    const { booking_id } = req.body;
    let conn;

    try {
        if (!booking_id) {
            return res.status(400).json({ error: 'Booking ID is required.' });
        }

        conn = await getConnection();
        const result = await conn.execute(
            `UPDATE BOOKINGS
             SET status = 'CANCELLED'
             WHERE booking_id = :booking_id
               AND status != 'CANCELLED'`,
            { booking_id: parseInt(booking_id, 10) },
            { autoCommit: true }
        );

        if (result.rowsAffected === 0) {
            return res.status(404).json({ error: 'Booking not found or already cancelled.' });
        }

        res.json({ success: true, message: 'Booking cancelled successfully.' });
    } catch (err) {
        res.status(400).json({ error: 'Unable to cancel booking.', details: err.message });
    } finally {
        if (conn) {
            try { await conn.close(); } catch (e) { console.error(e); }
        }
    }
});

// Kiciyaha Server-ka
const PORT = 5000;
app.listen(PORT, () => {
    console.log(`🚀 Server-ku wuxuu si guul leh uga kiciyay port: ${PORT}`);
});