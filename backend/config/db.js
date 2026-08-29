const mysql = require('mysql2');

const connection = mysql.createPool({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  waitForConnections: true,
  connectionLimit: 10
});

connection.getConnection((err, client) => {
  if (err) {
    console.error('Database connection failed',err);
    return;
  }
  client.release();
  console.log('MySQL Connected');
});

module.exports = connection;
