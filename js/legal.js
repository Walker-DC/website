document.addEventListener('DOMContentLoaded', () => {
    // 1. Element References
    const subTabs = document.querySelectorAll('.sub-tab-btn');
    const docTitle = document.getElementById('document-title');
    const docContent = document.getElementById('document-content');
    const loadingEl = document.getElementById('loading');
    const langSelect = document.getElementById('lang-select');

    const FALLBACK_LANG = 'ko';
    const loadingTextEl = document.getElementById('loading-text');

    // Localized UI strings
    const uiStrings = {
        loading: {
            ko: '불러오는 중...',
            en: 'Loading...',
            ja: '読み込み中...',
            fr: 'Chargement...',
            de: 'Lädt...',
            it: 'Caricamento...',
            es: 'Cargando...',
            pt: 'Carregando...',
            ru: 'Загрузка...',
            vi: 'Đang tải...',
            'zh-TW': '載入中...'
        },
        error: {
            ko: '문서를 불러올 수 없습니다.',
            en: 'Unable to load the document.',
            ja: 'ドキュメントを読み込めませんでした。',
            fr: 'Impossible de charger le document.',
            de: 'Dokument konnte nicht geladen werden.',
            it: 'Impossibile caricare il documento.',
            es: 'No se pudo cargar el documento.',
            pt: 'Não foi possível carregar o documento.',
            ru: 'Не удалось загрузить документ.',
            vi: 'Không thể tải tài liệu.',
            'zh-TW': '無法載入文件。'
        },
        errorNotFound: {
            ko: '문서를 찾을 수 없음',
            en: 'Document not found',
            ja: 'ドキュメントが見つかりません',
            fr: 'Document introuvable',
            de: 'Dokument nicht gefunden',
            it: 'Documento non trovato',
            es: 'Documento no encontrado',
            pt: 'Documento não encontrado',
            ru: 'Документ не найден',
            vi: 'Không tìm thấy tài liệu',
            'zh-TW': '找不到文件'
        }
    };

    function uiStr(key, lang) {
        const map = uiStrings[key];
        if (!map) return '';
        return map[lang] || map[FALLBACK_LANG] || '';
    }

    // 2. Parse URL Parameters
    const urlParams = new URLSearchParams(window.location.search);
    const initialSubTab = urlParams.get('tab') || 'terms'; // 'terms' or 'privacy'
    let currentLang = urlParams.get('lang') || FALLBACK_LANG;

    if (langSelect) {
        langSelect.value = currentLang;
    }

    // Cache of loaded i18n documents, keyed by docType
    const docCache = {};

    const tabTranslations = {
        terms: {
            ko: '서비스 이용약관',
            en: 'Terms of Service',
            ja: '利用規約',
            fr: 'Conditions de service',
            de: 'Nutzungsbedingungen',
            it: 'Termini di servizio',
            es: 'Términos de servicio',
            pt: 'Termos de Serviço',
            ru: 'Условия обслуживания',
            vi: 'Điều khoản dịch vụ',
            'zh-TW': '服務條款'
        },
        privacy: {
            ko: '개인정보 처리방침',
            en: 'Privacy Policy',
            ja: 'プライバシーポリシー',
            fr: 'Politique de confidentialité',
            de: 'Datenschutzrichtlinie',
            it: 'Informativa sulla privacy',
            es: 'Política de privacidad',
            pt: 'Política de Privacidade',
            ru: 'Политика конфиденциальности',
            vi: 'Chính sách bảo mật',
            'zh-TW': '隱私權政策'
        }
    };

    // 3. Functions
    function pick(field, lang) {
        if (!field) return '';
        return field[lang] || field[FALLBACK_LANG] || '';
    }

    function renderDoc(data, lang) {
        docTitle.textContent = pick(data.title, lang);
        document.title = `${pick(data.title, lang)} - Mk피플`;

        docContent.innerHTML = '';
        if (data.sections && Array.isArray(data.sections)) {
            data.sections.forEach(section => {
                const div = document.createElement('div');
                const heading = pick(section.heading, lang);
                const text = pick(section.text, lang);
                if (heading) {
                    const h3 = document.createElement('h3');
                    h3.textContent = heading;
                    div.appendChild(h3);
                }
                if (text) {
                    const p = document.createElement('p');
                    p.innerHTML = text;
                    div.appendChild(p);
                }
                docContent.appendChild(div);
            });
        }
    }

    function switchSubTab(subTarget) {
        // Update Sub Buttons
        subTabs.forEach(btn => {
            const targetType = btn.dataset.subtarget;
            if (tabTranslations[targetType]) {
                btn.textContent = pick(tabTranslations[targetType], currentLang);
            }

            if (targetType === subTarget) {
                btn.classList.add('active');
            } else {
                btn.classList.remove('active');
            }
        });

        // Load JSON Data
        loadLegalData(subTarget, currentLang);
    }

    function loadLegalData(docType, lang) {
        loadingEl.style.display = 'flex';
        // Restore spinner visibility in case it was hidden by a previous error
        const spinnerElReset = loadingEl.querySelector('.spinner');
        if (spinnerElReset) spinnerElReset.style.display = '';
        if (loadingTextEl) loadingTextEl.textContent = uiStr('loading', lang);
        docContent.innerHTML = '';
        docTitle.style.display = 'none';
        docTitle.textContent = '';

        const applyData = (data) => {
            loadingEl.style.display = 'none';
            docTitle.style.display = '';
            renderDoc(data, lang);
        };

        if (docCache[docType]) {
            applyData(docCache[docType]);
            return;
        }

        const jsonUrl = `legal-data/${docType}.json`;

        fetch(jsonUrl)
            .then(response => {
                if (!response.ok) throw new Error('File not found');
                return response.json();
            })
            .then(data => {
                docCache[docType] = data;
                applyData(data);
            })
            .catch(error => {
                console.error(error);
                loadingEl.style.display = 'flex';
                // Hide spinner, show only error text
                const spinnerEl = loadingEl.querySelector('.spinner');
                if (spinnerEl) spinnerEl.style.display = 'none';
                if (loadingTextEl) loadingTextEl.textContent = uiStr('error', lang);
                docTitle.style.display = '';
                docTitle.textContent = uiStr('errorNotFound', lang);
            });
    }

    function getActiveTab() {
        let activeTab = 'terms';
        subTabs.forEach(btn => {
            if (btn.classList.contains('active')) {
                activeTab = btn.dataset.subtarget;
            }
        });
        return activeTab;
    }

    // 4. Event Listeners
    subTabs.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Update URL without reloading
            const newTab = e.target.dataset.subtarget;
            const newUrl = `${window.location.pathname}?tab=${newTab}&lang=${currentLang}`;
            window.history.pushState({ path: newUrl }, '', newUrl);

            switchSubTab(newTab);
        });
    });

    if (langSelect) {
        langSelect.addEventListener('change', (e) => {
            currentLang = e.target.value;

            const activeTab = getActiveTab();
            const newUrl = `${window.location.pathname}?tab=${activeTab}&lang=${currentLang}`;
            window.history.pushState({ path: newUrl }, '', newUrl);

            switchSubTab(activeTab);
        });
    }

    // 5. Initialization
    switchSubTab(initialSubTab);
});
