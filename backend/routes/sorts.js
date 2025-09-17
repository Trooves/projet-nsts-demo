const express = require('express')
const router = express.Router()
const db = require('../db')

router.get('/', async (req, res) => {
  const result = await db.query('SELECT * FROM sort')
  res.json(result.rows)
})

router.post('/', async (req, res) => {
  const { nom, element, degats, description, effet } = req.body
  await db.query(
    'INSERT INTO sort (nom, element, degats, description, effet) VALUES ($1, $2, $3, $4, $5)',
    [nom, element, degats, description, effet]
  )
  res.sendStatus(201)
})

router.put('/:id', async (req, res) => {
  try {
    const { nom, element, degats, description, effet } = req.body
    await db.query(
      'UPDATE sort SET nom = $1, element = $2, degats = $3, description = $4, effet = $5 WHERE id = $6',
      [nom, element, degats, description, effet, req.params.id]
    )
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la mise à jour du sort' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM sort WHERE id = $1', [req.params.id])
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression du sort' })
  }
})
router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT * FROM sort WHERE id = $1', [req.params.id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Sort non trouvé' })
    }
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération du sort' })
  }
})


module.exports = router
