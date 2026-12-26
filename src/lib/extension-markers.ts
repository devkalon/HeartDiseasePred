// The extension adds these attributes to server-rendered markup before React starts.
// Only handle the observed combination, once, without watching later DOM changes.
export function clearExtensionMarkers(doc: Document) {
  const body = doc.body;
  if (!body?.hasAttribute('bis_register')) return;

  const markers = doc.querySelectorAll('div[bis_skin_checked="1"]');
  if (!markers.length) return;

  body.removeAttribute('bis_register');
  for (const name of body.getAttributeNames()) {
    if (/^__processed_[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}__$/i.test(name)
        && body.getAttribute(name) === 'true') {
      body.removeAttribute(name);
    }
  }
  markers.forEach(element => element.removeAttribute('bis_skin_checked'));
}
