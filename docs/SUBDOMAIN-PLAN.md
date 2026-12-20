# Subdomain plan (draft, nothing moved yet)
Suggested: shinobirealms.com / www = landing page; play.shinobirealms.com = game; mail.shinobirealms.com = sending email (Resend/Postmark style, SPF/DKIM/DMARC records); news.shinobirealms.com = newsletter tool; test.shinobirealms.com stays.
Moving the game would touch: Google login redirect list, Supabase Site URL + redirect allow list (live), js/net.js IS_TEST host check, CSP, canonical/sitemap, ?src and ?invite links, saved home-screen icons, Search Console. Safest order: mail+news first (DNS only), game last, keep /play/ redirecting.
