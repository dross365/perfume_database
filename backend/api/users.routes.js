import express from 'express'
import bcrypt from 'bcrypt'
import requireAdmin from '../middleware/requireAdmin.js'
const router = express.Router()

import pool from '../config/db.js'

router.get('/', async (req, res) => {
  const data = await pool.query('SELECT id, name, username, email FROM users')
  res.status(200).json(data.rows)
})

router.get('/:id', async (req, res) => {
  const { id } = req.params
  try {
    const user = await pool.query(
      'SELECT id, name, username, email FROM users WHERE id = $1',
      [id]
    )
    if (!user.rows[0]) {
      return res
        .status(400)
        .json({ message: `user with ID ${id} does not exist!` })
    }
    res.status(200).json(user.rows[0])
  } catch (err) {
    console.error(err.message)
    res.status(400).json({ message: 'Error getting user from database' })
  }
})

router.post('/', async (req, res) => {
  const { name, username, email, password } = req.body
  if (!name || !username || !email || !password) {
    return res.status(400).json({ message: 'missing a required field' })
  }
  try {
    const userExists = await pool.query(
      'SELECT * FROM users WHERE username = $1 OR email = $2',
      [username, email]
    )

    if (userExists.rows.length > 0) {
      return res
        .status(400)
        .json({ message: 'User already exists with that username or email' })
    }

    const hashedPassword = await bcrypt.hash(password, 10)

    const newUser = await pool.query(
      'INSERT INTO users (name, username, email, password) VALUES ($1, $2, $3, $4) RETURNING name, username, email',
      [name, username, email, hashedPassword]
    )

    if (!newUser.rows[0]) {
      return res
        .status(400)
        .json({ message: 'Error inserting new user into DB' })
    }

    res.status(201).json(newUser.rows[0])
  } catch (err) {
    console.error(err.message)
    res.status(400).json({ message: 'Error occurred while creating new user' })
  }
})

router.patch('/:id', async (req, res) => {
  const { id } = req.params
  const { name, username, email, password } = req.body

  try {
    const hashedPassword = password ? await bcrypt.hash(password, 10) : null

    const updatedUser = await pool.query(
      `
      UPDATE users 
      SET 
        name = COALESCE($1, name), 
        username = COALESCE($2, username), 
        email = COALESCE($3, email), 
        password = COALESCE($4, password) 
      WHERE id = $5 
      RETURNING id, name, username, email
      `,
      [name ?? null, username ?? null, email ?? null, hashedPassword, id]
    )

    if (updatedUser.rows.length === 0) {
      return res.status(404).json({ message: `User not found with ID ${id}` })
    }

    return res.status(200).json(updatedUser.rows[0])
  } catch (err) {
    if (err.code === '23505') {
      if (err.constraint === 'users_username_key') {
        return res.status(409).json({ message: 'Username already taken' })
      }
      if (err.constraint === 'users_email_key') {
        return res.status(409).json({ message: 'Email already in use' })
      }
    }

    console.error(err.message)

    return res.status(500).json({ message: 'error updating user in DB' })
  }
})

//ANYONE CAN DELETE A USER IF THEY KNOW THE ID, ADD AUTH MIDDLEWARE
router.delete('/:id', requireAdmin, async (req, res) => {
  const { id } = req.params

  try {
    const userExists = await pool.query('SELECT * FROM users WHERE id = $1', [
      id,
    ])

    if (userExists.rows.length === 0) {
      return res
        .status(400)
        .json({ message: `User with id ${id} doesn't exist in the DB!` })
    }

    await pool.query('DELETE FROM users WHERE id = $1', [id])
    return res.status(200).json({ message: 'User deleted successfully' })
  } catch (err) {
    console.error(err.message)
    res.status(400).json({ message: 'Error deleting user from DB' })
  }
})

export default router
