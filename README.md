# Garima Singh Portfolio

Static portfolio website built for GitHub Pages.

## Files

- `index.html` - portfolio content and section structure
- `styles.css` - styling, layout, responsive behavior
- `script.js` - 3D animated background (Three.js) with scroll-driven scene transitions

## Test Locally

1. Open Terminal in this project folder:

```bash
cd "/Users/harisankarsuresh/Documents/New project"
```

2. Start a static server:

```bash
python3 -m http.server 8080
```

3. Open this in your browser:

```text
http://localhost:8080
```

4. Stop server with `Ctrl + C`.

## Deploy On GitHub Pages

1. Create a new GitHub repository.
2. Push this project to the repository root (make sure `index.html` is at root).
3. In GitHub repo settings:
   - Go to `Settings` -> `Pages`
   - Under `Build and deployment`, choose `Deploy from a branch`
   - Branch: `main` (or your default branch), folder: `/ (root)`
4. Save and wait 1-2 minutes.
5. Open the published URL shown by GitHub Pages.

## Update Profile Picture Placeholder

1. Add your photo file (example: `assets/profile.jpg`).
2. Replace the placeholder block in `index.html` with an `<img>` tag.
