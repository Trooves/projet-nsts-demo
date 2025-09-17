const express = require('express')
const router = express.Router()
const db = require('../db')

// Récupérer toutes les stats (doit être avant la route paramétrée)
router.get('/all', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT s.*, u.mail as username
      FROM stats s
      JOIN users u ON u.id = s.joueur_id
      ORDER BY s.meilleur_score DESC
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques' })
  }
})

// Récupérer le classement
router.get('/classement', async (req, res) => {
  try {
    const result = await db.query(`
      SELECT u.mail, s.meilleur_score AS score
      FROM stats s
      JOIN users u ON u.id = s.joueur_id
      ORDER BY s.meilleur_score DESC
      LIMIT 10
    `)
    res.json(result.rows)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération du classement' })
  }
})

// Récupérer les stats d'un joueur avec validation du paramètre
router.get('/:joueur_id', async (req, res) => {
  const joueur_id = parseInt(req.params.joueur_id, 10)
  if (isNaN(joueur_id)) {
    return res.status(400).json({ error: 'joueur_id doit être un entier' })
  }
  try {
    const result = await db.query('SELECT * FROM stats WHERE joueur_id = $1', [joueur_id])
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération des statistiques du joueur' })
  }
})

// Enregistrer ou mettre à jour les stats du joueur
router.post('/', async (req, res) => {
  const { joueur_id, nombre_parties, meilleur_score, score_moyen } = req.body

  try {
    const result = await db.query('SELECT * FROM stats WHERE joueur_id = $1', [joueur_id])

    if (result.rows.length === 0) {
      await db.query(
        'INSERT INTO stats (joueur_id, nombre_parties, meilleur_score, score_moyen) VALUES ($1, $2, $3, $4)',
        [joueur_id, nombre_parties, meilleur_score, score_moyen]
      )
    } else {
      const currentStats = result.rows[0]
      const newNombreParties = currentStats.nombre_parties + 1
      const newMeilleurScore = Math.max(currentStats.meilleur_score, meilleur_score)
      const newScoreMoyen = ((currentStats.score_moyen * currentStats.nombre_parties) + score_moyen) / newNombreParties

      await db.query(
        `UPDATE stats SET 
          nombre_parties = $2, 
          meilleur_score = $3, 
          score_moyen = $4 
        WHERE joueur_id = $1`,
        [joueur_id, newNombreParties, newMeilleurScore, newScoreMoyen]
      )
    }

    res.sendStatus(200)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Erreur lors de l\'enregistrement du score' })
  }
})

router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM stats WHERE id = $1', [req.params.id])
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression du score' })
  }
})

module.exports = router
