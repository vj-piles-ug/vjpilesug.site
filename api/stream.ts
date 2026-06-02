export const config = { runtime: 'edge' }

export default async function handler(req: Request): Promise<Response> {
  if (req.method === 'OPTIONS') {
    return new Response(null, {
      status: 200,
      headers: {
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Methods': 'GET, HEAD',
        'Access-Control-Allow-Headers': 'Range',
        'Access-Control-Max-Age': '86400',
      },
    })
  }

  const url = new URL(req.url)
  const id = url.searchParams.get('id')
  if (!id) return new Response('Missing id', { status: 400 })

  const driveUrl = `https://drive.usercontent.google.com/download?id=${id}&export=view&authuser=0`

  const fetchHeaders: Record<string, string> = {
    'User-Agent':
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  }
  const range = req.headers.get('range')
  if (range) fetchHeaders['Range'] = range

  let driveRes: Response
  try {
    driveRes = await fetch(driveUrl, { headers: fetchHeaders, redirect: 'follow' })
  } catch {
    return new Response('Failed to reach Google Drive', { status: 502 })
  }

  const resHeaders = new Headers({
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Range',
    'Access-Control-Expose-Headers': 'Content-Range, Content-Length, Accept-Ranges',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'public, max-age=3600',
  })

  for (const h of ['Content-Type', 'Content-Length', 'Content-Range']) {
    const v = driveRes.headers.get(h)
    if (v) resHeaders.set(h, v)
  }

  if (!resHeaders.get('Content-Type')?.startsWith('video/')) {
    resHeaders.set('Content-Type', 'video/mp4')
  }

  return new Response(driveRes.body, {
    status: driveRes.status,
    headers: resHeaders,
  })
}
