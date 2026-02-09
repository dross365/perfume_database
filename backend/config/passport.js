import passport from 'passport'
import { Strategy as LocalStrategy } from 'passport-local'
import bcrypt from 'bcrypt'
import pool from './db.js'

passport.use(
  new LocalStrategy(async (username, password, done) => {
    try {
      const result = await pool.query(
        'SELECT * FROM users WHERE username = $1',
        [username]
      )

      const user = result.rows[0]

      if (!user) return done(null, false)

      const match = bcrypt.compare(password, user.password)
      if (!match) return done(null, false)

      return done(null, user)
    } catch (err) {
      return done(err)
    }
  })
)

passport.serializeUser((user, done) => {
  done(null, user.id)
})

passport.deserializeUser(async (id, done) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [id])
    done(null, result.rows[0])
  } catch (err) {
    done(err)
  }
})

export default passport
