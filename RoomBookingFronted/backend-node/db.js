const mysqlDriver = require('./db-mysql');

async function getDriver() {
  return mysqlDriver;
}

async function query(queryText, params = {}) {
  return mysqlDriver.query(queryText, params);
}

async function execute(queryText, params = {}) {
  return mysqlDriver.execute(queryText, params);
}

module.exports = { 
  getPool: () => mysqlDriver.getPool(), 
  query, 
  execute, 
  sql: {}, // Deprecated MSSQL dependency
  isMock: () => false 
};
