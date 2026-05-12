import express from 'express'
import dotenv from 'dotenv'

dotenv.config({ path: '.env.local' })

const app = express()
app.use(express.json())

app.get('/', (_req, res) => {
  res.json({ status: 'ok', message: 'ReadyRefresh AI backend is running.' })
})

app.post('/api/ai', async (req, res) => {
  const apiKey = process.env.ANTHROPIC_API_KEY
  if (!apiKey) {
    return res.status(500).json({ error: { message: 'ANTHROPIC_API_KEY not set in .env.local' } })
  }

  try {
    const upstream = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify(req.body),
    })

    const data = await upstream.json()
    res.status(upstream.status).json(data)
  } catch (err) {
    res.status(500).json({ error: { message: err.message } })
  }
})

const PORT = process.env.SERVER_PORT || 3001
app.listen(PORT, () => {
  console.log(`AI backend running at http://localhost:${PORT}`)
})
