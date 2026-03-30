const postgresDriver = require('./db-postgres');

async function getDriver() {
  return postgresDriver;
}

async function query(queryText, params = {}) {
  return postgresDriver.query(queryText, params);
}

async function execute(queryText, params = {}) {
  return postgresDriver.execute(queryText, params);
}

module.exports = { 
  getPool: () => postgresDriver.getPool(), 
  query, 
  execute, 
  sql: {}, // Deprecated MSSQL dependency
  isMock: () => false 
};
