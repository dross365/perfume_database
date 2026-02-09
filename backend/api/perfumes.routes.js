import express from 'express'
import pool from '../config/db.js'

const router = express.Router()

router.get('/', async (req, res) => {
  const perfumes = await pool.query(
    `
    SELECT
      p.*,
      COALESCE(jsonb_agg(n.name) FILTER (WHERE pn.tier = 'top'), '[]') AS top_notes,
      COALESCE(jsonb_agg(n.name) FILTER (WHERE pn.tier = 'middle'), '[]') AS middle_notes,
      COALESCE(jsonb_agg(n.name) FILTER (WHERE pn.tier = 'base'), '[]') AS base_notes
    FROM perfumes p
    LEFT JOIN perfume_notes pn ON pn.perfume_id = p.id
    LEFT JOIN notes n ON n.id = pn.note_id
    WHERE p.is_active = true
    GROUP BY p.id
    ORDER BY p.name
    `
  )

  res.json(perfumes.rows)
})

router.get('/:id', async (req, res) => {
  const { id } = req.params

  const perfume = await pool.query(
    `
    SELECT
      p.*,
      COALESCE(jsonb_agg(n.name) FILTER (WHERE pn.tier = 'top'), '[]') AS top_notes,
      COALESCE(jsonb_agg(n.name) FILTER (WHERE pn.tier = 'middle'), '[]') AS middle_notes,
      COALESCE(jsonb_agg(n.name) FILTER (WHERE pn.tier = 'base'), '[]') AS base_notes
    FROM perfumes p
    LEFT JOIN perfume_notes pn ON pn.perfume_id = p.id
    LEFT JOIN notes n ON n.id = pn.note_id
    WHERE p.id = $1
    GROUP BY p.id
    `,
    [id]
  )

  if (!perfume.rows[0]) {
    return res.status(404).json({ message: 'Perfume not found' })
  }

  res.json(perfume.rows[0])
})

export default router
