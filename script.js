document.addEventListener('DOMContentLoaded', () => {
    // --- Hero Slider Logic ---
    const heroSlides = document.querySelectorAll('.hero-slide');
    const heroDots = document.querySelectorAll('.dot');
    const heroPrev = document.querySelector('.slider-arrow.prev');
    const heroNext = document.querySelector('.slider-arrow.next');
    let currentHeroSlide = 0;
    let heroSlideInterval;

    function showHeroSlide(index) {
        // Reset current active
        heroSlides.forEach(slide => slide.classList.remove('active'));
        heroDots.forEach(dot => dot.classList.remove('active'));

        // Set next active
        currentHeroSlide = (index + heroSlides.length) % heroSlides.length;
        heroSlides[currentHeroSlide].classList.add('active');
        heroDots[currentHeroSlide].classList.add('active');
    }

    function startHeroInterval() {
        stopHeroInterval();
        heroSlideInterval = setInterval(() => {
            showHeroSlide(currentHeroSlide + 1);
        }, 6000);
    }

    function stopHeroInterval() {
        if (heroSlideInterval) clearInterval(heroSlideInterval);
    }

    if (heroSlides.length > 0) {
        // Initialize
        startHeroInterval();

        // Control clicks
        if (heroPrev) {
            heroPrev.addEventListener('click', () => {
                showHeroSlide(currentHeroSlide - 1);
                startHeroInterval(); // Restart timer
            });
        }
        if (heroNext) {
            heroNext.addEventListener('click', () => {
                showHeroSlide(currentHeroSlide + 1);
                startHeroInterval(); // Restart timer
            });
        }

        // Dot clicks
        heroDots.forEach((dot, idx) => {
            dot.addEventListener('click', () => {
                showHeroSlide(idx);
                startHeroInterval();
            });
        });
    }

    // --- 360 Viewer Logic ---
    const viewerContainer = document.getElementById('panorama-container');
    const panoramaImg = document.getElementById('panorama-img');
    const roomBtns = document.querySelectorAll('.cat-grid-btn');

    let isDragging = false;
    let startX;
    let scrollLeft;
    let currentX = 0;

    if (viewerContainer && panoramaImg) {
        viewerContainer.addEventListener('mousedown', (e) => {
            isDragging = true;
            viewerContainer.classList.add('grabbing');
            startX = e.pageX - currentX;
        });

        window.addEventListener('mouseup', () => {
            isDragging = false;
            viewerContainer.classList.remove('grabbing');
        });

        viewerContainer.addEventListener('mousemove', (e) => {
            if (!isDragging) return;
            e.preventDefault();
            const x = e.pageX - startX;
            currentX = x;

            // Limit panning so image doesn't go off screen
            const minX = viewerContainer.offsetWidth - panoramaImg.offsetWidth;
            if (currentX > 0) currentX = 0;
            if (currentX < minX) currentX = minX;

            panoramaImg.style.transform = `translateX(${currentX}px)`;
        });

        // Touch Support
        viewerContainer.addEventListener('touchstart', (e) => {
            isDragging = true;
            startX = e.touches[0].pageX - currentX;
        });

        window.addEventListener('touchend', () => {
            isDragging = false;
        });

        viewerContainer.addEventListener('touchmove', (e) => {
            if (!isDragging) return;
            const x = e.touches[0].pageX - startX;
            currentX = x;
            const minX = viewerContainer.offsetWidth - panoramaImg.offsetWidth;
            if (currentX > 0) currentX = 0;
            if (currentX < minX) currentX = minX;
            panoramaImg.style.transform = `translateX(${currentX}px)`;
        });
    }

    // Category Swapping
    roomBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            // Remove active class
            roomBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            // Swap image
            const newImgSrc = btn.dataset.img;
            if (panoramaImg && newImgSrc) {
                panoramaImg.style.opacity = '0';
                setTimeout(() => {
                    panoramaImg.src = newImgSrc;
                    panoramaImg.style.transform = 'translateX(0)';
                    currentX = 0;
                    panoramaImg.style.opacity = '1';
                }, 500);
            }
        });
    });

    // --- Cart System Logic ---
    let cart = [];
    const cartOpenBtn = document.getElementById('cart-open-btn');
    const cartCloseBtn = document.getElementById('cart-close');
    const cartDrawer = document.getElementById('cart-drawer');
    const cartCountHeader = document.getElementById('header-cart-count');
    const cartBody = document.querySelector('.cart-body');

    // Toggle Drawer
    if (cartOpenBtn && cartDrawer) {
        cartOpenBtn.addEventListener('click', () => {
            cartDrawer.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }
    if (cartCloseBtn && cartDrawer) {
        cartCloseBtn.addEventListener('click', () => {
            cartDrawer.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // --- Mobile Menu Logic ---
    const mobileMenuToggle = document.getElementById('mobile-menu-toggle');
    const mobileCloseBtn = document.getElementById('mobile-close');
    const navMenu = document.getElementById('nav-menu');
    const navLinks = document.querySelectorAll('.nav-links a');

    if (mobileMenuToggle && navMenu) {
        mobileMenuToggle.addEventListener('click', () => {
            navMenu.classList.add('active');
            document.body.style.overflow = 'hidden';
        });
    }

    if (mobileCloseBtn && navMenu) {
        mobileCloseBtn.addEventListener('click', () => {
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    }

    // Dropdown Logic for Mobile
    const dropdownToggles = document.querySelectorAll('.dropdown-toggle');
    dropdownToggles.forEach(toggle => {
        toggle.addEventListener('click', (e) => {
            if (window.innerWidth <= 992) {
                e.preventDefault();
                e.stopPropagation(); // Prevent closing the menu when clicking the toggle
                const parent = toggle.closest('.nav-dropdown');
                parent.classList.toggle('active');
            }
        });
    });

    // Close menu when a link is clicked
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            // Do NOT close menu if this is a dropdown toggle (it will be handled by the toggle logic)
            if (link.classList.contains('dropdown-toggle')) return;

            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        });
    });

    window.addEventListener('click', (e) => {
        if (e.target === cartDrawer) {
            cartDrawer.classList.remove('active');
            document.body.style.overflow = '';
        }
        if (e.target === navMenu) {
            navMenu.classList.remove('active');
            document.body.style.overflow = '';
        }
    });

    // Update Header Count
    function updateCartUI() {
        if (cartCountHeader) {
            const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
            cartCountHeader.textContent = totalItems;
            cartCountHeader.style.display = totalItems > 0 ? 'flex' : 'none';
        }
        renderCart();
    }

    // Render Cart Items
    function renderCart() {
        if (!cartBody) return;

        if (cart.length === 0) {
            cartBody.innerHTML = `
                <div class="empty-cart-msg" style="text-align: center; padding: 50px 20px;">
                    <i class="fa-solid fa-cart-shopping" style="font-size: 50px; color: #333; margin-bottom: 20px; display: block;"></i>
                    <p style="color: var(--text-gray);">No products in the cart.</p>
                </div>
            `;
            return;
        }

        let html = '';
        let subtotal = 0;

        cart.forEach((item, index) => {
            const itemTotal = parseFloat(item.price) * item.quantity;
            subtotal += itemTotal;
            html += `
                <div class="cart-item" style="display: flex; gap: 15px; padding: 15px 0; border-bottom: 1px solid rgba(255,255,255,0.1); align-items: center;">
                    <img src="${item.image}" alt="${item.title}" style="width: 60px; height: 60px; object-fit: contain;">
                    <div class="cart-item-info" style="flex: 1;">
                        <div class="cart-item-title" style="font-size: 14px; font-weight: 600; margin-bottom: 4px;">${item.title}</div>
                        <div class="cart-item-price" style="color: var(--accent-color); font-size: 13px;">₹${item.price} x ${item.quantity}</div>
                        <div style="font-size: 11px; color: var(--text-gray); margin-top: 2px;">Variant: ${item.variant || 'Standard'}</div>
                        <div style="margin-top: 10px; display: flex; gap: 10px;">
                            <a href="index404.html" class="btn-buy-now" style="background: white; color: black; border: none; padding: 5px 10px; font-size: 11px; border-radius: 4px; cursor: pointer; font-weight: bold; text-decoration: none; display: inline-block;">Buy Now</a>
                            <button class="cart-item-remove" style="background: none; border: none; color: #ff4d4d; cursor: pointer; font-size: 13px;" onclick="window.removeFromCart(${index})">
                                <i class="fa-solid fa-trash-can"></i> Remove
                            </button>
                        </div>
                    </div>
                </div>
            `;
        });

        html += `
            <div class="cart-footer" style="padding: 20px; border-top: 1px solid rgba(255,255,255,0.1); margin-top: auto;">
                <div style="display: flex; justify-content: space-between; margin-bottom: 20px; font-weight: 700; font-size: 18px;">
                    <span>Subtotal:</span>
                    <span style="color: var(--accent-color);">₹${subtotal.toFixed(2)}</span>
                </div>
                <div class="cart-footer-actions" style="display: flex; flex-direction: column; gap: 10px;">
                    <a href="index404.html" class="btn-solid" style="width: 100%; padding: 15px; background: var(--accent-color); color: white; border: none; border-radius: 4px; font-weight: bold; cursor: pointer; text-align: center; text-decoration: none; display: block;">CHECKOUT ALL</a>
                    <a href="index404.html" class="btn-outline" style="width: 100%; padding: 15px; background: transparent; color: white; border: 1px solid rgba(255,255,255,0.2); border-radius: 4px; font-weight: bold; cursor: pointer; text-align: center; text-decoration: none; display: block;">CONTINUE SHOPPING</a>
                </div>
            </div>
        `;
        cartBody.innerHTML = html;
    }

    // Universal Add Function
    window.addToCart = function (product) {
        const existingItem = cart.find(item => item.title === product.title && item.variant === product.variant);
        if (existingItem) {
            existingItem.quantity += product.quantity;
        } else {
            cart.push(product);
        }
        updateCartUI();
        cartDrawer.classList.add('active');
        document.body.style.overflow = 'hidden';
    };

    window.removeFromCart = function (index) {
        cart.splice(index, 1);
        updateCartUI();
    };

    // --- Grid Add to Cart Actions (Event Delegation) ---
    document.addEventListener('click', (e) => {
        const btn = e.target.closest('.add-to-cart-grid-btn');
        if (btn) {
            const card = btn.closest('.product-card');
            const title = card.querySelector('.product-title').textContent;
            const price = card.querySelector('.new-price').textContent.replace('₹', '').trim();
            const image = card.querySelector('.product-img-container img').src;

            window.addToCart({
                title,
                price,
                image,
                quantity: 1,
                variant: 'Standard'
            });
            return;
        }

        const link = e.target.closest('.select-options-link');
        if (link) {
            e.preventDefault();
            const card = link.closest('.product-card');
            const title = card.querySelector('.product-title').textContent;
            window.addToCart({
                title,
                price: card.querySelector('.new-price').textContent.replace('₹', '').trim(),
                image: card.querySelector('.product-img-container img').src,
                quantity: 1,
                variant: 'Standard'
            });
        }
    });

    // --- Detail Section Add to Cart ---
    const addToCartDetailBtn = document.getElementById('item-add-to-cart');
    if (addToCartDetailBtn) {
        addToCartDetailBtn.addEventListener('click', () => {
            const title = document.querySelector('.detail-title').textContent;
            const priceDisplay = document.getElementById('detail-price-display');
            const priceText = priceDisplay.textContent.includes('–') ? priceDisplay.textContent.split('–').pop() : priceDisplay.textContent;
            const price = priceText.replace('₹', '').trim();
            const image = document.getElementById('detail-main-img').src;
            const quantity = parseInt(document.getElementById('qty-value').textContent);
            const activeSwatch = document.querySelector('.swatch.active');
            const variant = activeSwatch ? activeSwatch.dataset.color : 'Standard';

            window.addToCart({
                title,
                price,
                image,
                quantity,
                variant
            });
        });
    }

    // --- Tab Filtering ---
    const tabBtns = document.querySelectorAll('.tab-btn');
    const productCards = document.querySelectorAll('.product-card');
    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            tabBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            const category = btn.dataset.category;
            productCards.forEach(card => {
                card.style.display = (card.dataset.category === category || category === 'all') ? 'block' : 'none';
            });
        });
    });

    // --- Color Swatches ---
    const swatches = document.querySelectorAll('.swatch');
    swatches.forEach(swatch => {
        swatch.addEventListener('click', () => {
            swatches.forEach(s => s.classList.remove('active'));
            swatch.classList.add('active');
            const newPrice = swatch.dataset.price;
            const pd = document.getElementById('detail-price-display');
            if (pd && newPrice) pd.textContent = `₹ ${newPrice}`;
        });
    });

    // --- Quantity Counter ---
    const qValue = document.getElementById('qty-value');
    const qMinus = document.getElementById('qty-minus');
    const qPlus = document.getElementById('qty-plus');
    if (qPlus && qMinus && qValue) {
        qPlus.addEventListener('click', () => qValue.textContent = parseInt(qValue.textContent) + 1);
        qMinus.addEventListener('click', () => {
            let val = parseInt(qValue.textContent);
            if (val > 1) qValue.textContent = val - 1;
        });
    }

    // --- Warehouse Parallax ---
    const saleSection = document.querySelector('.sale-section');
    const saleImage = document.getElementById('sale-chair-img');
    if (saleSection && saleImage) {
        saleSection.addEventListener('mousemove', (e) => {
            const moveX = (e.clientX - window.innerWidth / 2) / 30;
            const moveY = (e.clientY - window.innerHeight / 2) / 30;
            saleImage.style.transform = `translate(${-moveX}px, ${-moveY}px)`;
        });
        saleSection.addEventListener('mouseleave', () => saleImage.style.transform = 'translate(0, 0)');
    }

    // --- Stats Counter Logic ---
    const statsItems = document.querySelectorAll('.stat-item');

    const countUp = (item) => {
        const target = parseInt(item.dataset.target);
        const countSpan = item.querySelector('.count');
        const duration = 2000; // 2 seconds
        const stepTime = 20;
        const totalSteps = duration / stepTime;
        const increment = target / totalSteps;

        let currentCount = 0;
        const timer = setInterval(() => {
            currentCount += increment;
            if (currentCount >= target) {
                countSpan.textContent = target === 100000 ? (target / 1000).toLocaleString() : target.toLocaleString();
                clearInterval(timer);
            } else {
                let displayVal = Math.floor(currentCount);
                if (target === 100000) displayVal = Math.floor(displayVal / 1000);
                countSpan.textContent = displayVal.toLocaleString();
            }
        }, stepTime);
    };

    const statsObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !entry.target.classList.contains('counted')) {
                countUp(entry.target);
                entry.target.classList.add('counted');
            }
        });
    }, { threshold: 0.5 });

    statsItems.forEach(item => statsObserver.observe(item));

    // --- Scroll Reveal Logic ---
    const revealItems = document.querySelectorAll('.reveal-on-scroll');
    const revealObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('active');
            }
        });
    }, { threshold: 0.1 });

    revealItems.forEach(item => revealObserver.observe(item));

    // --- Page Loader Animation & Dismiss ---
    const pageLoader = document.getElementById('page-loader');
    const wordElem = document.getElementById('loader-word');

    if (pageLoader && wordElem) {
        class Ticker {
            constructor(elem) {
                this.elem = elem;
                const text = this.elem.textContent;
                this.elem.textContent = '';
                this.letters = [];
                for (let i = 0; i < text.length; i++) {
                    const span = document.createElement('span');
                    span.textContent = text[i];
                    span.setAttribute('data-orig', text[i]);
                    span.textContent = '-';
                    this.elem.appendChild(span);
                    this.letters.push(span);
                }

                this.letterCount = this.letters.length;
                this.chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890!@#$%^&*()-_=+{}|[]\\;\':"<>?,./`~'.split('');
                this.charsCount = this.chars.length;
                this.cycleCount = 4; // Reduced from 12 to make it faster (~0.8s total)
                this.cycleCurrent = 0;
                this.letterCurrent = 0;
                this.done = false;
                this.onComplete = null;
            }

            getChar() {
                return this.chars[Math.floor(Math.random() * this.charsCount)];
            }

            start() {
                this.loop();
            }

            loop() {
                this.letters.forEach((span, index) => {
                    if (index >= this.letterCurrent) {
                        if (span.textContent !== ' ') {
                            span.textContent = this.getChar();
                            span.style.opacity = Math.random();
                        }
                    }
                });

                if (this.cycleCurrent < this.cycleCount) {
                    this.cycleCurrent++;
                } else if (this.letterCurrent < this.letterCount) {
                    const currLetter = this.letters[this.letterCurrent];
                    this.cycleCurrent = 0;
                    currLetter.textContent = currLetter.getAttribute('data-orig');
                    currLetter.style.opacity = 1;
                    currLetter.classList.add('done');
                    this.letterCurrent++;
                } else {
                    this.done = true;
                }

                if (!this.done) {
                    requestAnimationFrame(() => this.loop());
                } else {
                    if (this.onComplete) {
                        setTimeout(this.onComplete, 500);
                    }
                }
            }
        }

        const ticker = new Ticker(wordElem);
        ticker.onComplete = () => {
            pageLoader.classList.add('loaded');
            setTimeout(() => pageLoader.remove(), 1000);
        };
        setTimeout(() => ticker.start(), 200);
    } else if (pageLoader) {
        setTimeout(() => {
            pageLoader.classList.add('loaded');
            setTimeout(() => pageLoader.remove(), 600);
        }, 1800);
    }

    // --- Scroll-Reveal for .reveal elements ---
    const revealEls = document.querySelectorAll('.reveal');
    if (revealEls.length > 0) {
        const revealObs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    revealObs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        revealEls.forEach(el => revealObs.observe(el));
    }

    // Auto-add .reveal to all headings and paragraph blocks that aren't already animated
    const autoRevealSelectors = [
        'h1:not(.main-heading)', 'h2:not(.footer-logo)', 'h3', 'h4',
        '.section-header', '.subheading', '.description',
        '.blog-card', '.value-card', '.team-card', '.pricing-card',
        '.service-card-v2', '.testimonial-card-v2', '.stat-item-v2',
        '.footer-col'
    ];
    autoRevealSelectors.forEach((sel, idx) => {
        document.querySelectorAll(sel).forEach((el, i) => {
            if (!el.classList.contains('reveal') && !el.classList.contains('reveal-on-scroll')) {
                el.classList.add('reveal');
                // Stagger delay for multi-item groups
                const delay = (i % 5) + 1;
                if (delay > 1) el.classList.add(`reveal-delay-${Math.min(delay, 5)}`);
            }
        });
    });

    // Now observe the auto-added .reveal elements (they didn't exist when we queried above)
    document.querySelectorAll('.reveal:not(.in-view)').forEach(el => {
        const obs = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('in-view');
                    obs.unobserve(entry.target);
                }
            });
        }, { threshold: 0.12 });
        obs.observe(el);
    });

    // ===================================================================
    // WORD BLUR FADE-IN – layout-safe, scroll-triggered
    // ===================================================================

    /**
     * Safely wraps only the TEXT NODES of `el` in wbf-word spans.
     * Does NOT replace innerHTML wholesale so icons/child elements survive.
     * Preserves the element's original display (block/inline/flex etc).
     */
    function applyWordBlur(el, baseDelay) {
        if (el.dataset.wbfDone) return;
        el.dataset.wbfDone = '1';

        const delay = typeof baseDelay === 'number' ? baseDelay : 0;
        let wordIndex = 0;

        // Walk only direct TEXT nodes so <i>, <br>, child spans are untouched
        const textNodes = [];
        el.childNodes.forEach(node => {
            if (node.nodeType === Node.TEXT_NODE && node.textContent.trim()) {
                textNodes.push(node);
            }
        });

        textNodes.forEach(textNode => {
            const words = textNode.textContent.split(/(\s+)/); // keep whitespace tokens
            const frag = document.createDocumentFragment();
            words.forEach(token => {
                if (/^\s+$/.test(token)) {
                    // pure whitespace – keep as-is
                    frag.appendChild(document.createTextNode(token));
                } else if (token) {
                    const d = (delay + wordIndex * 0.1).toFixed(1);
                    const span = document.createElement('span');
                    span.className = 'wbf-word';
                    span.style.setProperty('--delay', d + 's');
                    span.textContent = token;
                    frag.appendChild(span);
                    wordIndex++;
                }
            });
            textNode.parentNode.replaceChild(frag, textNode);
        });

        if (wordIndex > 0) {
            el.classList.add('word-blur-active');
        }
    }

    // Selectors to target (safe subset – skip elements that have rich child markup)
    const WBF_SELECTORS = [
        'h1', 'h2', 'h3', 'h4',
        '.subheading',
        '.hero-subtext',
        '.description',
        '.blog-excerpt',
        '.sale-description',
        '.footer-desc',
        '.newsletter-text'
    ];

    // Collect target elements, skipping nav/cart/loader/dropdown contexts
    const wbfElements = [];
    WBF_SELECTORS.forEach(sel => {
        document.querySelectorAll(sel).forEach(el => {
            const skip = el.closest(
                '#page-loader, .nav-links, .footer-links, .dropdown-menu, ' +
                '.cart-drawer, .cart-body, .marquee, .sidebar, .topbar, script, style'
            );
            // Also skip elements that are already fully animated by hero CSS
            const heroAnimated = el.closest('.hero-left') && (el.classList.contains('main-heading'));
            if (!skip && !heroAnimated && !el.dataset.wbfDone) {
                wbfElements.push(el);
            }
        });
    });

    // Trigger animation on scroll-into-view
    const wbfObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                applyWordBlur(entry.target, 0.05);
                wbfObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1, rootMargin: '0px 0px -40px 0px' });

    wbfElements.forEach(el => wbfObserver.observe(el));

});
