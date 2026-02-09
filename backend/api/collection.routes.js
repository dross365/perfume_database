import express from 'express'
import pool from '../config/db.js'
import requireAuth from '../middleware/requireAuth.js'

const router = express.Router()

router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.id

  const collection = await pool.query(
    `
        SELECT p.*
        FROM perfumes p
        JOIN user_perfumes up ON p.id = up.perfume_id
        WHERE up.user_id = $1
        ORDER BY up.added_at DESC
        `,
    [userId]
  )

  res.json(collection.rows)
})

router.post('/:perfumeId', requireAuth, async (req, res) => {
  const userId = req.user.id
  const { perfumeId } = req.params

  await pool.query(
    `
    INSERT INTO user_perfumes (user_id, perfume_id)
    VALUES ($1, $2)
    ON CONFLICT DO NOTHING
    `,
    [userId, perfumeId]
  )

  res.status(201).json({ message: 'Added to collection' })
})

// DELETE COLLECTION PERFUME
router.delete('/:perfumeId', async (req, res) => {
  const userId = req.user.id
  const { perfumeId } = req.params

  await pool.query(
    `
        DELETE FROM user_perfumes
        WHERE user_id = $1 AND perfume_id = $2
        `,
    [userId, perfumeId]
  )

  res.json({ message: 'Removed from collection' })
})

export default router
