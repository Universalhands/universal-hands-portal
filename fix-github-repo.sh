#!/usr/bin/env bash
# Run this script inside the root of your universal-hands-portal-main Git repository
set -e

echo "1. Renaming docs/Arise.html to lowercase docs/arise.html..."
if [ -f "docs/Arise.html" ]; then
  git mv docs/Arise.html docs/arise.html
fi

echo "2. Moving .nojekyll, robots.txt, and sitemap.xml into docs/..."
if [ -f "docs/docs/.nojekyll" ]; then
  git mv docs/docs/.nojekyll docs/.nojekyll
  rmdir docs/docs 2>/dev/null || true
else
  touch docs/.nojekyll
fi

if [ -f "robot.txt" ]; then
  git mv robot.txt docs/robots.txt
fi

if [ -f "sitemap.xml" ]; then
  git mv sitemap.xml docs/sitemap.xml
fi

echo "3. Removing empty 1-byte placeholder files and folders..."
git rm -rf About Arise Welcome index.html 2>/dev/null || true

echo "4. Updating all Arise.html references inside docs/ to arise.html..."
find docs -type f \( -name "*.html" -o -name "*.js" -o -name "*.xml" \) -exec sed -i.bak 's/Arise\.html/arise.html/g' {} +
find docs -name "*.bak" -delete

echo "Done! Review changes with 'git status', then commit and push to main."
