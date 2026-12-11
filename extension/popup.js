document.getElementById('open-demo-btn').addEventListener('click', () => {
  chrome.tabs.create({ url: 'http://localhost:5173' });
});

document.getElementById('scan-tab-btn').addEventListener('click', () => {
  chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
    if (tabs[0]?.id) {
      chrome.tabs.sendMessage(tabs[0].id, { type: 'EXECUTE_DOM_SCAN' }, (res) => {
        if (res && res.elements) {
          const resultsBox = document.getElementById('results-box');
          const title = document.getElementById('scan-title');
          const count = document.getElementById('scan-count');
          const list = document.getElementById('elements-list');

          resultsBox.style.display = 'block';
          title.textContent = res.title || 'Page DOM';
          count.textContent = `Found ${res.elements.length} accessible elements.`;

          list.innerHTML = '';
          res.elements.forEach(el => {
            const item = document.createElement('div');
            item.style.padding = '4px 0';
            item.style.borderBottom = '1px solid #182235';
            item.style.cursor = 'pointer';
            item.innerHTML = `<span style="color:#4F8CFF;">[${el.tag}]</span> ${el.text}`;
            item.addEventListener('click', () => {
              chrome.tabs.sendMessage(tabs[0].id, { type: 'HIGHLIGHT_ELEMENT', id: el.id });
            });
            list.appendChild(item);
          });
        }
      });
    }
  });
});
