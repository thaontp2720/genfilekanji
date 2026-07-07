const jsonInput = document.getElementById('jsonInput');
const exportBtn = document.getElementById('exportBtn');
const statusEl = document.getElementById('status');
const errorBox = document.getElementById('errorBox');

function showError(message) {
  errorBox.textContent = message;
  errorBox.hidden = false;
}

function clearError() {
  errorBox.hidden = true;
  errorBox.textContent = '';
}

exportBtn.addEventListener('click', async () => {
  clearError();
  statusEl.textContent = '';

  let parsed;
  try {
    parsed = JSON.parse(jsonInput.value);
  } catch (err) {
    showError('JSON không hợp lệ: ' + err.message);
    return;
  }

  exportBtn.disabled = true;
  statusEl.textContent = 'Đang tạo PDF...';

  try {
    const res = await fetch('/api/export', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(parsed),
    });

    if (!res.ok) {
      const data = await res.json().catch(() => null);
      if (data && Array.isArray(data.errors)) {
        showError(data.errors.map((e) => e.message).join('\n'));
      } else {
        showError('Xuất PDF thất bại (HTTP ' + res.status + ').');
      }
      return;
    }

    const blob = await res.blob();
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'luyenviet.pdf';
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    statusEl.textContent = 'Đã xuất PDF thành công.';
  } catch (err) {
    showError('Lỗi kết nối tới server: ' + err.message);
  } finally {
    exportBtn.disabled = false;
  }
});
