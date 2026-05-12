import { config } from './config/env.js'
import app from './app.js'
import prisma from './config/db.js'

const PORT = config.PORT

async function startServer() {
  try {
    await prisma.$connect()
    console.log('Database connected')

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`)
    })
  } catch (err) {
    console.error('Failed to start server:', err)
    process.exit(1)
  }
}

process.on('SIGINT', async () => {
  await prisma.$disconnect()
  process.exit(0)
})

startServer()
