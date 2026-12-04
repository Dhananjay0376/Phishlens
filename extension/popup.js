document.addEventListener('DOMContentLoaded', () => {
  const urlBox = document.getElementById('activeUrl');
  const verdictText = document.getElementById('verdictText');
  const scoreText = document.getElementById('scoreText');
  const signalsList = document.getElementById('signalsList');
  const rescanBtn = document.getElementById('rescanBtn');

  function scanTab(force = false) {
    chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
      if (!tabs || tabs.length === 0) return;
      const currentUrl = tabs[0].url;
      urlBox.textContent = currentUrl;

      chrome.runtime.sendMessage({ action: 'scanCurrentUrl', url: currentUrl, tabId: tabs[0].id, force }, (response) => {
        if (response && response.success) {
          const { verdict, final_score, triggered_signals } = response.data;
          verdictText.textContent = verdict;
          verdictText.className = `verdict ${verdict}`;
          scoreText.textContent = `${Math.round(final_score * 100)}%`;

          signalsList.innerHTML = '';
          if (triggered_signals && triggered_signals.length > 0) {
            triggered_signals.slice(0, 3).forEach((sig) => {
              const item = document.createElement('div');
              item.className = 'signal-item';
              item.textContent = `• ${sig}`;
              signalsList.appendChild(item);
            });
          } else {
            signalsList.innerHTML = '<div style="color: #10B981;">✓ No high-risk threats detected</div>';
          }
        } else {
          verdictText.textContent = 'OFFLINE';
          verdictText.className = 'verdict';
          scoreText.textContent = 'N/A';
          signalsList.innerHTML = '<div style="color: #9CA3AF;">Start backend server at localhost:8000</div>';
        }
      });
    });
  }

  rescanBtn.addEventListener('click', () => scanTab(true));
  scanTab(false);
});
