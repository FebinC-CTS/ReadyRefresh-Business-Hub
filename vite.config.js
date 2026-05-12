import { defineConfig, loadEnv } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'
import https from 'https'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')

  return {
    plugins: [
      react(),
      babel({ presets: [reactCompilerPreset()] }),

      // ── AI middleware ──────────────────────────────────────────────────────
      // Single /api/ai endpoint handles both streaming (chatbot) and
      // non-streaming (analytics) requests.
      // Browser → localhost:5173/api/ai (same origin, zero CORS)
      // Vite Node.js → api.anthropic.com  (server-to-server, zero CORS)
      {
        name: 'ai-middleware',
        configureServer(server) {
          server.middlewares.use('/api/ai', (req, res) => {
            if (req.method !== 'POST') {
              res.statusCode = 405
              res.end('Method Not Allowed')
              return
            }

            let body = ''
            req.on('data', chunk => { body += chunk })
            req.on('end', () => {
              let payload
              try {
                payload = JSON.parse(body)
              } catch {
                res.statusCode = 400
                res.end(JSON.stringify({ error: { message: 'Invalid JSON body' } }))
                return
              }

              const isStreaming = payload.stream === true
              const requestBody = JSON.stringify(payload)

              const options = {
                hostname: 'api.anthropic.com',
                path: '/v1/messages',
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json',
                  'Content-Length': Buffer.byteLength(requestBody),
                  'x-api-key': env.ANTHROPIC_API_KEY || '',
                  'anthropic-version': '2023-06-01',
                },
              }

              const apiReq = https.request(options, apiRes => {
                res.statusCode = apiRes.statusCode

                if (isStreaming) {
                  // SSE — pipe directly so the browser reads chunks in real-time
                  res.setHeader('Content-Type', 'text/event-stream')
                  res.setHeader('Cache-Control', 'no-cache')
                  res.setHeader('Connection', 'keep-alive')
                  apiRes.pipe(res)
                } else {
                  // Regular JSON — buffer then send
                  let responseBody = ''
                  apiRes.on('data', chunk => { responseBody += chunk })
                  apiRes.on('end', () => {
                    res.setHeader('Content-Type', 'application/json')
                    res.end(responseBody)
                  })
                }
              })

              apiReq.on('error', err => {
                console.error('[ai-middleware]', err.message)
                if (!res.headersSent) {
                  res.statusCode = 500
                  res.end(JSON.stringify({ error: { message: err.message } }))
                }
              })

              apiReq.setTimeout(120000, () => {
                apiReq.destroy(new Error('Anthropic request timed out after 120s'))
              })

              apiReq.write(requestBody)
              apiReq.end()
            })
          })
        },
      },
    ],
  }
})
