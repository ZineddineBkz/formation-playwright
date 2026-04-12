/**
 * audit-carter-cash.js — Script d'audit DOM pour Carter-Cash
 *
 * Usage :
 *   1. Ferme Chrome complètement
 *   2. Lance Chrome avec débogage distant :
 *      "C:\Program Files\Google\Chrome\Application\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\chrome-debug"
 *   3. Navigue manuellement vers carter-cash.com et passe Cloudflare
 *   4. Lance ce script : node scripts/audit-carter-cash.js
 */

const { chromium } = require('@playwright/test');

(async () => {
  console.log('\n========================================');
  console.log('Connexion à ton Chrome existant...');
  console.log('========================================\n');

  let browser;
  try {
    // Connexion au Chrome lancé avec --remote-debugging-port=9222
    browser = await chromium.connectOverCDP('http://localhost:9222');
  } catch (e) {
    console.error('❌ Impossible de se connecter à Chrome.');
    console.error('   Assure-toi d\'avoir lancé Chrome avec :');
    console.error('   "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe" --remote-debugging-port=9222 --user-data-dir="C:\\chrome-debug"');
    process.exit(1);
  }

  const contexts = browser.contexts();
  const context = contexts[0];
  const pages = context.pages();
  const page = pages[0];

  console.log('✅ Connecté à Chrome');
  console.log('📍 Page courante :', page.url());
  console.log('\nNavigue vers la page à auditer dans Chrome,');
  console.log('puis appuie sur ENTRÉE ici pour lancer l\'audit...');

  // Attendre que l'utilisateur soit prêt
  await new Promise(resolve => process.stdin.once('data', resolve));

  console.log('\nAudit en cours...');

  const currentUrl = page.url();
  const pageTitle = await page.title();

  const dataTestAttrs = await page.evaluate(() =>
    [...document.querySelectorAll('[data-test], [data-testid], [data-cy]')]
      .map(el => ({
        tag: el.tagName.toLowerCase(),
        attr: el.getAttribute('data-test') || el.getAttribute('data-testid') || el.getAttribute('data-cy'),
        text: el.textContent?.trim().slice(0, 50),
      }))
      .filter((v, i, a) => v.attr && a.findIndex(x => x.attr === v.attr) === i)
  );

  const ids = await page.evaluate(() =>
    [...document.querySelectorAll('[id]')]
      .map(el => ({ tag: el.tagName.toLowerCase(), id: el.id, text: el.textContent?.trim().slice(0, 40) }))
      .filter(el => el.id && !el.id.startsWith('gtm') && !el.id.startsWith('google') && !el.id.startsWith('__'))
      .slice(0, 40)
  );

  const forms = await page.evaluate(() =>
    [...document.querySelectorAll('form')].map(form => ({
      id: form.id,
      action: form.action,
      inputs: [...form.querySelectorAll('input, button, select')].map(el => ({
        tag: el.tagName.toLowerCase(),
        type: el.type || '',
        name: el.name || '',
        placeholder: el.placeholder || '',
        id: el.id || '',
        ariaLabel: el.getAttribute('aria-label') || '',
        className: el.className?.slice(0, 60) || '',
      }))
    }))
  );

  const navLinks = await page.evaluate(() =>
    [...document.querySelectorAll('nav a, header a, .navigation a, .menu a')]
      .map(a => ({ text: a.textContent?.trim().slice(0, 40), href: a.getAttribute('href') }))
      .filter(a => a.text && a.text.length > 0)
      .slice(0, 20)
  );

  console.log('\n========================================');
  console.log('📍 URL :', currentUrl);
  console.log('📄 Titre :', pageTitle);

  console.log('\n🔍 data-test / data-testid / data-cy :');
  if (dataTestAttrs.length === 0) {
    console.log('  ⚠️  Aucun attribut de test trouvé — utiliser id/role/aria-label');
  } else {
    dataTestAttrs.forEach(a => console.log(`  [${a.tag}] "${a.attr}" — "${a.text}"`));
  }

  console.log('\n🔍 IDs :');
  ids.forEach(el => console.log(`  [${el.tag}#${el.id}] — "${el.text}"`));

  console.log('\n🔍 Formulaires :');
  forms.forEach(f => {
    console.log(`  <form id="${f.id}" action="${f.action}">`);
    f.inputs.forEach(i =>
      console.log(`    <${i.tag} type="${i.type}" name="${i.name}" id="${i.id}" placeholder="${i.placeholder}" aria-label="${i.ariaLabel}">`)
    );
  });

  console.log('\n🔍 Navigation :');
  navLinks.forEach(l => console.log(`  "${l.text}" → ${l.href}`));

  console.log('\n========================================');
  console.log('Audit terminé. Copie ce résultat pour créer les Page Objects.');
  console.log('========================================\n');

  // Déconnexion propre sans fermer le Chrome de l'utilisateur
  process.exit(0);
})();
