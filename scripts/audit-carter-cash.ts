/**
 * audit-carter-cash.ts — Script d'audit DOM pour Carter-Cash
 *
 * Usage :
 *   npx ts-node scripts/audit-carter-cash.ts
 *
 * Ce script :
 * 1. Ouvre un vrai navigateur Chrome visible
 * 2. Se met en pause — TU navigues manuellement (Cloudflare, login...)
 * 3. Reprend la main et capture tous les sélecteurs de la page courante
 * 4. Affiche les résultats dans le terminal
 */

import { chromium } from '@playwright/test';

(async () => {
  const browser = await chromium.launch({
    headless: false,
    slowMo: 100,
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
  });

  const page = await context.newPage();

  console.log('\n========================================');
  console.log('AUDIT DOM — Carter-Cash');
  console.log('========================================');
  console.log('1. Le navigateur va s\'ouvrir');
  console.log('2. Navigue manuellement vers la page à auditer');
  console.log('3. Passe Cloudflare si nécessaire');
  console.log('4. Connecte-toi si besoin');
  console.log('5. Une fois sur la page à auditer, appuie sur "Resume" dans l\'inspecteur Playwright');
  console.log('========================================\n');

  await page.goto('https://www.carter-cash.com');

  // Mise en pause — tu prends la main ici
  // L'inspecteur Playwright s'ouvre dans le navigateur
  await page.pause();

  // --- Reprise automatique après "Resume" ---

  const currentUrl = page.url();
  const pageTitle = await page.title();

  console.log('\n📍 Page auditée :', currentUrl);
  console.log('📄 Titre :', pageTitle);

  // Audit des attributs data-test / data-testid / data-cy
  const dataTestAttrs = await page.evaluate(() =>
    [...document.querySelectorAll('[data-test], [data-testid], [data-cy]')]
      .map(el => ({
        tag: el.tagName.toLowerCase(),
        attr: el.getAttribute('data-test') || el.getAttribute('data-testid') || el.getAttribute('data-cy'),
        text: el.textContent?.trim().slice(0, 50),
      }))
      .filter((v, i, a) => v.attr && a.findIndex(x => x.attr === v.attr) === i)
  );

  // Audit des IDs utiles
  const ids = await page.evaluate(() =>
    [...document.querySelectorAll('[id]')]
      .map(el => ({ tag: el.tagName.toLowerCase(), id: el.id, text: el.textContent?.trim().slice(0, 40) }))
      .filter(el => el.id && !el.id.startsWith('gtm') && !el.id.startsWith('google'))
      .slice(0, 30)
  );

  // Audit des formulaires
  const forms = await page.evaluate(() =>
    [...document.querySelectorAll('form')].map(form => ({
      id: form.id,
      action: form.action,
      inputs: [...form.querySelectorAll('input, button')].map(el => ({
        tag: el.tagName.toLowerCase(),
        type: (el as HTMLInputElement).type,
        name: (el as HTMLInputElement).name,
        placeholder: (el as HTMLInputElement).placeholder,
        id: el.id,
      }))
    }))
  );

  // Audit des liens de navigation
  const navLinks = await page.evaluate(() =>
    [...document.querySelectorAll('nav a, header a, .navigation a, .menu a')]
      .map(a => ({ text: a.textContent?.trim(), href: a.getAttribute('href') }))
      .filter(a => a.text && a.text.length > 0)
      .slice(0, 20)
  );

  console.log('\n🔍 Attributs data-test/data-testid/data-cy trouvés :');
  if (dataTestAttrs.length === 0) {
    console.log('  ⚠️  Aucun — le site n\'utilise pas data-test. On utilisera id/role/label.');
  } else {
    dataTestAttrs.forEach(a => console.log(`  [${a.tag}] data-test="${a.attr}" — "${a.text}"`));
  }

  console.log('\n🔍 IDs trouvés :');
  ids.forEach(el => console.log(`  [${el.tag}#${el.id}] — "${el.text}"`));

  console.log('\n🔍 Formulaires trouvés :');
  forms.forEach(f => {
    console.log(`  <form id="${f.id}" action="${f.action}">`);
    f.inputs.forEach(i => console.log(`    <${i.tag} type="${i.type}" name="${i.name}" id="${i.id}" placeholder="${i.placeholder}">`));
  });

  console.log('\n🔍 Liens de navigation :');
  navLinks.forEach(l => console.log(`  "${l.text}" → ${l.href}`));

  console.log('\n========================================');
  console.log('Audit terminé. Copie ces résultats pour créer les Page Objects.');
  console.log('========================================\n');

  await browser.close();
})();
