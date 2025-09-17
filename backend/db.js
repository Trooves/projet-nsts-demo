const { Pool } = require('pg')

const pool = new Pool({
  user: 'phaser',
  host: 'localhost',
  database: 'phaser_game',
  password: 'R!4vdJbXc9Kp72w$LmAQ',
  port: 5432
})

module.exports = pool
