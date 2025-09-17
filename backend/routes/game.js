const express = require('express')
const router = express.Router()
const db = require('../db')

router.post('/', async (req, res) => {
  const { joueur_id, deck_id } = req.body
  await db.query('INSERT INTO current_game (joueur_id, deck_id) VALUES ($1, $2)', [joueur_id, deck_id])
  await db.query('UPDATE users SET partie_en_cours = true WHERE id = $1', [joueur_id])
  res.sendStatus(201)
})

router.get('/:joueur_id', async (req, res) => {
  const result = await db.query('SELECT * FROM current_game WHERE joueur_id = $1', [req.params.joueur_id])
  res.json(result.rows[0])
})

module.exports = router
