const express = require('express')

const session = require('express-session')
const app = express()

const users = require('./routes/users')
const sorts = require('./routes/sorts')
const decks = require('./routes/decks')
const game = require('./routes/game')
const stats = require('./routes/stats')

const cors = require('cors')

const corsOptions = {
  origin: ['http://217.154.124.81', 'http://217.154.124.81:5173'],
  credentials: true
};
app.use(cors(corsOptions))



app.use(express.json())

app.use(session({
  secret: 'tonSecretSuperSecret', // change ça
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: false // à true si HTTPS en prod
  }
}))

app.use('/api/users', users)
app.use('/api/sorts', sorts)
app.use('/api/decks', decks)
app.use('/api/game', game)
app.use('/api/stats', stats)


app.listen(3000, '0.0.0.0', () => {
  console.log('Serveur démarré sur le port 8080')
})
