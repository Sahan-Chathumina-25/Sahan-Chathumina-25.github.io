# Sahan-Chathumina-25.github.io

Parent repo for [sahancs.dev](https://sahancs.dev). Holds the GitHub Pages deploy workflow and pins the site source as submodules:

| Path | Repo | Contents |
| --- | --- | --- |
| `Frontend/` | [sahancs-frontend](https://github.com/Sahan-Chathumina-25/sahancs-frontend) (public) | Next.js static-export portfolio |
| `Backend/` | [sahancs-backend](https://github.com/Sahan-Chathumina-25/sahancs-backend) (private) | Express + SQLite API, contact emails, admin dashboard |

## Clone

```bash
git clone --recurse-submodules https://github.com/Sahan-Chathumina-25/Sahan-Chathumina-25.github.io.git
```

After pulling changes to submodules: `git submodule update --remote --merge`

## Deploy

Pushes to `main` build the `Frontend/` submodule and deploy to GitHub Pages. The contact endpoint comes from the Actions secret `CONTACT_ENDPOINT`.
