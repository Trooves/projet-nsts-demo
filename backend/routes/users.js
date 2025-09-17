const express = require('express')
const router = express.Router()
const db = require('../db')
const bcrypt = require('bcrypt')

router.post('/register', async (req, res) => {
  const { mail, mdp, admin } = req.body
  const hashedPassword = await bcrypt.hash(mdp, 10)
  await db.query('INSERT INTO users (mail, mdp, admin) VALUES ($1, $2, $3)', [mail, hashedPassword, admin || false])
  res.sendStatus(201)
})

router.post('/login', async (req, res) => {
  const { mail, mdp } = req.body
  const result = await db.query('SELECT * FROM users WHERE mail = $1', [mail])
  if (result.rows.length === 0) {
    return res.sendStatus(401)
  }
  const user = result.rows[0]
  const match = await bcrypt.compare(mdp, user.mdp)
  if (match) {
    req.session.userId = user.id
    res.json({ id: user.id, mail: user.mail, admin: user.admin })
  } else {
    res.sendStatus(401)
  }
})

router.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return res.status(500).json({ message: "Erreur lors de la déconnexion" })
    }
    res.clearCookie('connect.sid')
    res.status(200).json({ message: "Déconnecté avec succès" })
  })
})

router.get('/', async (req, res) => {
  try {
    const result = await db.query('SELECT id, mail, admin, partie_en_cours FROM users ORDER BY id DESC')
    res.json(result.rows)
  } catch (err) {
    console.error('Erreur SQL:', err)
    res.status(500).json({ error: 'Erreur lors de la récupération des utilisateurs' })
  }
})


router.delete('/:id', async (req, res) => {
  try {
    await db.query('DELETE FROM users WHERE id = $1', [req.params.id])
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la suppression de l\'utilisateur' })
  }
})

router.put('/:id/ban', async (req, res) => {
  try {
    await db.query('ALTER TABLE users ADD COLUMN IF NOT EXISTS banned BOOLEAN DEFAULT FALSE')
    await db.query('UPDATE users SET banned = $1 WHERE id = $2', [req.body.banned, req.params.id])
    res.sendStatus(200)
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la modification du statut de ban' })
  }
})

router.get('/me', async (req, res) => {
  if (!req.session.userId) {
    return res.status(401).json({ error: 'Non connecté' })
  }
  try {
    const result = await db.query('SELECT id, mail, admin FROM users WHERE id = $1', [req.session.userId])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' })
    }
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Erreur serveur' })
  }
})

router.get('/:id', async (req, res) => {
  try {
    const result = await db.query('SELECT id, mail, admin, partie_en_cours, banned FROM users WHERE id = $1', [req.params.id])
    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Utilisateur non trouvé' })
    }
    res.json(result.rows[0])
  } catch (err) {
    res.status(500).json({ error: 'Erreur lors de la récupération de l\'utilisateur' })
  }
})


module.exports = router
