const mysql = require('mysql2/promise');

const config = {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT ? parseInt(process.env.DB_PORT) : 3306,
    database: process.env.DB_NAME || 'hotel_booking',
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || '',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

let pool = null;

function getPool() {
    if (!pool) {
        pool = mysql.createPool(config);
        console.log('✅ Connected to MySQL database at', config.host);
    }
    return pool;
}

// Key mapping to ensure consistent camelCase keys if database returns lowercase
const keyMap = {
    fullname: 'fullName',
    roomtype: 'roomType',
    pricepernight: 'pricePerNight',
    imageurl: 'imageUrl',
    roomnumber: 'roomNumber',
    userid: 'userId',
    roomid: 'roomId',
    checkindate: 'checkInDate',
    checkoutdate: 'checkOutDate',
    numberofguests: 'numberOfGuests',
    paymentstatus: 'paymentStatus',
    cashierid: 'cashierId',
    totalamount: 'totalAmount',
    menuitemid: 'menuItemId',
    orderid: 'orderId',
    createdat: 'createdAt',
    requirespasswordchange: 'requiresPasswordChange',
    customername: 'customerName',
    customeremail: 'customerEmail',
    itemname: 'itemName',
    totalprice: 'totalPrice',
    actualcheckin: 'actualCheckIn',
    actualcheckout: 'actualCheckOut'
};

function mapKeys(rows) {
    if (!rows || !Array.isArray(rows)) return rows;
    return rows.map(row => {
        const newRow = {};
        for (let key in row) {
            newRow[keyMap[key.toLowerCase()] || key] = row[key];
        }
        return newRow;
    });
}

/**
 * Executes a query that returns multiple rows
 */
async function query(queryText, params = {}) {
    const databasePool = getPool();
    const { mysqlQuery, mysqlParams } = convertParams(queryText, params);

    try {
        const [rows] = await databasePool.execute(mysqlQuery, mysqlParams);
        return mapKeys(rows);
    } catch (err) {
        console.error('MySQL query error:', err.message, '| Query:', mysqlQuery);
        throw err;
    }
}

/**
 * Executes a query that modifies data (INSERT, UPDATE, DELETE)
 */
async function execute(queryText, params = {}) {
    const databasePool = getPool();
    let { mysqlQuery, mysqlParams } = convertParams(queryText, params);

    try {
        const [result] = await databasePool.execute(mysqlQuery, mysqlParams);
        
        let recordset = [];
        const isInsert = mysqlQuery.toLowerCase().includes('insert into');
        
        if (isInsert && result.insertId) {
            // Fetch the inserted row to mimic RETURNING * behavior
            const tableName = mysqlQuery.match(/into\s+(\w+)/i)?.[1];
            if (tableName) {
                const [rows] = await databasePool.execute(`SELECT * FROM ${tableName} WHERE id = ?`, [result.insertId]);
                recordset = mapKeys(rows);
            }
        }

        return {
            recordset: recordset,
            rowsAffected: [result.affectedRows],
            lastID: result.insertId || null
        };
    } catch (err) {
        console.error('❌ MySQL execute error:', err.message);
        console.error('Original Query:', queryText);
        console.error('Transformed Query:', mysqlQuery);
        console.error('Params:', JSON.stringify(mysqlParams, null, 2));
        throw err;
    }
}

/**
 * Helper to convert @param (MSSQL) to ? (MySQL)
 */
function convertParams(queryText, params) {
    let mysqlQuery = queryText;
    
    // 1. Remove OUTPUT clauses (MSSQL specific) and RETURNING (Postgres specific)
    mysqlQuery = mysqlQuery.replace(/OUTPUT\s+INSERTED\.\*|OUTPUT\s+INSERTED\.\w+(?:\s*,\s*INSERTED\.\w+)*/gi, '');
    mysqlQuery = mysqlQuery.replace(/RETURNING\s+\*|RETURNING\s+id/gi, '');

    // 2. Convert common MSSQL functions
    mysqlQuery = mysqlQuery.replace(/GETDATE\(\)/gi, "NOW()");
    // MySQL uses COALESCE or IFNULL
    mysqlQuery = mysqlQuery.replace(/ISNULL\(/gi, "IFNULL(");

    // 3. Normalize whitespace
    mysqlQuery = mysqlQuery.replace(/\s{2,}/g, ' ').trim();

    const mysqlParams = [];
    
    // We need to find all @param occurrences in the order they appear in the query
    const paramMatches = [];
    const regex = /@(\w+)\b/g;
    let match;
    while ((match = regex.exec(mysqlQuery)) !== null) {
        paramMatches.push({
            name: match[1],
            index: match.index
        });
    }

    // Sort matches by index to ensure correct order
    paramMatches.sort((a, b) => a.index - b.index);

    // Replace @param with ? and build params array
    paramMatches.forEach(m => {
        // We use a safe replacement to avoid double-replacing or replacing substrings
        // Since we are iterating through matches found by regex, we should replace each one carefully.
        // But a simpler way is to replace the first occurrence of each @param in a loop if we replace them with ? one by one.
    });

    // Strategy: replace each @param with ? and push value to mysqlParams
    let finalQuery = mysqlQuery;
    const names = Object.keys(params);
    
    // This is a bit tricky because one @param might appear multiple times.
    // Let's use a regex replace with a function to collect values in order.
    finalQuery = mysqlQuery.replace(/@(\w+)\b/g, (match, p1) => {
        mysqlParams.push(params[p1]);
        return '?';
    });

    return { mysqlQuery: finalQuery, mysqlParams };
}

module.exports = { query, execute, getPool };
