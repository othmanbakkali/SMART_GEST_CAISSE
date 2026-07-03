// ========================
// LICENCE & ACTIVATION
// ========================
const TRIAL_LIMIT = 20;
const SALT = "smart_caisse_salt_secret_key_2026";

// Polyfill <dialog> support for older WebView engines (IE11/Windows 7)
function polyfillDialogs() {
  const dialogs = document.querySelectorAll('dialog');
  dialogs.forEach(dialog => {
    if (typeof dialog.showModal === 'function') {
      return; // Natively supported
    }

    dialog.showModal = function() {
      this.setAttribute('open', '');
      this.style.display = 'block';

      let backdrop = document.getElementById(this.id + '_backdrop');
      if (!backdrop) {
        backdrop = document.createElement('div');
        backdrop.id = this.id + '_backdrop';
        backdrop.className = 'dialog-backdrop-fallback';
        backdrop.style.position = 'fixed';
        backdrop.style.top = '0';
        backdrop.style.left = '0';
        backdrop.style.width = '100vw';
        backdrop.style.height = '100vh';
        backdrop.style.backgroundColor = 'rgba(15, 23, 42, 0.75)';
        backdrop.style.zIndex = '9998';
        this.parentNode.insertBefore(backdrop, this);
        
        // Close dialog on backdrop click
        backdrop.addEventListener('click', () => this.close());
      }
      backdrop.style.display = 'block';
      this.style.zIndex = '9999';
    };

    dialog.close = function() {
      this.removeAttribute('open');
      this.style.display = 'none';
      const backdrop = document.getElementById(this.id + '_backdrop');
      if (backdrop) {
        backdrop.style.display = 'none';
      }
      
      const closeEvent = document.createEvent('Event');
      closeEvent.initEvent('close', true, true);
      this.dispatchEvent(closeEvent);
    };

    // Force default positioning for fallback mode
    dialog.style.position = 'fixed';
    dialog.style.top = '50%';
    dialog.style.left = '50%';
    dialog.style.transform = 'translate(-50%, -50%)';
    dialog.style.margin = '0';
    dialog.style.display = 'none';
  });
}

// Run the polyfill immediately
polyfillDialogs();

function pureJsSha256(str) {
  function rotateRight(n, x) {
    return (n >>> x) | (n << (32 - x));
  }
  const k = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];
  let hash = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  
  const words = [];
  const ascii = unescape(encodeURIComponent(str));
  for (let i = 0; i < ascii.length; i++) {
    words[i >> 2] |= ascii.charCodeAt(i) << (24 - (i % 4) * 8);
  }
  
  const byteLength = ascii.length;
  const bitLength = byteLength * 8;
  
  words[byteLength >> 2] |= 0x80 << (24 - (byteLength % 4) * 8);
  while (((words.length + 2) % 16) !== 0) {
    words.push(0);
  }
  words.push(0);
  words.push(bitLength);
  
  for (let i = 0; i < words.length; i += 16) {
    const w = new Array(64);
    for (let t = 0; t < 16; t++) {
      w[t] = words[i + t];
    }
    for (let t = 16; t < 64; t++) {
      const s0 = rotateRight(w[t - 15], 7) ^ rotateRight(w[t - 15], 18) ^ (w[t - 15] >>> 3);
      const s1 = rotateRight(w[t - 2], 17) ^ rotateRight(w[t - 2], 19) ^ (w[t - 2] >>> 10);
      w[t] = (w[t - 16] + s0 + w[t - 7] + s1) | 0;
    }
    
    let a = hash[0], b = hash[1], c = hash[2], d = hash[3], e = hash[4], f = hash[5], g = hash[6], h = hash[7];
    for (let t = 0; t < 64; t++) {
      const S1 = rotateRight(e, 6) ^ rotateRight(e, 11) ^ rotateRight(e, 25);
      const ch = (e & f) ^ (~e & g);
      const temp1 = (h + S1 + ch + k[t] + w[t]) | 0;
      const S0 = rotateRight(a, 2) ^ rotateRight(a, 13) ^ rotateRight(a, 22);
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const temp2 = (S0 + maj) | 0;
      
      h = g;
      g = f;
      f = e;
      e = (d + temp1) | 0;
      d = c;
      c = b;
      b = a;
      a = (temp1 + temp2) | 0;
    }
    
    hash[0] = (hash[0] + a) | 0;
    hash[1] = (hash[1] + b) | 0;
    hash[2] = (hash[2] + c) | 0;
    hash[3] = (hash[3] + d) | 0;
    hash[4] = (hash[4] + e) | 0;
    hash[5] = (hash[5] + f) | 0;
    hash[6] = (hash[6] + g) | 0;
    hash[7] = (hash[7] + h) | 0;
  }
  
  return hash.map(h => {
    const hex = (h >>> 0).toString(16);
    return "00000000".substring(hex.length) + hex;
  }).join("").toUpperCase();
}

async function sha256Hex(message) {
  if (typeof crypto !== 'undefined' && crypto.subtle && crypto.subtle.digest) {
    try {
      const msgBuffer = new TextEncoder().encode(message);
      const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
      const hashArray = Array.from(new Uint8Array(hashBuffer));
      return hashArray.map(b => b.toString(16).padStart(2, '0')).join('').toUpperCase();
    } catch (e) {
      console.warn("crypto.subtle failed, falling back to pure JS SHA-256:", e);
    }
  }
  return pureJsSha256(message);
}

async function computeExpectedKey(hardwareId) {
  const raw = hardwareId.toUpperCase() + SALT;
  const hex = await sha256Hex(raw);
  return `${hex.slice(0,4)}-${hex.slice(4,8)}-${hex.slice(8,12)}-${hex.slice(12,16)}`;
}

// Hardware ID: read MAC from pywebview API (Windows EXE) or use a stored UUID (browser/Android)
let _cachedHardwareId = null;
async function getHardwareId() {
  // Toujours tenter de récupérer l'adresse MAC réelle si pywebview est disponible,
  // pour éviter que le cache de UUID temporaire du premier chargement ne prenne le dessus.
  if (window.pywebview && window.pywebview.api) {
    try {
      const mac = await window.pywebview.api.get_mac_address();
      if (mac && mac !== "00:00:00:00:00:00") {
        _cachedHardwareId = mac;
        return mac;
      }
    } catch(e) {
      console.error("Erreur lecture adresse MAC via API python :", e);
    }
  }

  if (_cachedHardwareId) return _cachedHardwareId;

  // Fallback: use a persistent UUID stored in localStorage (browser / Android APK)
  let stored = localStorage.getItem('smart_device_id');
  if (!stored) {
    // Generate a random UUID v4
    stored = 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => {
      const r = Math.random() * 16 | 0;
      return (c === 'x' ? r : (r & 0x3 | 0x8)).toString(16);
    });
    localStorage.setItem('smart_device_id', stored);
  }
  _cachedHardwareId = stored;
  return stored;
}

// Read saved activation key from disk (pywebview) or localStorage
async function readSavedActivation() {
  if (window.pywebview && window.pywebview.api) {
    try {
      const key = await window.pywebview.api.read_activation();
      if (key) return key;
    } catch(e) {}
  }
  return localStorage.getItem('smart_activation_key') || '';
}

// Save activation key to disk (pywebview) and localStorage
async function saveActivationKey(key) {
  localStorage.setItem('smart_activation_key', key);
  if (window.pywebview && window.pywebview.api) {
    try { await window.pywebview.api.write_activation(key); } catch(e) {}
  }
}

// Total ticket counter (never decremented)
function getTotalTicketCount() {
  return parseInt(localStorage.getItem('smart_total_ticket_count') || '0', 10);
}
function incrementTotalTicketCount() {
  const n = getTotalTicketCount() + 1;
  localStorage.setItem('smart_total_ticket_count', String(n));
  return n;
}

let _licenseValid = false;

async function validateActivationKey(key) {
  if (window.pywebview && window.pywebview.api) {
    try {
      const expected = await window.pywebview.api.get_expected_key();
      if (expected) {
        return key.trim().toUpperCase() === expected.toUpperCase();
      }
    } catch(e) {
      console.error("Failed to validate key via python api:", e);
    }
  }
  const hid = await getHardwareId();
  const expected = await computeExpectedKey(hid);
  return key.trim().toUpperCase() === expected.toUpperCase();
}

async function checkTrialBlock() {
  const count = getTotalTicketCount();
  const hid = await getHardwareId();
  const banner = document.getElementById('trialBanner');
  const lockScreen = document.getElementById('activationLockScreen');
  const lockIdEl = document.getElementById('lockHardwareId');
  const dialogIdEl = document.getElementById('dialogHardwareId');

  // Display hardware ID everywhere
  if (lockIdEl) lockIdEl.textContent = hid;
  if (dialogIdEl) dialogIdEl.textContent = hid;

  if (_licenseValid) {
    if (banner) banner.style.display = 'none';
    if (lockScreen) lockScreen.style.display = 'none';
    return;
  }

  // Show banner in trial mode
  if (banner) {
    banner.style.display = 'flex';
    const bannerText = document.getElementById('trialBannerText');
    if (bannerText) {
      const remaining = Math.max(0, TRIAL_LIMIT - count);
      bannerText.textContent = `Version d'évaluation : ${count} / ${TRIAL_LIMIT} tickets utilisés — ${remaining} restant(s)`;
    }
  }

  // Lock if limit reached
  if (count >= TRIAL_LIMIT) {
    if (lockScreen) lockScreen.style.display = 'flex';
  } else {
    if (lockScreen) lockScreen.style.display = 'none';
  }
}

async function initActivation() {
  const savedKey = await readSavedActivation();
  if (savedKey) {
    const valid = await validateActivationKey(savedKey);
    if (valid) {
      _licenseValid = true;
    }
  }
  await checkTrialBlock();
}

async function attemptActivation(key, errorEl) {
  try {
    const valid = await validateActivationKey(key);
    if (valid) {
      _licenseValid = true;
      await saveActivationKey(key.trim().toUpperCase());
      await checkTrialBlock();
      // Close any open dialog
      const dialog = document.getElementById('activationDialog');
      if (dialog && dialog.open) dialog.close();
      alert('✅ SMART Caisse a été activé avec succès ! Merci.');
      render();
    } else {
      if (errorEl) errorEl.textContent = 'Clé invalide. Vérifiez la clé et réessayez.';
    }
  } catch (err) {
    console.error("Activation error:", err);
    if (errorEl) errorEl.textContent = 'Erreur d\'activation : ' + err.message;
  }
}

// ========================
// END LICENCE BLOCK
// ========================

const currency = new Intl.NumberFormat("fr-MA", {
  style: "currency",
  currency: "MAD",
  currencyDisplay: "narrowSymbol"
});

const defaultProducts = [
  { id: "1001", name: "Cafe noir", category: "Boissons", price: 8, tax: 0.1, stock: 80 },
  { id: "1002", name: "Cafe au lait", category: "Boissons", price: 10, tax: 0.1, stock: 60 },
  { id: "1003", name: "The menthe", category: "Boissons", price: 9, tax: 0.1, stock: 70 },
  { id: "2001", name: "Sandwich poulet", category: "Snack", price: 25, tax: 0.1, stock: 30 },
  { id: "2002", name: "Tacos viande", category: "Snack", price: 38, tax: 0.1, stock: 22 },
  { id: "2003", name: "Pizza mini", category: "Snack", price: 30, tax: 0.1, stock: 18 },
  { id: "3001", name: "Pain complet", category: "Epicerie", price: 4, tax: 0.0, stock: 120 },
  { id: "3002", name: "Lait 1L", category: "Epicerie", price: 8.5, tax: 0.0, stock: 45 },
  { id: "3003", name: "Sucre 1kg", category: "Epicerie", price: 14, tax: 0.0, stock: 40 }
];

const defaultCategories = ["Boissons", "Snack", "Epicerie"];

let products = load("smart_products", defaultProducts);
products.forEach(p => {
  if (p.minStock === undefined) p.minStock = 10;
  if (p.reserved === undefined) p.reserved = 0;
});
let categoryList = load("smart_categories", defaultCategories);

const defaultPrinters = {
  proxyUrl: "http://localhost:8099",
  ticketActive: false,
  ticketIp: "192.168.1.100",
  ticketPort: 9100,
  kitchenPrinters: []
};

let printerSettings = load("smart_printers", defaultPrinters);

if (!printerSettings.kitchenPrinters) {
  printerSettings.kitchenPrinters = [];
  if (printerSettings.kitchenIp) {
    printerSettings.kitchenPrinters.push({
      id: "kp_migrated",
      name: "Imprimante Cuisine 1",
      ip: printerSettings.kitchenIp,
      port: printerSettings.kitchenPort || 9100,
      categories: printerSettings.kitchenCategories || "",
      active: printerSettings.kitchenActive || false
    });
  }
}

function saveProducts() {
  localStorage.setItem("smart_products", JSON.stringify(products));
  syncSaveToDb("products");
}
function saveCategories() {
  localStorage.setItem("smart_categories", JSON.stringify(categoryList));
  syncSaveToDb("categories");
}
function savePrinterSettings() {
  localStorage.setItem("smart_printers", JSON.stringify(printerSettings));
  syncSaveToDb("settings");
}

const fallbackUsers = [
  { username: "admin", password: "admin123", name: "Administrateur", role: "admin" },
  { username: "caisse", password: "1234", name: "Utilisateur caisse", role: "user" }
];
let userAccounts = load("smart_users", fallbackUsers);

function saveUserAccounts() {
  localStorage.setItem("smart_users", JSON.stringify(userAccounts));
  syncSaveToDb("users");
}

const defaultRoles = [
  { code: "admin", name: "Administrateur", isSystem: true },
  { code: "user", name: "Caissier", isSystem: true }
];
let userRoles = load("smart_roles", defaultRoles);

function saveUserRoles() {
  localStorage.setItem("smart_roles", JSON.stringify(userRoles));
  syncSaveToDb("roles");
}

const defaultPermissionsMatrix = {
  admin: {
    editPrice: true,
    applyDiscount: true,
    clearCart: true,
    deleteCartLine: true,
    validateCheckout: true,
    viewReports: true,
    viewReportZ: true,
    accessDashboard: true,
    accessProducts: true,
    accessCategories: true,
    accessPrinters: true
  },
  user: {
    editPrice: false,
    applyDiscount: false,
    clearCart: true,
    deleteCartLine: true,
    validateCheckout: true,
    viewReports: true,
    viewReportZ: false,
    accessDashboard: false,
    accessProducts: false,
    accessCategories: false,
    accessPrinters: false
  }
};
let rolePermissions = load("smart_permissions", defaultPermissionsMatrix);

function saveRolePermissions() {
  localStorage.setItem("smart_permissions", JSON.stringify(rolePermissions));
  syncSaveToDb("permissions");
}

function hasPermission(permissionName) {
  if (!state.user) return false;
  if (state.user.role === "admin") return true;
  return rolePermissions[state.user.role]?.[permissionName] ?? false;
}

const defaultTicketSettings = {
  logo: "",
  header: "SMART CAISSE",
  footer: "Merci de votre visite !",
  message: "A bientôt"
};
let ticketSettings = load("smart_ticket_settings", defaultTicketSettings);

function saveTicketSettings() {
  localStorage.setItem("smart_ticket_settings", JSON.stringify(ticketSettings));
  syncSaveToDb("settings");
}

let currentLang = localStorage.getItem("smart_lang") || "fr";

const translations = {
  fr: {
    title: "SMART Caisse",
    eyebrow_pos: "Caisse tactile",
    admin: "Administration",
    caisse: "Caisse",
    report_x: "Rapport X",
    report_z: "Rapport Z",
    logout: "Sortir",
    search_placeholder: "Rechercher un article ou code-barres",
    scan: "Scan",
    sort_default: "Tri par défaut",
    sort_name_asc: "Nom: A-Z",
    sort_name_desc: "Nom: Z-A",
    sort_price_asc: "Prix: Min-Max",
    sort_price_desc: "Prix: Max-Min",
    cart_title: "Ticket",
    cart_empty: "Aucun article dans le ticket",
    clear_btn: "Vider",
    subtotal: "Sous-total",
    tax: "TVA",
    total: "Total",
    received: "Montant reçu",
    change: "Rendu",
    checkout: "Encaisser",
    receipt: "Ticket",
    qty: "Qté",
    price: "Prix",
    receipt_title: "Ticket de caisse",
    btn_close: "Fermer",
    btn_share: "Partager",
    btn_print: "Imprimer",
    admin_dashboard: "📊 Dashboard",
    admin_products: "📦 Stock & Articles",
    admin_categories: "🏷️ Catégories",
    admin_printers: "🖨️ Imprimantes",
    admin_users: "👥 Utilisateurs & Droits",
    general_config: "Configuration Générale",
    select_language: "Langue de l'application",
    printer_proxy_title: "Proxy d'impression WDLink",
    printer_proxy_label: "Adresse du Proxy WDLink (ex: http://localhost:8099)",
    btn_save_config: "Enregistrer la configuration",
    btn_test_proxy: "Tester Connexion Proxy",
    users_rights_title: "Gestion des Utilisateurs & Droits d'Accès",
    users_rights_desc: "Gérez les comptes utilisateurs de la caisse et leurs permissions.",
    new_user: "Nouvel Utilisateur",
    username_label: "Identifiant",
    password_label: "Mot de passe",
    fullname_label: "Nom complet",
    role_label: "Rôle",
    role_user: "Caissier",
    role_admin: "Administrateur",
    btn_save: "Enregistrer",
    btn_cancel: "Annuler",
    active_users: "Utilisateurs actifs",
    username_col: "Utilisateur",
    role_col: "Rôle",
    permissions_title: "Permissions par Rôle",
    permissions_desc: "Sélectionnez un rôle pour configurer ses permissions. Le rôle Administrateur conserve tous les droits.",
    label_role_to_configure: "Rôle à configurer",
    btn_delete_role: "Supprimer",
    label_create_custom_role: "Nouveau rôle personnalisé",
    placeholder_new_role: "Ex: Manager, Serveur...",
    btn_create: "Créer",
    perm_edit_price: "Autoriser la modification des prix des articles",
    perm_apply_discount: "Autoriser l'application de remises (%) sur les lignes",
    perm_clear_cart: "Autoriser le vidage complet du panier",
    perm_delete_cart_line: "Autoriser la suppression d'un article du panier",
    perm_validate_checkout: "Autoriser l'encaissement et la validation des ventes",
    perm_view_reports: "Autoriser la consultation du Rapport X de fin de service",
    perm_view_report_z: "Autoriser la consultation du Rapport Z de la journée",
    perm_access_dashboard: "Autoriser l'accès au Dashboard (statistiques)",
    perm_access_products: "Autoriser la gestion du stock et des articles",
    perm_access_categories: "Autoriser le paramétrage des catégories",
    perm_access_printers: "Autoriser la configuration des imprimantes",
    btn_save_permissions: "Enregistrer les permissions",
    err_fill_fields: "Veuillez remplir tous les champs correctement.",
    err_user_exists: "Un utilisateur avec cet identifiant existe déjà.",
    success_user_saved: "Utilisateur enregistré avec succès.",
    success_permissions_saved: "Permissions enregistrées.",
    success_config_saved: "Configuration enregistrée.",
    confirm_delete_user: "Êtes-vous sûr de vouloir supprimer cet utilisateur ?",
    action_unauthorized: "Action non autorisée par vos droits d'accès.",
    stock_insufficient: "Stock insuffisant pour {name}. Stock disponible : {stock}",
    checkout_stock_err: "Impossible d'encaisser, certains articles n'ont pas assez de stock :",
    receipt_header: "SMART CAISSE",
    receipt_ticket: "Ticket: #{no}",
    receipt_user: "Utilisateur: {user}",
    receipt_date: "Date: {date}",
    receipt_pay: "Payé: {paid}",
    receipt_change: "Rendu: {change}",
    receipt_subtotal: "Sous-total: {subtotal}",
    receipt_tax: "TVA: {tax}",
    receipt_total: "TOTAL: {total}",
    receipt_kitchen: "BON DE CUISINE",
    receipt_thanks: "Merci de votre visite !",
    receipt_bye: "A bientôt",
    ticket_custom_title: "Mise en page du ticket",
    label_ticket_logo: "Logo du ticket (JPEG/PNG)",
    btn_reset_logo: "Supprimer Logo",
    label_ticket_header: "En-tête du ticket",
    label_ticket_footer: "Pied de page (Remerciement)",
    label_ticket_message: "Message personnalisé",
    filter_start_date: "Date de début",
    filter_end_date: "Date de fin",
    filter_user: "Utilisateur",
    filter_product: "Produit",
    label_report_date: "Date du rapport",
    user_performance: "Rendement par Utilisateur",
    btn_copy: "Copier",
    admin_sessions: "📅 Sessions",
    sessions_management_title: "Historique des Sessions de Caisse",
    sessions_management_desc: "Consultez l'historique des ouvertures et fermetures de caisse, fonds de départ, ventes et écarts de caisse.",
    col_session_id: "ID Session",
    col_session_opened: "Ouverture",
    col_session_closed: "Fermeture",
    col_session_initial: "Fond initial",
    col_session_expected: "Attendu",
    col_session_real: "Réel",
    col_session_discrepancy: "Écart",
    session_locked_title: "Caisse verrouillée",
    session_locked_desc: "Veuillez ouvrir une journée de caisse pour commencer à vendre.",
    btn_open_session: "Ouvrir la journée",
    session_initial_float: "Fond initial :",
    session_expected_sales: "Ventes attendues :",
    session_expected_float: "Fond attendu :",
    label_real_cash: "Espèces comptées en caisse (DH)",
    session_discrepancy: "Écart de caisse :",
    err_only_admin_close: "Seul l'administrateur peut fermer la journée et générer le rapport Z.",
    err_session_not_open: "Aucune session n'est actuellement ouverte.",
    btn_close_session: "Fermer session",
    btn_validate: "Valider",
    btn_history: "Historique",
    history_title: "Historique des tickets",
    col_ticket: "Ticket",
    col_date: "Date & Heure",
    col_total: "Total"
  },
  ar: {
    title: "سمارت كيس",
    eyebrow_pos: "شاشة البيع باللمس",
    admin: "الإدارة",
    caisse: "نقطة البيع",
    report_x: "تقرير X",
    report_z: "تقرير Z",
    logout: "خروج",
    search_placeholder: "ابحث عن منتج أو رمز شريطي...",
    scan: "مسح",
    sort_default: "الترتيب الافتراضي",
    sort_name_asc: "الاسم: أ - ي",
    sort_name_desc: "الاسم: ي - أ",
    sort_price_asc: "السعر: من الأقل للأعلى",
    sort_price_desc: "السعر: من الأعلى للأقل",
    cart_title: "الفاتورة",
    cart_empty: "الفاتورة فارغة",
    clear_btn: "إفراغ",
    subtotal: "المجموع الفرعي",
    tax: "الضريبة",
    total: "المجموع",
    received: "المبلغ المستلم",
    change: "الباقي",
    checkout: "دفع",
    receipt: "تذكرة",
    qty: "الكمية",
    price: "السعر",
    receipt_title: "تذكرة البيع",
    btn_close: "إغلاق",
    btn_share: "مشاركة",
    btn_print: "طباعة",
    admin_dashboard: "📊 لوحة القيادة",
    admin_products: "📦 المخزن والمنتجات",
    admin_categories: "🏷️ الفئات",
    admin_printers: "🖨️ الطابعات",
    admin_users: "👥 المستخدمين والصلاحيات",
    general_config: "الإعدادات العامة",
    select_language: "لغة التطبيق",
    printer_proxy_title: "وكيل الطباعة WDLink",
    printer_proxy_label: "عنوان وكيل الطباعة WDLink (مثال: http://localhost:8099)",
    btn_save_config: "حفظ الإعدادات",
    btn_test_proxy: "اختبار الاتصال بالوكيل",
    users_rights_title: "إدارة المستخدمين وصلاحيات الوصول",
    users_rights_desc: "إدارة حسابات مستخدمي الكاشير وصلاحياتهم.",
    new_user: "مستخدم جديد",
    username_label: "اسم المستخدم",
    password_label: "كلمة المرور",
    fullname_label: "الاسم الكامل",
    role_label: "الدور",
    role_user: "كاشير",
    role_admin: "مدير",
    btn_save: "حفظ",
    btn_cancel: "إلغاء",
    active_users: "المستخدمين النشطين",
    username_col: "المستخدم",
    role_col: "الدور",
    permissions_title: "الصلاحيات حسب الدور",
    permissions_desc: "اختر دورًا لتهيئة صلاحياته. دور المدير يحتفظ بكامل الصلاحيات.",
    label_role_to_configure: "الدور المراد تهيئته",
    btn_delete_role: "حذف",
    label_create_custom_role: "دور مخصص جديد",
    placeholder_new_role: "مثال: مشرف، نادل...",
    btn_create: "إنشاء",
    perm_edit_price: "السماح بتعديل أسعار المنتجات",
    perm_apply_discount: "السماح بتطبيق الخصم (%) على السطور",
    perm_clear_cart: "السماح بإفراغ الفاتورة بالكامل",
    perm_delete_cart_line: "السماح بحذف منتج من الفاتورة",
    perm_validate_checkout: "السماح بالدفع وتأكيد المبيعات",
    perm_view_reports: "السماح بالاطلاع على تقرير X لنهاية الوردية",
    perm_view_report_z: "السماح بالاطلاع على تقرير Z لليوم",
    perm_access_dashboard: "السماح بالوصول إلى لوحة القيادة (الإحصائيات)",
    perm_access_products: "السماح بإدارة المخزون والمنتجات",
    perm_access_categories: "السماح بتهيئة الفئات",
    perm_access_printers: "السماح بتهيئة الطابعات",
    btn_save_permissions: "حفظ الصلاحيات",
    err_fill_fields: "يرجى ملء جميع الحقول بشكل صحيح.",
    err_user_exists: "اسم المستخدم هذا موجود بالفعل.",
    success_user_saved: "تم حفظ المستخدم بنجاح.",
    success_permissions_saved: "تم حفظ الصلاحيات بنجاح.",
    success_config_saved: "تم حفظ الإعدادات بنجاح.",
    confirm_delete_user: "هل أنت متأكد من رغبتك في حذف هذا المستخدم؟",
    action_unauthorized: "الإجراء غير مسموح به بسبب صلاحيات الوصول الخاصة بك.",
    stock_insufficient: "المخزون غير كافٍ لـ {name}. المخزون المتاح: {stock}",
    checkout_stock_err: "يتعذر الدفع، بعض المنتجات لا تتوفر على مخزون كافٍ:",
    receipt_header: "سمارت كيس",
    receipt_ticket: "الفاتورة رقم: #{no}",
    receipt_user: "المستخدم: {user}",
    receipt_date: "التاريخ: {date}",
    receipt_pay: "المدفوع: {paid}",
    receipt_change: "الباقي: {change}",
    receipt_subtotal: "المجموع الفرعي: {subtotal}",
    receipt_tax: "الضريبة: {tax}",
    receipt_total: "المجموع الكلي: {total}",
    receipt_kitchen: "بون المطبخ",
    receipt_thanks: "شكرا لزيارتكم !",
    receipt_bye: "إلى اللقاء",
    ticket_custom_title: "تخصيص شكل التذكرة",
    label_ticket_logo: "شعار التذكرة (JPEG/PNG)",
    btn_reset_logo: "حذف الشعار",
    label_ticket_header: "عنوان التذكرة العلوي",
    label_ticket_footer: "عنوان التذكرة السفلي",
    label_ticket_message: "رسالة مخصصة على التذكرة",
    admin_sessions: "📅 الوردية والجلوس",
    sessions_management_title: "سجل جلسات الصندوق",
    sessions_management_desc: "عرض سجل فترات فتح وإغلاق الصندوق، المبالغ الأولية، المبيعات والفروقات.",
    col_session_id: "معرف الجلسة",
    col_session_opened: "الفتح",
    col_session_closed: "الإغلاق",
    col_session_initial: "المبلغ الأولي",
    col_session_expected: "المتوقع",
    col_session_real: "الفعلي",
    col_session_discrepancy: "الفارق",
    session_locked_title: "الصندوق مغلق",
    session_locked_desc: "يرجى فتح فترة بيع لبدء تسجيل المبيعات.",
    btn_open_session: "فتح اليومية",
    session_initial_float: "المبلغ الأولي:",
    session_expected_sales: "المبيعات المتوقعة:",
    session_expected_float: "المجموع المتوقع:",
    label_real_cash: "المبلغ الفعلي في الصندوق (درهم)",
    session_discrepancy: "فارق الصندوق:",
    err_only_admin_close: "يسمح فقط للمسؤول بإغلاق اليومية وطباعة تقرير Z.",
    err_session_not_open: "لا توجد جلسة مفتوحة حالياً.",
    btn_close_session: "إغلاق اليومية",
    btn_validate: "تأكيد",
    btn_history: "السجل",
    history_title: "سجل الفواتير",
    col_ticket: "الفاتورة",
    col_date: "التاريخ والوقت",
    col_total: "المجموع"
  }
};

function tr(key, replacements = {}) {
  let val = translations[currentLang]?.[key] || translations["fr"]?.[key] || key;
  Object.entries(replacements).forEach(([k, v]) => {
    val = val.replace(`{${k}}`, v);
  });
  return val;
}

function updateLanguageUI() {
  document.documentElement.dir = currentLang === "ar" ? "rtl" : "ltr";
  document.documentElement.lang = currentLang;
  
  document.querySelectorAll("[data-tr]").forEach(el => {
    const key = el.getAttribute("data-tr");
    el.textContent = tr(key);
  });
  
  document.querySelectorAll("[data-tr-placeholder]").forEach(el => {
    const key = el.getAttribute("data-tr-placeholder");
    el.setAttribute("placeholder", tr(key));
  });
  
  const langSelect = document.getElementById("appLanguage");
  if (langSelect) langSelect.value = currentLang;
  
  render();
}

const state = {
  category: "Tous",
  query: "",
  cart: load("smart_cart", []),
  sales: load("smart_sales", []),
  ticketNo: Number(localStorage.getItem("smart_ticket_no") || "1"),
  user: null,
  session: load("smart_current_session", null),
  sessions: load("smart_sessions", []),
  view: "pos",
  adminTab: "dashboard",
  numpadMode: "qty",
  numpadBuffer: "",
  selectedCartLineId: null,
  canal: "Sur place",
  paymentMode: "Espèces",
  stockMovements: load("smart_stock_movements", []),
  backups: load("smart_backups", []),
  backupAudit: load("smart_backup_audit", [])
};

const els = {
  loginScreen: document.querySelector("#loginScreen"),
  loginForm: document.querySelector("#loginForm"),
  usernameInput: document.querySelector("#usernameInput"),
  passwordInput: document.querySelector("#passwordInput"),
  loginError: document.querySelector("#loginError"),
  currentUser: document.querySelector("#currentUser"),
  reportXBtn: document.querySelector("#reportXBtn"),
  reportZBtn: document.querySelector("#reportZBtn"),
  reportDialog: document.querySelector("#reportDialog"),
  reportTitle: document.querySelector("#reportTitle"),
  reportText: document.querySelector("#reportText"),
  categoryTabs: document.querySelector("#categoryTabs"),
  productGrid: document.querySelector("#productGrid"),
  cartItems: document.querySelector("#cartItems"),
  subtotal: document.querySelector("#subtotal"),
  tax: document.querySelector("#tax"),
  total: document.querySelector("#total"),
  paidInput: document.querySelector("#paidInput"),
  change: document.querySelector("#change"),
  ticketNumber: document.querySelector("#ticketNumber"),
  receiptDialog: document.querySelector("#receiptDialog"),
  receiptText: document.querySelector("#receiptText"),
  
  // New Admin elements
  toggleAdminBtn: document.querySelector("#toggleAdminBtn"),
  posShell: document.querySelector("#posShell"),
  adminShell: document.querySelector("#adminShell"),
  productDialog: document.querySelector("#productDialog"),
  productForm: document.querySelector("#productForm"),
  receiptPrintBtn: document.querySelector("#receiptPrintBtn"),
  adminTabUsers: document.querySelector("#adminTabUsers"),
  adminSecUsers: document.querySelector("#adminSecUsers"),
  posSortSelect: document.querySelector("#posSortSelect")
};

let currentReceiptSale = null;

function load(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function loadSession(key, fallback) {
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}

function save() {
  localStorage.setItem("smart_cart", JSON.stringify(state.cart));
  localStorage.setItem("smart_sales", JSON.stringify(state.sales));
  localStorage.setItem("smart_ticket_no", String(state.ticketNo));
  localStorage.setItem("smart_current_session", JSON.stringify(state.session));
  localStorage.setItem("smart_sessions", JSON.stringify(state.sessions));
}

function money(value) {
  return currency.format(value).replace("MAD", "DH");
}

function categories() {
  return ["Tous", ...categoryList];
}

function filteredProducts() {
  const query = state.query.trim().toLowerCase();
  let result = products.filter(product => {
    const byCategory = state.category === "Tous" || product.category === state.category;
    const bySearch = !query || product.name.toLowerCase().includes(query) || product.id.includes(query);
    return byCategory && bySearch;
  });
  
  const sortSelect = document.getElementById("posSortSelect");
  const sortVal = sortSelect ? sortSelect.value : "default";
  
  if (sortVal === "name_asc") {
    result.sort((a, b) => a.name.localeCompare(b.name, currentLang === "ar" ? "ar" : "fr"));
  } else if (sortVal === "name_desc") {
    result.sort((a, b) => b.name.localeCompare(a.name, currentLang === "ar" ? "ar" : "fr"));
  } else if (sortVal === "price_asc") {
    result.sort((a, b) => a.price - b.price);
  } else if (sortVal === "price_desc") {
    result.sort((a, b) => b.price - a.price);
  }
  
  return result;
}

function totals() {
  return state.cart.reduce((acc, line) => {
    const product = products.find(item => item.id === line.id);
    if (!product) return acc;
    const unitPrice = line.price !== undefined ? line.price : product.price;
    const discount = line.discount || 0;
    const net = unitPrice * line.qty * (1 - discount / 100);
    acc.subtotal += net;
    acc.tax += net * product.tax;
    return acc;
  }, { subtotal: 0, tax: 0 });
}

function todayKey(date = new Date()) {
  return date.toISOString().slice(0, 10);
}

function sameDay(isoDate, day = todayKey()) {
  return String(isoDate || "").slice(0, 10) === day;
}

function addProduct(id) {
  if (!state.session) {
    alert(tr("err_session_not_open"));
    return;
  }
  const p = products.find(item => item.id === id);
  if (!p) return;
  const found = state.cart.find(line => line.id === id);
  const currentQty = found ? found.qty : 0;
  if (p.stock <= currentQty) {
    alert(tr("stock_insufficient", { name: p.name, stock: p.stock }));
    return;
  }
  if (found) {
    found.qty += 1;
  } else {
    state.cart.push({ id, qty: 1, price: p.price, discount: 0 });
  }
  state.selectedCartLineId = id;
  state.numpadBuffer = "";
  save();
  render();
}

function updateQty(id, delta) {
  if (!state.session) {
    alert(tr("err_session_not_open"));
    return;
  }
  const line = state.cart.find(item => item.id === id);
  if (!line) return;
  
  if (delta < 0 && line.qty === 1) {
    if (!hasPermission("deleteCartLine")) {
      alert(tr("action_unauthorized"));
      return;
    }
  }
  
  if (delta > 0) {
    const p = products.find(item => item.id === id);
    if (p && p.stock <= line.qty) {
      alert(tr("stock_insufficient", { name: p.name, stock: p.stock }));
      return;
    }
  }
  line.qty += delta;
  
  if (line.price === undefined) {
    const p = products.find(item => item.id === id);
    line.price = p ? p.price : 0;
  }
  if (line.discount === undefined) {
    line.discount = 0;
  }
  
  state.selectedCartLineId = id;
  state.numpadBuffer = "";
  
  state.cart = state.cart.filter(item => item.qty > 0);
  
  if (!state.cart.some(item => item.id === state.selectedCartLineId)) {
    state.selectedCartLineId = state.cart[0]?.id || null;
  }
  
  save();
  render();
}

function renderTabs() {
  els.categoryTabs.innerHTML = "";
  categories().forEach(category => {
    const button = document.createElement("button");
    button.className = "tab";
    button.type = "button";
    button.textContent = category;
    button.setAttribute("aria-selected", String(category === state.category));
    button.addEventListener("click", () => {
      state.category = category;
      render();
    });
    els.categoryTabs.appendChild(button);
  });
}

function renderProducts() {
  els.productGrid.innerHTML = "";
  filteredProducts().forEach(product => {
    const button = document.createElement("button");
    button.className = "product";
    button.type = "button";
    
    const imageHtml = product.image 
      ? `<div class="product-img-wrapper"><img src="${product.image}" class="product-img" alt="${product.name}"></div>`
      : `<div class="product-img-wrapper"><div class="product-img-placeholder">📦</div></div>`;
      
    button.innerHTML = `
      ${imageHtml}
      <div class="product-info">
        <strong>${product.name}</strong>
        <span>${product.category} - Stock ${product.stock}</span>
        <b>${money(product.price)}</b>
      </div>
    `;
    button.addEventListener("click", () => addProduct(product.id));
    els.productGrid.appendChild(button);
  });
}

function renderCart() {
  els.cartItems.innerHTML = "";
  if (!state.cart.length) {
    els.cartItems.innerHTML = `<p class="empty" data-tr="cart_empty">${tr("cart_empty")}</p>`;
    return;
  }
  state.cart.forEach(line => {
    const product = products.find(item => item.id === line.id);
    if (!product) return;
    
    const isSelected = line.id === state.selectedCartLineId;
    const unitPrice = line.price !== undefined ? line.price : product.price;
    const discount = line.discount || 0;
    
    const row = document.createElement("div");
    row.className = `cart-line ${isSelected ? "selected" : ""}`;
    
    let priceHtml = `<strong>${money(unitPrice * line.qty)}</strong>`;
    let unitPriceHtml = `${money(unitPrice)}`;
    
    if (discount > 0) {
      const netTotal = unitPrice * line.qty * (1 - discount / 100);
      priceHtml = `<strong>${money(netTotal)}</strong>`;
      unitPriceHtml = `<span class="cart-line-original-price">${money(unitPrice)}</span> ${money(unitPrice * (1 - discount / 100))} <span class="cart-line-discount">-${discount}%</span>`;
    } else if (unitPrice !== product.price) {
      unitPriceHtml = `<span class="cart-line-original-price">${money(product.price)}</span> ${money(unitPrice)}`;
    }
    
    row.innerHTML = `
      <div>
        <strong>${product.name}</strong>
        <div>${line.qty} x ${unitPriceHtml}</div>
      </div>
      <div class="qty">
        <button type="button" class="minus-btn" aria-label="Diminuer">-</button>
        ${priceHtml}
        <button type="button" class="plus-btn" aria-label="Augmenter">+</button>
      </div>
    `;
    
    row.addEventListener("click", (e) => {
      if (e.target.closest("button")) return;
      state.selectedCartLineId = line.id;
      state.numpadBuffer = "";
      render();
    });
    
    row.querySelector(".minus-btn").addEventListener("click", () => updateQty(line.id, -1));
    row.querySelector(".plus-btn").addEventListener("click", () => updateQty(line.id, 1));
    els.cartItems.appendChild(row);
  });
}

function renderTotals() {
  const sum = totals();
  const total = sum.subtotal + sum.tax;
  const paid = Number(els.paidInput.value || "0");
  els.ticketNumber.textContent = `Vente #${state.ticketNo}`;
  els.subtotal.textContent = money(sum.subtotal);
  els.tax.textContent = money(sum.tax);
  els.total.textContent = money(total);
  els.change.textContent = money(Math.max(0, paid - total));
}
function receiptText(sale = null) {
  const cartLines = sale ? sale.lines : state.cart;
  const subtotalVal = sale ? sale.subtotal : totals().subtotal;
  const taxVal = sale ? sale.tax : totals().tax;
  const totalVal = sale ? sale.total : (subtotalVal + taxVal);
  const userVal = sale ? sale.user : state.user;
  const ticketNoVal = sale ? sale.ticketNo : state.ticketNo;
  const dateVal = sale ? new Date(sale.date) : new Date();
  const paidVal = sale ? (sale.paid || 0) : Number(els.paidInput.value || "0");
  const changeVal = sale ? (sale.change || 0) : Math.max(0, paidVal - totalVal);
  
  const isCancelled = sale && sale.status === "cancelled";
  
  const lines = cartLines.map(line => {
    const product = products.find(item => item.id === line.id);
    const prodName = product ? product.name : `ID: ${line.id}`;
    const unitPrice = line.price !== undefined ? line.price : (product ? product.price : 0);
    const discount = line.discount || 0;
    
    let lineStr = `${line.qty} x ${prodName}  ${money(unitPrice * line.qty)}`;
    if (discount > 0) {
      const netVal = unitPrice * line.qty * (1 - discount / 100);
      lineStr += `\n  - Remise ${discount}%: -${money(unitPrice * line.qty * discount / 100).trim()} (${money(netVal).trim()})`;
    }
    return lineStr;
  });
  
  const textLines = [];
  if (isCancelled) {
    textLines.push("⚠️⚠️⚠️ TICKET ANNULÉ ⚠️⚠️⚠️");
    textLines.push("-----------------------------");
  }
  textLines.push(
    tr("receipt_header"),
    tr("receipt_ticket", { no: ticketNoVal }),
    tr("receipt_user", { user: userVal?.name ?? "-" }),
    tr("receipt_date", { date: dateVal.toLocaleString(currentLang === "ar" ? "ar-MA" : "fr-MA") }),
    `Canal: ${sale ? (sale.canal || "Sur place") : state.canal}`,
    `Paiement: ${sale ? (sale.paymentMode || "Espèces") : state.paymentMode}`,
    "-----------------------------",
    ...lines,
    "-----------------------------",
    `${tr("subtotal")}: ${money(subtotalVal)}`,
    `${tr("tax")}: ${money(taxVal)}`,
    `${tr("total")}: ${money(totalVal)}`,
    `${tr("received")}: ${money(paidVal)}`,
    `${tr("change")}: ${money(changeVal)}`
  );
  return textLines.join("\n");
}

class EscPosBuilder {
  constructor() {
    this.buffer = [];
  }
  addBytes(bytes) {
    this.buffer.push(...bytes);
    return this;
  }
  init() {
    return this.addBytes([0x1B, 0x40]);
  }
  align(type) {
    const val = type === 'center' ? 1 : (type === 'right' ? 2 : 0);
    return this.addBytes([0x1B, 0x61, val]);
  }
  bold(enable) {
    return this.addBytes([0x1B, 0x45, enable ? 1 : 0]);
  }
  size(type) {
    const val = type === 'double' ? 0x11 : 0x00;
    return this.addBytes([0x1D, 0x21, val]);
  }
  text(str) {
    const cleaned = str
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/œ/g, "oe")
      .replace(/Æ/g, "AE")
      .replace(/æ/g, "ae")
      .replace(/ç/g, "c")
      .replace(/Ç/g, "C");
    const bytes = [];
    for (let i = 0; i < cleaned.length; i++) {
      bytes.push(cleaned.charCodeAt(i) & 0xFF);
    }
    return this.addBytes(bytes);
  }
  textLine(str = "") {
    this.text(str);
    return this.addBytes([0x0A]);
  }
  feed(n = 1) {
    return this.addBytes([0x1B, 0x64, n]);
  }
  cut() {
    return this.addBytes([0x1D, 0x56, 0x00]);
  }
  toBase64() {
    const uint8 = new Uint8Array(this.buffer);
    let binary = "";
    const len = uint8.byteLength;
    for (let i = 0; i < len; i++) {
      binary += String.fromCharCode(uint8[i]);
    }
    return btoa(binary);
  }
}

function formatLineCols(left, right, totalWidth = 42) {
  const leftClean = left.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const rightClean = right.normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const spaceCount = totalWidth - leftClean.length - rightClean.length;
  if (spaceCount <= 0) {
    const maxLeftLen = totalWidth - rightClean.length - 1;
    return leftClean.substring(0, maxLeftLen) + " " + rightClean;
  }
  return leftClean + " ".repeat(spaceCount) + rightClean;
}

function generateClientTicketBytes(sale, logoBytes = []) {
  const builder = new EscPosBuilder();
  builder.init();
  
  if (logoBytes && logoBytes.length > 0) {
    builder.align("center");
    builder.addBytes(logoBytes);
    builder.feed(1);
  }
  
  builder.align("center");
  builder.size("double");
  builder.bold(true);
  builder.textLine(ticketSettings.header || tr("receipt_header"));
  builder.size("normal");
  builder.bold(false);
  builder.textLine(tr("receipt"));
  builder.feed(1);
  
  builder.align("left");
  const ticketNoStr = tr("receipt_ticket", { no: sale.ticketNo });
  const dateStr = tr("receipt_date", { date: new Date(sale.date).toLocaleString(currentLang === "ar" ? "ar-MA" : "fr-MA") });
  builder.textLine(formatLineCols(ticketNoStr, dateStr, 42));
  builder.textLine(tr("receipt_user", { user: sale.user?.name || "-" }));
  builder.textLine(`Canal: ${sale.canal || "Sur place"} | Paiement: ${sale.paymentMode || "Espèces"}`);
  builder.textLine("-".repeat(42));
  
  sale.lines.forEach(line => {
    const product = products.find(item => item.id === line.id);
    if (!product) return;
    const unitPrice = line.price !== undefined ? line.price : product.price;
    const discount = line.discount || 0;
    
    const nameStr = `${line.qty} x ${product.name}`;
    const priceStr = money(unitPrice * line.qty).trim();
    builder.textLine(formatLineCols(nameStr, priceStr, 42));
    
    if (discount > 0) {
      const discountAmount = unitPrice * line.qty * (discount / 100);
      const netVal = unitPrice * line.qty - discountAmount;
      builder.textLine(`  - Remise ${discount}%: -${money(discountAmount).trim()} (${money(netVal).trim()})`);
    }
  });
  
  builder.textLine("-".repeat(42));
  builder.align("right");
  builder.textLine(`${tr("subtotal")}: ${money(sale.subtotal).trim()}`);
  builder.textLine(`${tr("tax")}: ${money(sale.tax).trim()}`);
  builder.bold(true);
  builder.size("double");
  builder.textLine(`${tr("total")}: ${money(sale.total).trim()}`);
  builder.size("normal");
  builder.bold(false);
  
  builder.feed(2);
  builder.align("center");
  builder.textLine(ticketSettings.footer || tr("receipt_thanks"));
  builder.textLine(ticketSettings.message || tr("receipt_bye"));
  builder.feed(3);
  builder.cut();
  
  return builder.toBase64();
}

function generateKitchenOrderBytes(sale, filterCategoriesStr) {
  let allowedCategories = [];
  if (filterCategoriesStr) {
    allowedCategories = filterCategoriesStr.split(",")
      .map(c => c.trim().toLowerCase())
      .filter(c => c.length > 0);
  }
  
  const kitchenLines = sale.lines.filter(line => {
    const product = products.find(item => item.id === line.id);
    if (!product) return false;
    if (allowedCategories.length === 0) return true;
    return allowedCategories.includes(product.category.toLowerCase());
  });
  
  if (kitchenLines.length === 0) {
    return null;
  }
  
  const builder = new EscPosBuilder();
  builder.init();
  builder.align("center");
  builder.bold(true);
  builder.size("double");
  builder.textLine("BON DE CUISINE");
  builder.textLine(`TICKET #${sale.ticketNo}`);
  builder.feed(1);
  
  builder.align("left");
  builder.size("normal");
  builder.bold(false);
  const dateStr = new Date(sale.date).toLocaleString("fr-MA");
  builder.textLine(`Date: ${dateStr}`);
  builder.textLine(`Caissier: ${sale.user?.name || "-"}`);
  builder.textLine("=".repeat(42));
  
  builder.size("double");
  builder.bold(true);
  kitchenLines.forEach(line => {
    const product = products.find(item => item.id === line.id);
    if (!product) return;
    builder.textLine(`[ ] ${line.qty} x ${product.name}`);
  });
  
  builder.size("normal");
  builder.bold(false);
  builder.textLine("=".repeat(42));
  builder.feed(4);
  builder.cut();
  
  return builder.toBase64();
}

async function sendToProxyPrinter(proxyUrl, printerIp, printerPort, dataB64) {
  const url = `${proxyUrl}/print`;
  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ip: printerIp,
      port: printerPort,
      data_b64: dataB64
    })
  });
  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(errorData.error || `HTTP ${response.status}`);
  }
  return await response.json();
}

async function printSale(sale, isManual = false) {
  const settings = load("smart_printers", defaultPrinters);

  function triggerNativePrint() {
    document.body.classList.add("printing-receipt");
    window.print();
    document.body.classList.remove("printing-receipt");
  }

  // 1. Impression Cuisine Multi-imprimantes
  const kitchenPrinters = settings.kitchenPrinters || [];
  kitchenPrinters.forEach(kp => {
    if (kp.active && settings.proxyUrl) {
      try {
        const kitchenB64 = generateKitchenOrderBytes(sale, kp.categories);
        if (kitchenB64) {
          sendToProxyPrinter(settings.proxyUrl, kp.ip, kp.port, kitchenB64)
            .catch(err => console.error(`Erreur impression cuisine [${kp.name}] :`, err));
        }
      } catch (err) {
        console.error(`Erreur préparation impression cuisine [${kp.name}] :`, err);
      }
    }
  });

  // 2. Impression Ticket Client
  if (settings.ticketActive && settings.proxyUrl) {
    // Essayer l'impression réseau via le proxy
    getLogoEscPosBytes(ticketSettings.logo, async (logoBytes) => {
      try {
        const ticketB64 = generateClientTicketBytes(sale, logoBytes);
        await sendToProxyPrinter(settings.proxyUrl, settings.ticketIp, settings.ticketPort, ticketB64);
      } catch (err) {
        console.error("Impression réseau ticket échouée, repli sur l'impression native :", err);
        // En cas d'échec du proxy ou de l'imprimante réseau, repli sur l'impression du navigateur
        triggerNativePrint();
      }
    });
  } else {
    // Si l'impression réseau n'est pas active, on n'imprime nativement que si c'est manuel
    if (isManual) {
      triggerNativePrint();
    }
  }
}

function checkout() {
  if (!_licenseValid && getTotalTicketCount() >= TRIAL_LIMIT) {
    checkTrialBlock(); // re-show lock screen
    return;
  }
  if (!state.session) {
    alert(tr("err_session_not_open"));
    return;
  }
  if (!state.user || !state.cart.length) return;
  if (!hasPermission("validateCheckout")) {
    alert(tr("action_unauthorized"));
    return;
  }
  
  let outOfStock = [];
  state.cart.forEach(line => {
    const p = products.find(item => item.id === line.id);
    if (p && p.stock < line.qty) {
      outOfStock.push(`${p.name} (Disponible: ${p.stock})`);
    }
  });
  if (outOfStock.length > 0) {
    alert("Impossible d'encaisser, certains articles n'ont pas assez de stock :\n" + outOfStock.join("\n"));
    return;
  }

  const sum = totals();
  const total = sum.subtotal + sum.tax;
  const paid = Number(els.paidInput.value || "0");
  const change = Math.max(0, paid - total);

  const sale = {
    ticketNo: state.ticketNo,
    date: new Date().toISOString(),
    sessionId: state.session?.id || null,
    user: {
      username: state.user.username,
      name: state.user.name,
      role: state.user.role
    },
    lines: [...state.cart],
    subtotal: sum.subtotal,
    tax: sum.tax,
    total: total,
    paid: paid,
    change: change,
    canal: state.canal || "Sur place",
    paymentMode: state.paymentMode || "Espèces"
  };
  
  state.cart.forEach(line => {
    const p = products.find(item => item.id === line.id);
    if (p) {
      const oldStock = p.stock;
      const newStock = Math.max(0, p.stock - line.qty);
      logStockMovement(p.id, "Vente", line.qty, oldStock, newStock);
      p.stock = newStock;
    }
  });
  
  state.sales.push(sale);
  currentReceiptSale = sale;
  els.receiptText.textContent = receiptText(sale);
  renderHtmlReceipt(sale);
  state.cart = [];
  state.ticketNo += 1;
  els.paidInput.value = "";
  resetSalesModeSelectors();
  save();
  saveProducts();
  
  // Increment trial counter AFTER successful checkout
  if (!_licenseValid) {
    const newCount = incrementTotalTicketCount();
    checkTrialBlock();
    if (newCount >= TRIAL_LIMIT) {
      // Lock immediately — show receipt first then block
      setTimeout(() => checkTrialBlock(), 1500);
    }
  }
  render();
  els.receiptDialog.showModal();

  printSale(sale).catch(err => console.error("Auto print failed:", err));
}

function exportCsv() {
  const rows = [["ticket", "date", "utilisateur", "role", "total"]];
  state.sales.forEach(sale => {
    rows.push([
      sale.ticketNo,
      sale.date,
      sale.user?.name || "",
      sale.user?.role || "",
      sale.total.toFixed(2)
    ]);
  });
  const csv = rows.map(row => row.join(";")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "ventes-smart-caisse.csv";
  link.click();
  URL.revokeObjectURL(url);
}

function login(username, password) {
  const user = userAccounts.find(item => item.username === username && item.password === password);
  if (!user) {
    els.loginError.textContent = "Utilisateur ou mot de passe incorrect";
    return;
  }
  state.user = { username: user.username, name: user.name, role: user.role };
  state.cart = [];
  els.loginError.textContent = "";
  els.passwordInput.value = "";
  save();
  render();
}

function logout() {
  state.user = null;
  state.cart = [];
  save();
  render();
  els.usernameInput.focus();
}

function updateSelectedCartLineValue() {
  if (!state.selectedCartLineId) return;
  const line = state.cart.find(item => item.id === state.selectedCartLineId);
  if (!line) return;
  
  const product = products.find(item => item.id === line.id);
  if (!product) return;
  
  const bufferVal = state.numpadBuffer;
  
  if (state.numpadMode === "qty") {
    let qty = parseFloat(bufferVal);
    if (isNaN(qty)) qty = 0;
    
    if (qty > product.stock) {
      alert(tr("stock_insufficient", { name: product.name, stock: product.stock }));
      state.numpadBuffer = String(line.qty);
      return;
    }
    
    if (qty <= 0) {
      if (!hasPermission("deleteCartLine")) {
        alert(tr("action_unauthorized"));
        state.numpadBuffer = String(line.qty);
        return;
      }
    }
    
    line.qty = qty;
    
    if (line.qty <= 0) {
      state.cart = state.cart.filter(item => item.id !== state.selectedCartLineId);
      state.selectedCartLineId = state.cart[0]?.id || null;
      state.numpadBuffer = "";
    }
  } else if (state.numpadMode === "discount") {
    let disc = parseFloat(bufferVal);
    if (isNaN(disc)) disc = 0;
    disc = Math.max(0, Math.min(100, disc));
    line.discount = disc;
  } else if (state.numpadMode === "price") {
    let price = parseFloat(bufferVal);
    if (isNaN(price)) price = 0;
    line.price = price;
  }
  
  save();
  render();
}

function renderAdminUsers() {
  const tableBody = document.getElementById("adminUsersTable");
  if (!tableBody) return;
  tableBody.innerHTML = "";
  
  userAccounts.forEach(user => {
    const roleObj = userRoles.find(r => r.code === user.role);
    const roleName = roleObj ? (tr("role_" + user.role) || roleObj.name) : user.role;
    
    const row = document.createElement("tr");
    row.innerHTML = `
      <td><strong>${user.name}</strong> <span style="font-size:11px;color:var(--muted)">(${user.username})</span></td>
      <td><span class="badge ${user.role === 'admin' ? 'badge-success' : 'badge-date'}">${roleName}</span></td>
      <td class="text-center">
        <div class="action-buttons">
          <button class="edit-btn" type="button" data-username="${user.username}">Modifier</button>
          <button class="delete-btn" type="button" data-username="${user.username}">Suppr</button>
        </div>
      </td>
    `;
    
    row.querySelector(".edit-btn").addEventListener("click", () => editUserForm(user));
    row.querySelector(".delete-btn").addEventListener("click", () => deleteUserAccount(user.username));
    tableBody.appendChild(row);
  });
}

function editUserForm(user) {
  document.getElementById("userFormTitle").textContent = "Modifier l'utilisateur";
  document.getElementById("userEditMode").value = "true";
  document.getElementById("editUsernameOriginal").value = user.username;
  document.getElementById("newUsername").value = user.username;
  document.getElementById("newUserPassword").value = user.password;
  document.getElementById("newFullName").value = user.name;
  document.getElementById("newUserRole").value = user.role;
  document.getElementById("cancelUserEditBtn").style.display = "inline-block";
}

function cancelUserEdit() {
  document.getElementById("userFormTitle").textContent = tr("new_user");
  document.getElementById("userEditMode").value = "false";
  document.getElementById("editUsernameOriginal").value = "";
  document.getElementById("newUsername").value = "";
  document.getElementById("newUserPassword").value = "";
  document.getElementById("newFullName").value = "";
  
  const roleSelect = document.getElementById("newUserRole");
  if (roleSelect && roleSelect.options.length > 0) {
    roleSelect.value = roleSelect.options[0].value;
  } else {
    roleSelect.value = "user";
  }
  document.getElementById("cancelUserEditBtn").style.display = "none";
}

function saveUserAccount(event) {
  event.preventDefault();
  const editMode = document.getElementById("userEditMode").value === "true";
  const originalUsername = document.getElementById("editUsernameOriginal").value;
  const username = document.getElementById("newUsername").value.trim().toLowerCase();
  const password = document.getElementById("newUserPassword").value;
  const name = document.getElementById("newFullName").value.trim();
  const role = document.getElementById("newUserRole").value;
  
  if (!username || !password || !name) {
    alert(tr("err_fill_fields"));
    return;
  }
  
  if (editMode) {
    const user = userAccounts.find(item => item.username === originalUsername);
    if (user) {
      if (username !== originalUsername && userAccounts.some(item => item.username === username)) {
        alert(tr("err_user_exists"));
        return;
      }
      user.username = username;
      user.password = password;
      user.name = name;
      user.role = role;
      
      if (state.user && state.user.username === originalUsername) {
        state.user.username = username;
        state.user.name = name;
        state.user.role = role;
        save();
      }
    }
  } else {
    if (userAccounts.some(item => item.username === username)) {
      alert(tr("err_user_exists"));
      return;
    }
    userAccounts.push({ username, password, name, role });
  }
  
  saveUserAccounts();
  cancelUserEdit();
  renderAdminUsers();
  alert(tr("success_user_saved"));
}

function deleteUserAccount(username) {
  if (username === "admin") {
    alert("Impossible de supprimer le compte administrateur principal.");
    return;
  }
  if (state.user && state.user.username === username) {
    alert("Impossible de supprimer l'utilisateur actuellement connecté.");
    return;
  }
  if (confirm(tr("confirm_delete_user"))) {
    userAccounts = userAccounts.filter(item => item.username !== username);
    saveUserAccounts();
    renderAdminUsers();
  }
}

function loadPermissionsForm() {
  const permRoleSelect = document.getElementById("permRoleSelect");
  if (!permRoleSelect) return;
  const selectedRole = permRoleSelect.value;
  if (!selectedRole || !rolePermissions[selectedRole]) return;
  
  const perms = rolePermissions[selectedRole];
  
  document.getElementById("permEditPrice").checked = perms.editPrice || false;
  document.getElementById("permApplyDiscount").checked = perms.applyDiscount || false;
  document.getElementById("permClearCart").checked = perms.clearCart || false;
  document.getElementById("permDeleteCartLine").checked = perms.deleteCartLine || false;
  document.getElementById("permValidateCheckout").checked = perms.validateCheckout || false;
  document.getElementById("permViewReports").checked = perms.viewReports || false;
  document.getElementById("permViewReportZ").checked = perms.viewReportZ || false;
  document.getElementById("permAccessDashboard").checked = perms.accessDashboard || false;
  document.getElementById("permAccessProducts").checked = perms.accessProducts || false;
  document.getElementById("permAccessCategories").checked = perms.accessCategories || false;
  document.getElementById("permAccessPrinters").checked = perms.accessPrinters || false;
}

function savePermissionsForm(event) {
  event.preventDefault();
  const permRoleSelect = document.getElementById("permRoleSelect");
  if (!permRoleSelect) return;
  const selectedRole = permRoleSelect.value;
  if (!selectedRole) return;
  
  if (!rolePermissions[selectedRole]) {
    rolePermissions[selectedRole] = {};
  }
  
  const perms = rolePermissions[selectedRole];
  perms.editPrice = document.getElementById("permEditPrice").checked;
  perms.applyDiscount = document.getElementById("permApplyDiscount").checked;
  perms.clearCart = document.getElementById("permClearCart").checked;
  perms.deleteCartLine = document.getElementById("permDeleteCartLine").checked;
  perms.validateCheckout = document.getElementById("permValidateCheckout").checked;
  perms.viewReports = document.getElementById("permViewReports").checked;
  perms.viewReportZ = document.getElementById("permViewReportZ").checked;
  perms.accessDashboard = document.getElementById("permAccessDashboard").checked;
  perms.accessProducts = document.getElementById("permAccessProducts").checked;
  perms.accessCategories = document.getElementById("permAccessCategories").checked;
  perms.accessPrinters = document.getElementById("permAccessPrinters").checked;
  
  saveRolePermissions();
  alert(tr("success_permissions_saved"));
}

function initNumpad() {
  document.querySelectorAll("#posNumpad .num-btn, #posNumpad .mode-btn").forEach(btn => {
    btn.addEventListener("click", () => {
      const val = btn.getAttribute("data-val");
      const mode = btn.getAttribute("data-mode");
      
      if (mode) {
        if (mode === "discount" && !hasPermission("applyDiscount")) {
          alert(tr("action_unauthorized"));
          return;
        }
        if (mode === "price" && !hasPermission("editPrice")) {
          alert(tr("action_unauthorized"));
          return;
        }
        
        state.numpadMode = mode;
        state.numpadBuffer = "";
        
        document.querySelectorAll("#posNumpad .mode-btn").forEach(b => {
          b.classList.toggle("active", b.getAttribute("data-mode") === mode);
        });
        return;
      }
      
      if (!state.selectedCartLineId) return;
      
      const line = state.cart.find(item => item.id === state.selectedCartLineId);
      if (!line) return;
      
      if (val === "sign") {
        if (state.numpadMode !== "qty") return;
        if (state.numpadBuffer.startsWith("-")) {
          state.numpadBuffer = state.numpadBuffer.slice(1);
        } else {
          state.numpadBuffer = "-" + (state.numpadBuffer || String(line.qty));
        }
      } else if (val === "backspace") {
        if (state.numpadBuffer === "") {
          const currentVal = state.numpadMode === "qty" ? line.qty : (state.numpadMode === "discount" ? (line.discount || 0) : (line.price || 0));
          state.numpadBuffer = String(currentVal).slice(0, -1);
        } else {
          state.numpadBuffer = state.numpadBuffer.slice(0, -1);
        }
      } else if (val === ",") {
        if (state.numpadBuffer.includes(".")) return;
        state.numpadBuffer = (state.numpadBuffer || "0") + ".";
      } else {
        state.numpadBuffer += val;
      }
      
      updateSelectedCartLineValue();
    });
  });
}

function dailySalesForReport(type) {
  const today = todayKey();
  return state.sales.filter(sale => {
    if (sale.status === "cancelled") return false;
    if (!sameDay(sale.date, today)) return false;
    if (type === "X") return sale.user?.username === state.user?.username;
    return true;
  });
}

function summarizeSales(sales) {
  return sales.reduce((acc, sale) => {
    acc.count += 1;
    acc.subtotal += Number(sale.subtotal || 0);
    acc.tax += Number(sale.tax || 0);
    acc.total += Number(sale.total || 0);
    const username = sale.user?.name || "Sans utilisateur";
    acc.byUser[username] = (acc.byUser[username] || 0) + Number(sale.total || 0);
    return acc;
  }, { count: 0, subtotal: 0, tax: 0, total: 0, byUser: {} });
}

function reportText(type) {
  const sales = dailySalesForReport(type);
  const summary = summarizeSales(sales);
  const details = getReportDetailsText(sales);
  const lines = [
    `RAPPORT ${type}`,
    type === "Z" ? "Journee complete" : `Utilisateur: ${state.user.name}`,
    `Date: ${new Date().toLocaleDateString("fr-MA")}`,
    "-----------------------------",
    `Tickets: ${summary.count}`,
    `Sous-total: ${money(summary.subtotal)}`,
    `TVA: ${money(summary.tax)}`,
    `TOTAL: ${money(summary.total)}`,
    "-----------------------------",
    details.categories,
    "-----------------------------",
    details.products,
    "-----------------------------"
  ];

  if (type === "Z") {
    lines.push("Par utilisateur:");
    Object.entries(summary.byUser).forEach(([name, total]) => {
      lines.push(`${name}: ${money(total)}`);
    });
    lines.push("-----------------------------");
  }

  lines.push("Tickets:");
  sales.forEach(sale => {
    lines.push(`#${sale.ticketNo} ${sale.user?.name || "-"} ${money(sale.total)}`);
  });

  if (!sales.length) lines.push("Aucune vente aujourd'hui");
  return lines.join("\n");
}

function showReport(type) {
  if (!state.user) return;
  if (type === "Z" && state.user.role !== "admin" && !hasPermission("viewReportZ")) {
    alert(tr("action_unauthorized"));
    return;
  }
  if (type === "X" && !hasPermission("viewReports")) {
    alert(tr("action_unauthorized"));
    return;
  }
  
  els.reportTitle.textContent = `Rapport ${type}`;
  const text = reportText(type);
  els.reportText.textContent = text;
  
  currentReportText = text;
  currentReportTitle = `Rapport ${type}`;
  
  const printBtn = document.getElementById("reportPrintBtn");
  if (printBtn) {
    printBtn.style.display = (type === "Z" || state.user.role === "admin") ? "inline-block" : "none";
  }
  
  els.reportDialog.showModal();
}

function switchView(view) {
  state.view = view;
  if (view === "admin") {
    els.posShell.style.display = "none";
    els.adminShell.style.display = "grid";
    els.toggleAdminBtn.textContent = "Caisse";
    els.toggleAdminBtn.setAttribute("title", "Retour à la caisse tactile");
    switchAdminTab(state.adminTab);
  } else {
    els.posShell.style.display = "grid";
    els.adminShell.style.display = "none";
    els.toggleAdminBtn.textContent = "Administration";
    els.toggleAdminBtn.setAttribute("title", "Accéder à l'administration");
    render();
  }
}

function switchAdminTab(tab) {
  const tabs = {
    dashboard: { btn: "adminTabDashboard", sec: "adminSecDashboard", perm: "accessDashboard" },
    products: { btn: "adminTabProducts", sec: "adminSecProducts", perm: "accessProducts" },
    categories: { btn: "adminTabCategories", sec: "adminSecCategories", perm: "accessCategories" },
    printers: { btn: "adminTabPrinters", sec: "adminSecPrinters", perm: "accessPrinters" },
    users: { btn: "adminTabUsers", sec: "adminSecUsers", perm: "" },
    sessions: { btn: "adminTabSessions", sec: "adminSecSessions", perm: "" },
    reports: { btn: "adminTabReports", sec: "adminSecReports", perm: "accessDashboard" },
    backup: { btn: "adminTabBackup", sec: "adminSecBackup", perm: "" }
  };
  
  const isLogged = Boolean(state.user);
  if (!isLogged) return;
  
  const isAdmin = state.user.role === "admin";
  const checkAccess = (t) => {
    if (t === "users" || t === "sessions" || t === "backup") return isAdmin;
    const tabConf = tabs[t];
    if (!tabConf) return false;
    if (isAdmin) return true;
    return hasPermission(tabConf.perm);
  };
  
  let targetTab = tab;
  if (!checkAccess(targetTab)) {
    const allowed = Object.keys(tabs).find(t => checkAccess(t));
    if (allowed) {
      targetTab = allowed;
    } else {
      switchView("pos");
      return;
    }
  }
  
  state.adminTab = targetTab;
  
  Object.entries(tabs).forEach(([key, value]) => {
    const btnEl = document.getElementById(value.btn);
    const secEl = document.getElementById(value.sec);
    const visible = checkAccess(key);
    
    if (btnEl) {
      btnEl.style.display = visible ? "block" : "none";
      btnEl.classList.toggle("active", key === targetTab);
    }
    if (secEl) {
      secEl.style.display = key === targetTab ? "flex" : "none";
    }
  });
  
  renderAdmin();
}

function renderAdmin() {
  updateCategorySelects();
  if (state.adminTab === "dashboard") {
    populateDashboardFilters();
    renderDashboard();
  } else if (state.adminTab === "products") {
    renderAdminProducts();
  } else if (state.adminTab === "categories") {
    renderAdminCategories();
  } else if (state.adminTab === "printers") {
    renderAdminPrinters();
  } else if (state.adminTab === "users") {
    updateRoleSelects();
    renderAdminUsers();
    loadPermissionsForm();
  } else if (state.adminTab === "sessions") {
    renderAdminSessions();
  } else if (state.adminTab === "reports") {
    populateReportsFilters();
    renderAdminReports();
  } else if (state.adminTab === "backup") {
    renderAdminBackup();
  }
}

function renderAdminPrinters() {
  const settings = load("smart_printers", defaultPrinters);
  document.getElementById("printerProxyIp").value = settings.proxyUrl;
  document.getElementById("printerTicketActive").checked = settings.ticketActive;
  document.getElementById("printerTicketIp").value = settings.ticketIp;
  document.getElementById("printerTicketPort").value = settings.ticketPort;
  
  renderKitchenPrintersList();
  
  const langSelect = document.getElementById("appLanguage");
  if (langSelect) langSelect.value = currentLang;
  
  // Load ticket custom texts
  document.getElementById("ticketHeader").value = ticketSettings.header || "";
  document.getElementById("ticketFooter").value = ticketSettings.footer || "";
  document.getElementById("ticketMessage").value = ticketSettings.message || "";
  
  const logoPreview = document.getElementById("ticketLogoPreview");
  const previewContainer = document.getElementById("logoPreviewContainer");
  const resetLogoBtn = document.getElementById("resetLogoBtn");
  
  if (ticketSettings.logo) {
    logoPreview.src = ticketSettings.logo;
    previewContainer.style.display = "block";
    resetLogoBtn.style.display = "block";
  } else {
    logoPreview.src = "";
    previewContainer.style.display = "none";
    resetLogoBtn.style.display = "none";
  }
}

function renderDashboard() {
  const startVal = document.getElementById("statsStartDate")?.value;
  const endVal = document.getElementById("statsEndDate")?.value;
  const userVal = document.getElementById("statsUserFilter")?.value || "Tous";
  const catVal = document.getElementById("statsCategoryFilter")?.value || "Tous";
  const prodVal = document.getElementById("statsProductFilter")?.value || "Tous";
  
  const startLimit = startVal ? new Date(startVal + "T00:00:00") : null;
  const endLimit = endVal ? new Date(endVal + "T23:59:59") : null;

  let filteredSales = (state.sales || []).filter(s => {
    if (s.status === "cancelled") return false;
    
    const saleDate = new Date(s.date);
    if (startLimit && saleDate < startLimit) return false;
    if (endLimit && saleDate > endLimit) return false;
    
    if (userVal !== "Tous" && s.user?.username !== userVal) return false;
    
    return true;
  });

  let totalCA = 0;
  let totalTransactions = 0;
  const today = todayKey();
  let todayCA = 0;
  let todayCount = 0;
  
  const prodSales = {};
  const catSales = {};
  categoryList.forEach(c => { catSales[c] = 0; });
  
  filteredSales.forEach(sale => {
    let saleMatchesFilter = false;
    let saleTotalFiltered = 0;
    
    sale.lines.forEach(line => {
      const p = products.find(item => item.id === line.id);
      if (!p) return;
      
      if (catVal !== "Tous" && p.category !== catVal) return;
      if (prodVal !== "Tous" && line.id !== prodVal) return;
      
      saleMatchesFilter = true;
      const unitPrice = line.price !== undefined ? line.price : p.price;
      const discount = line.discount || 0;
      const lineNetTotal = unitPrice * line.qty * (1 - discount / 100) * (1 + p.tax);
      
      saleTotalFiltered += lineNetTotal;
      
      if (!prodSales[line.id]) {
        prodSales[line.id] = { name: p.name, qty: 0, revenue: 0 };
      }
      prodSales[line.id].qty += line.qty;
      prodSales[line.id].revenue += lineNetTotal;
      
      const cat = p.category || "Autre";
      if (catSales[cat] === undefined) catSales[cat] = 0;
      catSales[cat] += lineNetTotal;
    });
    
    if (saleMatchesFilter) {
      totalCA += saleTotalFiltered;
      totalTransactions += 1;
      
      if (sameDay(sale.date, today)) {
        todayCA += saleTotalFiltered;
        todayCount += 1;
      }
    }
  });
  
  document.getElementById("statRevenue").textContent = money(totalCA);
  document.getElementById("statTodayRevenue").textContent = money(todayCA);
  document.getElementById("statTodayCount").textContent = `${todayCount} transaction${todayCount > 1 ? "s" : ""}`;
  document.getElementById("statTotalSales").textContent = totalTransactions;
  
  const lowStockCount = products.filter(p => p.stock <= (p.minStock || 10)).length;
  const lowStockEl = document.getElementById("statLowStock");
  lowStockEl.textContent = lowStockCount;
  if (lowStockCount > 0) {
    lowStockEl.parentElement.classList.add("text-danger");
  } else {
    lowStockEl.parentElement.classList.remove("text-danger");
  }
  
  // CA Potential, Real and Variance calculations
  let filteredCAPotential = 0;
  products.forEach(p => {
    if (catVal !== "Tous" && p.category !== catVal) return;
    if (prodVal !== "Tous" && p.id !== prodVal) return;
    filteredCAPotential += (p.stock || 0) * p.price;
  });
  
  const caReal = totalCA;
  const caEcart = filteredCAPotential - caReal;
  const totalCycleValue = caReal + filteredCAPotential;
  const caEcartPct = totalCycleValue > 0 ? ((caReal / totalCycleValue) * 100).toFixed(1) : "0.0";
  
  const potValEl = document.getElementById("caPotentialVal");
  if (potValEl) potValEl.textContent = money(filteredCAPotential);
  const realValEl = document.getElementById("caRealVal");
  if (realValEl) realValEl.textContent = money(caReal);
  const ecartValEl = document.getElementById("caEcartVal");
  if (ecartValEl) ecartValEl.textContent = money(caEcart);
  const ecartPctEl = document.getElementById("caEcartPct");
  if (ecartPctEl) ecartPctEl.textContent = `${caEcartPct}%`;

  // Top Products table
  const topProducts = Object.values(prodSales)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);
    
  const topTable = document.getElementById("topProductsTable");
  if (topTable) {
    topTable.innerHTML = "";
    if (topProducts.length === 0) {
      topTable.innerHTML = '<tr><td colspan="3" class="text-center">Aucune vente enregistrée</td></tr>';
    } else {
      topProducts.forEach(item => {
        const row = document.createElement("tr");
        row.innerHTML = `
          <td><strong>${item.name}</strong></td>
          <td class="text-right">${item.qty}</td>
          <td class="text-right">${money(item.revenue)}</td>
        `;
        topTable.appendChild(row);
      });
    }
  }
  
  // Render Chart.js charts
  renderDashboardCharts(filteredSales, prodSales, catSales);
  
  // Recent sales history (using filtered sales)
  const salesHistory = [...filteredSales].reverse().slice(0, 10);
  const histTable = document.getElementById("salesHistoryTable");
  if (histTable) {
    histTable.innerHTML = "";
    if (salesHistory.length === 0) {
      histTable.innerHTML = '<tr><td colspan="5" class="text-center">Aucun ticket enregistré</td></tr>';
    } else {
      salesHistory.forEach(sale => {
        const row = document.createElement("tr");
        const dateStr = new Date(sale.date).toLocaleString("fr-MA", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
        const desc = sale.lines.map(line => {
          const p = products.find(item => item.id === line.id);
          return `${line.qty}x ${p ? p.name : `ID:${line.id}`}`;
        }).join(", ");
        
        row.innerHTML = `
          <td><strong>#${sale.ticketNo}</strong></td>
          <td>${dateStr}</td>
          <td>${sale.user?.name || "Caissier"}</td>
          <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${desc}">${desc}</td>
          <td class="text-right"><strong>${money(sale.total)}</strong></td>
        `;
        histTable.appendChild(row);
      });
    }
  }
}

function renderAdminProducts() {
  const search = (document.getElementById("adminProductSearch").value || "").trim().toLowerCase();
  const categoryFilter = document.getElementById("adminProductCategoryFilter").value || "Tous";
  
  const tableBody = document.getElementById("adminProductsTable");
  tableBody.innerHTML = "";
  
  const filtered = products.filter(p => {
    const byCategory = categoryFilter === "Tous" || p.category === categoryFilter;
    const bySearch = !search || p.name.toLowerCase().includes(search) || p.id.toLowerCase().includes(search);
    return byCategory && bySearch;
  });
  
  if (filtered.length === 0) {
    tableBody.innerHTML = '<tr><td colspan="10" class="text-center">Aucun article ne correspond aux critères</td></tr>';
    return;
  }
  
  filtered.forEach(p => {
    const row = document.createElement("tr");
    
    const stockDispo = p.stock || 0;
    const cartQty = state.cart.find(item => item.id === p.id)?.qty || 0;
    const stockReserved = (p.reserved || 0) + cartQty;
    
    let stockVendu = 0;
    (state.sales || []).forEach(sale => {
      if (sale.status !== "cancelled") {
        sale.lines.forEach(line => {
          if (line.id === p.id) {
            stockVendu += line.qty;
          }
        });
      }
    });
    
    const stockValue = stockDispo * p.price;
    const minStock = p.minStock !== undefined ? p.minStock : 10;
    
    let stockBadge = "";
    if (stockDispo === 0) {
      stockBadge = `<span class="badge badge-danger">Épuisé</span>`;
    } else if (stockDispo <= minStock) {
      stockBadge = `<span class="badge badge-warning">${stockDispo} (Faible)</span>`;
    } else {
      stockBadge = `<span class="badge badge-success">${stockDispo}</span>`;
    }
    
    row.innerHTML = `
      <td><code>${p.id}</code></td>
      <td>
        <div style="display: flex; align-items: center; gap: 8px;">
          <div style="width: 32px; height: 32px; border-radius: 4px; overflow: hidden; background: #f1f5f9; display: flex; align-items: center; justify-content: center; border: 1px solid var(--line); flex-shrink: 0;">
            ${p.image ? `<img src="${p.image}" style="width: 100%; height: 100%; object-fit: cover;">` : `<span style="font-size: 16px;">📦</span>`}
          </div>
          <strong>${p.name}</strong>
        </div>
      </td>
      <td>${p.category}</td>
      <td class="text-right">${p.price.toFixed(2)} DH</td>
      <td class="text-right">${stockBadge}</td>
      <td class="text-right">${stockReserved}</td>
      <td class="text-right">${stockVendu}</td>
      <td class="text-right"><strong>${money(stockValue)}</strong></td>
      <td class="text-right">${minStock}</td>
      <td class="text-center">
        <div class="action-buttons">
          <button class="edit-btn" type="button" data-id="${p.id}">Edit</button>
          <button class="delete-btn" type="button" data-id="${p.id}">Suppr</button>
        </div>
      </td>
    `;
    
    row.querySelector(".edit-btn").addEventListener("click", () => openProductModal(p));
    row.querySelector(".delete-btn").addEventListener("click", () => deleteProduct(p.id));
    
    tableBody.appendChild(row);
  });
}

function renderAdminCategories() {
  const tableBody = document.getElementById("adminCategoriesTable");
  tableBody.innerHTML = "";
  
  categoryList.forEach(cat => {
    const productCount = products.filter(p => p.category === cat).length;
    const row = document.createElement("tr");
    
    row.innerHTML = `
      <td><strong>${cat}</strong></td>
      <td class="text-right">${productCount} article${productCount > 1 ? "s" : ""}</td>
      <td class="text-center">
        <div class="action-buttons">
          <button class="delete-btn" type="button" data-cat="${cat}">Supprimer</button>
        </div>
      </td>
    `;
    
    row.querySelector(".delete-btn").addEventListener("click", () => deleteCategory(cat));
    tableBody.appendChild(row);
  });
}

function updateCategorySelects() {
  const filterSelect = document.getElementById("adminProductCategoryFilter");
  const formSelect = document.getElementById("prodCategory");
  
  if (filterSelect) {
    const currentFilterVal = filterSelect.value || "Tous";
    filterSelect.innerHTML = '<option value="Tous">Toutes les catégories</option>';
    categoryList.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      filterSelect.appendChild(opt);
    });
    filterSelect.value = currentFilterVal;
    if (filterSelect.value !== currentFilterVal) {
      filterSelect.value = "Tous";
    }
  }
  
  if (formSelect) {
    const currentFormVal = formSelect.value;
    formSelect.innerHTML = "";
    categoryList.forEach(cat => {
      const opt = document.createElement("option");
      opt.value = cat;
      opt.textContent = cat;
      formSelect.appendChild(opt);
    });
    if (currentFormVal) formSelect.value = currentFormVal;
  }
}

function openProductModal(product = null) {
  const titleEl = document.getElementById("productDialogTitle");
  const editModeEl = document.getElementById("prodEditMode");
  const idEl = document.getElementById("prodId");
  const nameEl = document.getElementById("prodName");
  const categoryEl = document.getElementById("prodCategory");
  const priceEl = document.getElementById("prodPrice");
  const taxEl = document.getElementById("prodTax");
  const stockEl = document.getElementById("prodStock");
  
  const imgUrlEl = document.getElementById("prodImageUrl");
  const imgPreviewEl = document.getElementById("prodImagePreview");
  const imgPreviewContainer = document.getElementById("prodImagePreviewContainer");
  const imgNameEl = document.getElementById("prodImageName");
  const imgFileEl = document.getElementById("prodImageFile");
  
  const minStockEl = document.getElementById("prodMinStock");
  const reservedEl = document.getElementById("prodReserved");
  
  if (imgFileEl) imgFileEl.value = "";
  updateCategorySelects();
  
  if (product) {
    titleEl.textContent = "Modifier le produit";
    editModeEl.value = "true";
    idEl.value = product.id;
    idEl.disabled = true; // Cannot edit code of existing product
    nameEl.value = product.name;
    categoryEl.value = product.category;
    priceEl.value = product.price;
    taxEl.value = product.tax;
    stockEl.value = product.stock;
    if (minStockEl) minStockEl.value = product.minStock !== undefined ? product.minStock : 10;
    if (reservedEl) reservedEl.value = product.reserved !== undefined ? product.reserved : 0;
    
    if (product.image) {
      imgUrlEl.value = product.image;
      imgPreviewEl.src = product.image;
      imgNameEl.textContent = product.image.startsWith("data:") ? "Image importée" : "Image URL";
      imgPreviewContainer.style.display = "flex";
    } else {
      imgUrlEl.value = "";
      imgPreviewEl.src = "";
      imgNameEl.textContent = "Aucun fichier";
      imgPreviewContainer.style.display = "none";
    }
  } else {
    titleEl.textContent = "Ajouter un produit";
    editModeEl.value = "false";
    idEl.value = "";
    idEl.disabled = false;
    nameEl.value = "";
    if (categoryList.length > 0) {
      categoryEl.value = categoryList[0];
    }
    priceEl.value = "";
    taxEl.value = "0.1";
    stockEl.value = "";
    if (minStockEl) minStockEl.value = "10";
    if (reservedEl) reservedEl.value = "0";
    
    imgUrlEl.value = "";
    imgPreviewEl.src = "";
    imgNameEl.textContent = "Aucun fichier";
    imgPreviewContainer.style.display = "none";
  }
  els.productDialog.showModal();
}

function saveProduct(event) {
  event.preventDefault();
  const editMode = document.getElementById("prodEditMode").value === "true";
  const id = document.getElementById("prodId").value.trim();
  const name = document.getElementById("prodName").value.trim();
  const category = document.getElementById("prodCategory").value;
  const price = parseFloat(document.getElementById("prodPrice").value);
  const tax = parseFloat(document.getElementById("prodTax").value);
  const stock = parseInt(document.getElementById("prodStock").value, 10);
  const image = document.getElementById("prodImageUrl").value.trim();
  
  if (!id || !name || isNaN(price) || isNaN(stock)) {
    alert("Veuillez remplir tous les champs correctement.");
    return;
  }
  
  const minStock = parseInt(document.getElementById("prodMinStock")?.value || "10", 10);
  const reserved = parseInt(document.getElementById("prodReserved")?.value || "0", 10);
  
  if (editMode) {
    const p = products.find(item => item.id === id);
    if (p) {
      p.name = name;
      p.category = category;
      p.price = price;
      p.tax = tax;
      if (p.stock !== stock) {
        logStockMovement(p.id, "Ajustement", Math.abs(stock - p.stock), p.stock, stock);
      }
      p.stock = stock;
      p.minStock = minStock;
      p.reserved = reserved;
      p.image = image || undefined;
    }
  } else {
    // Check collision
    if (products.some(item => item.id === id)) {
      alert(`Un produit avec le code ${id} existe déjà.`);
      return;
    }
    const newProd = { id, name, category, price, tax, stock, minStock, reserved };
    if (image) newProd.image = image;
    products.push(newProd);
    logStockMovement(id, "Initialisation", stock, 0, stock);
  }
  
  saveProducts();
  els.productDialog.close();
  render();
}

function deleteProduct(id) {
  const p = products.find(item => item.id === id);
  if (!p) return;
  if (confirm(`Êtes-vous sûr de vouloir supprimer le produit "${p.name}" ?`)) {
    products = products.filter(item => item.id !== id);
    // Remove from cart if it was there
    state.cart = state.cart.filter(item => item.id !== id);
    saveProducts();
    save();
    render();
  }
}

function addCategory(name) {
  const cleanName = name.trim();
  if (!cleanName) return;
  if (categoryList.some(c => c.toLowerCase() === cleanName.toLowerCase())) {
    alert("Cette catégorie existe déjà.");
    return;
  }
  categoryList.push(cleanName);
  saveCategories();
  updateCategorySelects();
  render();
}

function deleteCategory(name) {
  const hasProducts = products.some(p => p.category === name);
  if (hasProducts) {
    alert(`Impossible de supprimer la catégorie "${name}" car elle contient des produits. Veuillez d'abord supprimer ou réassigner ces produits.`);
    return;
  }
  if (confirm(`Supprimer la catégorie "${name}" ?`)) {
    categoryList = categoryList.filter(c => c !== name);
    saveCategories();
    updateCategorySelects();
    if (state.category === name) {
      state.category = "Tous";
    }
    render();
  }
}

function renderAuth() {
  const isLogged = Boolean(state.user);
  els.loginScreen.hidden = isLogged;
  document.body.classList.toggle("locked", !isLogged);
  els.currentUser.textContent = isLogged ? `${state.user.name} (${state.user.role})` : "Non connecte";
  
  const historyBtn = document.getElementById("historyBtn");
  if (historyBtn) {
    historyBtn.style.display = isLogged ? "inline-block" : "none";
  }
  
  const isAdmin = isLogged && state.user.role === "admin";
  els.reportZBtn.hidden = !isAdmin;
  
  if (els.toggleAdminBtn) {
    els.toggleAdminBtn.hidden = !isAdmin;
  }
  
  if (!isAdmin && state.view === "admin") {
    switchView("pos");
  }
}

function render() {
  renderAuth();
  if (state.view === "admin") {
    renderAdmin();
  } else {
    renderTabs();
    renderProducts();
    renderCart();
    renderTotals();
  }
  checkSessionLock();
}

els.loginForm.addEventListener("submit", event => {
  event.preventDefault();
  login(els.usernameInput.value.trim(), els.passwordInput.value);
});

document.querySelector("#logoutBtn").addEventListener("click", logout);
document.querySelector("#reportXBtn").addEventListener("click", () => showReport("X"));
document.querySelector("#reportZBtn").addEventListener("click", () => showReport("Z"));

document.querySelector("#searchInput").addEventListener("input", event => {
  state.query = event.target.value;
  renderProducts();
});

document.querySelector("#scanBtn").addEventListener("click", () => {
  const code = prompt("Code-barres");
  if (!code) return;
  const product = products.find(item => item.id === code.trim());
  if (product) addProduct(product.id);
});

document.querySelector("#clearBtn").addEventListener("click", () => {
  if (!hasPermission("clearCart")) {
    alert(tr("action_unauthorized"));
    return;
  }
  state.cart = [];
  resetSalesModeSelectors();
  save();
  render();
});

document.querySelector("#cashBtn").addEventListener("click", checkout);
document.querySelector("#printBtn").addEventListener("click", () => {
  const sum = totals();
  currentReceiptSale = {
    ticketNo: state.ticketNo,
    date: new Date().toISOString(),
    user: state.user,
    lines: [...state.cart],
    subtotal: sum.subtotal,
    tax: sum.tax,
    total: sum.subtotal + sum.tax,
    paid: Number(els.paidInput.value || "0"),
    change: Math.max(0, Number(els.paidInput.value || "0") - (sum.subtotal + sum.tax))
  };
  els.receiptText.textContent = receiptText(currentReceiptSale);
  renderHtmlReceipt(currentReceiptSale);
  els.receiptDialog.showModal();
});
document.querySelector("#exportBtn").addEventListener("click", exportCsv);
document.getElementById("contactBtn").addEventListener("click", () => {
  document.getElementById("contactDialog").showModal();
});
document.querySelector("#paidInput").addEventListener("input", renderTotals);
document.querySelector("#shareBtn").addEventListener("click", async () => {
  const text = els.receiptText.textContent;
  if (navigator.share) {
    await navigator.share({ title: "Ticket SMART Caisse", text });
  } else {
    await navigator.clipboard.writeText(text);
    alert("Ticket copie");
  }
});
els.receiptPrintBtn.addEventListener("click", () => {
  if (currentReceiptSale) {
    printSale(currentReceiptSale, true).catch(err => console.error("Manual print failed:", err));
  }
});
document.querySelector("#closeReceiptBtn").addEventListener("click", () => {
  els.receiptDialog.close();
});
document.querySelector("#closeReportBtn").addEventListener("click", () => {
  els.reportDialog.close();
});
document.getElementById("reportPrintBtn").addEventListener("click", () => {
  if (currentReportText && currentReportTitle) {
    printReportText(currentReportTitle, currentReportText).catch(err => console.error("Rapport print failed:", err));
  }
});
document.querySelector("#copyReportBtn").addEventListener("click", async () => {
  await navigator.clipboard.writeText(els.reportText.textContent);
  alert("Rapport copie");
});

// Admin panel view toggle
if (els.toggleAdminBtn) {
  els.toggleAdminBtn.addEventListener("click", () => {
    switchView(state.view === "admin" ? "pos" : "admin");
  });
}

// Admin tab navigation
const adminTabsMap = {
  adminTabDashboard: "dashboard",
  adminTabProducts: "products",
  adminTabCategories: "categories",
  adminTabPrinters: "printers",
  adminTabUsers: "users",
  adminTabSessions: "sessions",
  adminTabReports: "reports",
  adminTabBackup: "backup"
};
Object.entries(adminTabsMap).forEach(([id, tab]) => {
  const btn = document.getElementById(id);
  if (btn) {
    btn.addEventListener("click", () => switchAdminTab(tab));
  }
});

// Admin product management actions
document.getElementById("adminProductSearch").addEventListener("input", renderAdminProducts);
document.getElementById("adminProductCategoryFilter").addEventListener("change", renderAdminProducts);
document.getElementById("addProductBtn").addEventListener("click", () => openProductModal(null));
document.getElementById("cancelProductBtn").addEventListener("click", () => els.productDialog.close());

// Admin product image actions
document.getElementById("uploadProdImageBtn").addEventListener("click", () => {
  document.getElementById("prodImageFile").click();
});

document.getElementById("prodImageFile").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    document.getElementById("prodImageUrl").value = e.target.result;
    document.getElementById("prodImagePreview").src = e.target.result;
    document.getElementById("prodImageName").textContent = file.name;
    document.getElementById("prodImagePreviewContainer").style.display = "flex";
  };
  reader.readAsDataURL(file);
});

document.getElementById("clearProdImageBtn").addEventListener("click", () => {
  document.getElementById("prodImageUrl").value = "";
  document.getElementById("prodImageFile").value = "";
  document.getElementById("prodImagePreview").src = "";
  document.getElementById("prodImageName").textContent = "Aucun fichier";
  document.getElementById("prodImagePreviewContainer").style.display = "none";
});

document.getElementById("prodImageUrl").addEventListener("input", event => {
  const val = event.target.value.trim();
  const preview = document.getElementById("prodImagePreview");
  const container = document.getElementById("prodImagePreviewContainer");
  const nameEl = document.getElementById("prodImageName");
  
  if (val) {
    preview.src = val;
    nameEl.textContent = val.startsWith("data:") ? "Image importée" : "Image URL";
    container.style.display = "flex";
  } else {
    preview.src = "";
    nameEl.textContent = "Aucun fichier";
    container.style.display = "none";
  }
});

// Admin product form submit
els.productForm.addEventListener("submit", saveProduct);

// Admin category form submit
document.getElementById("addCategoryForm").addEventListener("submit", event => {
  event.preventDefault();
  const input = document.getElementById("newCategoryInput");
  addCategory(input.value);
  input.value = "";
});

// Admin printers & general configuration actions
document.getElementById("printersForm").addEventListener("submit", event => {
  event.preventDefault();
  printerSettings.proxyUrl = document.getElementById("printerProxyIp").value.trim();
  printerSettings.ticketActive = document.getElementById("printerTicketActive").checked;
  printerSettings.ticketIp = document.getElementById("printerTicketIp").value.trim();
  printerSettings.ticketPort = parseInt(document.getElementById("printerTicketPort").value, 10) || 9100;
  
  // Save ticket settings
  ticketSettings.header = document.getElementById("ticketHeader").value.trim();
  ticketSettings.footer = document.getElementById("ticketFooter").value.trim();
  ticketSettings.message = document.getElementById("ticketMessage").value.trim();
  saveTicketSettings();
  
  // Save language
  const langSelect = document.getElementById("appLanguage");
  if (langSelect) {
    const selectedLang = langSelect.value;
    if (selectedLang !== currentLang) {
      currentLang = selectedLang;
      localStorage.setItem("smart_lang", currentLang);
      updateLanguageUI();
    }
  }
  
  savePrinterSettings();
  alert(tr("success_config_saved"));
});

document.getElementById("testPrintersBtn").addEventListener("click", async () => {
  const proxyUrl = document.getElementById("printerProxyIp").value.trim();
  if (!proxyUrl) {
    alert("Veuillez saisir l'adresse du proxy d'impression.");
    return;
  }
  try {
    const response = await fetch(`${proxyUrl}/test`, {
      method: "POST",
      headers: { "Content-Type": "application/json" }
    });
    if (response.ok) {
      const data = await response.json();
      alert(`✅ Connexion au Proxy réussie !\n\nAdresse : ${proxyUrl}\nMessage : ${data.message || "Proxy en ligne."}`);
    } else {
      throw new Error(`Code HTTP ${response.status}`);
    }
  } catch (err) {
    alert(`❌ Échec de la connexion au Proxy d'impression.\n\nAdresse testée : ${proxyUrl}\nErreur : ${err.message}\n\nAssurez-vous que WDLinkProxy est bien lancé et accessible.`);
  }
});

// Admin users & permissions actions
document.getElementById("addUserForm").addEventListener("submit", saveUserAccount);
document.getElementById("cancelUserEditBtn").addEventListener("click", cancelUserEdit);
document.getElementById("permissionsForm").addEventListener("submit", savePermissionsForm);

// POS Sorting action
document.getElementById("posSortSelect").addEventListener("change", () => {
  render();
});

// Admin custom roles & logo uploading actions
document.getElementById("permRoleSelect").addEventListener("change", () => {
  loadPermissionsForm();
  updateDeleteRoleBtnVisibility();
});

document.getElementById("createRoleBtn").addEventListener("click", createCustomRole);
document.getElementById("deleteRoleBtn").addEventListener("click", deleteCustomRole);

document.getElementById("ticketLogoInput").addEventListener("change", event => {
  const file = event.target.files[0];
  if (!file) return;
  
  const reader = new FileReader();
  reader.onload = function(e) {
    ticketSettings.logo = e.target.result;
    saveTicketSettings();
    renderAdminPrinters();
  };
  reader.readAsDataURL(file);
});

document.getElementById("resetLogoBtn").addEventListener("click", () => {
  ticketSettings.logo = "";
  document.getElementById("ticketLogoInput").value = "";
  saveTicketSettings();
  renderAdminPrinters();
});

// Dynamic Roles Helpers
function updateRoleSelects() {
  const userRoleSelect = document.getElementById("newUserRole");
  const permRoleSelect = document.getElementById("permRoleSelect");
  
  if (userRoleSelect) {
    userRoleSelect.innerHTML = "";
    userRoles.forEach(r => {
      const opt = document.createElement("option");
      opt.value = r.code;
      opt.textContent = tr("role_" + r.code) || r.name;
      userRoleSelect.appendChild(opt);
    });
  }
  
  if (permRoleSelect) {
    const prevVal = permRoleSelect.value;
    permRoleSelect.innerHTML = "";
    userRoles.forEach(r => {
      if (r.code === "admin") return; // Admin permissions are always true
      const opt = document.createElement("option");
      opt.value = r.code;
      opt.textContent = tr("role_" + r.code) || r.name;
      permRoleSelect.appendChild(opt);
    });
    if (prevVal && userRoles.some(r => r.code === prevVal)) {
      permRoleSelect.value = prevVal;
    } else if (permRoleSelect.options.length > 0) {
      permRoleSelect.value = permRoleSelect.options[0].value;
    }
  }
  
  updateDeleteRoleBtnVisibility();
}

function updateDeleteRoleBtnVisibility() {
  const deleteBtn = document.getElementById("deleteRoleBtn");
  const permRoleSelect = document.getElementById("permRoleSelect");
  if (!deleteBtn || !permRoleSelect) return;
  const selectedRoleCode = permRoleSelect.value;
  const role = userRoles.find(r => r.code === selectedRoleCode);
  if (role && !role.isSystem) {
    const hasUsers = userAccounts.some(u => u.role === selectedRoleCode);
    deleteBtn.style.display = hasUsers ? "none" : "block";
  } else {
    deleteBtn.style.display = "none";
  }
}

function createCustomRole() {
  const nameInput = document.getElementById("newRoleName");
  if (!nameInput) return;
  const name = nameInput.value.trim();
  if (!name) return;
  
  const code = name.toLowerCase().replace(/[^a-z0-9]/g, "_");
  if (userRoles.some(r => r.code === code)) {
    alert("Ce rôle existe déjà.");
    return;
  }
  
  userRoles.push({ code, name, isSystem: false });
  rolePermissions[code] = { ...rolePermissions.user };
  
  saveUserRoles();
  saveRolePermissions();
  updateRoleSelects();
  nameInput.value = "";
  
  const permRoleSelect = document.getElementById("permRoleSelect");
  if (permRoleSelect) {
    permRoleSelect.value = code;
    loadPermissionsForm();
  }
}

function deleteCustomRole() {
  const permRoleSelect = document.getElementById("permRoleSelect");
  if (!permRoleSelect) return;
  const code = permRoleSelect.value;
  if (!code) return;
  
  const role = userRoles.find(r => r.code === code);
  if (!role || role.isSystem) return;
  
  if (userAccounts.some(u => u.role === code)) {
    alert("Impossible de supprimer ce rôle car il est encore assigné à des utilisateurs.");
    return;
  }
  
  if (confirm(`Supprimer le rôle "${role.name}" ?`)) {
    userRoles = userRoles.filter(r => r.code !== code);
    delete rolePermissions[code];
    saveUserRoles();
    saveRolePermissions();
    updateRoleSelects();
    loadPermissionsForm();
  }
}

// Styled HTML Receipt Render
function renderHtmlReceipt(sale) {
  const paper = document.getElementById("receiptPaper");
  if (!paper) return;
  
  const isCancelled = sale.status === "cancelled";
  if (isCancelled) {
    paper.classList.add("cancelled");
  } else {
    paper.classList.remove("cancelled");
  }
  
  const cancelBtn = document.getElementById("cancelTicketBtn");
  if (cancelBtn) {
    const isAdmin = state.user && state.user.role === "admin";
    cancelBtn.style.display = (isAdmin && !isCancelled) ? "inline-block" : "none";
  }
  
  const cartLines = sale.lines;
  const subtotalVal = sale.subtotal;
  const taxVal = sale.tax;
  const totalVal = sale.total;
  const userVal = sale.user;
  const ticketNoVal = sale.ticketNo;
  const dateVal = new Date(sale.date);
  const paidVal = sale.paid || 0;
  const changeVal = sale.change || 0;
  
  let logoHtml = "";
  if (ticketSettings.logo) {
    logoHtml = `
      <div class="receipt-logo-container">
        <img class="receipt-logo" src="${ticketSettings.logo}" alt="Logo">
      </div>
    `;
  }
  
  const headerText = ticketSettings.header || tr("receipt_header");
  const footerText = ticketSettings.footer || tr("receipt_thanks");
  const messageText = ticketSettings.message || tr("receipt_bye");
  
  let linesHtml = "";
  cartLines.forEach(line => {
    const product = products.find(item => item.id === line.id);
    const name = product ? product.name : `ID: ${line.id}`;
    const unitPrice = line.price !== undefined ? line.price : (product ? product.price : 0);
    const discount = line.discount || 0;
    
    let lineTotal = unitPrice * line.qty;
    let originalPriceStr = "";
    let lineDiscStr = "";
    
    if (discount > 0) {
      lineTotal = unitPrice * line.qty * (1 - discount / 100);
      originalPriceStr = `<span style="text-decoration: line-through; color: #64748b; font-size: 11px; margin-inline-end: 4px;">${money(unitPrice)}</span>`;
      lineDiscStr = `
        <div class="receipt-line-item-sub">
          - Remise ${discount}%: -${money(unitPrice * line.qty * discount / 100).trim()}
        </div>
      `;
    } else if (unitPrice !== (product ? product.price : 0)) {
      originalPriceStr = `<span style="text-decoration: line-through; color: #64748b; font-size: 11px; margin-inline-end: 4px;">${money(product.price)}</span>`;
    }
    
    linesHtml += `
      <div class="receipt-line-item">
        <div class="receipt-line-item-desc">
          <span>${line.qty} x ${name}</span>
          <span>${originalPriceStr}${money(lineTotal).trim()}</span>
        </div>
        ${lineDiscStr}
      </div>
    `;
  });
  
  let cancelledBannerHtml = "";
  if (isCancelled) {
    cancelledBannerHtml = `
      <div class="receipt-cancelled-banner">
        ⚠️ TICKET ANNULÉ ⚠️
      </div>
    `;
  }

  paper.innerHTML = `
    ${cancelledBannerHtml}
    ${logoHtml}
    <div class="receipt-header-title">${headerText}</div>
    <div class="receipt-subheader">${tr("receipt")}</div>
    
    <div class="receipt-info-block">
      <div class="receipt-info-row">
        <span>${tr("receipt_ticket", { no: ticketNoVal })}</span>
        <span>${dateVal.toLocaleDateString(currentLang === "ar" ? "ar-MA" : "fr-MA")} ${dateVal.toLocaleTimeString(currentLang === "ar" ? "ar-MA" : "fr-MA")}</span>
      </div>
      <div class="receipt-info-row">
        <span>${tr("receipt_user", { user: userVal?.name ?? "-" })}</span>
      </div>
      <div class="receipt-info-row" style="margin-top: 4px; font-size: 11px; color: #475569;">
        <span>Canal : <strong>${sale.canal || "Sur place"}</strong></span>
        <span>Règlement : <strong>${sale.paymentMode || "Espèces"}</strong></span>
      </div>
    </div>
    
    <div class="receipt-separator"></div>
    <div class="receipt-items-list">
      ${linesHtml}
    </div>
    <div class="receipt-separator"></div>
    
    <div class="receipt-totals-block">
      <div class="receipt-totals-row">
        <span>${tr("subtotal")}</span>
        <span>${money(subtotalVal)}</span>
      </div>
      <div class="receipt-totals-row">
        <span>${tr("tax")}</span>
        <span>${money(taxVal)}</span>
      </div>
      <div class="receipt-totals-row grand-total">
        <span>${tr("total")}</span>
        <span>${money(totalVal)}</span>
      </div>
      <div class="receipt-separator" style="margin: 6px 0;"></div>
      <div class="receipt-totals-row">
        <span>${tr("received")}</span>
        <span>${money(paidVal)}</span>
      </div>
      <div class="receipt-totals-row">
        <span>${tr("change")}</span>
        <span>${money(changeVal)}</span>
      </div>
    </div>
    
    <div class="receipt-separator"></div>
    <div class="receipt-footer-block">
      <div>${footerText}</div>
      <div>${messageText}</div>
    </div>
  `;
}

// Conversion utility for ESC/POS monochrome bitmap printing
function getLogoEscPosBytes(base64Str, callback) {
  if (!base64Str) {
    callback([]);
    return;
  }
  const img = new Image();
  img.onload = function() {
    try {
      const canvas = document.createElement("canvas");
      const width = 200; // Must be a multiple of 8
      const scale = width / img.width;
      const height = Math.round(img.height * scale);
      canvas.width = width;
      canvas.height = height;
      
      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, width, height);
      const imgData = ctx.getImageData(0, 0, width, height);
      const data = imgData.data;
      
      const widthBytes = width / 8;
      const bytes = [];
      
      const xL = widthBytes % 256;
      const xH = Math.floor(widthBytes / 256);
      const yL = height % 256;
      const yH = Math.floor(height / 256);
      
      // GS v 0 0 xL xH yL yH
      bytes.push(0x1D, 0x76, 0x30, 0, xL, xH, yL, yH);
      
      for (let y = 0; y < height; y++) {
        for (let xByte = 0; xByte < widthBytes; xByte++) {
          let byteVal = 0;
          for (let bit = 0; bit < 8; bit++) {
            const x = xByte * 8 + bit;
            const idx = (y * width + x) * 4;
            const r = data[idx];
            const g = data[idx + 1];
            const b = data[idx + 2];
            const a = data[idx + 3];
            
            // If pixel is dark and opaque, make it black (1 bit)
            const isBlack = (a > 128) && ((r + g + b) / 3 < 128);
            if (isBlack) {
              byteVal |= (1 << (7 - bit));
            }
          }
          bytes.push(byteVal);
        }
      }
      callback(bytes);
    } catch (err) {
      console.error("Error building logo bitmap bytes:", err);
      callback([]);
    }
  };
  img.onerror = function() {
    callback([]);
  };
  img.src = base64Str;
}

// Global state variables for printing reports
let currentReportText = "";
let currentReportTitle = "";

async function syncLoadFromDb() {
  console.log("[Sync] Mode local autonome actif (chargement SQLite désactivé).");
  return false;
}

async function syncSaveToDb(table) {
  // Mode local autonome actif (sauvegarde SQLite désactivée)
}

function checkSessionLock() {
  const lockScreen = document.getElementById("posLockScreen");
  const sessionControlBtn = document.getElementById("sessionControlBtn");
  
  if (!lockScreen) return;
  
  const isLogged = Boolean(state.user);
  if (!isLogged) {
    lockScreen.style.display = "none";
    if (sessionControlBtn) sessionControlBtn.style.display = "none";
    return;
  }
  
  if (sessionControlBtn) {
    sessionControlBtn.style.display = "block";
    if (state.session) {
      sessionControlBtn.textContent = "📅 " + tr("btn_close_session");
      sessionControlBtn.className = "danger-btn";
    } else {
      sessionControlBtn.textContent = "📅 " + tr("btn_open_session");
      sessionControlBtn.className = "primary";
    }
  }
  
  if (state.session) {
    lockScreen.style.display = "none";
  } else {
    lockScreen.style.display = "flex";
  }
}

function openSessionDialog(isOpening) {
  const dialog = document.getElementById("sessionDialog");
  const title = document.getElementById("sessionDialogTitle");
  const openFields = document.getElementById("sessionOpenFields");
  const closeFields = document.getElementById("sessionCloseFields");
  
  const openingInput = document.getElementById("openingFloatInput");
  const closingInput = document.getElementById("closingFloatInput");
  
  if (isOpening) {
    title.textContent = "Ouverture de session";
    openFields.style.display = "block";
    closeFields.style.display = "none";
    
    openingInput.required = true;
    closingInput.required = false;
    
    openingInput.value = "300.00";
    openingInput.focus();
  } else {
    title.textContent = tr("btn_close_session");
    openFields.style.display = "none";
    closeFields.style.display = "block";
    
    openingInput.required = false;
    closingInput.required = true;
    
    const currentSales = state.sales.filter(s => s.sessionId === state.session.id);
    const salesTotal = currentSales.reduce((sum, s) => sum + s.total, 0);
    const expectedTotal = state.session.openingFloat + salesTotal;
    
    document.getElementById("sessionClosingInitial").textContent = money(state.session.openingFloat);
    document.getElementById("sessionClosingExpectedSales").textContent = money(salesTotal);
    document.getElementById("sessionClosingExpectedTotal").textContent = money(expectedTotal);
    
    closingInput.value = expectedTotal.toFixed(2);
    
    updateClosingDiscrepancy();
    closingInput.focus();
  }
  dialog.showModal();
}

function updateClosingDiscrepancy() {
  if (!state.session) return;
  const currentSales = state.sales.filter(s => s.sessionId === state.session.id);
  const salesTotal = currentSales.reduce((sum, s) => sum + s.total, 0);
  const expectedTotal = state.session.openingFloat + salesTotal;
  
  const real = parseFloat(document.getElementById("closingFloatInput").value) || 0;
  const discrepancy = real - expectedTotal;
  
  const discrepancyEl = document.getElementById("sessionClosingDiscrepancy");
  if (discrepancyEl) {
    discrepancyEl.textContent = money(discrepancy);
    if (discrepancy < 0) {
      discrepancyEl.style.color = "var(--danger)";
    } else if (discrepancy > 0) {
      discrepancyEl.style.color = "var(--accent)";
    } else {
      discrepancyEl.style.color = "var(--ok)";
    }
  }
}

async function submitSessionForm(event) {
  event.preventDefault();
  const isOpening = !state.session;
  
  if (isOpening) {
    const openingVal = parseFloat(document.getElementById("openingFloatInput").value);
    if (isNaN(openingVal) || openingVal < 0) {
      alert("Veuillez saisir un fond initial valide.");
      return;
    }
    
    state.session = {
      id: "S" + Date.now(),
      openedAt: new Date().toISOString(),
      openedBy: state.user ? (state.user.name + " (" + state.user.username + ")") : "Caisse",
      openingFloat: openingVal,
      status: "open"
    };
    
    save();
    document.getElementById("sessionDialog").close();
    render();
  } else {
    if (state.user?.role !== "admin") {
      alert(tr("err_only_admin_close"));
      return;
    }
    
    const realVal = parseFloat(document.getElementById("closingFloatInput").value);
    if (isNaN(realVal) || realVal < 0) {
      alert("Veuillez saisir un montant compté valide.");
      return;
    }
    
    const currentSales = state.sales.filter(s => s.sessionId === state.session.id);
    const salesTotal = currentSales.reduce((sum, s) => sum + s.total, 0);
    const expectedTotal = state.session.openingFloat + salesTotal;
    
    const closedSession = {
      ...state.session,
      closedAt: new Date().toISOString(),
      closedBy: state.user.name + " (" + state.user.username + ")",
      closingFloatReal: realVal,
      closingFloatExpected: expectedTotal,
      discrepancy: realVal - expectedTotal,
      salesTotal: salesTotal,
      salesCount: currentSales.length,
      status: "closed"
    };
    
    state.sessions.push(closedSession);
    state.session = null;
    state.cart = [];
    
    save();
    document.getElementById("sessionDialog").close();
    render();
    
    // Show closed session Z report
    const repText = getSessionReportText(closedSession);
    els.reportTitle.textContent = `Rapport Z (Session Cloturée)`;
    els.reportText.textContent = repText;
    document.getElementById("reportPrintBtn").style.display = "inline-block";
    currentReportText = repText;
    currentReportTitle = `Rapport Z (Session Cloturée)`;
    els.reportDialog.showModal();
    
    // Auto print if enabled
    const settings = load("smart_printers", defaultPrinters);
    if (settings.ticketActive) {
      printReportText(currentReportTitle, currentReportText).catch(err => console.error("Auto print Z failed:", err));
    }
  }
}

function getReportDetailsText(sales) {
  const byProduct = {};
  const byCategory = {};
  
  sales.forEach(sale => {
    sale.lines.forEach(line => {
      const product = products.find(p => p.id === line.id);
      const prodName = product ? product.name : `ID: ${line.id}`;
      const catName = product ? product.category : "Autre";
      const unitPrice = line.price !== undefined ? line.price : (product ? product.price : 0);
      const discount = line.discount || 0;
      const totalLine = unitPrice * line.qty * (1 - discount / 100);
      
      if (!byProduct[line.id]) {
        byProduct[line.id] = { name: prodName, qty: 0, total: 0 };
      }
      byProduct[line.id].qty += line.qty;
      byProduct[line.id].total += totalLine;
      
      if (!byCategory[catName]) {
        byCategory[catName] = 0;
      }
      byCategory[catName] += totalLine;
    });
  });
  
  const productLines = ["Détails par Articles :"];
  Object.values(byProduct).forEach(p => {
    productLines.push(` - ${p.name}: ${p.qty} x ${money(p.total / p.qty).trim()} = ${money(p.total).trim()}`);
  });
  if (productLines.length === 1) productLines.push(" - (Aucun article vendu)");
  
  const categoryLines = ["Détails par Catégories :"];
  Object.entries(byCategory).forEach(([cat, total]) => {
    categoryLines.push(` - ${cat}: ${money(total).trim()}`);
  });
  if (categoryLines.length === 1) categoryLines.push(" - (Aucune catégorie vendue)");
  
  return {
    products: productLines.join("\n"),
    categories: categoryLines.join("\n")
  };
}

function getSessionReportText(session) {
  const sales = state.sales.filter(s => s.sessionId === session.id && s.status !== "cancelled");
  const summary = summarizeSales(sales);
  const details = getReportDetailsText(sales);
  const lines = [
    `RAPPORT Z (SESSION CLOTUREE)`,
    `Session ID: ${session.id}`,
    `Ouverture : ${new Date(session.openedAt).toLocaleString("fr-MA")}`,
    `Fermeture : ${new Date(session.closedAt).toLocaleString("fr-MA")}`,
    `Ouvert par: ${session.openedBy}`,
    `Ferme par : ${session.closedBy}`,
    "-----------------------------",
    `Fond de depart : ${money(session.openingFloat).trim()}`,
    `Ventes especes : ${money(session.salesTotal).trim()}`,
    `Total attendu  : ${money(session.closingFloatExpected).trim()}`,
    `Montant reel   : ${money(session.closingFloatReal).trim()}`,
    `Ecart de caisse: ${money(session.discrepancy).trim()}`,
    "-----------------------------",
    details.categories,
    "-----------------------------",
    details.products,
    "-----------------------------",
    `Tickets: ${summary.count}`,
    `Sous-total: ${money(summary.subtotal).trim()}`,
    `TVA: ${money(summary.tax).trim()}`,
    `TOTAL: ${money(summary.total).trim()}`,
    "-----------------------------",
    "Par utilisateur:"
  ];
  
  Object.entries(summary.byUser).forEach(([name, total]) => {
    lines.push(`${name}: ${money(total).trim()}`);
  });
  lines.push("-----------------------------");
  lines.push("Tickets:");
  sales.forEach(sale => {
    lines.push(`#${sale.ticketNo} ${sale.user?.name || "-"} ${money(sale.total).trim()}`);
  });
  
  if (!sales.length) lines.push("Aucune vente dans cette session");
  return lines.join("\n");
}

function renderAdminSessions() {
  const tableBody = document.getElementById("adminSessionsTable");
  if (!tableBody) return;
  tableBody.innerHTML = "";
  
  if (state.sessions.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="8" class="text-center">Aucune session clôturée dans l'historique</td></tr>`;
    return;
  }
  
  [...state.sessions].reverse().forEach(session => {
    const row = document.createElement("tr");
    
    const openedDate = new Date(session.openedAt).toLocaleString(currentLang === "ar" ? "ar-MA" : "fr-MA");
    const closedDate = new Date(session.closedAt).toLocaleString(currentLang === "ar" ? "ar-MA" : "fr-MA");
    
    let discClass = "badge-success";
    if (session.discrepancy < 0) {
      discClass = "badge-danger";
    } else if (session.discrepancy > 0) {
      discClass = "badge-warning";
    }
    
    row.innerHTML = `
      <td><code>${session.id}</code></td>
      <td>
        <strong>${openedDate}</strong><br>
        <span style="font-size:11px;color:var(--muted)">${session.openedBy}</span>
      </td>
      <td>
        <strong>${closedDate}</strong><br>
        <span style="font-size:11px;color:var(--muted)">${session.closedBy}</span>
      </td>
      <td class="text-right">${money(session.openingFloat)}</td>
      <td class="text-right">${money(session.closingFloatExpected)}</td>
      <td class="text-right">${money(session.closingFloatReal)}</td>
      <td class="text-right"><span class="badge ${discClass}">${money(session.discrepancy)}</span></td>
      <td class="text-center">
        <button class="view-report-btn primary" type="button" style="height:32px;min-height:32px;padding:0 8px;font-size:12px;">Rapport Z</button>
      </td>
    `;
    
    row.querySelector(".view-report-btn").addEventListener("click", () => {
      els.reportTitle.textContent = `Rapport Z - Session ${session.id}`;
      const repText = getSessionReportText(session);
      els.reportText.textContent = repText;
      document.getElementById("reportPrintBtn").style.display = "inline-block";
      currentReportText = repText;
      currentReportTitle = `Rapport Z - Session ${session.id}`;
      els.reportDialog.showModal();
    });
    
    tableBody.appendChild(row);
  });
}

function renderHistoryTable() {
  const tableBody = document.getElementById("historyTableBody");
  if (!tableBody) return;
  tableBody.innerHTML = "";
  
  if (state.sales.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4" class="text-center">Aucun ticket enregistré</td></tr>`;
    return;
  }
  
  const filteredSales = state.session 
    ? state.sales.filter(s => s.sessionId === state.session.id)
    : state.sales.filter(s => sameDay(s.date));
    
  if (filteredSales.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="4" class="text-center">Aucun ticket dans cette session</td></tr>`;
    return;
  }
  
  [...filteredSales].reverse().forEach(sale => {
    const row = document.createElement("tr");
    
    const dateVal = new Date(sale.date);
    const dateStr = dateVal.toLocaleDateString(currentLang === "ar" ? "ar-MA" : "fr-MA") + " " + dateVal.toLocaleTimeString(currentLang === "ar" ? "ar-MA" : "fr-MA");
    
    const isCancelled = sale.status === "cancelled";
    const totalHtml = isCancelled 
      ? `<span style="text-decoration: line-through; color: var(--danger);">${money(sale.total)}</span> <span class="badge badge-danger" style="font-size:10px;padding:2px 6px;">Annulé</span>`
      : `<strong>${money(sale.total)}</strong>`;
      
    row.innerHTML = `
      <td><strong>#${sale.ticketNo}</strong><br><span style="font-size:11px;color:var(--muted)">${sale.user?.name || ""}</span></td>
      <td>${dateStr}</td>
      <td class="text-right">${totalHtml}</td>
      <td class="text-center">
        <div class="action-buttons" style="justify-content: center;">
          <button class="view-btn primary" type="button" style="height:32px;min-height:32px;padding:0 10px;font-size:12px;">Voir</button>
          <button class="reprint-btn" type="button" style="height:32px;min-height:32px;padding:0 10px;font-size:12px;">Imprimer</button>
        </div>
      </td>
    `;
    
    row.querySelector(".view-btn").addEventListener("click", () => {
      currentReceiptSale = sale;
      els.receiptText.textContent = receiptText(sale);
      renderHtmlReceipt(sale);
      document.getElementById("historyDialog").close();
      els.receiptDialog.showModal();
    });
    
    row.querySelector(".reprint-btn").addEventListener("click", () => {
      printSale(sale, true).catch(err => console.error("Reprint from history failed:", err));
    });
    
    tableBody.appendChild(row);
  });
}

async function printReportText(title, text) {
  // Native print of the report
  // The dialog is already open and showing the report text in #reportText
  document.body.classList.add("printing-report");
  window.print();
  document.body.classList.remove("printing-report");
}

// Event bindings for session dialog
document.getElementById("sessionControlBtn").addEventListener("click", () => {
  if (state.session) {
    if (state.user?.role !== "admin") {
      alert(tr("err_only_admin_close"));
      return;
    }
    openSessionDialog(false);
  } else {
    openSessionDialog(true);
  }
});

document.getElementById("posOpenSessionBtn").addEventListener("click", () => {
  openSessionDialog(true);
});

document.getElementById("cancelSessionBtn").addEventListener("click", () => {
  document.getElementById("sessionDialog").close();
});

document.getElementById("closingFloatInput").addEventListener("input", updateClosingDiscrepancy);
document.getElementById("sessionForm").addEventListener("submit", submitSessionForm);

// Event bindings for history dialog
document.getElementById("historyBtn").addEventListener("click", () => {
  renderHistoryTable();
  document.getElementById("historyDialog").showModal();
});
document.getElementById("posHistoryBtn").addEventListener("click", () => {
  renderHistoryTable();
  document.getElementById("historyDialog").showModal();
});

document.getElementById("closeHistoryBtn").addEventListener("click", () => {
  document.getElementById("historyDialog").close();
});

document.getElementById("cancelTicketBtn").addEventListener("click", () => {
  if (currentReceiptSale) {
    cancelTicket(currentReceiptSale.ticketNo);
  }
});

function cancelTicket(ticketNo) {
  if (!state.user || state.user.role !== "admin") {
    alert(tr("action_unauthorized"));
    return;
  }
  
  const sale = state.sales.find(s => s.ticketNo === ticketNo);
  if (!sale) {
    alert("Ticket introuvable.");
    return;
  }
  
  if (sale.status === "cancelled") {
    alert("Ce ticket est déjà annulé.");
    return;
  }
  
  if (confirm(`Êtes-vous sûr de vouloir annuler le ticket #${ticketNo} et remettre les articles en stock ?`)) {
    // 1. Restore items to stock
    sale.lines.forEach(line => {
      const p = products.find(prod => prod.id === line.id);
      if (p) {
        const oldStock = p.stock;
        const newStock = p.stock + line.qty;
        logStockMovement(p.id, "Retour de vente", line.qty, oldStock, newStock);
        p.stock = newStock;
      }
    });
    
    // 2. Change status
    sale.status = "cancelled";
    
    // 3. Save to localStorage
    saveProducts();
    save();
    
    // 4. Update UI
    renderHtmlReceipt(sale);
    els.receiptText.textContent = receiptText(sale);
    render();
    
    alert(`Le ticket #${ticketNo} a été annulé avec succès et les stocks ont été mis à jour.`);
  }
}

// Initialization
initNumpad();
updateRoleSelects();
updateLanguageUI();
initSalesModeSelectors();
initKitchenPrintersBindings();
initDashboardFiltersBindings();
initStockMovementsBindings();
initReportsBindings();
initBackupBindings();
runAutoBackupCheck();

syncLoadFromDb().then(() => {
  updateRoleSelects();
  updateLanguageUI();
  initSalesModeSelectors();
  initKitchenPrintersBindings();
  initDashboardFiltersBindings();
  initStockMovementsBindings();
  initReportsBindings();
  initBackupBindings();
  runAutoBackupCheck();
});

if ("serviceWorker" in navigator) {
  const isDesktop = window.pywebview || window.chrome?.webview || window.navigator.userAgent.includes("WebView");
  if (isDesktop) {
    navigator.serviceWorker.getRegistrations().then(registrations => {
      for (let r of registrations) {
        r.unregister();
        console.log("[ServiceWorker] Unregistered service worker inside desktop wrapper.");
      }
    });
    if (window.caches) {
      caches.keys().then(keys => {
        for (let key of keys) {
          caches.delete(key);
          console.log("[ServiceWorker] Purged cache:", key);
        }
      });
    }
  } else {
    navigator.serviceWorker.register("sw.js");
  }
}

// ========================
// ACTIVATION EVENT BINDINGS
// ========================

// Trial banner — Activate button
document.getElementById('trialActivateBtn').addEventListener('click', async () => {
  const hid = await getHardwareId();
  const dialogIdEl = document.getElementById('dialogHardwareId');
  if (dialogIdEl) dialogIdEl.textContent = hid;
  document.getElementById('activationKeyInput').value = '';
  document.getElementById('activationError').textContent = '';
  document.getElementById('activationDialog').showModal();
});

// Lock screen — Activate button
document.getElementById('lockActivateBtn').addEventListener('click', async () => {
  const key = document.getElementById('lockActivationKey').value;
  const errEl = document.getElementById('lockActivationError');
  errEl.textContent = '';
  await attemptActivation(key, errEl);
});

// Lock screen — Copy hardware ID
document.getElementById('copyHardwareIdBtn').addEventListener('click', async () => {
  const hid = document.getElementById('lockHardwareId').textContent;
  await navigator.clipboard.writeText(hid).catch(() => {});
  document.getElementById('copyHardwareIdBtn').textContent = 'Copié !';
  setTimeout(() => { document.getElementById('copyHardwareIdBtn').textContent = 'Copier'; }, 2000);
});

// Activation dialog — Cancel
document.getElementById('cancelActivationBtn').addEventListener('click', () => {
  document.getElementById('activationDialog').close();
});

// Activation dialog — Copy hardware ID
document.getElementById('copyDialogHardwareIdBtn').addEventListener('click', async () => {
  const hid = document.getElementById('dialogHardwareId').textContent;
  await navigator.clipboard.writeText(hid).catch(() => {});
  document.getElementById('copyDialogHardwareIdBtn').textContent = 'Copié !';
  setTimeout(() => { document.getElementById('copyDialogHardwareIdBtn').textContent = 'Copier'; }, 2000);
});

// Activation dialog — Form submit
document.getElementById('activationForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const key = document.getElementById('activationKeyInput').value;
  const errEl = document.getElementById('activationError');
  errEl.textContent = '';
  await attemptActivation(key, errEl);
});

// Auto-uppercase activation key inputs
['lockActivationKey', 'activationKeyInput'].forEach(id => {
  const el = document.getElementById(id);
  if (el) el.addEventListener('input', () => { el.value = el.value.toUpperCase(); });
});

// Kick off license check on page load
initActivation();

window.addEventListener('pywebviewready', () => {
  initActivation();
});

// sales mode selectors and cash drawer trigger
function initSalesModeSelectors() {
  const canalBtns = document.querySelectorAll("#canalSelector .segment-btn");
  canalBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      canalBtns.forEach(b => {
        b.classList.remove("active");
        b.style.background = "transparent";
        b.style.color = "var(--ink)";
      });
      btn.classList.add("active");
      btn.style.background = "var(--primary)";
      btn.style.color = "white";
      state.canal = btn.getAttribute("data-val");
    });
  });

  const paymentBtns = document.querySelectorAll("#paymentModeSelector .segment-btn");
  paymentBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      paymentBtns.forEach(b => {
        b.classList.remove("active");
        b.style.background = "transparent";
        b.style.color = "var(--ink)";
      });
      btn.classList.add("active");
      btn.style.background = "var(--primary)";
      btn.style.color = "white";
      state.paymentMode = btn.getAttribute("data-val");
    });
  });
  
  const drawerBtn = document.getElementById("openDrawerBtn");
  if (drawerBtn) {
    drawerBtn.outerHTML = drawerBtn.outerHTML; // clear listeners
    document.getElementById("openDrawerBtn").addEventListener("click", openCashDrawer);
  }

  resetSalesModeSelectors();
}

function resetSalesModeSelectors() {
  state.canal = "Sur place";
  state.paymentMode = "Espèces";
  
  const canalBtns = document.querySelectorAll("#canalSelector .segment-btn");
  canalBtns.forEach(b => {
    const isTarget = b.getAttribute("data-val") === state.canal;
    b.classList.toggle("active", isTarget);
    b.style.background = isTarget ? "var(--primary)" : "transparent";
    b.style.color = isTarget ? "white" : "var(--ink)";
  });
  
  const paymentBtns = document.querySelectorAll("#paymentModeSelector .segment-btn");
  paymentBtns.forEach(b => {
    const isTarget = b.getAttribute("data-val") === state.paymentMode;
    b.classList.toggle("active", isTarget);
    b.style.background = isTarget ? "var(--primary)" : "transparent";
    b.style.color = isTarget ? "white" : "var(--ink)";
  });
}

async function openCashDrawer() {
  const settings = load("smart_printers", defaultPrinters);
  if (!settings.proxyUrl) {
    alert("Veuillez configurer le proxy d'impression WDLink dans l'onglet Imprimantes.");
    return;
  }
  const printerIp = settings.ticketIp;
  const printerPort = settings.ticketPort;
  if (!printerIp || !printerPort) {
    alert("Veuillez renseigner l'IP et le Port de l'imprimante ticket dans l'onglet Imprimantes.");
    return;
  }
  
  const builder = new EscPosBuilder();
  builder.addBytes([0x1B, 0x70, 0x00, 0x19, 0xFA]); // pulse pin 2
  builder.addBytes([0x1B, 0x70, 0x01, 0x19, 0xFA]); // pulse pin 5
  
  try {
    await sendToProxyPrinter(settings.proxyUrl, printerIp, printerPort, builder.toBase64());
  } catch (err) {
    console.error("Failed to open drawer:", err);
    alert("Erreur lors de l'ouverture du tiroir-caisse : " + err.message);
  }
}

// Kitchen printers list rendering and management
function renderKitchenPrintersList() {
  const tbody = document.getElementById("kitchenPrintersTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const printers = printerSettings.kitchenPrinters || [];
  if (printers.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="text-center">Aucune imprimante cuisine configurée</td></tr>';
    return;
  }
  
  printers.forEach(kp => {
    const row = document.createElement("tr");
    const badge = kp.active ? '<span class="badge badge-success">Active</span>' : '<span class="badge badge-danger">Inactive</span>';
    row.innerHTML = `
      <td><strong>${kp.name}</strong></td>
      <td><code>${kp.ip}</code></td>
      <td>${kp.port}</td>
      <td><span style="font-size:11px; color:var(--muted);">${kp.categories || "Toutes"}</span></td>
      <td>${badge}</td>
      <td class="text-center">
        <div class="action-buttons">
          <button type="button" class="test-kp-btn" data-id="${kp.id}" style="background:var(--ok); color:white; border-color:var(--ok);">Test</button>
          <button type="button" class="edit-kp-btn" data-id="${kp.id}">Edit</button>
          <button type="button" class="delete-kp-btn" data-id="${kp.id}" style="background:var(--danger); color:white; border-color:var(--danger);">Suppr</button>
        </div>
      </td>
    `;
    
    row.querySelector(".test-kp-btn").addEventListener("click", () => {
      sendTestPrintJob(kp.name, kp.ip, kp.port);
    });
    row.querySelector(".edit-kp-btn").addEventListener("click", () => openKitchenPrinterModal(kp));
    row.querySelector(".delete-kp-btn").addEventListener("click", () => deleteKitchenPrinter(kp.id));
    
    tbody.appendChild(row);
  });
}

function openKitchenPrinterModal(kp = null) {
  const dialog = document.getElementById("kitchenPrinterDialog");
  const titleEl = document.getElementById("kpDialogTitle");
  const idEl = document.getElementById("kpId");
  const nameEl = document.getElementById("kpName");
  const ipEl = document.getElementById("kpIp");
  const portEl = document.getElementById("kpPort");
  const catEl = document.getElementById("kpCategories");
  const activeEl = document.getElementById("kpActive");
  const errorEl = document.getElementById("kpFormError");
  
  if (errorEl) errorEl.textContent = "";
  
  const container = document.getElementById("kpCategoriesContainer");
  if (container) {
    container.innerHTML = "";
    categoryList.forEach(catName => {
      const wrapper = document.createElement("label");
      wrapper.style.display = "flex";
      wrapper.style.alignItems = "center";
      wrapper.style.gap = "6px";
      wrapper.style.fontSize = "13px";
      wrapper.style.cursor = "pointer";
      wrapper.style.fontWeight = "normal";
      wrapper.style.margin = "0 8px 8px 0";
      wrapper.style.color = "var(--ink)";
      
      const chk = document.createElement("input");
      chk.type = "checkbox";
      chk.value = catName;
      chk.style.width = "auto";
      chk.style.minHeight = "auto";
      chk.style.margin = "0";
      
      chk.addEventListener("change", () => {
        const checkedBoxes = container.querySelectorAll("input[type='checkbox']:checked");
        const selected = Array.from(checkedBoxes).map(cb => cb.value);
        catEl.value = selected.join(", ");
      });
      
      wrapper.appendChild(chk);
      wrapper.appendChild(document.createTextNode(catName));
      container.appendChild(wrapper);
    });
  }

  if (kp) {
    titleEl.textContent = "Modifier l'Imprimante Cuisine";
    idEl.value = kp.id;
    nameEl.value = kp.name;
    ipEl.value = kp.ip;
    portEl.value = kp.port;
    catEl.value = kp.categories || "";
    activeEl.checked = kp.active;
    
    if (container) {
      const currentCats = (kp.categories || "").split(",").map(c => c.trim()).filter(Boolean);
      container.querySelectorAll("input[type='checkbox']").forEach(chk => {
        chk.checked = currentCats.includes(chk.value);
      });
    }
  } else {
    titleEl.textContent = "Ajouter une Imprimante Cuisine";
    idEl.value = "";
    nameEl.value = "";
    ipEl.value = "192.168.1.";
    portEl.value = "9100";
    catEl.value = "";
    activeEl.checked = true;
    
    if (container) {
      container.querySelectorAll("input[type='checkbox']").forEach(chk => {
        chk.checked = false;
      });
    }
  }
  dialog.showModal();
}

function saveKitchenPrinter(event) {
  event.preventDefault();
  const id = document.getElementById("kpId").value;
  const name = document.getElementById("kpName").value.trim();
  const ip = document.getElementById("kpIp").value.trim();
  const port = parseInt(document.getElementById("kpPort").value, 10) || 9100;
  const categories = document.getElementById("kpCategories").value.trim();
  const active = document.getElementById("kpActive").checked;
  
  if (!name || !ip) {
    document.getElementById("kpFormError").textContent = "Veuillez remplir tous les champs.";
    return;
  }
  
  if (!printerSettings.kitchenPrinters) {
    printerSettings.kitchenPrinters = [];
  }
  
  if (id) {
    const kp = printerSettings.kitchenPrinters.find(p => p.id === id);
    if (kp) {
      kp.name = name;
      kp.ip = ip;
      kp.port = port;
      kp.categories = categories;
      kp.active = active;
    }
  } else {
    printerSettings.kitchenPrinters.push({
      id: "kp_" + Date.now(),
      name,
      ip,
      port,
      categories,
      active
    });
  }
  
  savePrinterSettings();
  renderKitchenPrintersList();
  document.getElementById("kitchenPrinterDialog").close();
}

function deleteKitchenPrinter(id) {
  if (confirm("Supprimer cette imprimante cuisine ?")) {
    printerSettings.kitchenPrinters = printerSettings.kitchenPrinters.filter(p => p.id !== id);
    savePrinterSettings();
    renderKitchenPrintersList();
  }
}

function initKitchenPrintersBindings() {
  const addBtn = document.getElementById("addKitchenPrinterBtn");
  if (addBtn) {
    addBtn.addEventListener("click", () => openKitchenPrinterModal(null));
  }
  
  const cancelBtn = document.getElementById("cancelKpBtn");
  if (cancelBtn) {
    cancelBtn.addEventListener("click", () => {
      document.getElementById("kitchenPrinterDialog").close();
    });
  }
  
  const form = document.getElementById("kitchenPrinterForm");
  if (form) {
    form.addEventListener("submit", saveKitchenPrinter);
  }
  
  const testTicketBtn = document.getElementById("testTicketPrinterBtn");
  if (testTicketBtn) {
    testTicketBtn.addEventListener("click", () => {
      const ip = document.getElementById("printerTicketIp")?.value;
      const port = document.getElementById("printerTicketPort")?.value;
      sendTestPrintJob("Imprimante Ticket Client", ip, port);
    });
  }
}

// Dashboard filters populating and listeners bindings
function populateDashboardFilters() {
  const userFilter = document.getElementById("statsUserFilter");
  if (userFilter) {
    const currentVal = userFilter.value;
    userFilter.innerHTML = '<option value="Tous">Tous les utilisateurs</option>';
    const users = Array.from(new Set([
      ...userAccounts.map(u => u.username),
      ...(state.sales || []).map(s => s.user?.username).filter(Boolean)
    ]));
    users.forEach(u => {
      const opt = document.createElement("option");
      opt.value = u;
      opt.textContent = u;
      userFilter.appendChild(opt);
    });
    if (users.includes(currentVal)) {
      userFilter.value = currentVal;
    }
  }

  const catFilter = document.getElementById("statsCategoryFilter");
  if (catFilter) {
    const currentVal = catFilter.value;
    catFilter.innerHTML = '<option value="Tous">Toutes les catégories</option>';
    categoryList.forEach(c => {
      const opt = document.createElement("option");
      opt.value = c;
      opt.textContent = c;
      catFilter.appendChild(opt);
    });
    if (categoryList.includes(currentVal)) {
      catFilter.value = currentVal;
    }
  }

  const prodFilter = document.getElementById("statsProductFilter");
  if (prodFilter) {
    const currentVal = prodFilter.value;
    prodFilter.innerHTML = '<option value="Tous">Tous les produits</option>';
    products.forEach(p => {
      const opt = document.createElement("option");
      opt.value = p.id;
      opt.textContent = p.name;
      prodFilter.appendChild(opt);
    });
    const hasProd = products.some(p => p.id === currentVal);
    if (hasProd) {
      prodFilter.value = currentVal;
    }
  }
}

function initDashboardFiltersBindings() {
  const filterIds = ["statsStartDate", "statsEndDate", "statsUserFilter", "statsCategoryFilter", "statsProductFilter"];
  filterIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("change", () => {
        renderDashboard();
      });
    }
  });
  
  // Set default dates for stats filters on first load if not set
  const startEl = document.getElementById("statsStartDate");
  const endEl = document.getElementById("statsEndDate");
  if (startEl && !startEl.value) {
    const d = new Date();
    const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
    startEl.value = firstDay.toISOString().split("T")[0];
  }
  if (endEl && !endEl.value) {
    endEl.value = new Date().toISOString().split("T")[0];
  }
}

// Stock movements logging and history UI
function logStockMovement(productId, type, qty, oldStock, newStock) {
  if (!state.stockMovements) {
    state.stockMovements = [];
  }
  const entry = {
    id: "sm_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    date: new Date().toISOString(),
    productId,
    productName: products.find(p => p.id === productId)?.name || `Article #${productId}`,
    type, // 'Initialisation', 'Ajustement', 'Vente', 'Retour de vente'
    qty,
    oldStock,
    newStock,
    user: state.user?.username || "Système"
  };
  state.stockMovements.push(entry);
  localStorage.setItem("smart_stock_movements", JSON.stringify(state.stockMovements));
}

function renderStockMovementsList() {
  const tbody = document.getElementById("stockMovementsTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const startVal = document.getElementById("smFilterStartDate")?.value;
  const endVal = document.getElementById("smFilterEndDate")?.value;
  const typeVal = document.getElementById("smFilterType")?.value || "Tous";
  
  const startLimit = startVal ? new Date(startVal + "T00:00:00") : null;
  const endLimit = endVal ? new Date(endVal + "T23:59:59") : null;
  
  const filtered = (state.stockMovements || []).filter(sm => {
    const smDate = new Date(sm.date);
    if (startLimit && smDate < startLimit) return false;
    if (endLimit && smDate > endLimit) return false;
    
    if (typeVal !== "Tous" && sm.type !== typeVal) return false;
    
    return true;
  });
  
  const sorted = [...filtered].reverse(); // newest first
  
  if (sorted.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="text-center">Aucun mouvement de stock enregistré</td></tr>';
    return;
  }
  
  sorted.forEach(sm => {
    const row = document.createElement("tr");
    
    const dateStr = new Date(sm.date).toLocaleString("fr-MA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    
    let typeClass = "";
    if (sm.type === "Vente") typeClass = "color: var(--danger); font-weight: bold;";
    else if (sm.type === "Retour de vente") typeClass = "color: var(--ok); font-weight: bold;";
    else if (sm.type === "Ajustement") typeClass = "color: var(--accent); font-weight: bold;";
    else if (sm.type === "Initialisation") typeClass = "color: var(--primary);";
    
    let qtySign = "";
    if (sm.type === "Vente") qtySign = "-";
    else if (sm.type === "Retour de vente" || sm.type === "Initialisation") qtySign = "+";
    else if (sm.type === "Ajustement") {
      qtySign = sm.newStock >= sm.oldStock ? "+" : "-";
    }
    
    row.innerHTML = `
      <td>${dateStr}</td>
      <td><strong>${sm.productName}</strong> <span style="font-size:11px; color:var(--muted);">(${sm.productId})</span></td>
      <td><span style="${typeClass}">${sm.type}</span></td>
      <td class="text-right"><strong>${qtySign}${sm.qty}</strong></td>
      <td class="text-right">${sm.oldStock}</td>
      <td class="text-right">${sm.newStock}</td>
      <td><code>${sm.user}</code></td>
    `;
    
    tbody.appendChild(row);
  });
}

function initStockMovementsBindings() {
  const viewBtn = document.getElementById("viewStockMovementsBtn");
  if (viewBtn) {
    viewBtn.addEventListener("click", () => {
      renderStockMovementsList();
      document.getElementById("stockMovementsDialog").showModal();
    });
  }
  
  const clearBtn = document.getElementById("clearSmHistoryBtn");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      if (confirm("Êtes-vous sûr de vouloir vider TOUT l'historique des mouvements de stock ? Cette opération est irréversible.")) {
        state.stockMovements = [];
        localStorage.setItem("smart_stock_movements", JSON.stringify([]));
        renderStockMovementsList();
        render();
      }
    });
  }
  
  // Bind filters
  ["smFilterStartDate", "smFilterEndDate", "smFilterType"].forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("change", renderStockMovementsList);
    }
  });
  
  // Set default dates for stock movement filters
  const startEl = document.getElementById("smFilterStartDate");
  const endEl = document.getElementById("smFilterEndDate");
  if (startEl && !startEl.value) {
    const d = new Date();
    const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
    startEl.value = firstDay.toISOString().split("T")[0];
  }
  if (endEl && !endEl.value) {
    endEl.value = new Date().toISOString().split("T")[0];
  }
}

// Chart.js global instances
let salesEvolutionChartInstance = null;
let productsQuantityChartInstance = null;
let categoryChartInstance = null;
let channelsChartInstance = null;
let paymentsChartInstance = null;
let userPerformanceChartInstance = null;

function renderDashboardCharts(filteredSales, prodSales, catSales) {
  if (salesEvolutionChartInstance) salesEvolutionChartInstance.destroy();
  if (productsQuantityChartInstance) productsQuantityChartInstance.destroy();
  if (categoryChartInstance) categoryChartInstance.destroy();
  if (channelsChartInstance) channelsChartInstance.destroy();
  if (paymentsChartInstance) paymentsChartInstance.destroy();
  if (userPerformanceChartInstance) userPerformanceChartInstance.destroy();

  const primaryColor = '#155e75';
  const primaryLightColor = '#0f766e';
  const accentColor = '#f59e0b';
  const okColor = '#15803d';
  
  // Chart 1: Sales Evolution (Daily CA)
  const dailyData = {};
  filteredSales.forEach(s => {
    const dStr = new Date(s.date).toLocaleDateString("fr-MA");
    dailyData[dStr] = (dailyData[dStr] || 0) + s.total;
  });
  
  const evolutionLabels = Object.keys(dailyData);
  const evolutionValues = Object.values(dailyData);
  
  const ctxEvolution = document.getElementById("salesEvolutionChart")?.getContext("2d");
  if (ctxEvolution) {
    salesEvolutionChartInstance = new Chart(ctxEvolution, {
      type: 'line',
      data: {
        labels: evolutionLabels,
        datasets: [{
          label: 'Chiffre d\'Affaires (DH)',
          data: evolutionValues,
          borderColor: primaryColor,
          backgroundColor: 'rgba(21, 94, 117, 0.1)',
          fill: true,
          tension: 0.3,
          borderWidth: 2
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { display: false }
        },
        scales: {
          y: { beginAtZero: true }
        }
      }
    });
  }

  // Chart 2: Product quantities sold
  const sortedProds = Object.values(prodSales).sort((a, b) => b.qty - a.qty).slice(0, 8);
  const prodLabels = sortedProds.map(p => p.name);
  const prodQuantities = sortedProds.map(p => p.qty);
  
  const ctxProdQty = document.getElementById("productsQuantityChart")?.getContext("2d");
  if (ctxProdQty) {
    productsQuantityChartInstance = new Chart(ctxProdQty, {
      type: 'bar',
      data: {
        labels: prodLabels,
        datasets: [{
          label: 'Unités vendues',
          data: prodQuantities,
          backgroundColor: primaryLightColor,
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }

  // Chart 3: Category share
  const catLabels = Object.keys(catSales).filter(cat => catSales[cat] > 0);
  const catValues = Object.values(catSales).filter(val => val > 0);
  const ctxCat = document.getElementById("categoryChart")?.getContext("2d");
  if (ctxCat) {
    categoryChartInstance = new Chart(ctxCat, {
      type: 'pie',
      data: {
        labels: catLabels,
        datasets: [{
          data: catValues,
          backgroundColor: [primaryColor, primaryLightColor, accentColor, okColor, '#a855f7', '#ec4899', '#6366f1']
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 12, font: { size: 10 } } }
        }
      }
    });
  }

  // Chart 4 & 5: Channels & Payments
  let surPlaceCA = 0;
  let glovoCA = 0;
  let cashCA = 0;
  let cardCA = 0;
  
  filteredSales.forEach(s => {
    if (s.canal === "Glovo") glovoCA += s.total;
    else surPlaceCA += s.total;
    
    if (s.paymentMode === "Carte bancaire") cardCA += s.total;
    else cashCA += s.total;
  });
  
  const ctxChannels = document.getElementById("channelsChart")?.getContext("2d");
  if (ctxChannels) {
    channelsChartInstance = new Chart(ctxChannels, {
      type: 'doughnut',
      data: {
        labels: ['Sur place', 'Glovo'],
        datasets: [{
          data: [surPlaceCA, glovoCA],
          backgroundColor: [primaryColor, accentColor]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } }
        }
      }
    });
  }

  const ctxPayments = document.getElementById("paymentsChart")?.getContext("2d");
  if (ctxPayments) {
    paymentsChartInstance = new Chart(ctxPayments, {
      type: 'doughnut',
      data: {
        labels: ['Espèces', 'Carte bancaire'],
        datasets: [{
          data: [cashCA, cardCA],
          backgroundColor: [okColor, primaryLightColor]
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
          legend: { position: 'bottom', labels: { boxWidth: 10, font: { size: 9 } } }
        }
      }
    });
  }

  // Chart 6: User performance
  const userPerformance = {};
  filteredSales.forEach(s => {
    const uName = s.user?.name || 'Inconnu';
    userPerformance[uName] = (userPerformance[uName] || 0) + s.total;
  });
  const userLabels = Object.keys(userPerformance);
  const userValues = Object.values(userPerformance);
  
  const ctxUser = document.getElementById("userPerformanceChart")?.getContext("2d");
  if (ctxUser) {
    userPerformanceChartInstance = new Chart(ctxUser, {
      type: 'bar',
      data: {
        labels: userLabels,
        datasets: [{
          label: 'Chiffre d\'Affaires (DH)',
          data: userValues,
          backgroundColor: '#8b5cf6',
          borderRadius: 4
        }]
      },
      options: {
        responsive: true,
        maintainAspectRatio: false,
        plugins: { legend: { display: false } },
        scales: { y: { beginAtZero: true } }
      }
    });
  }
}

// Reports page logic and exports
function populateReportsFilters() {
  const userFilter = document.getElementById("repUserFilter");
  if (userFilter) {
    const currentVal = userFilter.value;
    userFilter.innerHTML = '<option value="Tous">Tous les utilisateurs</option>';
    const users = Array.from(new Set([
      ...userAccounts.map(u => u.username),
      ...(state.sales || []).map(s => s.user?.username).filter(Boolean)
    ]));
    users.forEach(u => {
      const opt = document.createElement("option");
      opt.value = u;
      opt.textContent = u;
      userFilter.appendChild(opt);
    });
    if (users.includes(currentVal)) {
      userFilter.value = currentVal;
    }
  }
}

function getFilteredReportsSales() {
  const startVal = document.getElementById("repStartDate")?.value;
  const endVal = document.getElementById("repEndDate")?.value;
  const canalVal = document.getElementById("repCanalFilter")?.value || "Tous";
  const payVal = document.getElementById("repPaymentFilter")?.value || "Tous";
  const userVal = document.getElementById("repUserFilter")?.value || "Tous";
  
  const startLimit = startVal ? new Date(startVal + "T00:00:00") : null;
  const endLimit = endVal ? new Date(endVal + "T23:59:59") : null;
  
  return (state.sales || []).filter(s => {
    if (s.status === "cancelled") return false;
    
    const saleDate = new Date(s.date);
    if (startLimit && saleDate < startLimit) return false;
    if (endLimit && saleDate > endLimit) return false;
    
    if (canalVal !== "Tous" && s.canal !== canalVal) return false;
    if (payVal !== "Tous" && s.paymentMode !== payVal) return false;
    if (userVal !== "Tous" && s.user?.username !== userVal) return false;
    
    return true;
  });
}

function renderAdminReports() {
  const tbody = document.getElementById("reportsPreviewTableBody");
  if (!tbody) return;
  tbody.innerHTML = "";
  
  const filtered = getFilteredReportsSales();
  
  if (filtered.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="text-center">Aucune transaction ne correspond aux critères de recherche</td></tr>';
    return;
  }
  
  const sorted = [...filtered].reverse();
  
  sorted.forEach(sale => {
    const row = document.createElement("tr");
    
    const dateStr = new Date(sale.date).toLocaleString("fr-MA", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
    
    const desc = sale.lines.map(line => {
      const p = products.find(item => item.id === line.id);
      return `${line.qty}x ${p ? p.name : `ID:${line.id}`}`;
    }).join(", ");
    
    row.innerHTML = `
      <td><strong>#${sale.ticketNo}</strong></td>
      <td>${dateStr}</td>
      <td><span class="badge ${sale.canal === 'Glovo' ? 'badge-warning' : 'badge-success'}">${sale.canal}</span></td>
      <td><code>${sale.paymentMode}</code></td>
      <td>${sale.user?.name || "Caissier"}</td>
      <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${desc}">${desc}</td>
      <td class="text-right">${money(sale.subtotal)}</td>
      <td class="text-right">${money(sale.tax)}</td>
      <td class="text-right"><strong>${money(sale.total)}</strong></td>
    `;
    
    tbody.appendChild(row);
  });
}

function exportExcel() {
  const filtered = getFilteredReportsSales();
  if (filtered.length === 0) {
    alert("Aucune donnée à exporter.");
    return;
  }
  
  const rawRows = [];
  filtered.forEach(sale => {
    const dateStr = new Date(sale.date).toLocaleDateString("fr-MA");
    sale.lines.forEach(line => {
      const p = products.find(item => item.id === line.id);
      const category = p ? p.category : "Autre";
      const name = p ? p.name : `Article #${line.id}`;
      const unitPrice = line.price !== undefined ? line.price : (p ? p.price : 0);
      const discount = line.discount || 0;
      
      const lineHT = unitPrice * line.qty * (1 - discount / 100);
      const taxRate = p ? p.tax : 0;
      const lineTVA = lineHT * taxRate;
      const lineTTC = lineHT * (1 + taxRate);
      
      rawRows.push({
        "Date": dateStr,
        "N° Ticket": sale.ticketNo,
        "Canal de vente": sale.canal,
        "Mode de paiement": sale.paymentMode,
        "Produit": name,
        "Catégorie": category,
        "Quantité": line.qty,
        "Prix Unitaire (DH)": Number(unitPrice.toFixed(2)),
        "Remise (%)": discount,
        "Montant HT (DH)": Number(lineHT.toFixed(2)),
        "TVA (DH)": Number(lineTVA.toFixed(2)),
        "Total TTC (DH)": Number(lineTTC.toFixed(2)),
        "Caissier": sale.user?.name || sale.user?.username || "Système"
      });
    });
  });
  
  let totalRevenue = 0;
  let surPlaceRevenue = 0;
  let glovoRevenue = 0;
  let cashRevenue = 0;
  let cardRevenue = 0;
  let totalQty = 0;
  
  filtered.forEach(sale => {
    totalRevenue += sale.total;
    if (sale.canal === "Glovo") glovoRevenue += sale.total;
    else surPlaceRevenue += sale.total;
    
    if (sale.paymentMode === "Carte bancaire") cardRevenue += sale.total;
    else cashRevenue += sale.total;
    
    sale.lines.forEach(l => { totalQty += l.qty; });
  });
  
  const remainingStockVal = products.reduce((sum, p) => sum + (p.stock || 0) * p.price, 0);
  const flowRate = (totalRevenue + remainingStockVal) > 0 ? ((totalRevenue / (totalRevenue + remainingStockVal)) * 100).toFixed(1) + "%" : "0.0%";
  
  const indicatorsRows = [
    { "Indicateur": "Période", "Valeur": "Du " + (document.getElementById("repStartDate")?.value || "début") + " au " + (document.getElementById("repEndDate")?.value || "fin") },
    { "Indicateur": "Nombre de tickets de caisse", "Valeur": filtered.length },
    { "Indicateur": "Quantité totale d'articles vendus", "Valeur": totalQty },
    { "Indicateur": "Chiffre d'Affaires Total (DH)", "Valeur": Number(totalRevenue.toFixed(2)) },
    { "Indicateur": "CA Canal Sur place (DH)", "Valeur": Number(surPlaceRevenue.toFixed(2)) },
    { "Indicateur": "CA Canal Glovo (DH)", "Valeur": Number(glovoRevenue.toFixed(2)) },
    { "Indicateur": "CA Mode Espèces (DH)", "Valeur": Number(cashRevenue.toFixed(2)) },
    { "Indicateur": "CA Mode Carte bancaire (DH)", "Valeur": Number(cardRevenue.toFixed(2)) },
    { "Indicateur": "Taux d'écoulement du stock", "Valeur": flowRate }
  ];
  
  try {
    const wb = XLSX.utils.book_new();
    
    const wsRaw = XLSX.utils.json_to_sheet(rawRows);
    XLSX.utils.book_append_sheet(wb, wsRaw, "Transactions");
    
    const wsInd = XLSX.utils.json_to_sheet(indicatorsRows);
    XLSX.utils.book_append_sheet(wb, wsInd, "Indicateurs");
    
    XLSX.writeFile(wb, "Rapport_Ventes_" + new Date().toISOString().split("T")[0] + ".xlsx");
  } catch (err) {
    console.error("Excel export error:", err);
    alert("Erreur lors de l'exportation Excel : " + err.message);
  }
}

function exportPdf() {
  const filtered = getFilteredReportsSales();
  if (filtered.length === 0) {
    alert("Aucune donnée à exporter.");
    return;
  }
  
  const element = document.createElement("div");
  element.style.padding = "24px";
  element.style.fontFamily = "Arial, sans-serif";
  element.style.color = "#333";
  
  let totalRevenue = 0;
  let surPlaceRevenue = 0;
  let glovoRevenue = 0;
  let cashRevenue = 0;
  let cardRevenue = 0;
  let totalQty = 0;
  
  filtered.forEach(sale => {
    totalRevenue += sale.total;
    if (sale.canal === "Glovo") glovoRevenue += sale.total;
    else surPlaceRevenue += sale.total;
    
    if (sale.paymentMode === "Carte bancaire") cardRevenue += sale.total;
    else cashRevenue += sale.total;
    
    sale.lines.forEach(l => { totalQty += l.qty; });
  });

  const startVal = document.getElementById("repStartDate")?.value || "début";
  const endVal = document.getElementById("repEndDate")?.value || "fin";
  
  element.innerHTML = `
    <div style="display:flex; justify-content:space-between; align-items:center; border-bottom: 2px solid #155e75; padding-bottom: 12px; margin-bottom: 20px;">
      <div>
        <h1 style="margin:0; font-size:22px; color:#155e75;">Rapport de ventes</h1>
        <p style="margin:4px 0 0; font-size:11px; color:#666;">Généré le ${new Date().toLocaleString("fr-MA")}</p>
      </div>
      <div style="text-align:right;">
        <h3 style="margin:0; color:#111; font-size:16px;">Caisse Enregistreuse PWA</h3>
        <p style="margin:4px 0 0; font-size:11px; color:#666;">Période: du ${startVal} au ${endVal}</p>
      </div>
    </div>
    
    <div style="display:grid; grid-template-columns: repeat(4, 1fr); gap: 12px; margin-bottom: 24px;">
      <div style="background:#f1f5f9; padding:10px; border-radius:6px; border:1px solid #cbd5e1; text-align:center;">
        <span style="font-size:9px; text-transform:uppercase; color:#475569; display:block; font-weight:bold;">Chiffre d'Affaires</span>
        <strong style="font-size:14px; color:#155e75; display:block; margin-top:4px;">${money(totalRevenue)}</strong>
      </div>
      <div style="background:#f1f5f9; padding:10px; border-radius:6px; border:1px solid #cbd5e1; text-align:center;">
        <span style="font-size:9px; text-transform:uppercase; color:#475569; display:block; font-weight:bold;">Tickets émis</span>
        <strong style="font-size:14px; color:#0f766e; display:block; margin-top:4px;">${filtered.length}</strong>
      </div>
      <div style="background:#f1f5f9; padding:10px; border-radius:6px; border:1px solid #cbd5e1; text-align:center;">
        <span style="font-size:9px; text-transform:uppercase; color:#475569; display:block; font-weight:bold;">Articles vendus</span>
        <strong style="font-size:14px; color:#15803d; display:block; margin-top:4px;">${totalQty}</strong>
      </div>
      <div style="background:#f1f5f9; padding:10px; border-radius:6px; border:1px solid #cbd5e1; text-align:center;">
        <span style="font-size:9px; text-transform:uppercase; color:#475569; display:block; font-weight:bold;">Répartition canal</span>
        <span style="font-size:10px; display:block; margin-top:4px; font-weight:bold;">SP:${money(surPlaceRevenue)}|GL:${money(glovoRevenue)}</span>
      </div>
    </div>
    
    <h3 style="color:#155e75; margin-bottom:10px; border-bottom: 1px solid #e2e8f0; padding-bottom:6px; font-size:14px;">Détails des Ventes</h3>
    
    <table style="width:100%; border-collapse:collapse; font-size:10px; text-align:left;">
      <thead>
        <tr style="background:#e2e8f0; color:#1e293b;">
          <th style="padding:6px; border:1px solid #cbd5e1;">Ticket</th>
          <th style="padding:6px; border:1px solid #cbd5e1;">Date & Heure</th>
          <th style="padding:6px; border:1px solid #cbd5e1;">Canal</th>
          <th style="padding:6px; border:1px solid #cbd5e1;">Paiement</th>
          <th style="padding:6px; border:1px solid #cbd5e1;">Articles</th>
          <th style="padding:6px; border:1px solid #cbd5e1; text-align:right;">HT (DH)</th>
          <th style="padding:6px; border:1px solid #cbd5e1; text-align:right;">TTC (DH)</th>
        </tr>
      </thead>
      <tbody>
        ${filtered.map(s => {
          const dateStr = new Date(s.date).toLocaleString("fr-MA", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
          });
          const desc = s.lines.map(line => {
            const p = products.find(item => item.id === line.id);
            return `${line.qty}x ${p ? p.name : `ID:${line.id}`}`;
          }).join(", ");
          return `
            <tr>
              <td style="padding:6px; border:1px solid #cbd5e1;">#${s.ticketNo}</td>
              <td style="padding:6px; border:1px solid #cbd5e1;">${dateStr}</td>
              <td style="padding:6px; border:1px solid #cbd5e1;">${s.canal}</td>
              <td style="padding:6px; border:1px solid #cbd5e1;">${s.paymentMode}</td>
              <td style="padding:6px; border:1px solid #cbd5e1; max-width:180px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">${desc}</td>
              <td style="padding:6px; border:1px solid #cbd5e1; text-align:right;">${s.subtotal.toFixed(2)}</td>
              <td style="padding:6px; border:1px solid #cbd5e1; text-align:right; font-weight:bold;">${s.total.toFixed(2)}</td>
            </tr>
          `;
        }).join("")}
      </tbody>
    </table>
  `;
  
  const opt = {
    margin:       10,
    filename:     'Rapport_Ventes_' + new Date().toISOString().split("T")[0] + '.pdf',
    image:        { type: 'jpeg', quality: 0.98 },
    html2canvas:  { scale: 2 },
    jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
  };
  
  html2pdf().set(opt).from(element).save().catch(err => {
    console.error("PDF export error:", err);
    alert("Erreur lors de l'exportation PDF : " + err.message);
  });
}

function initReportsBindings() {
  const ids = ["repStartDate", "repEndDate", "repCanalFilter", "repPaymentFilter", "repUserFilter"];
  ids.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("change", renderAdminReports);
    }
  });
  
  const excelBtn = document.getElementById("btnExportExcel");
  if (excelBtn) {
    excelBtn.addEventListener("click", exportExcel);
  }
  const pdfBtn = document.getElementById("btnExportPdf");
  if (pdfBtn) {
    pdfBtn.addEventListener("click", exportPdf);
  }
  
  const startEl = document.getElementById("repStartDate");
  const endEl = document.getElementById("repEndDate");
  if (startEl && !startEl.value) {
    const d = new Date();
    const firstDay = new Date(d.getFullYear(), d.getMonth(), 1);
    startEl.value = firstDay.toISOString().split("T")[0];
  }
  if (endEl && !endEl.value) {
    endEl.value = new Date().toISOString().split("T")[0];
  }
}

// Printer test utility
async function sendTestPrintJob(name, ip, port) {
  if (!ip) {
    alert("Veuillez renseigner l'adresse IP de l'imprimante.");
    return;
  }
  const realPort = parseInt(port, 10) || 9100;
  const proxyUrl = document.getElementById("printerProxyIp")?.value || printerSettings.proxyUrl;
  
  if (!proxyUrl) {
    alert("Veuillez configurer l'adresse du proxy d'impression WDLink.");
    return;
  }

  try {
    const builder = new EscPosBuilder();
    builder.init();
    builder.align('center');
    builder.bold(true);
    builder.size('double');
    builder.textLine("TEST D'IMPRESSION");
    builder.size('normal');
    builder.bold(false);
    builder.textLine("==================================");
    builder.align('left');
    builder.textLine(`Imprimante: ${name}`);
    builder.textLine(`Adresse IP: ${ip}`);
    builder.textLine(`Port RAW:   ${realPort}`);
    builder.textLine(`Date:       ${new Date().toLocaleString("fr-MA")}`);
    builder.textLine("==================================");
    builder.align('center');
    builder.textLine("Connexion reussie !");
    builder.textLine("Le proxy et l'imprimante communiquent.");
    builder.feed(4);
    builder.cut();
    
    const b64 = builder.toBase64();
    await sendToProxyPrinter(proxyUrl, ip, realPort, b64);
    alert(`Impression de test envoyée avec succès à ${name} (${ip}:${realPort}).`);
  } catch (err) {
    console.error("Test print failed:", err);
    alert(`Échec de l'impression de test sur ${name} (${ip}:${realPort}) :\n${err.message}`);
  }
}

// Database Backup / Restore & Audit Logger (IndexedDB & JSZip)
const DB_NAME = "SmartCaisseBackupDB";
const DB_VERSION = 1;
const STORE_NAME = "backups";

function getBackupDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = event => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: "id" });
      }
    };
    request.onsuccess = event => resolve(event.target.result);
    request.onerror = event => reject(event.target.error);
  });
}

async function saveBackupBlob(id, blob) {
  const db = await getBackupDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.put({ id, data: blob });
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function getBackupBlob(id) {
  const db = await getBackupDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readonly");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.get(id);
    request.onsuccess = () => resolve(request.result?.data);
    request.onerror = () => reject(request.error);
  });
}

async function deleteBackupBlob(id) {
  const db = await getBackupDB();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction(STORE_NAME, "readwrite");
    const store = transaction.objectStore(STORE_NAME);
    const request = store.delete(id);
    request.onsuccess = () => resolve();
    request.onerror = () => reject(request.error);
  });
}

async function generateBackupData() {
  const keys = [
    "smart_products",
    "smart_categories",
    "smart_printers",
    "smart_sales",
    "smart_sessions",
    "smart_ticket_no",
    "smart_users",
    "smart_stock_movements",
    "smart_backups",
    "smart_backup_audit",
    "smart_auto_backup_settings"
  ];
  
  const data = {};
  keys.forEach(key => {
    data[key] = localStorage.getItem(key);
  });
  
  const zip = new JSZip();
  zip.file("database.json", JSON.stringify(data, null, 2));
  
  const meta = {
    version: "1.0",
    date: new Date().toISOString(),
    system: "SMART Caisse PWA",
    backupType: "Full"
  };
  zip.file("metadata.json", JSON.stringify(meta, null, 2));
  
  return await zip.generateAsync({ type: "blob" });
}

async function restoreBackupData(file) {
  try {
    const zip = await JSZip.loadAsync(file);
    
    const dbFile = zip.file("database.json");
    if (!dbFile) {
      throw new Error("Fichier database.json manquant dans l'archive.");
    }
    
    const dbContent = await dbFile.async("string");
    const data = JSON.parse(dbContent);
    
    if (!data.smart_products) {
      throw new Error("Le fichier de sauvegarde est corrompu ou invalide (smart_products manquant).");
    }
    
    Object.entries(data).forEach(([key, val]) => {
      if (val !== null) {
        localStorage.setItem(key, val);
      } else {
        localStorage.removeItem(key);
      }
    });
    
    return true;
  } catch (err) {
    console.error("Restore failed:", err);
    throw err;
  }
}

function logBackupAudit(operation, filename, result, errorMsg = "") {
  if (!state.backupAudit) {
    state.backupAudit = [];
  }
  const entry = {
    id: "aud_" + Date.now() + "_" + Math.floor(Math.random()*1000),
    date: new Date().toISOString(),
    user: state.user?.username || "Système",
    operation,
    filename,
    result,
    details: errorMsg
  };
  state.backupAudit.push(entry);
  localStorage.setItem("smart_backup_audit", JSON.stringify(state.backupAudit));
}

function renderAdminBackup() {
  const isLogged = Boolean(state.user);
  if (!isLogged || state.user.role !== "admin") {
    alert("Accès refusé. Cette section est réservée à l'administrateur système.");
    switchAdminTab("dashboard");
    return;
  }

  const historyTbody = document.getElementById("backupsHistoryTableBody");
  if (historyTbody) {
    historyTbody.innerHTML = "";
    const list = state.backups || [];
    if (list.length === 0) {
      historyTbody.innerHTML = '<tr><td colspan="4" class="text-center">Aucune sauvegarde locale disponible</td></tr>';
    } else {
      const sorted = [...list].reverse();
      sorted.forEach(bk => {
        const row = document.createElement("tr");
        
        const dateStr = new Date(bk.date).toLocaleString("fr-MA", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit"
        });
        
        let sizeText = "";
        if (bk.size > 1024 * 1024) sizeText = (bk.size / (1024 * 1024)).toFixed(2) + " MB";
        else if (bk.size > 1024) sizeText = (bk.size / 1024).toFixed(1) + " KB";
        else sizeText = bk.size + " Bytes";

        row.innerHTML = `
          <td><strong>${bk.filename}</strong></td>
          <td>${dateStr}</td>
          <td class="text-right">${sizeText}</td>
          <td class="text-center">
            <div class="action-buttons">
              <button type="button" class="download-bk-btn" data-id="${bk.id}" style="background: var(--primary); color: white; border-color: var(--primary);">📥</button>
              <button type="button" class="restore-bk-btn" data-id="${bk.id}" style="background: var(--ok); color: white; border-color: var(--ok);">🔄 Restaurer</button>
              <button type="button" class="delete-bk-btn" data-id="${bk.id}" style="background: var(--danger); color: white; border-color: var(--danger);">Suppr</button>
            </div>
          </td>
        `;
        
        row.querySelector(".download-bk-btn").addEventListener("click", () => downloadBackup(bk.id, bk.filename));
        row.querySelector(".restore-bk-btn").addEventListener("click", () => triggerRestoreLocalBackup(bk.id, bk.filename));
        row.querySelector(".delete-bk-btn").addEventListener("click", () => triggerDeleteBackup(bk.id, bk.filename));
        
        historyTbody.appendChild(row);
      });
    }
  }

  const auditTbody = document.getElementById("backupAuditTableBody");
  if (auditTbody) {
    auditTbody.innerHTML = "";
    const list = state.backupAudit || [];
    if (list.length === 0) {
      auditTbody.innerHTML = '<tr><td colspan="5" class="text-center">Aucune opération enregistrée dans le journal d\'audit</td></tr>';
    } else {
      const sorted = [...list].reverse().slice(0, 50);
      sorted.forEach(entry => {
        const row = document.createElement("tr");
        
        const dateStr = new Date(entry.date).toLocaleString("fr-MA", {
          day: "2-digit",
          month: "2-digit",
          year: "numeric",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit"
        });
        
        const resClass = entry.result === "Succès" ? "color: var(--ok); font-weight: bold;" : "color: var(--danger); font-weight: bold;";
        
        row.innerHTML = `
          <td>${dateStr}</td>
          <td><code>${entry.user}</code></td>
          <td><strong>${entry.operation}</strong></td>
          <td style="max-width: 250px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap;" title="${entry.filename}">${entry.filename || "-"}</td>
          <td><span style="${resClass}">${entry.result}</span> ${entry.details ? `<br><span style="font-size: 11px; color: var(--muted); font-style: italic;">${entry.details}</span>` : ""}</td>
        `;
        
        auditTbody.appendChild(row);
      });
    }
  }
}

async function downloadBackup(id, filename) {
  try {
    const blob = await getBackupBlob(id);
    if (!blob) {
      alert("Fichier de sauvegarde introuvable dans le stockage IndexedDB.");
      return;
    }
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  } catch (err) {
    alert("Erreur de téléchargement : " + err.message);
  }
}

async function triggerRestoreLocalBackup(id, filename) {
  if (!confirm(`ATTENTION ! Vous allez écraser TOUTES les données actuelles de la caisse pour restaurer la sauvegarde "${filename}". Cette opération est irréversible.\n\nVoulez-vous continuer ?`)) {
    return;
  }
  
  try {
    const blob = await getBackupBlob(id);
    if (!blob) {
      throw new Error("Blob introuvable dans la base IndexedDB.");
    }
    
    const success = await restoreBackupData(blob);
    if (success) {
      logBackupAudit("Restauration", filename, "Succès");
      alert("Restauration réussie ! L'application va se recharger pour appliquer les modifications.");
      window.location.reload();
    }
  } catch (err) {
    logBackupAudit("Restauration", filename, "Échec", err.message);
    alert(`Échec de la restauration : ${err.message}`);
  }
}

async function triggerDeleteBackup(id, filename) {
  if (!confirm(`Voulez-vous supprimer définitivement la sauvegarde "${filename}" ?`)) {
    return;
  }
  
  try {
    await deleteBackupBlob(id);
    state.backups = (state.backups || []).filter(bk => bk.id !== id);
    localStorage.setItem("smart_backups", JSON.stringify(state.backups));
    renderAdminBackup();
  } catch (err) {
    alert("Erreur de suppression : " + err.message);
  }
}

async function executeManualBackup() {
  const btn = document.getElementById("btnCreateBackup");
  if (btn) {
    btn.disabled = true;
    btn.textContent = "Sauvegarde en cours...";
  }
  
  const d = new Date();
  const dateStr = d.toISOString().split("T")[0];
  const timeStr = d.toTimeString().split(" ")[0].replace(/:/g, "-").slice(0, 5);
  const filename = `Backup_SMART_Caisse_${dateStr}_${timeStr}.zip`;

  try {
    const blob = await generateBackupData();
    const id = "bk_" + Date.now();
    
    await saveBackupBlob(id, blob);
    
    if (!state.backups) state.backups = [];
    state.backups.push({
      id,
      filename,
      date: d.toISOString(),
      size: blob.size
    });
    localStorage.setItem("smart_backups", JSON.stringify(state.backups));
    
    logBackupAudit("Sauvegarde", filename, "Succès");
    alert(`Sauvegarde réussie ! Fichier enregistré localement :\n${filename}`);
    
    renderAdminBackup();
  } catch (err) {
    logBackupAudit("Sauvegarde", filename, "Échec", err.message);
    alert(`Échec de la sauvegarde : ${err.message}`);
  } finally {
    if (btn) {
      btn.disabled = false;
      btn.textContent = "Lancer la sauvegarde";
    }
  }
}

let selectedRestoreFile = null;

function initBackupBindings() {
  const createBtn = document.getElementById("btnCreateBackup");
  if (createBtn) {
    createBtn.addEventListener("click", executeManualBackup);
  }
  
  const uploadBtn = document.getElementById("btnUploadRestore");
  const fileInput = document.getElementById("restoreFileInput");
  const fileNameSpan = document.getElementById("restoreFileName");
  const executeRestoreBtn = document.getElementById("btnExecuteRestore");
  
  if (uploadBtn && fileInput) {
    uploadBtn.addEventListener("click", () => {
      fileInput.click();
    });
    
    fileInput.addEventListener("change", event => {
      const file = event.target.files[0];
      if (file) {
        selectedRestoreFile = file;
        fileNameSpan.textContent = file.name;
        executeRestoreBtn.style.display = "flex";
      } else {
        selectedRestoreFile = null;
        fileNameSpan.textContent = "Aucun fichier";
        executeRestoreBtn.style.display = "none";
      }
    });
  }
  
  if (executeRestoreBtn) {
    executeRestoreBtn.addEventListener("click", async () => {
      if (!selectedRestoreFile) return;
      
      if (!confirm(`ATTENTION ! Vous allez écraser TOUTES les données de la caisse pour restaurer la sauvegarde "${selectedRestoreFile.name}".\n\nVoulez-vous lancer la restauration ?`)) {
        return;
      }
      
      try {
        executeRestoreBtn.disabled = true;
        executeRestoreBtn.textContent = "Restauration en cours...";
        
        const success = await restoreBackupData(selectedRestoreFile);
        if (success) {
          logBackupAudit("Restauration", selectedRestoreFile.name, "Succès");
          alert("Restauration réussie ! L'application va se recharger pour appliquer les modifications.");
          window.location.reload();
        }
      } catch (err) {
        logBackupAudit("Restauration", selectedRestoreFile.name, "Échec", err.message);
        alert(`Échec de la restauration : ${err.message}`);
      } finally {
        executeRestoreBtn.disabled = false;
        executeRestoreBtn.textContent = "Restaurer les données";
        executeRestoreBtn.style.display = "none";
        fileNameSpan.textContent = "Aucun fichier";
        selectedRestoreFile = null;
      }
    });
  }
  
  const autoForm = document.getElementById("autoBackupForm");
  if (autoForm) {
    const settings = load("smart_auto_backup_settings", { freq: "none", time: "23:00", keep: 7, lastExecution: null });
    document.getElementById("backupFreq").value = settings.freq;
    document.getElementById("backupTime").value = settings.time;
    document.getElementById("backupKeepCount").value = settings.keep;
    
    autoForm.addEventListener("submit", event => {
      event.preventDefault();
      const freq = document.getElementById("backupFreq").value;
      const time = document.getElementById("backupTime").value;
      const keep = parseInt(document.getElementById("backupKeepCount").value, 10) || 7;
      
      localStorage.setItem("smart_auto_backup_settings", JSON.stringify({
        freq,
        time,
        keep,
        lastExecution: settings.lastExecution
      }));
      
      alert("Paramètres de sauvegarde automatique enregistrés avec succès.");
    });
  }
}

async function runAutoBackupCheck() {
  const settings = load("smart_auto_backup_settings", { freq: "none", time: "23:00", keep: 7, lastExecution: null });
  if (settings.freq === "none") return;
  
  const now = new Date();
  const todayStr = now.toISOString().split("T")[0];
  
  const [targetHour, targetMin] = settings.time.split(":").map(Number);
  const targetTime = new Date(now.getFullYear(), now.getMonth(), now.getDate(), targetHour, targetMin, 0, 0);
  
  if (now >= targetTime) {
    let shouldBackup = false;
    
    if (!settings.lastExecution) {
      shouldBackup = true;
    } else {
      const lastDate = new Date(settings.lastExecution);
      const diffMs = now - lastDate;
      const diffDays = diffMs / (1000 * 60 * 60 * 24);
      
      if (settings.freq === "daily" && diffDays >= 1) {
        shouldBackup = true;
      } else if (settings.freq === "weekly" && diffDays >= 7) {
        shouldBackup = true;
      } else if (settings.freq === "monthly" && diffDays >= 30) {
        shouldBackup = true;
      }
    }
    
    if (shouldBackup) {
      console.log("[Backup] Execution de la sauvegarde automatique programmee...");
      const filename = `Backup_Auto_SMART_Caisse_${todayStr}.zip`;
      
      try {
        const blob = await generateBackupData();
        const id = "bk_" + Date.now();
        
        await saveBackupBlob(id, blob);
        
        if (!state.backups) state.backups = [];
        state.backups.push({
          id,
          filename,
          date: now.toISOString(),
          size: blob.size
        });
        
        while (state.backups.length > settings.keep) {
          const oldest = state.backups.shift();
          await deleteBackupBlob(oldest.id).catch(e => console.error("Prune failed:", e));
        }
        
        localStorage.setItem("smart_backups", JSON.stringify(state.backups));
        
        settings.lastExecution = now.toISOString();
        localStorage.setItem("smart_auto_backup_settings", JSON.stringify(settings));
        
        logBackupAudit("Sauvegarde (Auto)", filename, "Succès");
        console.log(`[Backup] Sauvegarde automatique realisee avec succes : ${filename}`);
      } catch (err) {
        logBackupAudit("Sauvegarde (Auto)", filename, "Échec", err.message);
        console.error("[Backup] Echec de la sauvegarde automatique :", err);
      }
    }
  }
}
