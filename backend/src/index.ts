import { serve } from '@hono/node-server'
import { serveStatic } from '@hono/node-server/serve-static'
import { Hono } from 'hono'
import { HTTPException } from 'hono/http-exception'
import { logger } from 'hono/logger'

const app = new Hono()

app.use('*', logger())
app.get('/health', (c) => {
  return c.json({
    status: 'ok',
  })
})

app.get('/api', (c) => {
  return c.text('Hello Hono!')
})

app.use('*', serveStatic({ root: './public' }))
app.get('*', serveStatic({ path: './public/_shell.html' }))

app.notFound((c) => {
  return c.json({ message: 'Not Found' }, 404)
})

app.onError((error, c) => {
  if (error instanceof HTTPException) {
    return c.json({ message: error.message }, error.status)
  }

  if (error instanceof Error) {
    return c.json({ message: error.message }, 500)
  }

  return c.json({ message: 'Unexpected error' }, 500)
})

serve(
  {
    fetch: app.fetch,
    port: 8000,
  },
  (info) => {
    console.log(`Server is running on http://localhost:${info.port}`)
  }
)
