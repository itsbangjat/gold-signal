# Setup
1. Get an API key at https://tauric.ai/signup (check the pricing first).
2. Create a **public** GitHub repo and upload everything here, keeping the folders.
3. In `index.html`, replace `YOUR_USER/YOUR_REPO`.
4. Repo Settings > Secrets and variables > Actions > add `TAURIC_API_KEY`.
5. Actions tab > Update signals > Run workflow.
6. Netlify > Add new site > import the repo. No build command; publish directory is the root.

Signals update only when you run the workflow (step 5). Each run uses your API credit.
