# DehumidiFinder

Independent UK price comparison for dehumidifiers, at
[dehumidifinder.co.uk](https://dehumidifinder.co.uk). A static Next.js site on
GitHub Pages, rebuilt daily from retailer data.

```bash
node build-site-data.js                # pull prices, write web/data/site.json
cd web && npm install && npm run build # static site in web/out
```

See [CLAUDE.md](CLAUDE.md) for the stack, the data pipeline and the build steps.
