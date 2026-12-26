<?xml version="1.0" encoding="utf-8"?>
<xsl:stylesheet version="3.0" xmlns:xsl="http://www.w3.org/1999/XSL/Transform" xmlns:atom="http://www.w3.org/2005/Atom">
  <xsl:output method="html" version="1.0" encoding="UTF-8" indent="yes"/>
  <xsl:template match="/">
    <html xmlns="http://www.w3.org/1999/xhtml" lang="en">
      <head>
        <title><xsl:value-of select="/rss/channel/title"/> — RSS Feed</title>
        <meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
        <meta name="viewport" content="width=device-width, initial-scale=1"/>
        <style type="text/css">
          :root { color-scheme: light dark; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            padding: 36px 20px 64px;
            background: #faf9f6;
            color: #111318;
            font-family: system-ui, -apple-system, "Segoe UI", "Noto Sans Devanagari", sans-serif;
            line-height: 1.6;
          }
          @media (prefers-color-scheme: dark) {
            body { background: #0c0e13; color: #f4f3ef; }
            .card, .banner { background: #13161e !important; border-color: #252a36 !important; }
            .muted { color: #8f96a6 !important; }
            .badge { background: rgba(59, 130, 246, 0.16) !important; color: #93c5fd !important; }
            a { color: #60a5fa !important; }
          }
          .wrap { max-width: 780px; margin: 0 auto; }
          .banner {
            background: #ffffff;
            border: 1px solid #e4e0d8;
            border-radius: 16px;
            padding: 20px 24px;
            margin-bottom: 24px;
          }
          .eyebrow {
            font-family: ui-monospace, monospace;
            font-size: 11px;
            letter-spacing: 0.14em;
            text-transform: uppercase;
            color: #d94826;
            font-weight: 700;
            margin: 0 0 6px;
          }
          h1 { margin: 0; font-size: 26px; letter-spacing: -0.02em; }
          .muted { color: #697080; font-size: 14px; margin: 8px 0 0; }
          .url-box {
            margin-top: 14px;
            display: inline-block;
            padding: 6px 12px;
            border-radius: 8px;
            font-family: ui-monospace, monospace;
            font-size: 12px;
            background: #f2efe9;
            color: #111318;
          }
          @media (prefers-color-scheme: dark) {
            .url-box { background: #1a1e28; color: #f4f3ef; }
          }
          .card {
            background: #ffffff;
            border: 1px solid #e4e0d8;
            border-radius: 16px;
            padding: 20px 24px;
            margin-bottom: 14px;
          }
          .meta {
            display: flex;
            flex-wrap: wrap;
            gap: 10px;
            align-items: center;
            font-size: 12px;
            margin-bottom: 8px;
          }
          .badge {
            display: inline-block;
            padding: 2px 10px;
            border-radius: 999px;
            font-size: 11px;
            font-weight: 700;
            text-transform: uppercase;
            background: #eff6ff;
            color: #1d4ed8;
          }
          .card h2 { margin: 0 0 8px; font-size: 20px; line-height: 1.35; }
          .card h2 a { color: #111318; text-decoration: none; }
          .card h2 a:hover { text-decoration: underline; }
          .card p { margin: 0; font-size: 14px; color: #434956; }
          @media (prefers-color-scheme: dark) {
            .card h2 a { color: #f4f3ef; }
            .card p { color: #c9cdd6; }
          }
          .actions { margin-top: 14px; font-size: 13px; }
          a { color: #1d4ed8; text-decoration: none; font-weight: 600; }
          a:hover { text-decoration: underline; }
        </style>
      </head>
      <body>
        <div class="wrap">
          <div class="banner">
            <p class="eyebrow">RSS 2.0 Feed</p>
            <h1><xsl:value-of select="/rss/channel/title"/></h1>
            <p class="muted"><xsl:value-of select="/rss/channel/description"/></p>
            <p class="muted">Subscribe by copying this URL into any RSS reader (Feedly, Inoreader, NetNewsWire) or Google Search Console.</p>
            <div class="url-box"><xsl:value-of select="/rss/channel/atom:link/@href"/></div>
            <div class="actions">
              <a>
                <xsl:attribute name="href"><xsl:value-of select="/rss/channel/link"/></xsl:attribute>
                &#8592; Visit Website
              </a>
            </div>
          </div>

          <xsl:for-each select="/rss/channel/item">
            <article class="card">
              <div class="meta">
                <span class="badge"><xsl:value-of select="category"/></span>
                <span class="muted"><xsl:value-of select="pubDate"/></span>
              </div>
              <h2>
                <a target="_blank" rel="noopener noreferrer">
                  <xsl:attribute name="href"><xsl:value-of select="link"/></xsl:attribute>
                  <xsl:value-of select="title"/>
                </a>
              </h2>
              <p><xsl:value-of select="description"/></p>
            </article>
          </xsl:for-each>
        </div>
      </body>
    </html>
  </xsl:template>
</xsl:stylesheet>
