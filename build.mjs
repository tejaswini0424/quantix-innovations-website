import { cp, mkdir, readdir, writeFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';

const siteDirectory = 'stitch_quantix_corporate_website_design';
const reference = new URL(`./reference/${siteDirectory}/`, import.meta.url);
const output = new URL('./dist/', import.meta.url);
const formerRoutes = [
  '', 'about', 'services', 'services/ai-machine-learning',
  'services/generative-agentic-ai', 'services/data-science-engineering',
  'services/devops-cloud', 'services/service-desk', 'services/hr-sap',
  'industries', 'process', 'work', 'careers', 'insights', 'contact',
];

export async function build() {
  const pages = (await readdir(reference, { withFileTypes: true }))
    .filter((entry) => entry.isDirectory() && /^\d{2}\._[a-z0-9_]+$/.test(entry.name))
    .map((entry) => entry.name)
    .sort();

  if (pages.length !== formerRoutes.length) {
    throw new Error(`Expected ${formerRoutes.length} reference pages, found ${pages.length}.`);
  }

  await cp(reference, new URL(`${siteDirectory}/`, output), { recursive: true });
  await Promise.all(pages.map(async (page, index) => {
    const target = `/${siteDirectory}/${page}/code.html`;
    const route = formerRoutes[index];
    const folder = new URL(route ? `${route}/` : './', output);
    await mkdir(folder, { recursive: true });
    await writeFile(new URL('index.html', folder), `<!doctype html>
<html lang="en">
<meta charset="utf-8">
<title>Quantix Innovations</title>
<meta http-equiv="refresh" content="0; url=${target}">
<a href="${target}">Open Quantix Innovations</a>
</html>
`);
  }));
  await writeFile(new URL('404.html', output), '<!doctype html><html lang="en"><meta charset="utf-8"><title>Page not found</title><h1>Page not found</h1><a href="/">Quantix home</a></html>\n');
  console.log(`Built ${pages.length} original Quantix screens.`);
}

if (process.argv[1] && pathToFileURL(process.argv[1]).href === import.meta.url) await build();
