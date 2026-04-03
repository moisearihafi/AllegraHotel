const { Pool } = require('pg');

const config = process.env.DATABASE_URL ? {
    connectionString: process.env.DATABASE_URL,
    ssl: {
        rejectUnauthorized: false
    }
} : {
    host: process.env.PG_HOST || 'localhost',
    port: process.env.PG_PORT ? parseInt(process.env.PG_PORT) : 5432,
    database: process.env.PG_DATABASE || 'hotel_booking',
    user: process.env.PG_USER || 'postgres',
    password: process.env.PG_PASSWORD || ''
};

let pool = null;

function getPool() {
    if (!pool) {
        pool = new Pool(config);
        pool.on('error', (err) => {
            console.error('❌ Unexpected error on idle PostgreSQL client', err);
        });
        console.log('✅ Connected to PostgreSQL database at', config.host);
    }
    return pool;
}

// PostgreSQL folds unquoted identifiers to lowercase, which could break JS expecting camelCase.
// This mapping ensures the application receives the expected camelCase keys.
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
    if (!rows) return rows;
    return rows.map(row => {
        const newRow = {};
        for (let key in row) {
            newRow[keyMap[key] || key] = row[key];
        }
        return newRow;
    });
}

/**
 * Executes a query that returns multiple rows
 */
async function query(queryText, params = {}) {
    const databasePool = getPool();
    const { pgQuery, pgParams } = convertParams(queryText, params);

    try {
        const result = await databasePool.query(pgQuery, pgParams);
        return mapKeys(result.rows);
    } catch (err) {
        console.error('PostgreSQL query error:', err.message, '| Query:', pgQuery);
        throw err;
    }
}

/**
 * Executes a query that modifies data (INSERT, UPDATE, DELETE)
 */
async function execute(queryText, params = {}) {
    const databasePool = getPool();
    let { pgQuery, pgParams } = convertParams(queryText, params);

    // Postgres uses RETURNING for last insert ID and outputting inserted rows.
    const queryLower = pgQuery.toLowerCase();
    const isInsert = queryLower.includes('insert into');
    const isUpdate = queryLower.includes('update ');
    
    // Check if RETURNING was already added
    if ((isInsert || isUpdate) && !queryLower.includes('returning *') && !queryLower.includes('returning id')) {
        pgQuery = pgQuery + ' RETURNING *';
    }

    try {
        const res = await databasePool.query(pgQuery, pgParams);
        const mappedRows = mapKeys(res.rows);
        const result = {
            recordset: mappedRows,
            rowsAffected: [res.rowCount],
            lastID: res.rows.length > 0 ? (res.rows[0].id || null) : null
        };
        return result;
    } catch (err) {
        console.error('❌ PostgreSQL execute error:', err.message);
        console.error('Original Query:', queryText);
        console.error('Transformed Query:', pgQuery);
        console.error('Params:', JSON.stringify(pgParams, null, 2));
        throw err;
    }
}

/**
 * Helper to convert @param (MSSQL) to $1, $2, etc (PostgreSQL)
 */
function convertParams(queryText, params) {
    let pgQuery = queryText;
    
    // 1. Remove OUTPUT clauses (MSSQL specific)
    pgQuery = pgQuery.replace(/OUTPUT\s+INSERTED\.\*|OUTPUT\s+INSERTED\.\w+(?:\s*,\s*INSERTED\.\w+)*/gi, '');

    // 2. Convert common MSSQL functions
    pgQuery = pgQuery.replace(/GETDATE\(\)/gi, "CURRENT_TIMESTAMP");
    // SQLite uses ISNULL, Postgres uses COALESCE
    pgQuery = pgQuery.replace(/ISNULL\(/gi, "COALESCE(");
    // Integer boolean mapping for MSSQL compatibility (1/0 to true/false not strictly needed as PG casts ints to bools sometimes, but safe to parameterize)
    // Actually PG might complain if we give it 0/1 for boolean. We should probably leave it as boolean if it was boolean.

    // 3. Normalize whitespace
    pgQuery = pgQuery.replace(/\s{2,}/g, ' ').trim();

    const pgParams = [];
    let paramIndex = 1;

    // 4. Transform parameters
    Object.keys(params).forEach(key => {
        const regex = new RegExp(`@${key}\\b`, 'g');
        if (regex.test(pgQuery)) {
            pgQuery = pgQuery.replace(regex, `$${paramIndex}`);
            
            let val = params[key];
            // If the parameter was a boolean, let Postgres handle it as true/false 
            // Postgres supports true/false natively, unlike SQLite.
            pgParams.push(val);
            paramIndex++;
        }
    });

    return { pgQuery, pgParams };
}

module.exports = { query, execute, getPool };
