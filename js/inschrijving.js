/* Bereidt een inschrijvingsmail voor. Het comité bevestigt zelf na ontvangst.
   De bezoeker verzendt de e-mail vanuit het eigen mailprogramma. */
(() => {
  'use strict';
  const recipient = 'milo.clerinx@leerling.viio.be';
  const form = document.getElementById('signup-form');
  if (!form) return;
  const fields = ['ploegnaam', 'naam', 'email', 'aantal', 'opmerkingen'].map(id => document.getElementById(id));
  const summary = document.getElementById('validation-summary');
  const draftPanel = document.getElementById('mail-draft');
  const status = document.getElementById('mail-status');
  const draft = document.getElementById('draft-text');
  const openAgain = document.getElementById('open-mail-again');
  const copyStatus = document.getElementById('copy-status');
  let submitted = false;
  form.noValidate = true;

  function validate(field) {
    let error = '';
    const value = field.value.trim();
    if (field.id === 'aantal' && field.validity.badInput) error = 'Vul een heel aantal personen van minstens 1 in.';
    else if (field.required && !value) error = 'Dit veld is verplicht.';
    else if (field.type === 'email' && value && field.validity.typeMismatch) error = 'Vul een geldig e-mailadres in.';
    else if (field.id === 'aantal' && (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) < 1)) error = 'Vul een heel aantal personen van minstens 1 in.';
    else if (field.maxLength > 0 && value.length > field.maxLength) error = 'Je tekst is te lang. Maak deze iets korter.';
    const message = document.getElementById(field.id + '-error');
    message.textContent = error;
    message.hidden = !error;
    if (error) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !error;
  }

  for (const field of fields) {
    field.addEventListener('input', () => {
      draftPanel.hidden = true;
      if (submitted) {
        validate(field);
        if (fields.every(item => !item.hasAttribute('aria-invalid'))) summary.hidden = true;
      }
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    submitted = true;
    draftPanel.hidden = true;
    const firstInvalid = fields.map(validate).indexOf(false);
    if (firstInvalid !== -1) {
      summary.textContent = 'Controleer de gemarkeerde velden.';
      summary.hidden = false;
      fields[firstInvalid].focus();
      return;
    }
    summary.hidden = true;
    const values = Object.fromEntries(fields.map(field => [field.id, field.value.trim()]));
    const team = values.ploegnaam.replace(/[\r\n]+/g, ' ');
    const subject = 'Ploeginschrijving Nacht van Zonnepit — ' + team;
    const body = [
      'Inschrijving voor zaterdag 12 december 2026', '',
      'Ploegnaam: ' + values.ploegnaam,
      'Contactpersoon: ' + values.naam,
      'E-mailadres: ' + values.email,
      'Aantal personen: ' + Number(values.aantal), '',
      'Opmerkingen:', values.opmerkingen || 'Geen opmerkingen.', '',
      'Graag ontvangen wij een bevestiging van onze inschrijving.'
    ].join('\r\n');
    const mailto = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);
    draft.value = 'Aan: ' + recipient + '\nOnderwerp: ' + subject + '\n\n' + body;
    openAgain.href = mailto;
    copyStatus.textContent = '';
    draftPanel.hidden = false;
    status.textContent = 'Je inschrijvingsmail staat klaar. Verstuur deze zelf in je mailprogramma. Je inschrijving is nog niet verstuurd; het comité bevestigt na ontvangst.';
    try { window.location.href = mailto; }
    catch {
      status.textContent = 'Je inschrijving staat klaar, maar je mailprogramma kon niet worden geopend. Kopieer de gegevens hieronder en verstuur ze zelf per e-mail.';
      document.querySelector('.contact-fallback').open = true;
    }
  });

  document.getElementById('copy-draft').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draft.value);
      copyStatus.textContent = 'Je inschrijving is gekopieerd. Plak deze in een nieuwe e-mail.';
    } catch {
      draft.focus();
      draft.select();
      copyStatus.textContent = 'De tekst is geselecteerd. Kopieer met Ctrl+C of houd de tekst ingedrukt op je telefoon.';
    }
  });
})();
