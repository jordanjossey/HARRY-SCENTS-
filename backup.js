
const BACKUP_FORMAT = 'harry-scents-backup';
const BACKUP_VERSION = 1;

export function initBackup({ getState, onRestore }) {
  const settingsModal = document.querySelector('#settingsModal');

  if (!settingsModal) {
    console.error('Settings modal could not be found.');
    return;
  }

  const settingsFootnote = settingsModal.querySelector('.settings-footnote');

  const backupSection = document.createElement('div');
  backupSection.className = 'settings-section backup-section';

  backupSection.innerHTML = `
    <div class="backup-content">
      <span class="settings-label">DATA & BACKUP</span>
      <h3>Protect your collection</h3>
      <p>Save your fragrances, photographs, sales history and appearance preferences in one backup file.</p>

      <div class="backup-actions">
        <button type="button" class="gold-button" id="exportBackup">
          ↓ EXPORT BACKUP
        </button>

        <button type="button" class="cancel-button" id="restoreBackup">
          ↑ RESTORE BACKUP
        </button>
      </div>

      <small class="backup-note" id="backupStatus">
        Your backup stays under your control.
      </small>
    </div>

    <input
      type="file"
      id="backupFileInput"
      accept=".json,application/json"
      hidden
    >
  `;

  settingsFootnote.before(backupSection);

  const exportButton = backupSection.querySelector('#exportBackup');
  const restoreButton = backupSection.querySelector('#restoreBackup');
  const fileInput = backupSection.querySelector('#backupFileInput');
  const status = backupSection.querySelector('#backupStatus');

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.style.color = isError ? '#d97777' : '';
  }

  function createBackup() {
    const state = getState();

    return {
      format: BACKUP_FORMAT,
      version: BACKUP_VERSION,
      app: 'HARRY SCENTS',
      createdAt: new Date().toISOString(),
      data: {
        collection: state.collection,
        sales: state.sales,
        theme: state.theme
      }
    };
  }

  async function exportBackup() {
    exportButton.disabled = true;
    exportButton.textContent = 'PREPARING BACKUP...';

    try {
      const backup = createBackup();
      const json = JSON.stringify(backup, null, 2);

      const file = new File(
        [json],
        `harry-scents-backup-${new Date().toISOString().slice(0, 10)}.json`,
        { type: 'application/json' }
      );

      if (
        navigator.canShare &&
        navigator.canShare({ files: [file] }) &&
        navigator.share
      ) {
        try {
          await navigator.share({
            title: 'HARRY SCENTS Backup',
            text: 'Your HARRY SCENTS collection backup.',
            files: [file]
          });

          showStatus('Backup ready to save or share.');
          return;
        } catch (error) {
          if (error.name === 'AbortError') {
            showStatus('Backup sharing cancelled.');
            return;
          }

          console.warn('File sharing unavailable. Using download instead.', error);
        }
      }

      const blob = new Blob([json], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = file.name;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 30000);

      showStatus('Backup file prepared. Check your downloads.');
    } catch (error) {
      console.error('Backup export failed:', error);
      showStatus('Could not create the backup. Please try again.', true);
    } finally {
      exportButton.disabled = false;
      exportButton.textContent = '↓ EXPORT BACKUP';
    }
  }

  function validateBackup(backup) {
    if (!backup || typeof backup !== 'object' || Array.isArray(backup)) {
      throw new Error('This is not a valid backup file.');
    }

    if (backup.format !== BACKUP_FORMAT) {
      throw new Error('This file is not a HARRY SCENTS backup.');
    }

    if (backup.version !== BACKUP_VERSION) {
      throw new Error('This backup version is not supported.');
    }

    if (!backup.data || typeof backup.data !== 'object') {
      throw new Error('The backup data is missing.');
    }

    const { collection, sales, theme } = backup.data;

    if (!Array.isArray(collection) || !Array.isArray(sales)) {
      throw new Error('The collection or sales data is invalid.');
    }

    if (!['light', 'dark'].includes(theme)) {
      throw new Error('The saved appearance preference is invalid.');
    }

    for (const perfume of collection) {
      if (!perfume || typeof perfume !== 'object' || Array.isArray(perfume)) {
        throw new Error('The backup contains an invalid fragrance record.');
      }

      if (
        typeof perfume.name !== 'string' ||
        !Number.isFinite(Number(perfume.size)) ||
        !Number.isFinite(Number(perfume.price)) ||
        !Number.isFinite(Number(perfume.quantity))
      ) {
        throw new Error('A fragrance record is incomplete or damaged.');
      }

      if (perfume.image != null && typeof perfume.image !== 'string') {
        throw new Error('A fragrance photograph has invalid data.');
      }
    }

    for (const sale of sales) {
      if (!sale || typeof sale !== 'object' || Array.isArray(sale)) {
        throw new Error('The backup contains an invalid sales record.');
      }

      if (
        typeof sale.name !== 'string' ||
        !Number.isFinite(Number(sale.total)) ||
        !Number.isFinite(Number(sale.quantitySold)) ||
        !Number.isFinite(Number(sale.sellingPrice))
      ) {
        throw new Error('A sales record is incomplete or damaged.');
      }

      if (sale.image != null && typeof sale.image !== 'string') {
        throw new Error('A sales photograph has invalid data.');
      }
    }

    return backup;
  }

  async function restoreFile(file) {
    if (!file) return;

    showStatus('Checking backup file...');

    try {
      const text = await file.text();
      const backup = validateBackup(JSON.parse(text));

      const perfumeCount = backup.data.collection.length;
      const salesCount = backup.data.sales.length;

      const confirmed = window.confirm(
        `Restore this HARRY SCENTS backup?\n\n` +
        `Fragrances: ${perfumeCount}\n` +
        `Sales records: ${salesCount}\n` +
        `Appearance: ${backup.data.theme}\n\n` +
        `Your current collection and sales history will be replaced.`
      );

      if (!confirmed) {
        showStatus('Restore cancelled. Your existing data is unchanged.');
        return;
      }

      await onRestore(backup);

      showStatus('Backup restored successfully.');
      alert(
        'HARRY SCENTS has been restored successfully.\n\n' +
        `${perfumeCount} fragrance records and ${salesCount} sales records restored.`
      );
    } catch (error) {
      console.error('Backup restoration failed:', error);
      showStatus(error.message || 'Could not restore this backup.', true);
      alert(
        'Backup restoration failed.\n\n' +
        (error.message || 'Please check the backup file and try again.')
      );
    } finally {
      fileInput.value = '';
    }
  }

  exportButton.addEventListener('click', exportBackup);

  restoreButton.addEventListener('click', () => {
    fileInput.click();
  });

  fileInput.addEventListener('change', () => {
    restoreFile(fileInput.files[0]);
  });
}
