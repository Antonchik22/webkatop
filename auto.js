// auto.js

// Дополнительные функции для работы с автомобилями
class AutoManager {
    constructor() {
        this.cars = [];
        this.filters = {
            brand: '',
            priceMin: 0,
            priceMax: 20000000,
            yearMin: 2010,
            yearMax: new Date().getFullYear(),
            category: 'все'
        };
    }

    // Загрузка автомобилей с фильтрацией
    async loadCars(filters = {}) {
        try {
            let query = db.collection('cars');
            
            // Применяем фильтры
            const activeFilters = { ...this.filters, ...filters };
            
            if (activeFilters.brand && activeFilters.brand !== 'все') {
                query = query.where('brand', '==', activeFilters.brand);
            }
            if (activeFilters.priceMin > 0) {
                query = query.where('price', '>=', parseInt(activeFilters.priceMin));
            }
            if (activeFilters.priceMax < 20000000) {
                query = query.where('price', '<=', parseInt(activeFilters.priceMax));
            }
            if (activeFilters.yearMin > 2010) {
                query = query.where('year', '>=', parseInt(activeFilters.yearMin));
            }
            if (activeFilters.yearMax < new Date().getFullYear()) {
                query = query.where('year', '<=', parseInt(activeFilters.yearMax));
            }
            if (activeFilters.category && activeFilters.category !== 'все') {
                query = query.where('category', '==', activeFilters.category);
            }
            
            const snapshot = await query.get();
            this.cars = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            
            this.renderCars();
            return this.cars;
        } catch (error) {
            console.error('Error loading cars:', error);
            return [];
        }
    }

    // Рендеринг автомобилей
    renderCars() {
        const grid = document.querySelector('.cars-grid');
        if (!grid) return;

        grid.innerHTML = this.cars.map(car => `
            <div class="car-card" data-category="${car.category}">
                <div class="car-image-container">
                    <img src="${car.image}" 
                         alt="${car.brand} ${car.model}"
                         class="car-image"
                         loading="lazy"
                         onerror="this.src='https://via.placeholder.com/400x300/007bff/ffffff?text=${car.brand}+${car.model}'">
                    ${car.featured ? '<div class="featured-badge">Рекомендуем</div>' : ''}
                </div>
                <div class="car-info">
                    <h3>${car.brand} ${car.model} ${car.year}</h3>
                    <p class="car-specs">${car.engine}, ${car.fuelType}, ${car.transmission}, ${car.drive}</p>
                    <div class="car-details">
                        <span class="mileage">${car.mileage ? car.mileage.toLocaleString() + ' км' : 'Новый'}</span>
                        <span class="color">${car.color}</span>
                    </div>
                    <p class="price">${car.price.toLocaleString()} ₽</p>
                    <div class="car-actions">
                        <button class="btn btn-primary add-to-cart" 
                                data-id="${car.id}" 
                                data-name="${car.brand} ${car.model} ${car.year}" 
                                data-price="${car.price}">
                            В корзину
                        </button>
                        <button class="btn btn-secondary quick-view" data-id="${car.id}">
                            Подробнее
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Добавляем обработчики
        this.addEventHandlers();
    }

    addEventHandlers() {
        // Обработчики добавления в корзину
        document.querySelectorAll('.add-to-cart').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const id = e.target.dataset.id;
                const name = e.target.dataset.name;
                const price = parseInt(e.target.dataset.price);
                
                const existingItem = cart.find(item => item.id === id);
                
                if (existingItem) {
                    existingItem.quantity += 1;
                } else {
                    cart.push({ id, name, price, quantity: 1 });
                }
                
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                showNotification('Автомобиль добавлен в корзину!');
            });
        });

        // Обработчики быстрого просмотра
        document.querySelectorAll('.quick-view').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const carId = e.target.dataset.id;
                this.showCarDetails(carId);
            });
        });
    }

    // Поиск автомобилей
    searchCars(query) {
        const searchTerm = query.toLowerCase().trim();
        if (!searchTerm) return this.cars;
        
        return this.cars.filter(car => 
            car.brand.toLowerCase().includes(searchTerm) ||
            car.model.toLowerCase().includes(searchTerm) ||
            car.year.toString().includes(searchTerm) ||
            car.color.toLowerCase().includes(searchTerm)
        );
    }

    // Получение рекомендуемых автомобилей
    async getRecommendedCars(limit = 4) {
        try {
            const snapshot = await db.collection('cars')
                .where('featured', '==', true)
                .limit(limit)
                .get();
            
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error loading recommended cars:', error);
            // Fallback to local featured cars
            return initialCars.filter(car => car.featured).slice(0, limit);
        }
    }

    // Получение уникальных брендов
    async getUniqueBrands() {
        try {
            const snapshot = await db.collection('cars').get();
            const brands = [...new Set(snapshot.docs.map(doc => doc.data().brand))];
            return brands.sort();
        } catch (error) {
            console.error('Error getting brands:', error);
            // Fallback to local brands
            return [...new Set(initialCars.map(car => car.brand))].sort();
        }
    }

    // Получение автомобилей по бренду
    async getCarsByBrand(brand) {
        try {
            const snapshot = await db.collection('cars')
                .where('brand', '==', brand)
                .get();
            
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error getting cars by brand:', error);
            return initialCars.filter(car => car.brand === brand);
        }
    }
}

// Инициализация менеджера автомобилей
const autoManager = new AutoManager();

// Функции для работы с заказами
class OrderManager {
    async createOrder(orderData) {
        try {
            const order = {
                ...orderData,
                items: cart,
                total: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
                orderNumber: this.generateOrderNumber(),
                createdAt: firebase.firestore.FieldValue.serverTimestamp(),
                status: 'pending'
            };

            const docRef = await db.collection('orders').add(order);
            
            return { 
                success: true, 
                orderId: docRef.id, 
                orderNumber: order.orderNumber 
            };
        } catch (error) {
            console.error('Error creating order:', error);
            return { success: false, error: error.message };
        }
    }

    generateOrderNumber() {
        const timestamp = Date.now();
        const random = Math.random().toString(36).substr(2, 9).toUpperCase();
        return `ORD-${timestamp}-${random}`;
    }

    async getOrderStatus(orderId) {
        try {
            const doc = await db.collection('orders').doc(orderId).get();
            return doc.exists ? doc.data().status : null;
        } catch (error) {
            console.error('Error getting order status:', error);
            return null;
        }
    }

    async getUserOrders(userEmail) {
        try {
            const snapshot = await db.collection('orders')
                .where('customer.email', '==', userEmail)
                .orderBy('createdAt', 'desc')
                .get();
            
            return snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
        } catch (error) {
            console.error('Error getting user orders:', error);
            return [];
        }
    }
}

// Инициализация менеджера заказов
const orderManager = new OrderManager();

// Утилиты
const AutoUtils = {
    // Форматирование цены
    formatPrice(price) {
        return new Intl.NumberFormat('ru-RU').format(price) + ' ₽';
    },

    // Форматирование пробега
    formatMileage(mileage) {
        if (!mileage) return 'Новый';
        return new Intl.NumberFormat('ru-RU').format(mileage) + ' км';
    },

    // Валидация email
    validateEmail(email) {
        const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return re.test(email);
    },

    // Валидация телефона
    validatePhone(phone) {
        const re = /^(\+7|7|8)?[\s\-]?\(?[489][0-9]{2}\)?[\s\-]?[0-9]{3}[\s\-]?[0-9]{2}[\s\-]?[0-9]{2}$/;
        return re.test(phone.replace(/\s/g, ''));
    },

    // Дебаунс для поиска
    debounce(func, wait) {
        let timeout;
        return function executedFunction(...args) {
            const later = () => {
                clearTimeout(timeout);
                func(...args);
            };
            clearTimeout(timeout);
            timeout = setTimeout(later, wait);
        };
    },

    // Генератор случайного ID
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    },

    // Проверка поддержки WebP
    async checkWebPSupport() {
        return new Promise((resolve) => {
            const webP = new Image();
            webP.onload = webP.onerror = function() {
                resolve(webP.height === 2);
            };
            webP.src = 'data:image/webp;base64,UklGRjoAAABXRUJQVlA4IC4AAACyAgCdASoCAAIALmk0mk0iIiIiIgBoSygABc6WWgAA/veff/0PP8bA//LwYAAA';
        });
    },

    // Оптимизация изображения
    optimizeImageUrl(url, width = 800) {
        if (url.includes('placeholder.com')) return url;
        
        // Здесь можно добавить логику для CDN или сервиса оптимизации изображений
        // Например: return `https://images.weserv.nl/?url=${encodeURIComponent(url)}&w=${width}`;
        
        return url;
    }
};

// Расширенная фильтрация
class AdvancedFilter {
    constructor() {
        this.filters = {
            priceRange: [0, 20000000],
            yearRange: [2010, new Date().getFullYear()],
            brands: [],
            fuelType: '',
            transmission: ''
        };
    }

    init() {
        this.createFilterUI();
        this.bindEvents();
    }

    createFilterUI() {
        const filterSection = document.querySelector('.filter');
        if (!filterSection) return;

        const advancedFilterHTML = `
            <div class="advanced-filters">
                <h3>Расширенная фильтрация</h3>
                
                <div class="filter-group">
                    <label>Диапазон цен:</label>
                    <div class="range-inputs">
                        <input type="number" id="price-min" placeholder="0" min="0" max="20000000">
                        <span>-</span>
                        <input type="number" id="price-max" placeholder="20000000" min="0" max="20000000">
                    </div>
                </div>

                <div class="filter-group">
                    <label>Год выпуска:</label>
                    <div class="range-inputs">
                        <input type="number" id="year-min" placeholder="2010" min="2010" max="${new Date().getFullYear()}">
                        <span>-</span>
                        <input type="number" id="year-max" placeholder="${new Date().getFullYear()}" min="2010" max="${new Date().getFullYear()}">
                    </div>
                </div>

                <div class="filter-group">
                    <label>Топливо:</label>
                    <select id="fuel-type">
                        <option value="">Любое</option>
                        <option value="бензин">Бензин</option>
                        <option value="дизель">Дизель</option>
                        <option value="электричество">Электричество</option>
                        <option value="гибрид">Гибрид</option>
                    </select>
                </div>

                <div class="filter-group">
                    <label>Коробка передач:</label>
                    <select id="transmission">
                        <option value="">Любая</option>
                        <option value="автомат">Автомат</option>
                        <option value="механика">Механика</option>
                        <option value="робот">Робот</option>
                        <option value="вариатор">Вариатор</option>
                    </select>
                </div>

                <div class="filter-actions">
                    <button class="btn btn-primary" id="apply-filters">Применить фильтры</button>
                    <button class="btn btn-secondary" id="reset-filters">Сбросить</button>
                </div>
            </div>
        `;

        filterSection.insertAdjacentHTML('afterend', advancedFilterHTML);
    }

    bindEvents() {
        const applyBtn = document.getElementById('apply-filters');
        const resetBtn = document.getElementById('reset-filters');

        if (applyBtn) {
            applyBtn.addEventListener('click', () => this.applyFilters());
        }

        if (resetBtn) {
            resetBtn.addEventListener('click', () => this.resetFilters());
        }

        // Дебаунс для полей ввода
        const priceInputs = document.querySelectorAll('#price-min, #price-max');
        priceInputs.forEach(input => {
            input.addEventListener('input', AutoUtils.debounce(() => {
                this.applyFilters();
            }, 500));
        });
    }

    async applyFilters() {
        const filters = {
            priceMin: document.getElementById('price-min').value || 0,
            priceMax: document.getElementById('price-max').value || 20000000,
            yearMin: document.getElementById('year-min').value || 2010,
            yearMax: document.getElementById('year-max').value || new Date().getFullYear(),
            fuelType: document.getElementById('fuel-type').value,
            transmission: document.getElementById('transmission').value
        };

        await autoManager.loadCars(filters);
    }

    resetFilters() {
        document.getElementById('price-min').value = '';
        document.getElementById('price-max').value = '';
        document.getElementById('year-min').value = '';
        document.getElementById('year-max').value = '';
        document.getElementById('fuel-type').value = '';
        document.getElementById('transmission').value = '';

        autoManager.loadCars();
    }
}

// Инициализация расширенной фильтрации
const advancedFilter = new AdvancedFilter();

// Поисковая система
class SearchSystem {
    constructor() {
        this.searchIndex = [];
        this.init();
    }

    async init() {
        await this.buildSearchIndex();
        this.createSearchUI();
    }

    async buildSearchIndex() {
        try {
            const snapshot = await db.collection('cars').get();
            this.searchIndex = snapshot.docs.map(doc => {
                const car = doc.data();
                return {
                    id: doc.id,
                    ...car,
                    searchText: `${car.brand} ${car.model} ${car.year} ${car.color} ${car.fuelType} ${car.transmission}`.toLowerCase()
                };
            });
        } catch (error) {
            console.error('Error building search index:', error);
            // Fallback to local data
            this.searchIndex = initialCars.map(car => ({
                ...car,
                searchText: `${car.brand} ${car.model} ${car.year} ${car.color} ${car.fuelType} ${car.transmission}`.toLowerCase()
            }));
        }
    }

    createSearchUI() {
        const catalogSection = document.querySelector('.catalog');
        if (!catalogSection) return;

        const searchHTML = `
            <div class="search-container">
                <div class="search-box">
                    <input type="text" 
                           id="global-search" 
                           placeholder="Поиск автомобилей по марке, модели, году..." 
                           class="search-input">
                    <button class="search-btn" id="search-button">
                        <i class="fas fa-search"></i>
                    </button>
                </div>
                <div class="search-suggestions" id="search-suggestions"></div>
            </div>
        `;

        const filterSection = document.querySelector('.filter');
        if (filterSection) {
            filterSection.insertAdjacentHTML('beforebegin', searchHTML);
        } else {
            catalogSection.insertAdjacentHTML('afterbegin', searchHTML);
        }

        this.bindSearchEvents();
    }

    bindSearchEvents() {
        const searchInput = document.getElementById('global-search');
        const searchButton = document.getElementById('search-button');
        const suggestions = document.getElementById('search-suggestions');

        if (searchInput) {
            searchInput.addEventListener('input', AutoUtils.debounce((e) => {
                this.handleSearch(e.target.value);
            }, 300));

            searchInput.addEventListener('focus', () => {
                this.showSuggestions('');
            });

            searchInput.addEventListener('blur', () => {
                setTimeout(() => {
                    if (suggestions) suggestions.style.display = 'none';
                }, 200);
            });
        }

        if (searchButton) {
            searchButton.addEventListener('click', () => {
                this.handleSearch(searchInput.value);
            });
        }
    }

    handleSearch(query) {
        const results = this.search(query);
        this.displaySearchResults(results);
        this.showSuggestions(query);
    }

    search(query) {
        if (!query.trim()) return this.searchIndex;

        const searchTerm = query.toLowerCase().trim();
        return this.searchIndex.filter(car => 
            car.searchText.includes(searchTerm)
        );
    }

    displaySearchResults(results) {
        const grid = document.querySelector('.cars-grid');
        if (!grid) return;

        if (results.length === 0) {
            grid.innerHTML = `
                <div class="no-results">
                    <i class="fas fa-search" style="font-size: 3rem; color: #bdc3c7; margin-bottom: 1rem;"></i>
                    <h3>Автомобили не найдены</h3>
                    <p>Попробуйте изменить поисковый запрос или параметры фильтрации</p>
                </div>
            `;
            return;
        }

        grid.innerHTML = results.map(car => `
            <div class="car-card" data-category="${car.category}">
                <div class="car-image-container">
                    <img src="${car.image}" 
                         alt="${car.brand} ${car.model}"
                         class="car-image"
                         loading="lazy"
                         onerror="this.src='https://via.placeholder.com/400x300/007bff/ffffff?text=${car.brand}+${car.model}'">
                    ${car.featured ? '<div class="featured-badge">Рекомендуем</div>' : ''}
                </div>
                <div class="car-info">
                    <h3>${car.brand} ${car.model} ${car.year}</h3>
                    <p class="car-specs">${car.engine}, ${car.fuelType}, ${car.transmission}, ${car.drive}</p>
                    <div class="car-details">
                        <span class="mileage">${car.mileage ? car.mileage.toLocaleString() + ' км' : 'Новый'}</span>
                        <span class="color">${car.color}</span>
                    </div>
                    <p class="price">${car.price.toLocaleString()} ₽</p>
                    <div class="car-actions">
                        <button class="btn btn-primary add-to-cart" 
                                data-id="${car.id}" 
                                data-name="${car.brand} ${car.model} ${car.year}" 
                                data-price="${car.price}">
                            В корзину
                        </button>
                        <button class="btn btn-secondary quick-view" data-id="${car.id}">
                            Подробнее
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        // Перепривязываем обработчики
        autoManager.addEventHandlers();
    }

    showSuggestions(query) {
        const suggestions = document.getElementById('search-suggestions');
        if (!suggestions) return;

        if (!query.trim()) {
            // Показываем популярные запросы
            const popularSearches = ['BMW', 'Mercedes', 'Audi', 'Toyota', 'Kia', 'Hyundai'];
            suggestions.innerHTML = `
                <div class="suggestion-item suggestion-header">Популярные запросы:</div>
                ${popularSearches.map(brand => `
                    <div class="suggestion-item" data-search="${brand}">
                        <i class="fas fa-search"></i>
                        ${brand}
                    </div>
                `).join('')}
            `;
        } else {
            const results = this.search(query).slice(0, 5);
            if (results.length > 0) {
                suggestions.innerHTML = results.map(car => `
                    <div class="suggestion-item" data-search="${car.brand} ${car.model}">
                        <i class="fas fa-car"></i>
                        ${car.brand} ${car.model} ${car.year}
                        <span class="suggestion-price">${car.price.toLocaleString()} ₽</span>
                    </div>
                `).join('');
            } else {
                suggestions.innerHTML = '<div class="suggestion-item">Ничего не найдено</div>';
            }
        }

        suggestions.style.display = 'block';

        // Обработчики для подсказок
        suggestions.querySelectorAll('.suggestion-item').forEach(item => {
            item.addEventListener('click', () => {
                const searchText = item.dataset.search;
                document.getElementById('global-search').value = searchText;
                this.handleSearch(searchText);
                suggestions.style.display = 'none';
            });
        });
    }
}

// Инициализация поисковой системы
const searchSystem = new SearchSystem();

// Аналитика и метрики
class Analytics {
    static trackEvent(category, action, label) {
        // Интеграция с Google Analytics или другими сервисами аналитики
        if (typeof gtag !== 'undefined') {
            gtag('event', action, {
                'event_category': category,
                'event_label': label
            });
        }
        
        // Логирование в консоль для отладки
        console.log(`Analytics: ${category} - ${action} - ${label}`);
    }

    static trackPageView(page) {
        if (typeof gtag !== 'undefined') {
            gtag('config', 'GA_MEASUREMENT_ID', {
                'page_title': page,
                'page_location': window.location.href
            });
        }
    }

    static trackCarView(carId) {
        this.trackEvent('car', 'view', carId);
    }

    static trackAddToCart(carId) {
        this.trackEvent('cart', 'add', carId);
    }

    static trackPurchase(amount) {
        this.trackEvent('ecommerce', 'purchase', amount.toString());
    }
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    // Инициализируем расширенную фильтрацию на странице каталога
    if (document.querySelector('.catalog')) {
        setTimeout(() => {
            advancedFilter.init();
        }, 1000);
    }

    // Трекинг просмотров страниц
    const pageName = document.title.split(' - ')[0];
    Analytics.trackPageView(pageName);

    // Обработчики для аналитики
    document.addEventListener('click', function(e) {
        if (e.target.classList.contains('add-to-cart')) {
            const carId = e.target.dataset.id;
            Analytics.trackAddToCart(carId);
        }

        if (e.target.classList.contains('quick-view')) {
            const carId = e.target.dataset.id;
            Analytics.trackCarView(carId);
        }
    });

    // Отслеживание успешных заказов
    const successModal = document.getElementById('success-modal');
    if (successModal) {
        const observer = new MutationObserver(function(mutations) {
            mutations.forEach(function(mutation) {
                if (mutation.type === 'attributes' && mutation.attributeName === 'style') {
                    if (successModal.style.display === 'flex') {
                        const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
                        Analytics.trackPurchase(total);
                    }
                }
            });
        });

        observer.observe(successModal, {
            attributes: true,
            attributeFilter: ['style']
        });
    }
});

// Глобальные функции
window.autoManager = autoManager;
window.orderManager = orderManager;
window.AutoUtils = AutoUtils;
window.Analytics = Analytics;

// Функции для глобального использования
window.applyAdvancedFilters = () => advancedFilter.applyFilters();
window.resetAdvancedFilters = () => advancedFilter.resetFilters();