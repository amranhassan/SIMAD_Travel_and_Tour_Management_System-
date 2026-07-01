const { getConnection } = require('./db');

async function seed() {
    let conn;
    try {
        conn = await getConnection();
        const tours = [
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Istanbul Getaway', 'Turkey', 1200.00, 15, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Dubai Luxury Tour', 'UAE', 1800.00, 20, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Mogadishu Beach Holiday', 'Somalia', 350.00, 30, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Cairo Historical Tour', 'Egypt', 850.00, 25, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Nairobi Safari Adventure', 'Kenya', 950.00, 12, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Paris Romance Package', 'France', 2200.00, 10, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Tokyo Explorer', 'Japan', 2500.00, 15, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Kuala Lumpur Express', 'Malaysia', 1100.00, 18, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('London City Lights', 'UK', 1950.00, 8, 'ACTIVE')",
            "INSERT INTO TOURS (tour_name, destination, price, max_seats, status) VALUES ('Cape Town Adventure', 'South Africa', 1300.00, 14, 'ACTIVE')"
        ];

        let added = 0;
        for (let sql of tours) {
            try {
                await conn.execute(sql, [], { autoCommit: true });
                added++;
            } catch (e) {
                // Ignore if it already exists or fails
            }
        }
        
        console.log(`✅ ${added} sample data si guul leh ayaa loogu daray Oracle!`);
    } catch(err) {
        console.error("Cilad ayaa dhacday:", err);
    } finally {
        if(conn) {
            await conn.close();
        }
    }
}
seed();
