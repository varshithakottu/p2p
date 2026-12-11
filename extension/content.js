// SignBridge Omni Content Script
(function () {
  console.log('SignBridge Omni Content Script active.');

  // DOM scan function running inside active tab
  function scanPageDOM() {
    const nodes = document.querySelectorAll('h1, h2, h3, p, label, input:not([type="hidden"]), select, button');
    const elements = [];

    nodes.forEach((node, index) => {
      const tagName = node.tagName.toLowerCase();
      let text = (node.innerText || node.textContent || '').trim();
      if (!text && tagName === 'input') {
        text = node.getAttribute('placeholder') || node.getAttribute('name') || 'Input Field';
      }

      if (text && text.length > 2 && text.length < 400) {
        const id = `sb-ext-${index + 1}`;
        node.setAttribute('data-sb-ext-id', id);

        const isSensitive =
          node.type === 'password' ||
          /aadhaar|password|otp|cvv|pin/i.test(`${node.name || ''} ${node.id || ''} ${text}`);

        elements.push({
          id,
          tag: tagName,
          text: text.substring(0, 150),
          sensitive: isSensitive
        });
      }
    });

    return {
      title: document.title,
      url: window.location.href,
      elements: elements.slice(0, 30)
    };
  }

  // Highlight spotlight element
  function highlightElement(id) {
    document.querySelectorAll('.signbridge-spotlight-active').forEach(el => {
      el.classList.remove('signbridge-spotlight-active');
    });

    if (!id) return;
    const target = document.querySelector(`[data-sb-ext-id="${id}"]`);
    if (target) {
      target.classList.add('signbridge-spotlight-active');
      target.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }

  // Listen for messages from popup or background worker
  chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
    if (msg.type === 'EXECUTE_DOM_SCAN') {
      sendResponse(scanPageDOM());
    } else if (msg.type === 'HIGHLIGHT_ELEMENT') {
      highlightElement(msg.id);
      sendResponse({ status: 'ok' });
    }
  });
})();
