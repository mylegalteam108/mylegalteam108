# My Legal Team 108 (GitHub Pages + Supabase)

1. Create a project at supabase.com. In SQL Editor, run `supabase.sql`.
2. Authentication > Users > Add user (your email and a strong password, auto-confirmed).
3. In SQL Editor, make that user an admin (change the email):
   `insert into public.admins select id from auth.users where email = 'you@example.com';`
4. Authentication settings: turn off new user sign-ups.
5. Put your Project URL and publishable key in `assets/config.js`.
6. Upload all files to a GitHub repository, then Settings > Pages > Deploy from branch > main / root.
7. Admin panel: your site address followed by `/admin/`.

Never put the secret or service_role key in these files.
