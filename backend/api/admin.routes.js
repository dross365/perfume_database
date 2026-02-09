import express from 'express'
import pool from '../config/db.js'
import multer from 'multer'
import path from 'path'
import fs from 'fs/promises'

const router = express.Router()

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname)
    const base = path.basename(file.originalname, ext)
    const safe = base.replace(/\s+/g, '-').toLowerCase()
    cb(null, `${safe}-${Date.now()}${ext}`)
  },
})

const upload = multer({ storage })

const getUploadsPath = (imageUrl) => {
  if (!imageUrl) return null

  const cleaned = imageUrl.replace(/^\/?uploads\//, '')
  const safe = path.basename(cleaned)
  return path.join('uploads', safe)
}

const deleteImageIfExists = async (imageUrl) => {
  const filePath = getUploadsPath(imageUrl)
  if (!filePath) return

  try {
    await fs.unlink(filePath)
  } catch (err) {
    if (err.code !== 'ENOENT') {
      console.error('Failed to delete image:', err.message)
    }
  }
}

const normalizeNotes = (input) => {
  if (input === undefined || input === null) return null

  let notes = []

  if (Array.isArray(input)) {
    notes = input
  } else if (typeof input === 'string') {
    try {
      const parsed = JSON.parse(input)
      notes = Array.isArray(parsed) ? parsed : [input]
    } catch {
      notes = input.split(',')
    }
  } else {
    return null
  }

  return notes.map((note) => String(note).trim()).filter(Boolean)
}

const upsertNotesForPerfume = async (client, perfumeId, tier, notes) => {
  if (notes === null) return

  await client.query(
    'DELETE FROM perfume_notes WHERE perfume_id = $1 AND tier = $2',
    [perfumeId, tier]
  )

  for (const note of notes) {
    const noteRes = await client.query(
      `
      INSERT INTO notes (name)
      VALUES ($1)
      ON CONFLICT (name) DO UPDATE SET name = EXCLUDED.name
      RETURNING id
      `,
      [note]
    )
    const noteId = noteRes.rows[0].id

    await client.query(
      `
      INSERT INTO perfume_notes (perfume_id, note_id, tier)
      VALUES ($1, $2, $3)
      ON CONFLICT DO NOTHING
      `,
      [perfumeId, noteId, tier]
    )
  }
}

// PERFUME ADMIN ROUTES

router.post('/perfumes', upload.single('image'), async (req, res) => {
  const client = await pool.connect()

  try {
    const { name, brand, description, price } = req.body
    const imageFilename = req.file?.filename || null
    const safeDescription = description === '' ? null : description
    const safePrice = price === '' ? null : price

    const topNotes = normalizeNotes(req.body.top_notes)
    const middleNotes = normalizeNotes(req.body.middle_notes)
    const baseNotes = normalizeNotes(req.body.base_notes)

    await client.query('BEGIN')

    const data = await client.query(
      `
      INSERT INTO perfumes (name, brand, description, price, image_url)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING id, name, brand, description, price, image_url
      `,
      [name, brand, safeDescription, safePrice, imageFilename]
    )

    const perfumeId = data.rows[0].id

    await upsertNotesForPerfume(client, perfumeId, 'top', topNotes)
    await upsertNotesForPerfume(client, perfumeId, 'middle', middleNotes)
    await upsertNotesForPerfume(client, perfumeId, 'base', baseNotes)

    await client.query('COMMIT')

    return res.status(201).json(data.rows[0])
  } catch (err) {
    await client.query('ROLLBACK')
    console.error(err.message)
    return res.status(500).json({ message: 'Failed to add perfume' })
  } finally {
    client.release()
  }
})

// GET PERFUMES
router.get('/perfumes', async (req, res) => {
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
    GROUP BY p.id
    ORDER BY p.name
    `
  )

  res.json(perfumes.rows)
})

// UPDATE PERFUME
router.patch(
  '/perfumes/:perfumeId',
  upload.single('image'),
  async (req, res) => {
    const { perfumeId } = req.params
    const { name, brand, image_url, price, description, isActive } = req.body
    const uploadedImage = req.file?.filename || null
    const safeDescription = description == '' ? null : description
    const safePrice = price == '' ? null : price
    const safeImageUrl = uploadedImage || image_url || null

    const topNotes = normalizeNotes(req.body.top_notes)
    const middleNotes = normalizeNotes(req.body.middle_notes)
    const baseNotes = normalizeNotes(req.body.base_notes)

    const client = await pool.connect()

    try {
      await client.query('BEGIN')

      const existing = await client.query(
        'SELECT image_url FROM perfumes WHERE id = $1',
        [perfumeId]
      )

      if (existing.rows.length === 0) {
        await client.query('ROLLBACK')
        return res
          .status(404)
          .json({ message: `No perfume with id ${perfumeId} found` })
      }

      const previousImage = existing.rows[0].image_url

      const result = await client.query(
        `
          UPDATE perfumes
          SET
          name = COALESCE($1, name),
          brand = COALESCE($2, brand),
          image_url = COALESCE($3, image_url),
          price = COALESCE($4, price),
          description = COALESCE($5, description),
          is_active = COALESCE($6, is_active)
          WHERE id = $7
          RETURNING id, name, brand, image_url
        `,
        [
          name ?? null,
          brand ?? null,
          safeImageUrl ?? null,
          safePrice ?? null,
          safeDescription ?? null,
          isActive ?? null,
          perfumeId,
        ]
      )

      await upsertNotesForPerfume(client, perfumeId, 'top', topNotes)
      await upsertNotesForPerfume(client, perfumeId, 'middle', middleNotes)
      await upsertNotesForPerfume(client, perfumeId, 'base', baseNotes)

      await client.query('COMMIT')

      const nextImage = safeImageUrl
      if (nextImage && previousImage && nextImage != previousImage) {
        await deleteImageIfExists(previousImage)
      }

      return res.status(200).json(result.rows[0])
    } catch (err) {
      await client.query('ROLLBACK')
      console.log(err.message)
      return res.status(500).json({ message: 'Error updating perfume' })
    } finally {
      client.release()
    }
  }
)

// UPDATE PERFUME ACTIVE STATUS
router.patch('/perfumes/:perfumeId/active', async (req, res) => {
  const { perfumeId } = req.params
  const { is_active } = req.body

  try {
    const result = await pool.query(
      `
      UPDATE perfumes
      SET is_active = $1
      WHERE id = $2
      RETURNING id, name, is_active
      `,
      [is_active, perfumeId]
    )

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: `Perfume with ID ${perfumeId} does not exist` })
    }

    return res.json(result.rows[0])
  } catch (err) {
    console.error(err.message)
    return res
      .status(500)
      .json({ message: 'Unable to update perfume active status' })
  }
})

//DELETE PERFUME
router.delete('/perfumes/:perfumeId', async (req, res) => {
  const { perfumeId } = req.params

  try {
    const result = await pool.query(
      `
            DELETE FROM perfumes WHERE id = $1 RETURNING id
            `,
      [perfumeId]
    )

    if (result.rows.length === 0) {
      return res
        .status(404)
        .json({ message: `No perfume with ID ${perfumeId} found` })
    }

    return res.status(200).send()
  } catch (err) {
    console.error(err.message)
    res.status(500).json({ message: 'Error deleting perfume' })
  }
})

export default router
