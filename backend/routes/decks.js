const express = require('express')
const router = express.Router()
const db = require('../db')

router.post('/', async (req, res) => {
  const result = await db.query('INSERT INTO deck DEFAULT VALUES RETURNING id')
  res.json({ deck_id: result.rows[0].id })
})

router.post('/add-sort', async (req, res) => {
  const { deck_id, sort_id } = req.body
  await db.query('INSERT INTO deck_sort (deck_id, sort_id) VALUES ($1, $2)', [deck_id, sort_id])
  res.sendStatus(201)
})

router.get('/:deck_id', async (req, res) => {
  const { deck_id } = req.params
  const result = await db.query(
    `SELECT s.* FROM sort s
     JOIN deck_sort ds ON s.id = ds.sort_id
     WHERE ds.deck_id = $1`,
    [deck_id]
  )
  res.json(result.rows)
})
router.get('/perso/:deck_id', async (req, res) => {
  const { deck_id } = req.params
  const result = await db.query(
    'SELECT s.* FROM sort s ' +
     'JOIN deck_sort ds ON s.id = ds.sort_id ' +
     'WHERE ds.deck_id = $1 ' ,
    [deck_id]
  )
  res.json({ deck_id, spells: result.rows })
})


router.get('/', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT d.id, COUNT(ds.sort_id) as spell_count
      FROM deck d
      LEFT JOIN deck_sort ds ON d.id = ds.deck_id
      GROUP BY d.id
      ORDER BY d.id DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération des decks' })
  }
})







router.post('/random', async (req, res) => {
  try {
    // Vérifier qu'il y a au moins 21 sorts
    const sortCount = await db.query('SELECT COUNT(*) FROM sort')
    if (parseInt(sortCount.rows[0].count) < 21) {
      return res.status(400).json({ error: 'Il faut au moins 21 sorts pour créer un deck' })
    }

    // Créer un nouveau deck
    const deckResult = await db.query('INSERT INTO deck DEFAULT VALUES RETURNING id')
    const deckId = deckResult.rows[0].id

    // Sélectionner 20 sorts aléatoires
    const randomSorts = await db.query('SELECT id FROM sort ORDER BY RANDOM() LIMIT 20')
    
    // Ajouter les sorts au deck
    for (const sort of randomSorts.rows) {
      await db.query('INSERT INTO deck_sort (deck_id, sort_id) VALUES ($1, $2)', [deckId, sort.id])
    }

    res.json({ deck_id: deckId })
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la création du deck aléatoire' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM deck WHERE id = $1', [req.params.id])
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression du deck' })
  }
})

router.delete('/:deck_id/sort/:sort_id', async (req, res) => {
  try {
    await db.query('DELETE FROM deck_sort WHERE deck_id = $1 AND sort_id = $2', [req.params.deck_id, req.params.sort_id])
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression du sort du deck' })
  }
})

module.exports = router
