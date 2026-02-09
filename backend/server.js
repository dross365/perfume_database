import express from 'express'
import session from 'express-session'
import passport from './config/passport.js'
import cors from 'cors'
import dotenv from 'dotenv'

// ROUTES
import userRoutes from './api/users.routes.js'
import authRoutes from './api/auth.routes.js'
import perfumeRoutes from './api/perfumes.routes.js'
import collectionRoutes from './api/collection.routes.js'
import adminRoutes from './api/admin.routes.js'

// MIDDLEWARE
import requireAdmin from './middleware/requireAdmin.js'

dotenv.config()

const app = express()

app.use(
  cors({
    origin: 'http://localhost:5173',
    credentials: true,
  })
)
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
    },
  })
)
app.use(express.json())

app.use(passport.initialize())
app.use(passport.session())

// INITIALIZING ROUTE MIDDLEWARE
app.use('/api/users', userRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/perfumes', perfumeRoutes)
app.use('/api/collection', collectionRoutes)
app.use('/api/admin', requireAdmin, adminRoutes)
app.use('/uploads', express.static('uploads'))

app.get('/', (req, res) => {
  res.send('hello from main page')
})

const PORT = process.env.PORT || 3000

app.listen(PORT, () => {
  console.log(`Server started on PORT ${PORT}`)
})
