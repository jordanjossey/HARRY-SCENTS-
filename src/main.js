
import './style.css';
import { initBackup } from './backup.js';

const STORAGE_KEY = 'harry-scents-collection';
const SALES_KEY = 'harry-scents-sales';
const THEME_KEY = 'harry-scents-theme';

function loadStorage(key) {
  try {
    const value = JSON.parse(localStorage.getItem(key) || '[]');
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

let perfumes = loadStorage(STORAGE_KEY);
let sales = loadStorage(SALES_KEY);

document.querySelector('#app').innerHTML = `
<div class="app-shell">
  <aside class="sidebar">
    <div class="brand" title="HARRY SCENTS">
     <div class="brand-mark">
 <img src="${import.meta.env.BASE_URL}harry-scents-logo.png" alt="HARRY SCENTS">
</div>
    </div>

   <nav class="navigation">
  <a class="nav-item active" href="#dashboard" data-tooltip="Dashboard" aria-label="Dashboard">◈</a>
  <a class="nav-item" href="#collection" data-tooltip="My Collection" aria-label="My Collection">▤</a>
  <a class="nav-item" href="#favorites" data-tooltip="Favourites" aria-label="Favourites">♡</a>
  <a class="nav-item" href="#sales" data-tooltip="Sales" aria-label="Sales">₮</a>
</nav>

    <div class="sidebar-bottom">
      <a class="nav-item" href="#settings" data-tooltip="Settings" aria-label="Settings">⚙</a>
    </div>
  </aside>

  <main class="main-content">
    <header class="topbar">
      <div class="breadcrumb">YOUR SPACE <span>/</span> DASHBOARD</div>
      <div class="topbar-right">
        <span class="offline-indicator"><i></i> OFFLINE MODE</span>
        <button class="quick-theme-toggle" id="quickThemeToggle" type="button" aria-label="Switch theme">☾</button>
        <div class="avatar">HS</div>
      </div>
    </header>

    <section class="welcome">
      <div class="welcome-copy">
        <span class="eyebrow">THE ART OF FRAGRANCE</span>
        <h2><em>Your collection.</em></h2>
        <button class="gold-button" id="addPerfume">＋ ADD A FRAGRANCE</button>
      </div>

      <div class="hero-art">
        <div class="hero-circle"></div>
        <div class="hero-line"></div>
        <div class="hero-bottle">
          <div class="bottle-cap"></div>
          <div class="bottle-neck"></div>
          <div class="bottle-body">
            <div class="bottle-label">
              <span>HARRY</span>
              <strong>SCENTS</strong>
              <small>EAU DE COLLECTION</small>
            </div>
          </div>
        </div>
        <span class="hero-caption">A WORLD OF FRAGRANCE</span>
      </div>
    </section>

    <section class="stats-grid">
      <article class="stat-card">
        <span class="stat-icon">◇</span>
        <p>TOTAL BOTTLES</p>
        <h3 id="totalCount">0</h3>
        <span class="stat-note">In your collection</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon">♡</span>
        <p>FRAGRANCES</p>
        <h3 id="fragranceCount">0</h3>
        <span class="stat-note">Distinct perfumes</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon">◉</span>
        <p>QUANTITY</p>
        <h3 id="quantityCount">0</h3>
        <span class="stat-note">Bottles owned</span>
      </article>
      <article class="stat-card">
        <span class="stat-icon">▤</span>
        <p>COLLECTION VALUE</p>
        <h3 id="collectionValue">TZS 0</h3>
        <span class="stat-note">Total purchase value</span>
      </article>
    </section>

    <section class="collection-section" id="collectionSection">
      <div class="section-heading">
        <div>
          <span class="eyebrow" id="collectionEyebrow">YOUR PERSONAL ARCHIVE</span>
          <h2 id="collectionTitle">My Collection</h2>
        </div>
        <button class="text-button" id="viewCollection">VIEW ALL ↗</button>
      </div>

      <div class="collection-toolbar">
        <div class="search-box">
          <span>⌕</span>
          <input id="searchInput" type="search" placeholder="Search your fragrances...">
        </div>
        <span class="result-count" id="resultCount">0 FRAGRANCES</span>
      </div>

      <div class="fragrance-grid" id="fragranceGrid"></div>
    </section>

    <section class="sales-section" id="salesSection" hidden>
      <div class="section-heading sales-heading">
        <div>
          <span class="eyebrow">YOUR TRANSACTION HISTORY</span>
          <h2>Sales</h2>
          <p class="sales-intro">A record of the fragrances that have left your collection.</p>
        </div>
        <button class="clear-sales-button" id="clearSales" type="button">CLEAR SALES</button>
      </div>

      <div class="sales-summary">
        <article class="stat-card">
          <span class="stat-icon">₮</span>
          <p>TOTAL REVENUE</p>
          <h3 id="salesRevenue">TZS 0</h3>
          <span class="stat-note">From recorded sales</span>
        </article>
        <article class="stat-card">
          <span class="stat-icon">▤</span>
          <p>BOTTLES SOLD</p>
          <h3 id="salesBottles">0</h3>
          <span class="stat-note">Total bottles sold</span>
        </article>
        <article class="stat-card">
          <span class="stat-icon">◈</span>
          <p>TRANSACTIONS</p>
          <h3 id="salesTransactions">0</h3>
          <span class="stat-note">Recorded sales</span>
        </article>
      </div>

      <div class="sales-toolbar">
        <span class="result-count" id="salesResultCount">0 SALES</span>
      </div>

      <div class="empty-state" id="salesEmpty">
        <div class="empty-icon">₮</div>
        <h3>No sales recorded yet.</h3>
        <p>When you record a perfume sale, its details will appear here.</p>
      </div>

      <div class="sales-grid" id="salesGrid"></div>
    </section>

    <footer class="main-footer">
      <span>HARRY SCENTS</span>
      <span>CRAFTED FOR THE LOVE OF FRAGRANCE.</span>
    </footer>
  </main>
</div>

<div class="modal-overlay" id="perfumeModal">
  <div class="perfume-modal">
    <div class="modal-heading">
      <div>
        <span class="eyebrow" id="formEyebrow">EXPAND YOUR ARCHIVE</span>
        <h2 id="formTitle">Add a fragrance</h2>
        <p id="formDescription">Enter the essential details of your perfume.</p>
      </div>
      <button class="close-modal" id="closeModal" type="button">×</button>
    </div>

    <form id="perfumeForm">
      <div class="form-grid">
        <label class="form-field full-width">
          Perfume name *
          <input name="name" required placeholder="e.g. Dior Sauvage">
        </label>
        <label class="form-field">
          Bottle size (ml) *
          <input name="size" type="number" min="0.1" step="0.1" required placeholder="100">
        </label>
        <label class="form-field">
          Price per bottle (TZS) *
          <input name="price" type="number" min="0" step="1" required placeholder="150000">
        </label>
        <label class="form-field full-width">
          Quantity (bottles) *
          <input name="quantity" type="number" min="1" step="1" required value="1">
        </label>

        <div class="form-field full-width">
          <span>Perfume photograph (optional)</span>
          <label class="image-upload-box" for="perfumeImage">
            <span class="upload-icon">＋</span>
            <strong>CHOOSE PERFUME PHOTO</strong>
            <small>Choose an image from your device</small>
          </label>
          <input id="perfumeImage" name="image" type="file" accept="image/*" hidden>
          <div class="preview-container" id="previewContainer" hidden>
            <img id="imagePreview" alt="Selected perfume">
            <button type="button" id="removeImage">REMOVE PHOTO ×</button>
          </div>
        </div>
      </div>

      <div class="modal-actions">
        <button type="button" class="cancel-button" id="cancelModal">CANCEL</button>
        <button type="submit" class="gold-button" id="savePerfume">SAVE FRAGRANCE</button>
      </div>
    </form>
  </div>
</div>

<div class="modal-overlay" id="saleModal">
  <section class="sale-modal" role="dialog" aria-modal="true" aria-labelledby="saleTitle">
    <div class="modal-heading">
      <div>
        <span class="eyebrow">UPDATE YOUR RECORDS</span>
        <h2 id="saleTitle">Record a sale</h2>
        <p id="salePerfumeName">Perfume name</p>
      </div>
      <button class="close-modal" id="closeSaleModal" type="button">×</button>
    </div>

    <div class="sale-available">
      <span>AVAILABLE IN COLLECTION</span>
      <strong id="saleAvailable">0 bottles</strong>
    </div>

    <form id="saleForm">
      <label class="form-field" id="saleQuantityField">
        Quantity sold
        <input id="saleQuantity" name="quantity" type="number" min="1" step="1" value="1">
        <small id="saleQuantityHelp">Enter the number of bottles sold.</small>
      </label>

      <label class="form-field">
        Selling price per bottle (TZS) *
        <input id="salePrice" name="price" type="number" min="0" step="1" required placeholder="e.g. 180000">
      </label>

      <div class="sale-total">
        <span>TOTAL SALE</span>
        <strong id="saleTotal">TZS 0</strong>
      </div>

      <div class="modal-actions">
        <button type="button" class="cancel-button" id="cancelSale">CANCEL</button>
        <button type="submit" class="gold-button" id="confirmSale">CONFIRM SALE</button>
      </div>
    </form>
  </section>
</div>

<div class="modal-overlay settings-overlay" id="settingsModal" aria-hidden="true">
  <section class="settings-modal" role="dialog" aria-modal="true" aria-labelledby="settingsTitle">
    <div class="modal-heading">
      <div>
        <span class="eyebrow">PERSONALISE YOUR SPACE</span>
        <h2 id="settingsTitle">Settings</h2>
        <p>Make HARRY SCENTS feel the way you like.</p>
      </div>
      <button class="close-modal" id="closeSettings" type="button" aria-label="Close settings">×</button>
    </div>

    <div class="settings-section">
      <div>
        <span class="settings-label">APPEARANCE</span>
        <h3>Light and dark mode</h3>
        <p>Choose the appearance that feels comfortable for you.</p>
      </div>
      <button class="theme-switch" id="themeToggle" type="button" aria-pressed="false">
        <span class="theme-switch-icon" id="themeSwitchIcon">☀</span>
        <span id="themeSwitchLabel">Light mode</span>
        <span class="theme-switch-state" id="themeSwitchState">ON</span>
      </button>
    </div>
    <p class="settings-footnote">Your appearance preference is saved on this device.</p>
  </section>
</div>
`;

const modal = document.querySelector('#perfumeModal');
const form = document.querySelector('#perfumeForm');
const imageInput = document.querySelector('#perfumeImage');
const preview = document.querySelector('#imagePreview');
const previewContainer = document.querySelector('#previewContainer');
const grid = document.querySelector('#fragranceGrid');
const saleModal = document.querySelector('#saleModal');
const saleForm = document.querySelector('#saleForm');

let selectedImage = '';
let editingPerfumeId = null;
let sellingPerfumeId = null;
let currentView = 'dashboard';

function saveCollection() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(perfumes));
}

function saveSales() {
  localStorage.setItem(SALES_KEY, JSON.stringify(sales));
}

function escapeHTML(value) {
  return String(value ?? '').replace(/[&<>"']/g, character => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[character]);
}

function formatMoney(amount) {
  return 'TZS ' + Number(amount || 0).toLocaleString('en-TZ');
}

function applyTheme(theme) {
  const selectedTheme = theme === 'dark' ? 'dark' : 'light';
  document.documentElement.dataset.theme = selectedTheme;

  try {
    localStorage.setItem(THEME_KEY, selectedTheme);
  } catch (error) {
    console.warn('Could not save theme preference.', error);
  }

  const isDark = selectedTheme === 'dark';
  const quickButton = document.querySelector('#quickThemeToggle');
  const settingsButton = document.querySelector('#themeToggle');

  if (quickButton) {
    quickButton.textContent = isDark ? '☀' : '☾';
    quickButton.setAttribute('aria-label', isDark ? 'Switch to light mode' : 'Switch to dark mode');
    quickButton.title = isDark ? 'Switch to light mode' : 'Switch to dark mode';
  }

  if (settingsButton) settingsButton.setAttribute('aria-pressed', String(isDark));

  document.querySelector('#themeSwitchIcon').textContent = isDark ? '☾' : '☀';
  document.querySelector('#themeSwitchLabel').textContent = isDark ? 'Dark mode' : 'Light mode';
  document.querySelector('#themeSwitchState').textContent = 'ON';
}

function toggleTheme() {
  const currentTheme = document.documentElement.dataset.theme || 'light';
  applyTheme(currentTheme === 'dark' ? 'light' : 'dark');
}

function openSettings() {
  const settingsModal = document.querySelector('#settingsModal');
  settingsModal.classList.add('visible');
  settingsModal.setAttribute('aria-hidden', 'false');
  document.body.style.overflow = 'hidden';
}

function closeSettings() {
  const settingsModal = document.querySelector('#settingsModal');
  settingsModal.classList.remove('visible');
  settingsModal.setAttribute('aria-hidden', 'true');
  document.body.style.overflow = '';
}

applyTheme((() => {
  try {
    return localStorage.getItem(THEME_KEY) || 'light';
  } catch {
    return 'light';
  }
})());

document.querySelector('#quickThemeToggle').addEventListener('click', toggleTheme);
document.querySelector('#themeToggle').addEventListener('click', toggleTheme);
document.querySelector('#closeSettings').addEventListener('click', closeSettings);

document.querySelector('#settingsModal').addEventListener('click', event => {
  if (event.target.id === 'settingsModal') closeSettings();
});

function resetPerfumeForm() {
  form.reset();
  selectedImage = '';
  editingPerfumeId = null;
  imageInput.value = '';
  preview.src = '';
  previewContainer.hidden = true;

  document.querySelector('#formEyebrow').textContent = 'EXPAND YOUR ARCHIVE';
  document.querySelector('#formTitle').textContent = 'Add a fragrance';
  document.querySelector('#formDescription').textContent = 'Enter the essential details of your perfume.';
  document.querySelector('#savePerfume').textContent = 'SAVE FRAGRANCE';
}

function openModal() {
  resetPerfumeForm();
  modal.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function openEditModal(perfume) {
  resetPerfumeForm();
  editingPerfumeId = perfume.id;

  form.elements.name.value = perfume.name || '';
  form.elements.size.value = perfume.size ?? '';
  form.elements.price.value = perfume.price ?? '';
  form.elements.quantity.value = perfume.quantity ?? 1;

  selectedImage = perfume.image || '';

  if (selectedImage) {
    preview.src = selectedImage;
    previewContainer.hidden = false;
  }

  document.querySelector('#formEyebrow').textContent = 'UPDATE YOUR ARCHIVE';
  document.querySelector('#formTitle').textContent = 'Edit fragrance';
  document.querySelector('#formDescription').textContent = 'Update the details of your existing perfume.';
  document.querySelector('#savePerfume').textContent = 'SAVE CHANGES';

  modal.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeModal() {
  modal.classList.remove('visible');
  document.body.style.overflow = '';
}

document.querySelector('#addPerfume').addEventListener('click', openModal);
document.querySelector('#closeModal').addEventListener('click', closeModal);
document.querySelector('#cancelModal').addEventListener('click', closeModal);

modal.addEventListener('click', event => {
  if (event.target === modal) closeModal();
});

function openSaleModal(perfume) {
  sellingPerfumeId = perfume.id;
  saleForm.reset();

  const quantity = Number(perfume.quantity || 0);
  document.querySelector('#salePerfumeName').textContent = perfume.name;
  document.querySelector('#saleAvailable').textContent = `${quantity} bottle${quantity === 1 ? '' : 's'}`;

  const quantityField = document.querySelector('#saleQuantityField');
  const quantityInput = document.querySelector('#saleQuantity');

  if (quantity > 1) {
    quantityField.hidden = false;
    quantityInput.required = true;
    quantityInput.min = '1';
    quantityInput.max = String(quantity);
    quantityInput.value = '1';
    document.querySelector('#saleQuantityHelp').textContent = `You can sell up to ${quantity} bottles.`;
  } else {
    quantityField.hidden = true;
    quantityInput.required = false;
    quantityInput.value = '1';
  }

  updateSaleTotal();
  saleModal.classList.add('visible');
  document.body.style.overflow = 'hidden';
}

function closeSaleModal() {
  saleModal.classList.remove('visible');
  document.body.style.overflow = '';
  sellingPerfumeId = null;
}

function updateSaleTotal() {
  const perfume = perfumes.find(item => String(item.id) === String(sellingPerfumeId));
  if (!perfume) return;

  const available = Number(perfume.quantity || 0);
  const quantity = available > 1
    ? Math.max(1, Number(document.querySelector('#saleQuantity').value) || 1)
    : 1;
  const price = Math.max(0, Number(document.querySelector('#salePrice').value) || 0);

  document.querySelector('#saleTotal').textContent = formatMoney(quantity * price);
}

document.querySelector('#saleQuantity').addEventListener('input', updateSaleTotal);
document.querySelector('#salePrice').addEventListener('input', updateSaleTotal);
document.querySelector('#closeSaleModal').addEventListener('click', closeSaleModal);
document.querySelector('#cancelSale').addEventListener('click', closeSaleModal);

saleModal.addEventListener('click', event => {
  if (event.target === saleModal) closeSaleModal();
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape') {
    closeModal();
    closeSaleModal();
    closeSettings();
    closeAllMenus();
  }
});

function compressImage(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      const image = new Image();

      image.onload = () => {
        const canvas = document.createElement('canvas');
        const maxSize = 900;
        const scale = Math.min(1, maxSize / Math.max(image.width, image.height));

        canvas.width = Math.round(image.width * scale);
        canvas.height = Math.round(image.height * scale);

        const context = canvas.getContext('2d');

        if (!context) {
          reject(new Error('Could not process image.'));
          return;
        }

        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.72));
      };

      image.onerror = reject;
      image.src = reader.result;
    };

    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

imageInput.addEventListener('change', async () => {
  const file = imageInput.files[0];
  if (!file) return;

  if (!file.type.startsWith('image/')) {
    alert('Please select a valid image.');
    imageInput.value = '';
    return;
  }

  try {
    selectedImage = await compressImage(file);
    preview.src = selectedImage;
    previewContainer.hidden = false;
  } catch (error) {
    alert('Could not load this photograph.');
    imageInput.value = '';
    console.error(error);
  }
});

document.querySelector('#removeImage').addEventListener('click', () => {
  selectedImage = '';
  imageInput.value = '';
  preview.src = '';
  previewContainer.hidden = true;
});

function closeAllMenus() {
  document.querySelectorAll('.card-menu').forEach(menu => menu.classList.remove('open'));
  document.querySelectorAll('.card-menu-toggle').forEach(button => {
    button.setAttribute('aria-expanded', 'false');
  });
}

function setView(view) {
  currentView = view;

  const welcome = document.querySelector('.welcome');
  const stats = document.querySelector('.stats-grid');
  const collectionSection = document.querySelector('#collectionSection');
  const salesSection = document.querySelector('#salesSection');
  const breadcrumb = document.querySelector('.breadcrumb');
  const heading = document.querySelector('#collectionTitle');
  const eyebrow = document.querySelector('#collectionEyebrow');
  const viewButton = document.querySelector('#viewCollection');

  welcome.style.display = view === 'dashboard' ? '' : 'none';
  stats.style.display = view === 'dashboard' ? '' : 'none';
  collectionSection.hidden = view === 'sales';
  salesSection.hidden = view !== 'sales';

  viewButton.style.display = view === 'dashboard' ? '' : 'none';

  if (view === 'favorites') {
    heading.textContent = 'My Favourites';
    eyebrow.textContent = 'YOUR MOST LOVED FRAGRANCES';
    breadcrumb.innerHTML = 'YOUR SPACE <span>/</span> FAVOURITES';
  } else if (view === 'collection') {
    heading.textContent = 'My Collection';
    eyebrow.textContent = 'YOUR PERSONAL ARCHIVE';
    breadcrumb.innerHTML = 'YOUR SPACE <span>/</span> MY COLLECTION';
  } else if (view === 'sales') {
    breadcrumb.innerHTML = 'YOUR SPACE <span>/</span> SALES';
  } else {
    heading.textContent = 'My Collection';
    eyebrow.textContent = 'YOUR PERSONAL ARCHIVE';
    breadcrumb.innerHTML = 'YOUR SPACE <span>/</span> DASHBOARD';
  }

  document.querySelectorAll('.nav-item').forEach(link => {
    link.classList.toggle('active', link.getAttribute('href') === `#${view}`);
  });

  renderCollection();
  renderSales();
}

function renderCollection() {
  const search = document.querySelector('#searchInput').value.toLowerCase();

  let filtered = perfumes.filter(perfume =>
    String(perfume.name || '').toLowerCase().includes(search)
  );

  if (currentView === 'favorites') {
    filtered = filtered.filter(perfume => perfume.favorite === true);
  }

  const totalBottles = perfumes.reduce(
    (sum, perfume) => sum + Number(perfume.quantity || 0), 0
  );

  const totalValue = perfumes.reduce(
    (sum, perfume) => sum + Number(perfume.price || 0) * Number(perfume.quantity || 0), 0
  );

  document.querySelector('#totalCount').textContent = totalBottles;
  document.querySelector('#fragranceCount').textContent = perfumes.length;
  document.querySelector('#quantityCount').textContent = totalBottles;
  document.querySelector('#collectionValue').textContent = formatMoney(totalValue);

  document.querySelector('#resultCount').textContent =
    `${filtered.length} FRAGRANCE${filtered.length === 1 ? '' : 'S'}`;

  grid.innerHTML = filtered.map(perfume => `
    <article class="fragrance-card">
      <div class="card-topline">
        <span>${Number(perfume.quantity || 0)} BOTTLE(S)</span>
        <div class="card-actions">
          <button type="button"
            class="favorite-toggle ${perfume.favorite ? 'is-favorite' : ''}"
            data-favorite-id="${escapeHTML(perfume.id)}"
            aria-label="${perfume.favorite ? 'Remove from favourites' : 'Add to favourites'}"
            aria-pressed="${perfume.favorite ? 'true' : 'false'}"
            title="${perfume.favorite ? 'Remove from favourites' : 'Add to favourites'}"
          >${perfume.favorite ? '♥' : '♡'}</button>

          <div class="card-menu-wrapper">
            <button type="button" class="card-menu-toggle"
              aria-label="Fragrance options" aria-expanded="false" title="More options">⋮</button>
            <div class="card-menu">
              <button type="button" class="sell-perfume" data-sell-id="${escapeHTML(perfume.id)}">
                <span>₮</span> Mark as sold
              </button>
              <button type="button" class="edit-perfume" data-edit-id="${escapeHTML(perfume.id)}">
                <span>✎</span> Edit fragrance
              </button>
              <button type="button" class="delete-perfume" data-delete-id="${escapeHTML(perfume.id)}">
                <span>♲</span> Delete fragrance
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="card-bottle">
        ${perfume.image
          ? `<img src="${perfume.image}" alt="${escapeHTML(perfume.name)}">`
          : '<span>◇</span>'}
      </div>

      <h3>${escapeHTML(perfume.name)}</h3>
      <div class="card-details">
        <span>${escapeHTML(perfume.size)} ml</span>
        <span>Qty: ${Number(perfume.quantity || 0)}</span>
      </div>
      <div class="card-price">${formatMoney(perfume.price)} / bottle</div>
      <div class="card-remaining">
        Total: ${formatMoney(Number(perfume.price || 0) * Number(perfume.quantity || 0))}
      </div>
    </article>
  `).join('');
}

function renderSales() {
  const totalRevenue = sales.reduce((sum, sale) => sum + Number(sale.total || 0), 0);
  const totalBottles = sales.reduce((sum, sale) => sum + Number(sale.quantitySold || 0), 0);

  document.querySelector('#salesRevenue').textContent = formatMoney(totalRevenue);
  document.querySelector('#salesBottles').textContent = totalBottles;
  document.querySelector('#salesTransactions').textContent = sales.length;
  document.querySelector('#salesResultCount').textContent =
    `${sales.length} SALE${sales.length === 1 ? '' : 'S'}`;

  document.querySelector('#salesEmpty').style.display = sales.length ? 'none' : 'block';
  document.querySelector('#clearSales').disabled = sales.length === 0;

  const sortedSales = [...sales].sort((a, b) =>
    new Date(b.date).getTime() - new Date(a.date).getTime()
  );

  document.querySelector('#salesGrid').innerHTML = sortedSales.map(sale => `
    <article class="sale-card">
      <div class="sale-card-top">
        <span class="sale-status">SOLD</span>
        <span class="sale-date">${escapeHTML(new Date(sale.date).toLocaleString())}</span>
      </div>

      <div class="sale-card-content">
        <div class="sale-image">
          ${sale.image
            ? `<img src="${sale.image}" alt="${escapeHTML(sale.name)}">`
            : '<span>◇</span>'}
        </div>
        <div class="sale-information">
          <h3>${escapeHTML(sale.name)}</h3>
          <p>${escapeHTML(sale.size)} ml bottle</p>
          <p>Quantity sold: <strong>${Number(sale.quantitySold)}</strong></p>
          <p>Price per bottle: <strong>${formatMoney(sale.sellingPrice)}</strong></p>
        </div>
      </div>

      <div class="sale-card-total">
        <span>TOTAL SALE</span>
        <strong>${formatMoney(sale.total)}</strong>
      </div>
    </article>
  `).join('');
}

grid.addEventListener('click', event => {
  const favoriteButton = event.target.closest('.favorite-toggle');

  if (favoriteButton) {
    const perfume = perfumes.find(item =>
      String(item.id) === String(favoriteButton.dataset.favoriteId)
    );
    if (!perfume) return;

    const previousValue = perfume.favorite;
    perfume.favorite = !perfume.favorite;

    try {
      saveCollection();
      renderCollection();
    } catch (error) {
      perfume.favorite = previousValue;
      alert('Unable to update favourites. Please try again.');
      console.error(error);
    }
    return;
  }

  const toggle = event.target.closest('.card-menu-toggle');

  if (toggle) {
    event.stopPropagation();
    const currentMenu = toggle.nextElementSibling;
    const wasOpen = currentMenu.classList.contains('open');
    closeAllMenus();

    if (!wasOpen) {
      currentMenu.classList.add('open');
      toggle.setAttribute('aria-expanded', 'true');
    }
    return;
  }

  const sellButton = event.target.closest('.sell-perfume');

  if (sellButton) {
    event.stopPropagation();
    const perfume = perfumes.find(item =>
      String(item.id) === String(sellButton.dataset.sellId)
    );
    closeAllMenus();
    if (perfume) openSaleModal(perfume);
    return;
  }

  const editButton = event.target.closest('.edit-perfume');

  if (editButton) {
    event.stopPropagation();
    const perfume = perfumes.find(item =>
      String(item.id) === String(editButton.dataset.editId)
    );
    closeAllMenus();
    if (perfume) openEditModal(perfume);
    return;
  }

  const deleteButton = event.target.closest('.delete-perfume');

  if (deleteButton) {
    event.stopPropagation();
    const perfume = perfumes.find(item =>
      String(item.id) === String(deleteButton.dataset.deleteId)
    );
    if (!perfume) return;

    const confirmed = window.confirm(
      `Are you sure you want to delete "${perfume.name}" from your collection?\n\nThis action cannot be undone.`
    );

    closeAllMenus();
    if (!confirmed) return;

    const previousCollection = perfumes;
    perfumes = perfumes.filter(item => String(item.id) !== String(deleteButton.dataset.deleteId));

    try {
      saveCollection();
      renderCollection();
    } catch (error) {
      perfumes = previousCollection;
      renderCollection();
      alert('Unable to delete this fragrance. Please try again.');
      console.error(error);
    }
  }
});

document.addEventListener('click', event => {
  if (!event.target.closest('.card-menu-wrapper')) closeAllMenus();
});

saleForm.addEventListener('submit', event => {
  event.preventDefault();

  const perfume = perfumes.find(item =>
    String(item.id) === String(sellingPerfumeId)
  );

  if (!perfume) {
    alert('This fragrance could not be found in your collection.');
    closeSaleModal();
    return;
  }

  const available = Number(perfume.quantity || 0);
  const quantity = available > 1
    ? Number(document.querySelector('#saleQuantity').value)
    : 1;
  const price = Number(document.querySelector('#salePrice').value);

  if (
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > available ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    alert('Please check the quantity and selling price.');
    return;
  }

  const previousCollection = perfumes.map(item => ({ ...item }));
  const previousSales = [...sales];

  const sale = {
    id: crypto.randomUUID(),
    perfumeId: perfume.id,
    name: perfume.name,
    size: perfume.size,
    image: perfume.image || '',
    originalPrice: Number(perfume.price || 0),
    quantitySold: quantity,
    sellingPrice: price,
    total: quantity * price,
    date: new Date().toISOString()
  };

  try {
    sales.push(sale);
    perfume.quantity = available - quantity;

    if (perfume.quantity === 0) {
      perfumes = perfumes.filter(item => String(item.id) !== String(perfume.id));
    }

    saveCollection();
    saveSales();

    closeSaleModal();
    renderCollection();
    renderSales();

    alert(`Sale recorded successfully.\n\n${quantity} bottle(s) of ${sale.name}\nTotal: ${formatMoney(sale.total)}`);
  } catch (error) {
    perfumes = previousCollection;
    sales = previousSales;

    try {
      saveCollection();
      saveSales();
    } catch (rollbackError) {
      console.error('Could not restore storage after failed sale.', rollbackError);
    }

    alert('The sale could not be saved. Your collection has been restored. Please try again.');
    console.error(error);
  }
});

form.addEventListener('submit', async event => {
  event.preventDefault();

  const saveButton = document.querySelector('#savePerfume');
  if (!form.reportValidity()) return;

  saveButton.disabled = true;
  saveButton.textContent = editingPerfumeId ? 'SAVING CHANGES...' : 'SAVING...';

  const data = new FormData(form);
  const perfumeDetails = {
    name: String(data.get('name') || '').trim(),
    size: Number(data.get('size')),
    price: Number(data.get('price')),
    quantity: Number(data.get('quantity')),
    image: selectedImage
  };

  if (
    !perfumeDetails.name ||
    !Number.isFinite(perfumeDetails.size) ||
    perfumeDetails.size <= 0 ||
    !Number.isFinite(perfumeDetails.price) ||
    perfumeDetails.price < 0 ||
    !Number.isInteger(perfumeDetails.quantity) ||
    perfumeDetails.quantity < 1
  ) {
    alert('Please check the fragrance details and try again.');
    saveButton.disabled = false;
    saveButton.textContent = editingPerfumeId ? 'SAVE CHANGES' : 'SAVE FRAGRANCE';
    return;
  }

  const previousCollection = perfumes.map(item => ({ ...item }));
  const wasEditing = editingPerfumeId !== null;

  try {
    if (wasEditing) {
      const index = perfumes.findIndex(item =>
        String(item.id) === String(editingPerfumeId)
      );

      if (index === -1) throw new Error('The fragrance could not be found.');

      perfumes[index] = {
        ...perfumes[index],
        ...perfumeDetails
      };
    } else {
      perfumes.push({
        id: crypto.randomUUID(),
        ...perfumeDetails,
        favorite: false
      });
    }

    saveCollection();
    resetPerfumeForm();
    renderCollection();
    closeModal();
  } catch (error) {
    perfumes = previousCollection;
    alert('Unable to save your changes. Storage may be full. Try a smaller photograph.');
    console.error(error);
  } finally {
    saveButton.disabled = false;
    saveButton.textContent = wasEditing ? 'SAVE CHANGES' : 'SAVE FRAGRANCE';
  }
});

document.querySelector('#clearSales').addEventListener('click', () => {
  if (!sales.length) return;

  const confirmed = window.confirm(
    'Clear your entire sales history?\n\nThis will permanently remove all recorded sales. Your perfume collection will not be affected.'
  );

  if (!confirmed) return;

  const previousSales = sales;
  sales = [];

  try {
    saveSales();
    renderSales();
  } catch (error) {
    sales = previousSales;
    alert('Unable to clear sales. Please try again.');
    console.error(error);
  }
});

document.querySelector('#searchInput').addEventListener('input', renderCollection);

document.querySelector('#viewCollection').addEventListener('click', () => {
  setView('collection');
  document.querySelector('#collectionSection').scrollIntoView({ behavior: 'smooth' });
});

document.querySelectorAll('.nav-item').forEach(item => {
  item.addEventListener('click', event => {
    const destination = item.getAttribute('href');

    if (destination === '#settings') {
      event.preventDefault();
      openSettings();
      return;
    }

    if (['#dashboard', '#collection', '#favorites', '#sales'].includes(destination)) {
      event.preventDefault();
      setView(destination.slice(1));
      return;
    }

    if (destination === '#categories' || destination === '#statistics') {
      event.preventDefault();
      alert('This section is coming soon.');
    }
  });
});

renderCollection();
renderSales();

initBackup({
  getState: () => ({
    collection: perfumes,
    sales: sales,
    theme: document.documentElement.dataset.theme || 'light'
  }),

  onRestore: async backup => {
    const previousCollection = localStorage.getItem(STORAGE_KEY);
    const previousSales = localStorage.getItem(SALES_KEY);
    const previousTheme = localStorage.getItem(THEME_KEY);

    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify(backup.data.collection)
      );

      localStorage.setItem(
        SALES_KEY,
        JSON.stringify(backup.data.sales)
      );

      localStorage.setItem(
        THEME_KEY,
        backup.data.theme
      );

      perfumes = backup.data.collection;
      sales = backup.data.sales;

      applyTheme(backup.data.theme);
      renderCollection();
      renderSales();
    } catch (error) {
      if (previousCollection === null) {
        localStorage.removeItem(STORAGE_KEY);
      } else {
        localStorage.setItem(STORAGE_KEY, previousCollection);
      }

      if (previousSales === null) {
        localStorage.removeItem(SALES_KEY);
      } else {
        localStorage.setItem(SALES_KEY, previousSales);
      }

      if (previousTheme === null) {
        localStorage.removeItem(THEME_KEY);
      } else {
        localStorage.setItem(THEME_KEY, previousTheme);
      }

      perfumes = loadStorage(STORAGE_KEY);
      sales = loadStorage(SALES_KEY);

      applyTheme(previousTheme || 'light');
      renderCollection();
      renderSales();

      throw error;
    }
  }
});