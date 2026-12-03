/* Werkt ook wanneer contact.html rechtstreeks vanaf de computer wordt geopend.
   De bezoeker verzendt de e-mail zelf vanuit het eigen mailprogramma.
   Er worden geen gegevens opgeslagen of naar een formulierdienst gestuurd. */
(() => {
  'use strict';

  const recipient = 'milo.clerinx@leerling.viio.be';
  const form = document.getElementById('contact-form');
  if (!form) return;

  const fields = ['naam', 'email', 'onderwerp', 'bericht'].map(id => document.getElementById(id));
  const summary = document.getElementById('validation-summary');
  const draftPanel = document.getElementById('mail-draft');
  const mailStatus = document.getElementById('mail-status');
  const draftText = document.getElementById('draft-text');
  const openAgain = document.getElementById('open-mail-again');
  const copyStatus = document.getElementById('copy-status');
  let submitted = false;

  // Zonder JavaScript blijft de ingebouwde HTML-validatie beschikbaar.
  form.noValidate = true;

  function validateField(field) {
    let message = '';
    if (!field.value.trim()) message = field.id === 'onderwerp' ? 'Kies een onderwerp.' : 'Dit veld is verplicht.';
    else if (field.type === 'email' && field.validity.typeMismatch) message = 'Vul een geldig e-mailadres in.';
    else if (field.validity.tooLong || (field.maxLength > 0 && field.value.length > field.maxLength)) message = 'Je tekst is te lang. Maak deze iets korter.';

    const error = document.getElementById(field.id + '-error');
    error.textContent = message;
    error.hidden = !message;
    if (message) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !message;
  }

  for (const field of fields) {
    field.addEventListener('input', () => {
      // Een oud concept mag niet als actueel bericht zichtbaar blijven na een wijziging.
      draftPanel.hidden = true;
      if (submitted) {
        validateField(field);
        if (fields.every(item => !item.hasAttribute('aria-invalid'))) summary.hidden = true;
      }
    });
  }

  form.addEventListener('submit', event => {
    event.preventDefault();
    submitted = true;
    draftPanel.hidden = true;
    const results = fields.map(validateField);
    const firstInvalid = results.indexOf(false);
    if (firstInvalid !== -1) {
      summary.textContent = 'Controleer de gemarkeerde velden.';
      summary.hidden = false;
      fields[firstInvalid].focus();
      return;
    }

    summary.hidden = true;
    const values = Object.fromEntries(fields.map(field => [field.id, field.value.trim()]));
    // De onderwerpregel blijft één regel; gebruikersinvoer wordt volledig gecodeerd.
    const subject = 'Nacht van Zonnepit — ' + values.onderwerp.replace(/[\r\n]+/g, ' ');
    const body = [
      'Naam: ' + values.naam,
      'E-mailadres: ' + values.email,
      '',
      values.bericht
    ].join('\r\n');
    const mailto = 'mailto:' + recipient + '?subject=' + encodeURIComponent(subject) + '&body=' + encodeURIComponent(body);

    draftText.value = 'Aan: ' + recipient + '\nOnderwerp: ' + subject + '\n\n' + body;
    openAgain.href = mailto;
    copyStatus.textContent = '';
    draftPanel.hidden = false;
    mailStatus.textContent = 'Je e-mail staat klaar. Je mailprogramma wordt geopend. Klik daar zelf op Verzenden; je bericht is nog niet verstuurd.';

    try {
      window.location.href = mailto;
    } catch {
      mailStatus.textContent = 'Je e-mail staat klaar, maar je mailprogramma kon niet worden geopend. Open het zelf of kopieer je bericht hieronder.';
      document.querySelector('.contact-fallback').open = true;
    }
  });

  document.getElementById('copy-draft').addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(draftText.value);
      copyStatus.textContent = 'Je bericht is gekopieerd. Plak het in een nieuwe e-mail.';
    } catch {
      draftText.focus();
      draftText.select();
      copyStatus.textContent = 'Je bericht is geselecteerd. Kopieer het met Ctrl+C of houd de tekst ingedrukt op je telefoon.';
    }
  });
})();
