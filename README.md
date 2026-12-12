# Anisha's World — free static website starter

A responsive editorial/community frontend designed for Cloudflare Pages and the existing Supabase project.

## Included
- Premium plum, burgundy and champagne-gold editorial design
- Responsive navigation and lifestyle category sections
- Supabase JS client (pinned CDN version)
- Google OAuth sign-in flow
- Reads public likes/comments from the existing Supabase tables
- Authenticated like/unlike and comment submission
- Uses only the public Supabase publishable key in the browser; never use a service-role key here

## Configure Supabase
1. Open `config.js`.
2. Replace `YOUR_PROJECT_REF` in the URL with the existing project URL.
3. Replace `sb_publishable_REPLACE_WITH_YOUR_PUBLISHABLE_KEY` with the project's publishable key.
4. In Supabase Authentication > URL Configuration, add the final Cloudflare Pages URL to Site URL and Redirect URLs.
5. In Supabase Authentication > Providers, enable Google and add the Google OAuth Client ID and Client Secret. The Google provider setup requires the owner to create OAuth credentials in Google Cloud. Callback URL: `https://qrtggehrqsddldcpuacy.supabase.co/auth/v1/callback`.

## Deploy to Cloudflare Pages (free)
1. Create a GitHub repository and upload the contents of this folder to its root.
2. In Cloudflare Dashboard, Workers & Pages > Create > Pages > Connect to Git.
3. Select the repository. Framework preset: None. Build command: leave blank. Build output directory: `/`.
4. Deploy. Cloudflare will provide a `*.pages.dev` address.
5. Add that URL to Supabase Auth URL Configuration and to the Google OAuth authorized JavaScript origins.

## Notes
- The two community wall cards are starter content with stable numeric IDs `900001` and `900002`. Replace the copy and IDs in `index.html` as the editorial feed grows.
- The hero uses the supplied approved Anisha reference image. Other editorial category images are remote Unsplash placeholders and can be replaced with approved campaign imagery.
- The frontend only becomes live-connected after `config.js` and Supabase Google OAuth are configured.
- Current database schema has likes/comments keyed by `wordpress_post_id`; the starter cards use that existing field as a stable content ID.
- The Supabase profile-on-signup trigger creates a profile. The current schema supports top-level comments and replies; this starter UI currently displays and submits top-level comments only.
