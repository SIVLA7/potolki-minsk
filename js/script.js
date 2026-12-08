document.addEventListener('DOMContentLoaded', () => {
        // 1. ХЕДЕР, ПОЛНОЭКРАННОЕ МОБИЛЬНОЕ МЕНЮ, ПЛАВНЫЙ СКРОЛЛ И SCROLLSPY
    const header = document.getElementById('header');
    const burger = document.getElementById('burger');
    const nav = document.getElementById('nav');
    const navLinks = document.querySelectorAll('.nav__link');

    function toggleMobileMenu(forceClose = false) {
        if (!burger || !nav) return;
        const willOpen = forceClose ? false : !nav.classList.contains('is-open');
        nav.classList.toggle('is-open', willOpen);
        burger.classList.toggle('is-active', willOpen);
        if (header) header.classList.toggle('menu-open', willOpen);
        burger.setAttribute('aria-expanded', String(willOpen));
        document.body.classList.toggle('modal-open', willOpen);
    }

    if (burger && nav) {
        burger.addEventListener('click', () => toggleMobileMenu());
    }

    // ФИЗИКА РАСКРУТКИ РОМБА В ЛОГОТИПЕ (МАХОВИК ПРИ НАВЕДЕНИИ)
    const brandLogo = document.getElementById('brand-logo');
    const logoSpinner = document.getElementById('logo-spinner');
    if (brandLogo && logoSpinner) {
        let angle = 45;
        let speed = 0;
        let isHovering = false;

        brandLogo.addEventListener('mouseenter', () => { isHovering = true; });
        brandLogo.addEventListener('mouseleave', () => { isHovering = false; });

        function animateLogo() {
            if (isHovering) {
                // Плавно разгоняется до сверхбыстрого вращения в одну сторону
                speed = Math.min(speed + 0.45, 24);
            } else {
                // Плавно замедляется по инерции после ухода курсора
                speed *= 0.96;
                if (speed < 0.05) speed = 0;
            }

            if (speed > 0) {
                angle = (angle + speed) % 360;
                logoSpinner.style.transform = `rotate(${angle}deg)`;
            }
            requestAnimationFrame(animateLogo);
        }
        requestAnimationFrame(animateLogo);
    }
















    // Плавный переход к выбранному разделу с учётом высоты хедера
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', (e) => {
            const targetId = anchor.getAttribute('href');
            if (!targetId || targetId === '#') return;
            const targetEl = document.querySelector(targetId);
            if (!targetEl) return;

            e.preventDefault();
            toggleMobileMenu(true);

            const headerOffset = header ? header.offsetHeight : 70;
            const elementPosition = targetEl.getBoundingClientRect().top + window.scrollY;
            window.scrollTo({
                top: elementPosition - headerOffset,
                behavior: 'smooth'
            });
        });
    });

    // Прозрачность хедера при скролле и подсветка активного раздела (ScrollSpy)
    const sections = document.querySelectorAll('section[id]');

    function onScrollUpdate() {
        const scrollY = window.scrollY;
        if (header) {
            header.classList.toggle('is-scrolled', scrollY > 30);
        }

        const checkLine = scrollY + (header ? header.offsetHeight : 70) + 120;
        sections.forEach(sec => {
            const top = sec.offsetTop;
            const height = sec.offsetHeight;
            const id = sec.getAttribute('id');
            const matchingLink = document.querySelector(`.nav__link[href="#${id}"]`);

            if (matchingLink) {
                if (checkLine >= top && checkLine < top + height) {
                    navLinks.forEach(l => l.classList.remove('is-active'));
                    matchingLink.classList.add('is-active');
                }
            }
        });
    }

    window.addEventListener('scroll', onScrollUpdate, { passive: true });
    onScrollUpdate();

    // Плавное появление блоков при прокрутке страницы
    const revealTargets = document.querySelectorAll('.section__head, .solution-card, .calc-box, .work-card, .price-item, .master__grid, .cta-box');
    revealTargets.forEach(el => el.classList.add('reveal'));

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('is-visible');
                observer.unobserve(entry.target);
            }
        });
    }, { threshold: 0.12 });

    revealTargets.forEach(el => revealObserver.observe(el));






        // 2. ИНТЕРАКТИВНЫЙ КАЛЬКУЛЯТОР СТОИМОСТИ
    const areaInput = document.getElementById('calc-area');
    const areaNumInput = document.getElementById('calc-area-input');
    const materialRadios = document.querySelectorAll('input[name="material"]');
    const profileRadios = document.querySelectorAll('input[name="profile"]');
    const totalPriceEl = document.getElementById('total-price');
    const calcSummaryEl = document.getElementById('calc-summary');
    const sendTgBtn = document.getElementById('send-calc-tg');

    const state = {
        area: 18,
        materialPrice: 25,
        materialName: 'MSD Classic',
        profileExtra: 0,
        profileName: 'Классический профиль',
        spots: 6,
        chandeliers: 1,
        curtain: 0,
        corners: 0
    };

    const PRICES = {
        spot: 15,
        chandelier: 25,
        curtain: 45,
        corner: 8
    };

    function updateRangeFill(val) {
        if (!areaInput) return;
        const min = parseInt(areaInput.min, 10) || 4;
        const max = parseInt(areaInput.max, 10) || 100;
        const clamped = Math.min(Math.max(val, min), max);
        const percent = ((clamped - min) / (max - min)) * 100;
        areaInput.value = clamped;
        areaInput.style.background = `linear-gradient(to right, var(--accent) 0%, var(--accent) ${percent}%, #E2E8F0 ${percent}%, #E2E8F0 100%)`;
    }

    function calculateTotal() {
        const basePerSqm = state.materialPrice + state.profileExtra;
        const total =
            state.area * basePerSqm +
            state.spots * PRICES.spot +
            state.chandeliers * PRICES.chandelier +
            state.curtain * PRICES.curtain +
            state.corners * PRICES.corner;

        if (totalPriceEl) {
            totalPriceEl.textContent = total.toLocaleString('ru-RU');
        }

        if (calcSummaryEl) {
            calcSummaryEl.textContent = `${state.area} м² • ${state.materialName} • ${state.profileName}`;
        }

        if (sendTgBtn) {
            const message =
                `Здравствуйте, Виталий! Сделал расчёт на сайте:\n` +
                `• Площадь: ${state.area} м²\n` +
                `• Полотно: ${state.materialName}\n` +
                `• Примыкание: ${state.profileName}\n` +
                `• Точечные светильники: ${state.spots} шт.\n` +
                `• Люстры: ${state.chandeliers} шт.\n` +
                `• Скрытый карниз: ${state.curtain} м.п.\n` +
                `• Доп. углы: ${state.corners} шт.\n` +
                `Ориентировочная сумма: ${total} BYN. Подскажите по замеру?`;

            sendTgBtn.href = `https://t.me{encodeURIComponent(message)}`;
        }
    }

    if (areaInput) {
        areaInput.addEventListener('input', (e) => {
            state.area = parseInt(e.target.value, 10);
            if (areaNumInput) areaNumInput.value = state.area;
            updateRangeFill(state.area);
            calculateTotal();
        });
    }

    if (areaNumInput) {
        areaNumInput.addEventListener('input', (e) => {
            const parsed = parseInt(e.target.value, 10);
            if (!isNaN(parsed) && parsed > 0) {
                state.area = parsed;
                updateRangeFill(parsed);
                calculateTotal();
            }
        });

        areaNumInput.addEventListener('blur', () => {
            if (!areaNumInput.value || parseInt(areaNumInput.value, 10) < 1) {
                state.area = 4;
                areaNumInput.value = 4;
                updateRangeFill(4);
                calculateTotal();
            }
        });
    }

    materialRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            state.materialPrice = parseInt(e.target.value, 10);
            const labelText = e.target.parentElement.querySelector('span').childNodes[0].textContent.trim();
            state.materialName = labelText;
            calculateTotal();
        });
    });

    profileRadios.forEach(radio => {
        radio.addEventListener('change', (e) => {
            state.profileExtra = parseInt(e.target.value, 10);
            const labelText = e.target.parentElement.querySelector('span').childNodes[0].textContent.trim();
            state.profileName = labelText;
            calculateTotal();
        });
    });

    const counterBtns = document.querySelectorAll('.counter-btn');
    counterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const target = btn.dataset.target;
            const action = btn.dataset.action;
            const valEl = document.getElementById(`${target}-val`);

            if (action === 'plus') {
                state[target] += 1;
            } else if (action === 'minus' && state[target] > 0) {
                state[target] -= 1;
            }

            if (valEl) {
                valEl.textContent = state[target];
            }
            calculateTotal();
        });
    });

    updateRangeFill(state.area);
    calculateTotal();








        // 3. АККОРДЕОН ПРАЙС-ЛИСТА (МОЖНО ОТКРЫВАТЬ СРАЗУ НЕСКОЛЬКО ПОЗИЦИЙ)
    const priceHeaders = document.querySelectorAll('.price-item__header');
    priceHeaders.forEach(header => {
        header.addEventListener('click', () => {
            const item = header.parentElement;
            const willOpen = !item.classList.contains('is-open');

            item.classList.toggle('is-open', willOpen);
            header.setAttribute('aria-expanded', String(willOpen));
        });
    });






        // 4. МАСКА БЕЛОРУССКОГО НОМЕРА И ОТПРАВКА ФОРМЫ ОБРАТНОГО ЗВОНКА
    const phoneInput = document.getElementById('client-phone');
    if (phoneInput) {
        phoneInput.addEventListener('input', (e) => {
            let digits = e.target.value.replace(/\D/g, '');
            if (digits.startsWith('375')) digits = digits.slice(3);
            if (digits.startsWith('80')) digits = digits.slice(2);
            digits = digits.slice(0, 9);

            let formatted = '+375';
            if (digits.length > 0) formatted += ' (' + digits.slice(0, 2);
            if (digits.length >= 2) formatted += ') ' + digits.slice(2, 5);
            if (digits.length >= 5) formatted += '-' + digits.slice(5, 7);
            if (digits.length >= 7) formatted += '-' + digits.slice(7, 9);

            e.target.value = digits.length > 0 ? formatted : '';
        });
    }

    const leadForm = document.getElementById('lead-form');
    if (leadForm) {
        leadForm.addEventListener('submit', (e) => {
            e.preventDefault();
            const name = document.getElementById('client-name').value.trim();
            const phone = document.getElementById('client-phone').value.trim();

            const text = `Здравствуйте, Виталий! Заявка на бесплатный замер с сайта.\nИмя: ${name}\nТелефон: ${phone}`;
            window.open(`https://t.me{encodeURIComponent(text)}`, '_blank');
            leadForm.reset();
        });
    }







        // 5. БАЗА ДАННЫХ РАБОТ ДЛЯ МОДАЛЬНОГО ОКНА (С НЕСКОЛЬКИМИ ФОТО)
    // Когда появятся реальные фото друга, просто замените ссылки в массивах photos на пути вроде 'images/work-1-1.jpg'
    const worksData = [
        {
            loc: 'ЖК «Минск Мир» • 22 м²',
            title: 'Теневой профиль EuroKRAAB + световые линии',
            desc: 'Задача: сделать современное основное освещение в кухне-гостиной без центральных люстр и с идеальным примыканием к покрашенным стенам.',
            specs: [
                'Немецкое матовое полотно Bauf (плотность 0.23 мм)',
                'Алюминиевый теневой профиль EuroKRAAB (зазор 6 мм по периметру)',
                '2 контура световых линий шириной 30 мм (нейтральный свет 4000K)',
                'Двухрядный скрытый карниз ПК-5 с нишей под шторы',
                'Срок монтажа: 1 рабочий день (чистый монтаж с пылесосом)'
            ],
            price: '1 180 BYN',
            photos: [
                'images/works/work-1.jpg',
                'images/works/work-2.jpg',
                'images/works/work-3.jpg'
            ]
        },
        {
            loc: 'Новая Боровая • 15 м²',
            title: 'Матовый MSD Premium + парящая ниша под шторы',
            desc: 'Спальня с мягким вечерним сценарием освещения. Сделали аккуратный переход в оконную нишу с тёплой диодной подсветкой.',
            specs: [
                'Полотно MSD Premium (матовый белый без запаха)',
                '6 встраиваемых светильников GX53 с антибликовым кольцом',
                'Усиленная закладная под прикроватный подвес',
                'Скрытый карниз с подсветкой лентой 3000K (тёплый свет)',
                'Срок монтажа: 4 часа'
            ],
            price: '640 BYN',
            photos: [
                'https://unsplash.com',
                'https://unsplash.com',
                'https://unsplash.com'
            ]
        },
        {
            loc: 'пр-т Дзержинского • 6 м²',
            title: 'Сатиновый потолок по керамограниту',
            desc: 'Аккуратный монтаж в ванной комнате по крупноформатному керамограниту без единого скола и трещины.',
            specs: [
                'Сатиновое полотно MSD Classic (лёгкий шелковистый отблеск)',
                'Сверление плитки алмазными коронками с водяным охлаждением',
                '4 влагозащищённых светильника IP65',
                'Маскировочная вставка в цвет стен по периметру',
                'Срок монтажа: 2.5 часа'
            ],
            price: '310 BYN',
            photos: [
                'https://unsplash.com',
                'https://unsplash.com'
            ]
        }
    ];




        // БАЗА ОПИСАНИЙ ДЛЯ КАРТОЧЕК «СОВРЕМЕННЫЕ РЕШЕНИЯ»
    const solutionsData = [
        {
            loc: 'Классическое решение • от 25 BYN/м²',
            title: 'Матовые и сатиновые потолки MSD / Bauf',
            desc: 'Универсальный вариант для жилых комнат, спален и коридоров. Матовая фактура полностью имитирует идеально окрашенный гипсокартон, а сатиновая даёт мягкий перламутровый отблеск.',
            specs: [
                'Полотна экологического класса А+ (без запаха после монтажа)',
                'Ширина рулона до 5.5 метров — монтаж без сварных швов',
                'Не боятся затопления сверху (удерживают до 100 литров воды на м²)',
                'Возможность выбора белой или чёрной маскировочной вставки по периметру'
            ],
            price: 'от 25 BYN / м²',
            photos: [
                'images/works/work-3.jpg'
            ]
        },
        {
            loc: 'Архитектурный стандарт • от 42 BYN/м²',
            title: 'Теневой профиль EuroKRAAB',
            desc: 'Современная система крепления без резиновых заглушек и потолочных плинтусов. Между стеной и полотном остаётся чёткий ровный теневой шов шириной 6 мм.',
            specs: [
                'Оригинальный алюминиевый профиль с чёрным полимерным покрытием',
                'Подчёркивает фактуру декоративной штукатурки, покраски или 3D-панелей',
                'Требование до монтажа: стены должны быть выведены в плоскость и окрашены/оклеенны',
                'Идеально стыкуется с трековыми системами и скрытыми карнизами'
            ],
            price: 'от 42 BYN / м²',
            photos: [
                'images/works/work-2.jpg'
            ]
        },
        {
            loc: 'Дизайнерское освещение • от 55 BYN/м.п.',
            title: 'Световые линии и магнитные треки',
            desc: 'Свет интегрируется прямо в плоскость потолка, позволяя отказаться от классических люстр и зонировать пространство кухни-гостиной или коридора.',
            specs: [
                'Световые линии шириной 15, 30 или 50 мм с плотным поликарбонатным рассеивателем',
                'Встроенные низковольтные магнитные треки (48V) — светильники можно переставлять рукой',
                'Подбор цветовой температуры: тёплый 3000K или нейтральный дневной 4000K',
                'Блоки питания размещаются в доступном месте (в щитке или нише) для удобного обслуживания'
            ],
            price: 'от 55 BYN / м.п.',
            photos: [
                'images/works/work-1.jpg'
            ]
        },
        {
            loc: 'Оформление окон • от 45 BYN/м.п.',
            title: 'Скрытые ниши под шторы (ПК-5 / БП-40)',
            desc: 'Карниз утапливается в специальную потолочную нишу, благодаря чему шторы струятся прямо из потолка, визуально увеличивая высоту комнаты.',
            specs: [
                'Цельноалюминиевый профиль ПК-5 (на 2 или 3 ряда бегунков) с перегибом полотна',
                'Опционально: интеграция светодиодной подсветки вдоль всей линии штор',
                'Не требует монтажа дополнительного пластикового карниза к плите перекрытия',
                'Подходит для тяжёлых портьер блэкаут'
            ],
            price: 'от 45 BYN / м.п.',
            photos: [
                'images/works/work-2.jpg'
            ]
        },
        {
            loc: 'Атмосферный свет • от 35 BYN/м.п.',
            title: 'Парящий потолок с LED-подсветкой',
            desc: 'Специальный профиль создаёт зазор вдоль стены, куда устанавливается светодиодная лента. Включённая подсветка визуально «отрывает» потолок от стен.',
            specs: [
                'Рассеивающая вставка делает свечение мягким и равномерным без отдельных точек диодов',
                'Отлично работает как вечерний ночной свет в спальне, гостиной или ванной',
                'Возможность подключения к диммеру или системе «Умный дом» (Алиса / Zigbee)',
                'Скрывает мелкие неровности в верхней части стен'
            ],
            price: 'от 35 BYN / м.п.',
            photos: [
                'images/works/work-1.jpg'
            ]
        },
        {
            loc: 'Сложные помещения • от 28 BYN/м²',
            title: 'Монтаж по керамограниту и сложные узлы',
            desc: 'Работаю в санузлах с крупноформатной плиткой, обхожу встроенные шкафы-купе до потолка, вентиляционные короба и мансардные скосы.',
            specs: [
                'Сверление керамогранита профессиональными алмазными коронками без сколов глазури',
                'Установка закладных под встроенные шкафы без риска повредить полотно',
                'Монтаж теневых диффузоров вентиляции вровень с полотном',
                'Пылеудаление на каждом этапе сверления'
            ],
            price: 'от 28 BYN / м²',
            photos: [
                'images/works/work-3.jpg'
            ]
        }
    ];

    document.querySelectorAll('.solution-card').forEach(card => {
        card.addEventListener('click', () => {
            const idx = parseInt(card.dataset.solutionId, 10);
            const data = solutionsData[idx];
            if (!data || !modal) return;

            modalLoc.textContent = data.loc;
            modalTitle.textContent = data.title;
            modalDesc.textContent = data.desc;
            modalPrice.textContent = data.price;
            if (modalSpecsTitle) modalSpecsTitle.textContent = 'Особенности и преимущества:';
            modalList.innerHTML = data.specs.map(item => `<li>${item}</li>`).join('');

            currentPhotos = data.photos;
            modalThumbs.innerHTML = '';
            updateModalPhoto(0);

            modal.classList.add('is-open');
            modal.setAttribute('aria-hidden', 'false');
            document.body.classList.add('modal-open');
        });
    });









    // 6. ЛОГИКА МОДАЛЬНОГО ОКНА И СЛАЙДЕРА ФОТО
    const modal = document.getElementById('work-modal');
    const modalBackdrop = document.getElementById('modal-backdrop');
    const modalClose = document.getElementById('modal-close');
    const modalCta = document.getElementById('modal-cta');
    const modalImg = document.getElementById('modal-img');
    const modalThumbs = document.getElementById('modal-thumbs');
    const modalPrev = document.getElementById('modal-prev');
    const modalNext = document.getElementById('modal-next');
    const modalLoc = document.getElementById('modal-loc');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalList = document.getElementById('modal-list');
    const modalPrice = document.getElementById('modal-price');

    let currentPhotos = [];
    let currentPhotoIdx = 0;

    const modalSpecsTitle = document.getElementById('modal-specs-title');

    function updateModalPhoto(index) {
        if (!currentPhotos.length) return;
        currentPhotoIdx = (index + currentPhotos.length) % currentPhotos.length;
        modalImg.src = currentPhotos[currentPhotoIdx];

        const hasMultiple = currentPhotos.length > 1;
        if (modalPrev) modalPrev.style.display = hasMultiple ? 'flex' : 'none';
        if (modalNext) modalNext.style.display = hasMultiple ? 'flex' : 'none';

        const thumbs = modalThumbs.querySelectorAll('.modal__thumb');
        thumbs.forEach((thumb, idx) => {
            thumb.classList.toggle('active', idx === currentPhotoIdx);
        });
    }

    function openWorkModal(workId) {
        const data = worksData[workId];
        if (!data || !modal) return;

        modalLoc.textContent = data.loc;
        modalTitle.textContent = data.title;
        modalDesc.textContent = data.desc;
        modalPrice.textContent = data.price;
        if (modalSpecsTitle) modalSpecsTitle.textContent = 'Что было сделано на объекте:';

        modalList.innerHTML = data.specs.map(item => `<li>${item}</li>`).join('');

        currentPhotos = data.photos;
        modalThumbs.innerHTML = currentPhotos.length > 1
            ? currentPhotos.map((src, idx) =>
                `<img src="${src}" alt="Ракурс ${idx + 1}" class="modal__thumb ${idx === 0 ? 'active' : ''}" data-idx="${idx}">`
              ).join('')
            : '';

        modalThumbs.querySelectorAll('.modal__thumb').forEach(thumb => {
            thumb.addEventListener('click', () => {
                updateModalPhoto(parseInt(thumb.dataset.idx, 10));
            });
        });

        updateModalPhoto(0);
        modal.classList.add('is-open');
        modal.setAttribute('aria-hidden', 'false');
        document.body.classList.add('modal-open');
    }


    function closeWorkModal() {
        if (!modal) return;
        modal.classList.remove('is-open');
        modal.setAttribute('aria-hidden', 'true');
        document.body.classList.remove('modal-open');
    }

    if (modalPrev) modalPrev.addEventListener('click', () => updateModalPhoto(currentPhotoIdx - 1));
    if (modalNext) modalNext.addEventListener('click', () => updateModalPhoto(currentPhotoIdx + 1));
    if (modalClose) modalClose.addEventListener('click', closeWorkModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeWorkModal);
    if (modalCta) modalCta.addEventListener('click', closeWorkModal);

    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && modal && modal.classList.contains('is-open')) {
            closeWorkModal();
        }
    });

    // 7. ФИЛЬТРАЦИЯ ПОРТФОЛИО + КНОПКА «ПОКАЗАТЬ ЕЩЁ» (ДЛЯ 10–20 РАБОТ)
    const filterBtns = document.querySelectorAll('.filter-btn');
    const workCards = Array.from(document.querySelectorAll('.work-card'));
    const moreWrap = document.getElementById('portfolio-more-wrap');
    const moreBtn = document.getElementById('portfolio-more-btn');

    const INITIAL_VISIBLE = 6; // Сколько карточек показываем сразу при загрузке
    let isExpanded = false;
    let activeFilter = 'all';


    function renderPortfolio() {
        let matchedCount = 0;

        workCards.forEach(card => {
            const categories = (card.dataset.category || '').split(' ');
            const matches = activeFilter === 'all' || categories.includes(activeFilter);

            if (!matches) {
                card.classList.add('is-hidden');
                return;
            }

            matchedCount += 1;
            if (activeFilter === 'all' && !isExpanded && matchedCount > INITIAL_VISIBLE) {
                card.classList.add('is-hidden');
            } else {
                card.classList.remove('is-hidden');
            }
        });

        if (moreWrap) {
            if (activeFilter === 'all' && !isExpanded && matchedCount > INITIAL_VISIBLE) {
                moreWrap.classList.remove('is-hidden');
            } else {
                moreWrap.classList.add('is-hidden');
            }
        }
    }


    workCards.forEach(card => {
        card.addEventListener('click', () => {
            const id = parseInt(card.dataset.workId, 10);
            openWorkModal(id);
        });
    });

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            activeFilter = btn.dataset.filter;
            renderPortfolio();
        });
    });

    if (moreBtn) {
        moreBtn.addEventListener('click', () => {
            isExpanded = true;
            renderPortfolio();
        });
    }

    renderPortfolio();
});
