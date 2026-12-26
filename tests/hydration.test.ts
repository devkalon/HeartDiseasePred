import assert from 'node:assert/strict';
import { test } from 'node:test';
import { clearExtensionMarkers } from '../src/lib/extension-markers';

function element(attributes: Record<string, string>) {
  return {
    attributes,
    hasAttribute: (key: string) => Object.hasOwn(attributes, key),
    getAttribute: (key: string) => attributes[key] ?? null,
    getAttributeNames: () => Object.keys(attributes),
    removeAttribute: (key: string) => { delete attributes[key]; },
  };
}

test('removes the extension attributes in the prediction hydration report only', () => {
  const body = element({
    bis_register: 'example',
    '__processed_5bf30f85-aaa0-4ff5-8cd0-90a2ad52fe84__': 'true',
    __processed_other__: 'true', class: 'font-sans', style: 'color:blue',
  });
  const nodes = Array.from({ length: 78 }, () => element({ bis_skin_checked: '1', role: 'group' }));
  const doc = {
    body,
    querySelectorAll(selector: string) {
      assert.equal(selector, 'div[bis_skin_checked="1"]');
      return nodes;
    },
  } as unknown as Document;
  clearExtensionMarkers(doc);
  assert.deepEqual(body.attributes, { __processed_other__: 'true', class: 'font-sans', style: 'color:blue' });
  for (const node of nodes) assert.deepEqual(node.attributes, { role: 'group' });
});

test('leaves ordinary pages alone without scanning the tree', () => {
  const doc = { body: element({ class: 'font-sans' }), querySelectorAll: () => assert.fail() };
  clearExtensionMarkers(doc as unknown as Document);
  clearExtensionMarkers({ body: null } as unknown as Document);
});
