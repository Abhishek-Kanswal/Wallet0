import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  const searchParams = request.nextUrl.searchParams
  const url = searchParams.get('url')

  if (!url) {
    return NextResponse.json({ error: 'URL parameter is required' }, { status: 400 })
  }

  try {
    // Fetch the website HTML
    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36',
      },
    })

    if (!response.ok) {
      return NextResponse.json({ error: 'Failed to fetch website' }, { status: 500 })
    }

    const html = await response.text()

    // Try to find Twitter/X links in the HTML
    let twitter = ''

    // Pattern 1: Look for twitter.com or x.com links
    const twitterPatterns = [
      /href=["'](https?:\/\/(www\.)?(twitter|x)\.com\/[^"'\s]+)["']/gi,
      /content=["'](https?:\/\/(www\.)?(twitter|x)\.com\/[^"'\s]+)["']/gi,
    ]

    for (const pattern of twitterPatterns) {
      const matches = html.matchAll(pattern)
      for (const match of matches) {
        const link = match[1]
        // Filter out share links, intent links, etc.
        if (
          !link.includes('/intent/') &&
          !link.includes('/share') &&
          !link.includes('/status/') &&
          !link.includes('/hashtag/')
        ) {
          twitter = link
          break
        }
      }
      if (twitter) break
    }

    // Pattern 2: Look for meta tags with twitter username
    if (!twitter) {
      const metaTwitterMatch = html.match(/<meta[^>]*name=["']twitter:site["'][^>]*content=["']@?([^"']+)["']/i)
      if (metaTwitterMatch) {
        twitter = `https://x.com/${metaTwitterMatch[1].replace('@', '')}`
      }
    }

    // Pattern 3: Look for meta tags with twitter:creator
    if (!twitter) {
      const metaCreatorMatch = html.match(/<meta[^>]*name=["']twitter:creator["'][^>]*content=["']@?([^"']+)["']/i)
      if (metaCreatorMatch) {
        twitter = `https://x.com/${metaCreatorMatch[1].replace('@', '')}`
      }
    }

    // Get website name from title or og:title
    let name = ''
    const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i)
    if (titleMatch) {
      name = titleMatch[1].trim()
    }

    const ogTitleMatch = html.match(/<meta[^>]*property=["']og:title["'][^>]*content=["']([^"']+)["']/i)
    if (ogTitleMatch) {
      name = ogTitleMatch[1].trim()
    }

    // Get description
    let description = ''
    const descMatch = html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']+)["']/i)
    if (descMatch) {
      description = descMatch[1].trim()
    }

    const ogDescMatch = html.match(/<meta[^>]*property=["']og:description["'][^>]*content=["']([^"']+)["']/i)
    if (ogDescMatch) {
      description = ogDescMatch[1].trim()
    }

    // Get favicon/logo
    let logo = ''
    const iconMatch = html.match(/<link[^>]*rel=["'](?:icon|shortcut icon|apple-touch-icon)["'][^>]*href=["']([^"']+)["']/i)
    if (iconMatch) {
      const iconHref = iconMatch[1]
      if (iconHref.startsWith('http')) {
        logo = iconHref
      } else if (iconHref.startsWith('//')) {
        logo = `https:${iconHref}`
      } else {
        const urlObj = new URL(url)
        logo = `${urlObj.origin}${iconHref.startsWith('/') ? '' : '/'}${iconHref}`
      }
    }

    return NextResponse.json({
      twitter,
      name,
      description,
      logo,
      url,
    })
  } catch (error) {
    console.error('Error fetching website:', error)
    return NextResponse.json({ error: 'Failed to fetch website info' }, { status: 500 })
  }
}
