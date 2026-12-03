# Student Budget: install guide

A PWA must be served over **HTTPS** before a phone can install it. Opening `index.html` straight from Files won't install it, and notifications won't work that way. Hosting is free and only needs to be set up once.

## 1. Put the app online (GitHub Pages, about 5 minutes on a computer)

1. Sign in at github.com (or create a free account).
2. Click **+ → New repository**. Name it `budget`, choose **Public** and click **Create repository**.
3. Click **uploading an existing file**. Drag in **everything in this folder**: `index.html`, `sw.js`, `manifest.webmanifest`, `INSTALL.md` and all the .png icon files. Then click **Commit changes**.
4. Open **Settings → Pages**. Under *Build and deployment*, set **Source: Deploy from a branch**, **Branch: main**, **/(root)**, then click **Save**.
5. After 1–2 minutes your app is live at **https://YOUR-USERNAME.github.io/budget/**

Anyone who has the link can see the app's code, but they can't see your data, because your data is stored only on your phone.
Any other static HTTPS host also works, such as Netlify or Cloudflare Pages.

## 2a. iPhone (iOS 16.4 or later)

1. Open the link in **Safari**.
2. Tap **Share** (the square with an arrow) → **Add to Home Screen**. You may need to scroll or tap *More* to find it. If you see **Open as Web App**, keep it switched on. Tap **Add**.
3. Open **Budget** from your Home Screen. Do all your data entry here: data typed into the Safari tab is stored separately and won't carry over.
4. Go to the **Alerts** tab → **Turn on notifications** → **Allow**.
5. Optional: in the Alerts tab, tap **Add daily reminder to my calendar** to get a 20:00 reminder that works even when the app is closed.

## 2b. Android (Chrome)

1. Open the link in **Chrome**.
2. Tap **Install** on the banner, or open **⋮ → Add to Home screen / Install app → Install**.
3. Open **Budget** from your home screen or app drawer.
4. Go to the **Alerts** tab → **Turn on notifications** → **Allow**.
5. Long-press the app icon to see an **Add expense** shortcut.

## Updating

To update the app, upload the new files to the same repository. The next time you open the app, it shows **Update available → Reload**. Your data is kept.

## Backups

Your data lives only on this phone. Use **Settings → Export full backup** regularly, and save the file to iCloud Drive or Google Drive. To move to a new phone, install the app there and use **Import**.
