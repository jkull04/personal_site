// Load the external form only after the reader requests it.
(() => {
  const panel = document.querySelector('.newsletter-invite');
  const frame = panel?.querySelector('iframe');
  if (!frame) return;
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'btn';
  button.textContent = 'Subscribe';
  frame.hidden = true;
  frame.id = 'subscription';
  button.setAttribute('aria-controls', frame.id);
  button.setAttribute('aria-expanded', 'false');
  button.addEventListener('click', () => {
    if (!frame.hasAttribute('src')) frame.src = frame.dataset.src;
    frame.hidden = !frame.hidden;
    button.setAttribute('aria-expanded', String(!frame.hidden));
    button.textContent = frame.hidden ? 'Subscribe' : 'Close form';
  });
  panel.insertBefore(button, frame);
})();
