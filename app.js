(() => {
    'use strict';

    const KEYS = Object.freeze({ medicines: 'pharmacare_medicines', admin: 'pharmacare_admin', role: 'pharmacare_active_role' });
    const DEFAULT_ADMIN = Object.freeze({ login: 'admin', password: 'SSSS0000' });
    const SEED_MEDICINES = [
        { id: 'seed-para', name: 'Paratsetamol', category: 'Ogʻriq qoldiruvchi', price: 12000, composition: 'Paratsetamol 500 mg', usage: 'Yengil va oʻrtacha ogʻriqni kamaytirish hamda isitmani tushirish uchun qoʻllaniladi.', package: '10 tabletka', availability: 'available', image: '' },
        { id: 'seed-ibuprofen', name: 'Ibuprofen', category: 'Yalligʻlanishga qarshi', price: 18500, composition: 'Ibuprofen 200 mg', usage: 'Ogʻriq va yalligʻlanish alomatlarini yengillashtirish uchun moʻljallangan.', package: '20 tabletka', availability: 'available', image: '' },
        { id: 'seed-vitc', name: 'Vitamin C', category: 'Vitaminlar', price: 22000, composition: 'Askorbin kislotasi 500 mg', usage: 'C vitamini manbai. Organizmning kundalik vitamin ehtiyojini toʻldirishga yordam beradi.', package: '20 tabletka', availability: 'available', image: '' },
        { id: 'seed-loratadin', name: 'Loratadin', category: 'Allergiyaga qarshi', price: 16000, composition: 'Loratadin 10 mg', usage: 'Mavsumiy allergiya alomatlarini kamaytirish uchun qoʻllaniladigan antigistamin vosita.', package: '10 tabletka', availability: 'available', image: '' },
        { id: 'seed-ambroksol', name: 'Ambroksol', category: 'Yoʻtalga qarshi', price: 24000, composition: 'Ambroksol gidroxlorid 30 mg', usage: 'Balgʻamni suyultirish va uning chiqishini yengillashtirishga yordam beradi.', package: '20 tabletka', availability: 'out', image: '' },
        { id: 'seed-omeprazol', name: 'Omeprazol', category: 'Ovqat hazm qilish', price: 28000, composition: 'Omeprazol 20 mg', usage: 'Oshqozon kislotasi bilan bogʻliq holatlarda qoʻllaniladi. Ishlatishdan avval mutaxassis bilan maslahatlashing.', package: '14 kapsula', availability: 'available', image: '' },
        { id: 'seed-nazal', name: 'Dengiz suvi spreyi', category: 'Burun parvarishi', price: 32000, composition: 'Steril izotonik dengiz suvi eritmasi', usage: 'Burun boʻshligʻini namlash va kundalik gigiyenik parvarish uchun.', package: '100 ml', availability: 'available', image: '' },
        { id: 'seed-antiseptik', name: 'Xlorheksidin', category: 'Antiseptiklar', price: 9000, composition: 'Xlorheksidin biglyukonat eritmasi', usage: 'Tashqi qoʻllash uchun antiseptik vosita. Yoʻriqnomaga muvofiq ishlating.', package: '100 ml', availability: 'available', image: '' }
    ];

    const $ = (selector, root = document) => root.querySelector(selector);
    const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));
    const elements = {
        roleScreen: $('#roleScreen'), loginOverlay: $('#loginOverlay'), catalogView: $('#catalogView'), adminView: $('#adminView'),
        userHeader: $('#userHeader'), adminHeader: $('#adminHeader'), floatingCall: $('#floatingCall'),
        chooseAdminBtn: $('#chooseAdminBtn'), chooseUserBtn: $('#chooseUserBtn'), loginBackBtn: $('#loginBackBtn'),
        loginForm: $('#loginForm'), loginName: $('#loginName'), loginPassword: $('#loginPassword'), loginError: $('#loginError'),
        switchRoleBtn: $('#switchRoleBtn'), adminLogoutBtn: $('#adminLogoutBtn'), settingsBtn: $('#settingsBtn'),
        searchInput: $('#searchInput'), filterList: $('#filterList'), medicineGrid: $('#medicineGrid'), medicineCount: $('#medicineCount'), emptyState: $('#emptyState'),
        medicineModal: $('#medicineModal'), medicineDetailContent: $('#medicineDetailContent'),
        medicineFormModal: $('#medicineFormModal'), medicineForm: $('#medicineForm'), medicineId: $('#medicineId'), medicineFormTitle: $('#medicineFormTitle'), medicineFormError: $('#medicineFormError'),
        addMedicineBtn: $('#addMedicineBtn'), settingsModal: $('#settingsModal'), settingsForm: $('#settingsForm'), settingsError: $('#settingsError'),
        inventoryList: $('#inventoryList'), inventoryTotal: $('#inventoryTotal'), adminTotal: $('#adminTotal'), adminAvailable: $('#adminAvailable'), adminOutOfStock: $('#adminOutOfStock'),
        toastRegion: $('#toastRegion')
    };

    let medicines = loadMedicines();
    let adminCredentials = loadAdminCredentials();
    let activeRole = loadRole();
    let activeCategory = 'Barchasi';

    function readStorage(key) {
        try { return window.localStorage.getItem(key); } catch (error) { return null; }
    }

    function writeStorage(key, value) {
        try {
            window.localStorage.setItem(key, value);
            return true;
        } catch (error) {
            showToast('Brauzer xotirasiga saqlab boʻlmadi. Xotira sozlamalarini tekshiring.', 'error');
            return false;
        }
    }

    function loadMedicines() {
        const stored = readStorage(KEYS.medicines);
        if (stored === null) {
            const initial = SEED_MEDICINES.map((item) => ({ ...item }));
            try { window.localStorage.setItem(KEYS.medicines, JSON.stringify(initial)); } catch (error) { /* File URL or browser storage may be restricted. */ }
            return initial;
        }
        try {
            const parsed = JSON.parse(stored);
            if (!Array.isArray(parsed)) throw new TypeError('Invalid medicines data');
            return parsed.filter(isValidMedicine).map(normalizeMedicine);
        } catch (error) {
            const initial = SEED_MEDICINES.map((item) => ({ ...item }));
            writeStorage(KEYS.medicines, JSON.stringify(initial));
            return initial;
        }
    }

    function isValidMedicine(item) {
        return item && typeof item === 'object' && typeof item.name === 'string' && typeof item.category === 'string' && Number.isFinite(Number(item.price));
    }

    function normalizeMedicine(item) {
        return {
            id: String(item.id || createId()), name: String(item.name || ''), category: String(item.category || ''), price: Math.max(0, Number(item.price) || 0),
            composition: String(item.composition || ''), usage: String(item.usage || ''), package: String(item.package || ''),
            availability: item.availability === 'out' ? 'out' : 'available', image: safeImageUrl(item.image || '')
        };
    }

    function loadAdminCredentials() {
        const stored = readStorage(KEYS.admin);
        if (stored === null) {
            writeStorage(KEYS.admin, JSON.stringify(DEFAULT_ADMIN));
            return { ...DEFAULT_ADMIN };
        }
        try {
            const parsed = JSON.parse(stored);
            if (typeof parsed.login !== 'string' || typeof parsed.password !== 'string' || !parsed.login || !parsed.password) throw new TypeError('Invalid admin data');
            return { login: parsed.login, password: parsed.password };
        } catch (error) {
            writeStorage(KEYS.admin, JSON.stringify(DEFAULT_ADMIN));
            return { ...DEFAULT_ADMIN };
        }
    }

    function loadRole() {
        const role = readStorage(KEYS.role);
        return role === 'admin' || role === 'user' ? role : null;
    }

    function saveMedicines() {
        return writeStorage(KEYS.medicines, JSON.stringify(medicines));
    }

    function saveRole(role) {
        activeRole = role;
        if (role) writeStorage(KEYS.role, role);
        else {
            try { window.localStorage.removeItem(KEYS.role); } catch (error) { /* Storage is optional when restricted. */ }
        }
        renderApp();
    }

    function createId() {
        return `medicine-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
    }

    function safeImageUrl(value) {
        const candidate = String(value || '').trim();
        if (!candidate) return '';
        try {
            const parsed = new URL(candidate, window.location.href);
            return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.href : '';
        } catch (error) { return ''; }
    }

    function formatPrice(price) {
        return `${new Intl.NumberFormat('uz-UZ').format(Number(price) || 0)} soʻm`;
    }

    function availabilityLabel(medicine) {
        return medicine.availability === 'out' ? 'Tugagan' : 'Mavjud';
    }

    function renderApp() {
        const isAdmin = activeRole === 'admin';
        const isUser = activeRole === 'user';
        elements.roleScreen.hidden = Boolean(activeRole);
        elements.loginOverlay.hidden = true;
        elements.catalogView.hidden = !isUser;
        elements.adminView.hidden = !isAdmin;
        elements.userHeader.hidden = !isUser;
        elements.adminHeader.hidden = !isAdmin;
        elements.floatingCall.hidden = !isUser;
        if (isUser) renderCatalog();
        if (isAdmin) renderAdmin();
    }

    function renderCatalog() {
        const query = elements.searchInput.value.trim().toLocaleLowerCase('uz');
        const categories = ['Barchasi', ...new Set(medicines.map((item) => item.category).filter(Boolean).sort((a, b) => a.localeCompare(b, 'uz')))];
        if (!categories.includes(activeCategory)) activeCategory = 'Barchasi';
        elements.filterList.replaceChildren();
        categories.forEach((category) => {
            const chip = document.createElement('button');
            chip.type = 'button';
            chip.className = `filter-chip${activeCategory === category ? ' active' : ''}`;
            chip.textContent = category;
            chip.setAttribute('aria-pressed', String(activeCategory === category));
            chip.addEventListener('click', () => { activeCategory = category; renderCatalog(); });
            elements.filterList.append(chip);
        });

        const visible = medicines.filter((medicine) => {
            const matchesCategory = activeCategory === 'Barchasi' || medicine.category === activeCategory;
            const haystack = `${medicine.name} ${medicine.category}`.toLocaleLowerCase('uz');
            return matchesCategory && haystack.includes(query);
        });
        elements.medicineCount.textContent = String(visible.length);
        elements.medicineGrid.replaceChildren();
        visible.forEach((medicine, index) => elements.medicineGrid.append(createMedicineCard(medicine, index)));
        elements.emptyState.hidden = visible.length > 0;
    }

    function createMedicineCard(medicine, index) {
        const card = document.createElement('article');
        card.className = 'medicine-card';
        card.tabIndex = 0;
        card.setAttribute('role', 'button');
        card.setAttribute('aria-label', `${medicine.name}, tafsilotlarni koʻrish`);
        card.style.animationDelay = `${Math.min(index * 55, 385)}ms`;

        const visual = document.createElement('div');
        visual.className = `medicine-visual tone-${index % 6 + 1}`;
        const stock = document.createElement('span');
        stock.className = `card-stock${medicine.availability === 'out' ? ' out' : ''}`;
        stock.textContent = availabilityLabel(medicine);
        visual.append(stock);
        appendMedicineVisual(visual, medicine);

        const info = document.createElement('div');
        info.className = 'medicine-info';
        const category = document.createElement('span');
        category.className = 'medicine-category';
        category.textContent = medicine.category;
        const name = document.createElement('h3');
        name.textContent = medicine.name;
        const description = document.createElement('p');
        description.textContent = medicine.usage || medicine.composition || `${medicine.name} haqida batafsil maʼlumotni koʻring.`;
        const bottom = document.createElement('div');
        bottom.className = 'card-bottom';
        const price = document.createElement('span');
        price.className = 'medicine-price';
        price.innerHTML = `${formatPrice(medicine.price)} <small>narxi</small>`;
        const more = document.createElement('span');
        more.className = 'card-more';
        more.setAttribute('aria-hidden', 'true');
        more.textContent = '→';
        bottom.append(price, more);
        info.append(category, name, description, bottom);
        card.append(visual, info);
        card.addEventListener('click', () => openMedicineDetails(medicine.id));
        card.addEventListener('keydown', (event) => {
            if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); openMedicineDetails(medicine.id); }
        });
        return card;
    }

    function appendMedicineVisual(container, medicine) {
        if (medicine.image) {
            const image = document.createElement('img');
            image.src = medicine.image;
            image.alt = medicine.name;
            image.loading = 'lazy';
            image.addEventListener('error', () => {
                image.remove();
                appendPlaceholder(container);
            }, { once: true });
            container.append(image);
        } else appendPlaceholder(container);
    }

    function appendPlaceholder(container) {
        const placeholder = document.createElement('span');
        placeholder.className = 'product-mark';
        placeholder.setAttribute('aria-hidden', 'true');
        placeholder.textContent = '✚';
        container.append(placeholder);
    }

    function openMedicineDetails(id) {
        if (activeRole !== 'user') return;
        const medicine = medicines.find((item) => item.id === id);
        if (!medicine) return;
        elements.medicineDetailContent.replaceChildren();
        const visual = document.createElement('div');
        visual.className = 'detail-visual';
        appendMedicineVisualForDetail(visual, medicine);
        const stock = document.createElement('span');
        stock.className = `card-stock detail-stock${medicine.availability === 'out' ? ' out' : ''}`;
        stock.textContent = availabilityLabel(medicine);
        visual.append(stock);

        const content = document.createElement('div');
        content.className = 'detail-content';
        const category = document.createElement('span');
        category.className = 'medicine-category';
        category.textContent = medicine.category;
        const title = document.createElement('h2');
        title.id = 'medicineModalTitle';
        title.textContent = medicine.name;
        const description = document.createElement('p');
        description.className = 'detail-description';
        description.textContent = medicine.usage || 'Qoʻllanilishi haqida maʼlumot kiritilmagan.';
        const price = document.createElement('div');
        price.className = 'detail-price';
        price.innerHTML = `${formatPrice(medicine.price)} <small>/ mahsulot</small>`;
        const properties = document.createElement('div');
        properties.className = 'detail-properties';
        [
            ['TARKIBI', medicine.composition || 'Maʼlumot kiritilmagan'],
            ['QADOQ / HAJMI', medicine.package || 'Maʼlumot kiritilmagan'],
            ['KATEGORIYASI', medicine.category],
            ['MAVJUDLIGI', availabilityLabel(medicine)]
        ].forEach(([label, value]) => {
            const property = document.createElement('div');
            property.className = 'detail-property';
            const propertyLabel = document.createElement('span');
            propertyLabel.textContent = label;
            const propertyValue = document.createElement('strong');
            propertyValue.textContent = value;
            property.append(propertyLabel, propertyValue);
            properties.append(property);
        });
        content.append(category, title, description, price, properties);
        elements.medicineDetailContent.append(visual, content);
        showModal(elements.medicineModal);
    }

    function appendMedicineVisualForDetail(container, medicine) {
        if (medicine.image) {
            const image = document.createElement('img');
            image.src = medicine.image;
            image.alt = medicine.name;
            image.addEventListener('error', () => { image.remove(); appendDetailPlaceholder(container); }, { once: true });
            container.append(image);
        } else appendDetailPlaceholder(container);
    }

    function appendDetailPlaceholder(container) {
        const icon = document.createElement('span');
        icon.className = 'detail-product-mark';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '✚';
        container.append(icon);
    }

    function renderAdmin() {
        const availableCount = medicines.filter((item) => item.availability === 'available').length;
        elements.adminTotal.textContent = String(medicines.length);
        elements.adminAvailable.textContent = String(availableCount);
        elements.adminOutOfStock.textContent = String(medicines.length - availableCount);
        elements.inventoryTotal.textContent = `${medicines.length} ta mahsulot`;
        elements.inventoryList.replaceChildren();
        if (medicines.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'inventory-empty';
            empty.textContent = 'Katalog hozircha boʻsh. Yangi dori qoʻshish orqali boshlang.';
            elements.inventoryList.append(empty);
            return;
        }
        medicines.forEach((medicine) => elements.inventoryList.append(createInventoryRow(medicine)));
    }

    function createInventoryRow(medicine) {
        const row = document.createElement('div');
        row.className = 'inventory-row';
        const product = document.createElement('div');
        product.className = 'inventory-product';
        const thumb = document.createElement('span');
        thumb.className = 'inventory-thumb';
        if (medicine.image) {
            const image = document.createElement('img');
            image.src = medicine.image;
            image.alt = '';
            image.addEventListener('error', () => { image.remove(); thumb.textContent = '✚'; }, { once: true });
            thumb.append(image);
        } else thumb.textContent = '✚';
        const titleWrap = document.createElement('div');
        const name = document.createElement('strong');
        name.textContent = medicine.name;
        const category = document.createElement('small');
        category.textContent = medicine.category;
        titleWrap.append(name, category);
        product.append(thumb, titleWrap);

        const packageCell = document.createElement('div');
        packageCell.className = 'inventory-cell';
        const packageLabel = document.createElement('small');
        packageLabel.textContent = 'QADOQ';
        const packageValue = document.createElement('span');
        packageValue.textContent = medicine.package || '—';
        packageCell.append(packageLabel, packageValue);

        const priceCell = document.createElement('div');
        priceCell.className = 'inventory-cell inventory-price';
        const priceLabel = document.createElement('small');
        priceLabel.textContent = 'NARXI';
        const priceValue = document.createElement('span');
        priceValue.textContent = formatPrice(medicine.price);
        priceCell.append(priceLabel, priceValue);

        const stockCell = document.createElement('div');
        stockCell.className = 'inventory-cell';
        const stock = document.createElement('span');
        stock.className = `stock-label${medicine.availability === 'out' ? ' out' : ''}`;
        stock.textContent = availabilityLabel(medicine);
        stockCell.append(stock);

        const actions = document.createElement('div');
        actions.className = 'inventory-actions';
        const edit = document.createElement('button');
        edit.type = 'button';
        edit.className = 'icon-button';
        edit.textContent = '✎';
        edit.setAttribute('aria-label', `${medicine.name} maʼlumotlarini tahrirlash`);
        edit.title = 'Tahrirlash';
        edit.addEventListener('click', () => openMedicineForm(medicine.id));
        const remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'icon-button delete';
        remove.textContent = '⌫';
        remove.setAttribute('aria-label', `${medicine.name} dorisini oʻchirish`);
        remove.title = 'Oʻchirish';
        remove.addEventListener('click', () => deleteMedicine(medicine.id));
        actions.append(edit, remove);
        row.append(product, packageCell, priceCell, stockCell, actions);
        return row;
    }

    function openMedicineForm(id = '') {
        if (activeRole !== 'admin') return;
        const medicine = medicines.find((item) => item.id === id);
        elements.medicineForm.reset();
        elements.medicineId.value = medicine ? medicine.id : '';
        elements.medicineFormTitle.textContent = medicine ? 'Dorini tahrirlash' : "Yangi dori qo'shish";
        elements.medicineFormError.textContent = '';
        const form = elements.medicineForm.elements;
        if (medicine) {
            form.namedItem('name').value = medicine.name;
            form.namedItem('category').value = medicine.category;
            form.namedItem('price').value = String(medicine.price);
            form.namedItem('package').value = medicine.package;
            form.namedItem('composition').value = medicine.composition;
            form.namedItem('usage').value = medicine.usage;
            form.namedItem('availability').value = medicine.availability;
            form.namedItem('image').value = medicine.image;
        }
        showModal(elements.medicineFormModal);
        form.namedItem('name').focus();
    }

    function deleteMedicine(id) {
        if (activeRole !== 'admin') return;
        const medicine = medicines.find((item) => item.id === id);
        if (!medicine || !window.confirm(`“${medicine.name}” dorisini katalogdan oʻchirmoqchimisiz?`)) return;
        const previous = medicines;
        medicines = medicines.filter((item) => item.id !== id);
        if (!saveMedicines()) { medicines = previous; return; }
        renderAdmin();
        showToast('Dori katalogdan oʻchirildi.');
    }

    function showModal(modal) {
        modal.hidden = false;
        document.body.classList.add('modal-open');
        const closeButton = $('[data-close-modal]', modal);
        if (closeButton) closeButton.focus();
    }

    function closeModal(modal) {
        if (!modal || modal.hidden) return;
        modal.hidden = true;
        if ($$('.screen-overlay:not([hidden])').length === 0) document.body.classList.remove('modal-open');
    }

    function showToast(message, type = 'success') {
        if (!elements.toastRegion) return;
        const toast = document.createElement('div');
        toast.className = `toast${type === 'error' ? ' error' : ''}`;
        const icon = document.createElement('span');
        icon.className = 'toast-icon';
        icon.textContent = type === 'error' ? '!' : '✓';
        const text = document.createElement('span');
        text.textContent = message;
        toast.append(icon, text);
        elements.toastRegion.append(toast);
        window.setTimeout(() => {
            toast.classList.add('leaving');
            window.setTimeout(() => toast.remove(), 250);
        }, 3200);
    }

    function clearLoginError() {
        elements.loginError.textContent = '';
        elements.loginName.removeAttribute('aria-invalid');
        elements.loginPassword.removeAttribute('aria-invalid');
    }

    elements.chooseUserBtn.addEventListener('click', () => saveRole('user'));
    elements.chooseAdminBtn.addEventListener('click', () => {
        elements.roleScreen.hidden = true;
        elements.loginOverlay.hidden = false;
        elements.loginName.value = '';
        elements.loginPassword.value = '';
        clearLoginError();
        document.body.classList.add('modal-open');
        elements.loginName.focus();
    });
    elements.loginBackBtn.addEventListener('click', () => {
        elements.loginOverlay.hidden = true;
        elements.roleScreen.hidden = false;
        document.body.classList.remove('modal-open');
        elements.chooseAdminBtn.focus();
    });

    elements.loginForm.addEventListener('submit', (event) => {
        event.preventDefault();
        const login = elements.loginName.value.trim();
        const password = elements.loginPassword.value;
        if (login !== adminCredentials.login || password !== adminCredentials.password) {
            elements.loginError.textContent = 'Login yoki parol notoʻgʻri. Qaytadan urinib koʻring.';
            elements.loginName.setAttribute('aria-invalid', 'true');
            elements.loginPassword.setAttribute('aria-invalid', 'true');
            elements.loginPassword.focus();
            showToast('Notoʻgʻri login yoki parol.', 'error');
            return;
        }
        clearLoginError();
        document.body.classList.remove('modal-open');
        saveRole('admin');
        showToast('Admin paneliga xush kelibsiz.');
    });

    elements.switchRoleBtn.addEventListener('click', () => {
        activeCategory = 'Barchasi';
        elements.searchInput.value = '';
        closeModal(elements.medicineModal);
        saveRole(null);
    });
    elements.adminLogoutBtn.addEventListener('click', () => saveRole(null));
    elements.searchInput.addEventListener('input', renderCatalog);
    elements.addMedicineBtn.addEventListener('click', () => openMedicineForm());
    elements.settingsBtn.addEventListener('click', () => {
        if (activeRole !== 'admin') return;
        elements.settingsForm.reset();
        elements.settingsError.textContent = '';
        $('#newAdminLogin').value = adminCredentials.login;
        showModal(elements.settingsModal);
        $('#currentAdminPassword').focus();
    });

    elements.medicineForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (activeRole !== 'admin') return;
        const formData = new FormData(elements.medicineForm);
        const name = String(formData.get('name') || '').trim();
        const category = String(formData.get('category') || '').trim();
        const price = Number(formData.get('price'));
        const rawImage = String(formData.get('image') || '').trim();
        if (!name || !category || !Number.isFinite(price) || price < 0) {
            elements.medicineFormError.textContent = 'Dori nomi, kategoriya va toʻgʻri narxni kiriting.';
            return;
        }
        if (rawImage && !safeImageUrl(rawImage)) {
            elements.medicineFormError.textContent = 'Rasm manzili http:// yoki https:// bilan boshlanishi kerak.';
            return;
        }
        const id = elements.medicineId.value;
        const medicine = {
            id: id || createId(), name, category, price,
            composition: String(formData.get('composition') || '').trim(), usage: String(formData.get('usage') || '').trim(),
            package: String(formData.get('package') || '').trim(), availability: formData.get('availability') === 'out' ? 'out' : 'available', image: safeImageUrl(rawImage)
        };
        const previous = medicines;
        if (id) medicines = medicines.map((item) => item.id === id ? medicine : item);
        else medicines = [...medicines, medicine];
        if (!saveMedicines()) { medicines = previous; return; }
        renderAdmin();
        closeModal(elements.medicineFormModal);
        showToast(id ? 'Dori maʼlumotlari yangilandi.' : 'Yangi dori qoʻshildi.');
    });

    elements.settingsForm.addEventListener('submit', (event) => {
        event.preventDefault();
        if (activeRole !== 'admin') return;
        const formData = new FormData(elements.settingsForm);
        const currentPassword = String(formData.get('currentPassword') || '');
        const newLogin = String(formData.get('newLogin') || '').trim();
        const newPassword = String(formData.get('newPassword') || '');
        if (currentPassword !== adminCredentials.password) {
            elements.settingsError.textContent = 'Joriy parol notoʻgʻri. Sozlamalarni saqlab boʻlmadi.';
            showToast('Notoʻgʻri parol.', 'error');
            return;
        }
        if (!newLogin || newPassword.length < 8) {
            elements.settingsError.textContent = 'Loginni kiriting va kamida 8 belgili yangi parol tanlang.';
            return;
        }
        const updated = { login: newLogin, password: newPassword };
        if (!writeStorage(KEYS.admin, JSON.stringify(updated))) return;
        adminCredentials = updated;
        elements.settingsError.textContent = '';
        closeModal(elements.settingsModal);
        showToast('Admin sozlamalari saqlandi.');
    });

    $$('[data-close-modal]').forEach((button) => {
        button.addEventListener('click', () => closeModal(button.closest('.screen-overlay')));
    });
    [elements.medicineModal, elements.medicineFormModal, elements.settingsModal].forEach((modal) => {
        modal.addEventListener('click', (event) => {
            if (event.target === modal) closeModal(modal);
        });
    });
    $$('[data-toggle-password]').forEach((button) => {
        button.addEventListener('click', () => {
            const input = document.getElementById(button.dataset.togglePassword);
            if (!input) return;
            const reveal = input.type === 'password';
            input.type = reveal ? 'text' : 'password';
            button.setAttribute('aria-label', reveal ? 'Parolni yashirish' : 'Parolni koʻrsatish');
        });
    });
    document.addEventListener('keydown', (event) => {
        if (event.key !== 'Escape') return;
        const openModal = $$('.screen-overlay:not([hidden])').find((modal) => !modal.classList.contains('role-overlay'));
        if (openModal && openModal !== elements.loginOverlay) closeModal(openModal);
        else if (openModal === elements.loginOverlay) elements.loginBackBtn.click();
    });
    elements.loginName.addEventListener('input', clearLoginError);
    elements.loginPassword.addEventListener('input', clearLoginError);

    const year = $('#currentYear');
    if (year) year.textContent = String(new Date().getFullYear());
    renderApp();
})();
