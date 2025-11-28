// script.js

// Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyA6EaKDEQdT7QeMyx6ELmOiLAq6oyo761Y",
  authDomain: "carshop-30355.firebaseapp.com",
  projectId: "carshop-30355",
  storageBucket: "carshop-30355.firebasestorage.app",
  messagingSenderId: "613849989745",
  appId: "1:613849989745:web:ac178b2b37adb00fb9d1d0"
};
// Initialize Firebase
try {
    if (!firebase.apps.length) {
        firebase.initializeApp(firebaseConfig);
    }
} catch (error) {
    console.log('Firebase initialization error:', error);
}
const db = firebase.firestore();

let cart = JSON.parse(localStorage.getItem('cart')) || [];

// Данные автомобилей для инициализации
const initialCars = [
    {
        id: "1",
        brand: "BMW",
        model: "X5",
        year: 2023,
        price: 8500000,
        engine: "3.0i",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 0,
        color: "черный",
        category: "новые премиум",
        image: "images/bmw-x5.png",
        featured: true,
        description: "BMW X5 2023 - роскошный SUV с передовыми технологиями и премиальным комфортом. Идеальное сочетание мощности, комфорта и инновационных технологий.",
        features: ["кожаный салон", "панорамная крыша", "навигация", "подогрев сидений", "камера 360°", "Apple CarPlay", "Android Auto"]
    },
    {
        id: "2",
        brand: "Mercedes-Benz",
        model: "GLE",
        year: 2023,
        price: 7800000,
        engine: "2.5d",
        fuelType: "дизель",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 0,
        color: "белый",
        category: "новые премиум",
        image: "images/mercedes-gle.png",
        featured: true,
        description: "Mercedes-Benz GLE - элегантность и мощность в одном автомобиле. Премиальный SUV с непревзойденным комфортом.",
        features: ["память сидений", "адаптивный круиз-контроль", "премиум-аудиосистема", "амбентная подсветка", "пневмоподвеска"]
    },
    {
        id: "3",
        brand: "Audi",
        model: "Q7",
        year: 2023,
        price: 7200000,
        engine: "3.0 TFSI",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 0,
        color: "серый",
        category: "новые премиум",
        image: "images/audi-q7.png",
        featured: true,
        description: "Audi Q7 - просторный и технологичный SUV для всей семьи. Просторный салон и передовые технологии.",
        features: ["виртуальная приборная панель", "три зоны климат-контроля", "система полного привода Quattro", "матричные фары"]
    },
    {
        id: "4",
        brand: "Toyota",
        model: "Camry",
        year: 2023,
        price: 3200000,
        engine: "2.5i",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "передний привод",
        mileage: 0,
        color: "серебристый",
        category: "новые",
        image: "images/toyota-camry.png",
        featured: false,
        description: "Toyota Camry - надежный и комфортный седан для города и трассы. Проверенная надежность и современный дизайн.",
        features: ["камера заднего вида", "подогрев руля", "двухзонный климат-контроль", "бесключевой доступ"]
    },
    {
        id: "5",
        brand: "Kia",
        model: "Rio",
        year: 2023,
        price: 1800000,
        engine: "1.6i",
        fuelType: "бензин",
        transmission: "механика",
        drive: "передний привод",
        mileage: 0,
        color: "красный",
        category: "эконом",
        image: "images/kia-rio.png",
        featured: false,
        description: "Kia Rio - экономичный и практичный городской автомобиль. Отличное сочетание цены и качества.",
        features: ["мультимедийная система", "кондиционер", "электроусилитель руля", "подогрев передних сидений"]
    },
    {
        id: "6",
        brand: "Hyundai",
        model: "Creta",
        year: 2020,
        price: 1950000,
        engine: "2.0i",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "передний привод",
        mileage: 45000,
        color: "оранжевый",
        category: "пробег",
        image: "images/hyundai-creta.png",
        featured: false,
        description: "Hyundai Creta 2020 в отличном состоянии с полной сервисной историей. Ухоженный кроссовер с минимальным пробегом.",
        features: ["круиз-контроль", "парктроники", "легкосплавные диски", "камера заднего вида"]
    },
    {
        id: "7",
        brand: "Porsche",
        model: "Cayenne",
        year: 2023,
        price: 12500000,
        engine: "3.0i",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 0,
        color: "синий",
        category: "новые премиум",
        image: "images/porsche-cayenne.png",
        featured: true,
        description: "Porsche Cayenne - спортивный SUV с непревзойденными динамическими характеристиками. Спортивный характер и роскошь.",
        features: ["спортивная подвеска", "премиум-отделка", "панорамная крыша", "премиум-аудиосистема", "спортивные сиденья"]
    },
    {
        id: "8",
        brand: "Lexus",
        model: "RX",
        year: 2020,
        price: 6300000,
        engine: "3.5i",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 35000,
        color: "белый",
        category: "пробег премиум",
        image: "images/lexus-rx.png",
        featured: false,
        description: "Lexus RX 2020 - комфорт и надежность в премиальном исполнении. Японское качество и премиальный комфорт.",
        features: ["вентиляция сидений", "маркерный проекционный дисплей", "система безопасности Lexus Safety System+"]
    },
    {
        id: "9",
        brand: "Volkswagen",
        model: "Tiguan",
        year: 2022,
        price: 3500000,
        engine: "2.0 TSI",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 15000,
        color: "серый",
        category: "пробег",
        image: "images/vw-tiguan.png",
        featured: false,
        description: "Volkswagen Tiguan 2022 - практичный кроссовер для города и путешествий. Немецкое качество и практичность.",
        features: ["Apple CarPlay/Android Auto", "подогрев передних сидений", "датчик дождя", "круиз-контроль"]
    },
    {
        id: "10",
        brand: "Mazda",
        model: "CX-5",
        year: 2023,
        price: 3800000,
        engine: "2.5i",
        fuelType: "бензин",
        transmission: "автомат",
        drive: "полный привод",
        mileage: 0,
        color: "красный",
        category: "новые",
        image: "images/mazda-cx5.png",
        featured: true,
        description: "Mazda CX-5 - стильный кроссовер с японским качеством сборки. Яркий дизайн и отличная управляемость.",
        features: ["кожаный салон", "подогрев руля", "камера 360°", "система мониторинга слепых зон"]
    }
];

// Функция инициализации данных в Firebase
async function initializeFirebaseData() {
    try {
        const carsSnapshot = await db.collection('cars').get();
        if (carsSnapshot.empty) {
            // Добавляем начальные данные
            for (const car of initialCars) {
                await db.collection('cars').doc(car.id).set(car);
            }
            console.log('Initial car data added to Firebase');
        }
    } catch (error) {
        console.error('Error initializing Firebase data:', error);
    }
}

// Функция для загрузки автомобилей из Firebase
async function loadCarsFromFirebase() {
    try {
        const carsSnapshot = await db.collection('cars').get();
        const carsGrid = document.querySelector('.cars-grid');
        
        if (carsGrid) {
            carsGrid.innerHTML = '';
            
            carsSnapshot.forEach(doc => {
                const car = doc.data();
                const carCard = createCarCard(car, doc.id);
                carsGrid.appendChild(carCard);
            });
        }
    } catch (error) {
        console.error('Error loading cars:', error);
        // Fallback: показываем локальные данные
        showLocalCars();
    }
}

// Функция показа локальных данных
function showLocalCars() {
    const carsGrid = document.querySelector('.cars-grid');
    if (!carsGrid) return;
    
    carsGrid.innerHTML = initialCars.map(car => createCarCardHTML(car)).join('');
    addCarEventListeners();
}

// Функция создания HTML карточки автомобиля
function createCarCardHTML(car) {
    return `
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
    `;
}

// Функция создания DOM элемента карточки автомобиля
function createCarCard(car, id) {
    const carCard = document.createElement('div');
    carCard.className = 'car-card';
    carCard.dataset.category = car.category;
    carCard.innerHTML = createCarCardHTML({...car, id});
    return carCard;
}

// Функция для отправки заявки в Firebase
async function submitOrder(orderData) {
    try {
        const orderWithTimestamp = {
            ...orderData,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'new'
        };
        
        const docRef = await db.collection('orders').add(orderWithTimestamp);
        return { success: true, orderId: docRef.id };
    } catch (error) {
        console.error('Error submitting order:', error);
        return { success: false, error: error.message };
    }
}

// Функция для отправки контактной формы
async function submitContactForm(formData) {
    try {
        await db.collection('contacts').add({
            ...formData,
            createdAt: firebase.firestore.FieldValue.serverTimestamp(),
            status: 'unread'
        });
        return true;
    } catch (error) {
        console.error('Error submitting contact form:', error);
        return false;
    }
}

// Функция показа уведомления
function showNotification(message, type = 'success') {
    // Удаляем существующие уведомления
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());
    
    const backgroundColor = type === 'error' ? '#e74c3c' : '#27ae60';
    
    const notification = document.createElement('div');
    notification.className = 'notification';
    notification.textContent = message;
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${backgroundColor};
        color: white;
        padding: 1rem 2rem;
        border-radius: 5px;
        z-index: 10000;
        animation: slideInRight 0.3s ease;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        font-weight: 500;
    `;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        if (notification.parentNode) {
            notification.style.animation = 'slideOutRight 0.3s ease';
            setTimeout(() => notification.remove(), 300);
        }
    }, 3000);
}

// Добавляем стили для анимации
const style = document.createElement('style');
style.textContent = `
    @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
    @keyframes slideOutRight {
        from { transform: translateX(0); opacity: 1; }
        to { transform: translateX(100%); opacity: 0; }
    }
    
    .car-image-container {
        position: relative;
        overflow: hidden;
    }
    
    .featured-badge {
        position: absolute;
        top: 10px;
        left: 10px;
        background: #e74c3c;
        color: white;
        padding: 0.25rem 0.75rem;
        border-radius: 15px;
        font-size: 0.8rem;
        font-weight: bold;
    }
    
    .car-actions {
        display: flex;
        gap: 0.5rem;
        margin-top: 1rem;
    }
    
    .car-actions .btn {
        flex: 1;
    }
`;
document.head.appendChild(style);

// Функции для работы с корзиной
function updateCartCount() {
    const count = cart.reduce((total, item) => total + item.quantity, 0);
    document.querySelectorAll('#cart-count').forEach(el => {
        el.textContent = count;
    });
}

function removeFromCart(id) {
    cart = cart.filter(item => item.id !== id);
    localStorage.setItem('cart', JSON.stringify(cart));
    updateCartCount();
    displayCartItems();
}

function displayCartItems() {
    const cartItems = document.getElementById('cart-items');
    const subtotalPrice = document.getElementById('subtotal-price');
    const totalPrice = document.getElementById('total-price');
    const checkoutBtn = document.getElementById('checkout-btn');
    
    if (!cartItems) return;
    
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <div class="empty-cart-icon">🛒</div>
                <h3>Ваша корзина пуста</h3>
                <p>Добавьте автомобили из каталога, чтобы сделать заказ</p>
                <a href="catalog.html" class="btn btn-primary">Перейти в каталог</a>
            </div>
        `;
        if (subtotalPrice) subtotalPrice.textContent = '0 ₽';
        if (totalPrice) totalPrice.textContent = '0 ₽';
        if (checkoutBtn) checkoutBtn.disabled = true;
        return;
    }
    
    let subtotal = 0;
    cartItems.innerHTML = '';
    
    cart.forEach(item => {
        const itemTotal = item.price * item.quantity;
        subtotal += itemTotal;
        
        const cartItem = document.createElement('div');
        cartItem.className = 'cart-item';
        cartItem.innerHTML = `
            <div class="item-info">
                <div class="item-details">
                    <h4>${item.name}</h4>
                    <p>${item.price.toLocaleString()} ₽</p>
                </div>
            </div>
            <div class="quantity-controls">
                <button class="quantity-btn" onclick="updateCartItemQuantity('${item.id}', ${item.quantity - 1})">-</button>
                <input type="number" class="quantity-input" value="${item.quantity}" 
                       onchange="updateCartItemQuantity('${item.id}', parseInt(this.value))" min="1">
                <button class="quantity-btn" onclick="updateCartItemQuantity('${item.id}', ${item.quantity + 1})">+</button>
            </div>
            <div class="item-total">${itemTotal.toLocaleString()} ₽</div>
            <button class="remove-item" onclick="removeFromCart('${item.id}')">
                <i class="fas fa-trash"></i>
            </button>
        `;
        cartItems.appendChild(cartItem);
    });
    
    if (subtotalPrice) subtotalPrice.textContent = subtotal.toLocaleString() + ' ₽';
    if (totalPrice) totalPrice.textContent = subtotal.toLocaleString() + ' ₽';
    if (checkoutBtn) checkoutBtn.disabled = false;
}

function updateCartItemQuantity(id, quantity) {
    if (quantity < 1) return;
    
    const item = cart.find(item => item.id === id);
    if (item) {
        item.quantity = quantity;
        localStorage.setItem('cart', JSON.stringify(cart));
        updateCartCount();
        displayCartItems();
    }
}

// Обработчики фильтров
function setupFilters() {
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', function() {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            this.classList.add('active');
            
            const category = this.textContent.toLowerCase();
            filterCars(category);
        });
    });
}

function filterCars(category) {
    const cars = document.querySelectorAll('.car-card');
    let visibleCount = 0;
    
    cars.forEach(car => {
        if (category === 'все' || car.dataset.category.includes(category)) {
            car.style.display = 'block';
            visibleCount++;
        } else {
            car.style.display = 'none';
        }
    });
    
    // Показываем сообщение если нет результатов
    const noResults = document.getElementById('no-results');
    if (!noResults && visibleCount === 0) {
        const carsGrid = document.querySelector('.cars-grid');
        const message = document.createElement('div');
        message.id = 'no-results';
        message.className = 'no-results';
        message.innerHTML = `
            <h3>Автомобили не найдены</h3>
            <p>Попробуйте изменить параметры фильтрации</p>
        `;
        carsGrid.appendChild(message);
    } else if (noResults && visibleCount > 0) {
        noResults.remove();
    }
}

// Функция для добавления обработчиков событий на автомобили
function addCarEventListeners() {
    // Обработчики добавления в корзину
    document.querySelectorAll('.add-to-cart').forEach(btn => {
        btn.addEventListener('click', function(e) {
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
        btn.addEventListener('click', function(e) {
            const carId = e.target.dataset.id;
            showCarDetails(carId);
        });
    });
}

// Функция показа деталей автомобиля
async function showCarDetails(carId) {
    try {
        let car;
        
        // Пробуем получить из Firebase
        try {
            const doc = await db.collection('cars').doc(carId).get();
            if (doc.exists) {
                car = doc.data();
            } else {
                // Ищем в локальных данных
                car = initialCars.find(c => c.id === carId);
            }
        } catch (error) {
            // Fallback на локальные данные
            car = initialCars.find(c => c.id === carId);
        }
        
        if (car) {
            openCarModal(car);
        } else {
            showNotification('Информация об автомобиле не найдена', 'error');
        }
    } catch (error) {
        console.error('Error loading car details:', error);
        showNotification('Ошибка при загрузке информации', 'error');
    }
}

// Функция открытия модального окна с деталями автомобиля
function openCarModal(car) {
    const modal = document.createElement('div');
    modal.className = 'car-modal';
    modal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0,0,0,0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 1000;
        padding: 20px;
    `;

    modal.innerHTML = `
        <div class="car-modal-content" style="
            background: white;
            padding: 2rem;
            border-radius: 15px;
            max-width: 900px;
            width: 100%;
            max-height: 90vh;
            overflow-y: auto;
            position: relative;
            box-shadow: 0 20px 40px rgba(0,0,0,0.3);
        ">
            <button class="close-modal" style="
                position: absolute;
                top: 1rem;
                right: 1rem;
                background: none;
                border: none;
                font-size: 2rem;
                cursor: pointer;
                color: #666;
                z-index: 1;
            ">×</button>
            
            <div class="car-modal-body" style="display: grid; grid-template-columns: 1fr 1fr; gap: 2rem; align-items: start;">
                <div class="car-image" style="border-radius: 10px; overflow: hidden;">
                    <img src="${car.image}" 
                         alt="${car.brand} ${car.model}"
                         style="width: 100%; height: 300px; object-fit: cover;"
                         onerror="this.src='https://via.placeholder.com/400x300/007bff/ffffff?text=${car.brand}+${car.model}'">
                    ${car.featured ? '<div style="position: absolute; top: 10px; left: 10px; background: #e74c3c; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-weight: bold;">Рекомендуем</div>' : ''}
                </div>
                
                <div class="car-details">
                    <h2 style="margin-bottom: 0.5rem; color: #2c3e50;">${car.brand} ${car.model} ${car.year}</h2>
                    <p style="color: #27ae60; font-size: 1.5rem; font-weight: bold; margin-bottom: 1rem;">${car.price.toLocaleString()} ₽</p>
                    
                    <p style="margin-bottom: 1.5rem; color: #666; line-height: 1.6;">${car.description}</p>
                    
                    <div class="car-specs" style="margin-bottom: 1.5rem;">
                        <h4 style="margin-bottom: 0.75rem; color: #2c3e50;">Характеристики:</h4>
                        <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 0.75rem;">
                            <div><strong>Двигатель:</strong> ${car.engine}</div>
                            <div><strong>Топливо:</strong> ${car.fuelType}</div>
                            <div><strong>КПП:</strong> ${car.transmission}</div>
                            <div><strong>Привод:</strong> ${car.drive}</div>
                            <div><strong>Пробег:</strong> ${car.mileage ? car.mileage.toLocaleString() + ' км' : 'Новый'}</div>
                            <div><strong>Цвет:</strong> ${car.color}</div>
                            <div><strong>Категория:</strong> ${car.category}</div>
                        </div>
                    </div>
                    
                    <div class="car-features" style="margin-bottom: 2rem;">
                        <h4 style="margin-bottom: 0.75rem; color: #2c3e50;">Особенности:</h4>
                        <div style="display: flex; flex-wrap: wrap; gap: 0.5rem;">
                            ${car.features.map(feature => `
                                <span style="background: #3498db; color: white; padding: 0.5rem 1rem; border-radius: 20px; font-size: 0.9rem;">
                                    ${feature}
                                </span>
                            `).join('')}
                        </div>
                    </div>
                    
                    <button class="btn add-to-cart-modal" 
                            data-id="${car.id}" 
                            data-name="${car.brand} ${car.model} ${car.year}" 
                            data-price="${car.price}"
                            style="background: #27ae60; color: white; border: none; padding: 1rem 2rem; border-radius: 8px; font-size: 1.1rem; cursor: pointer; width: 100%;">
                        Добавить в корзину
                    </button>
                </div>
            </div>
        </div>
    `;

    document.body.appendChild(modal);

    // Обработчики событий
    modal.querySelector('.close-modal').addEventListener('click', () => {
        modal.remove();
    });

    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.remove();
        }
    });

    // Обработчик добавления в корзину из модального окна
    const addToCartBtn = modal.querySelector('.add-to-cart-modal');
    addToCartBtn.addEventListener('click', (e) => {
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
        modal.remove();
    });
}

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', function() {
    updateCartCount();
    displayCartItems();
    
    // Инициализируем Firebase данные
    initializeFirebaseData();
    
    // Загружаем автомобили если мы на странице каталога
    if (document.querySelector('.cars-grid')) {
        loadCarsFromFirebase();
        setupFilters();
    }
    
    // Настраиваем обработчики событий
    addCarEventListeners();
    
    // Обработчик формы обратной связи
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = {
                name: this.querySelector('input[type="text"]').value,
                email: this.querySelector('input[type="email"]').value,
                phone: this.querySelector('input[type="tel"]').value,
                department: this.querySelector('select').value,
                message: this.querySelector('textarea').value
            };
            
            const success = await submitContactForm(formData);
            if (success) {
                showNotification('Сообщение отправлено! Мы свяжемся с вами в ближайшее время.');
                this.reset();
            } else {
                showNotification('Ошибка при отправке сообщения. Попробуйте еще раз.', 'error');
            }
        });
    }
    
    // Обработчик промокода
    const applyPromoBtn = document.getElementById('apply-promo');
    if (applyPromoBtn) {
        applyPromoBtn.addEventListener('click', function() {
            const promoInput = document.getElementById('promo-input');
            const discountPrice = document.getElementById('discount-price');
            const subtotalPrice = document.getElementById('subtotal-price');
            const totalPrice = document.getElementById('total-price');
            
            const promoCode = promoInput.value.trim().toUpperCase();
            const subtotal = cart.reduce((total, item) => total + (item.price * item.quantity), 0);
            
            let discount = 0;
            
            if (promoCode === 'WELCOME10') {
                discount = subtotal * 0.1;
                showNotification('Промокод WELCOME10 применен! Скидка 10%');
            } else if (promoCode === 'PREMIUM5') {
                discount = subtotal * 0.05;
                showNotification('Промокод PREMIUM5 применен! Скидка 5%');
            } else if (promoCode) {
                showNotification('Неверный промокод', 'error');
                return;
            }
            
            if (discount > 0) {
                discountPrice.textContent = '-' + Math.round(discount).toLocaleString() + ' ₽';
                totalPrice.textContent = (subtotal - discount).toLocaleString() + ' ₽';
                discountPrice.style.color = '#e74c3c';
            }
        });
    }
    
    // Обработчики модальных окон корзины
    const checkoutBtn = document.getElementById('checkout-btn');
    const checkoutModal = document.getElementById('checkout-modal');
    const closeModal = document.getElementById('close-modal');
    const checkoutForm = document.getElementById('checkout-form');
    const backToCart = document.getElementById('back-to-cart');
    const successModal = document.getElementById('success-modal');
    const continueShopping = document.getElementById('continue-shopping');
    const viewOrders = document.getElementById('view-orders');
    
    if (checkoutBtn) {
        checkoutBtn.addEventListener('click', function() {
            if (cart.length === 0) {
                showNotification('Корзина пуста', 'error');
                return;
            }
            
            // Заполняем обзор заказа
            const orderReview = document.getElementById('order-review-items');
            const modalTotal = document.getElementById('modal-total-price');
            
            let total = 0;
            orderReview.innerHTML = '';
            
            cart.forEach(item => {
                const itemTotal = item.price * item.quantity;
                total += itemTotal;
                orderReview.innerHTML += `
                    <div class="review-item" style="display: flex; justify-content: space-between; margin-bottom: 0.5rem; padding: 0.5rem 0; border-bottom: 1px solid #eee;">
                        <span>${item.name} × ${item.quantity}</span>
                        <span>${itemTotal.toLocaleString()} ₽</span>
                    </div>
                `;
            });
            
            modalTotal.textContent = total.toLocaleString() + ' ₽';
            checkoutModal.style.display = 'flex';
        });
    }
    
    if (closeModal) {
        closeModal.addEventListener('click', function() {
            checkoutModal.style.display = 'none';
        });
    }
    
    if (backToCart) {
        backToCart.addEventListener('click', function() {
            checkoutModal.style.display = 'none';
        });
    }
    
    if (checkoutForm) {
        checkoutForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            
            const formData = new FormData(this);
            const orderData = {
                customer: {
                    name: this.querySelector('input[type="text"]').value,
                    phone: this.querySelector('input[type="tel"]').value,
                    email: this.querySelector('input[type="email"]').value
                },
                delivery: this.querySelector('input[name="delivery"]:checked').value,
                address: this.querySelector('#address-field input') ? this.querySelector('#address-field input').value : '',
                notes: this.querySelector('textarea').value,
                items: [...cart],
                total: cart.reduce((total, item) => total + (item.price * item.quantity), 0),
                orderNumber: 'ORD-' + Date.now() + '-' + Math.random().toString(36).substr(2, 5).toUpperCase()
            };
            
            const result = await submitOrder(orderData);
            
            if (result.success) {
                checkoutModal.style.display = 'none';
                successModal.style.display = 'flex';
                
                // Очищаем корзину
                cart = [];
                localStorage.setItem('cart', JSON.stringify(cart));
                updateCartCount();
                displayCartItems();
            } else {
                showNotification('Ошибка при оформлении заказа. Попробуйте еще раз.', 'error');
            }
        });
    }
    
    if (continueShopping) {
        continueShopping.addEventListener('click', function() {
            successModal.style.display = 'none';
            window.location.href = 'catalog.html';
        });
    }
    
    if (viewOrders) {
        viewOrders.addEventListener('click', function() {
            successModal.style.display = 'none';
            showNotification('Функция "Мои заказы" в разработке');
        });
    }
    
    // Обработчик способа доставки
    const deliveryOptions = document.querySelectorAll('input[name="delivery"]');
    const addressField = document.getElementById('address-field');
    
    if (deliveryOptions.length > 0 && addressField) {
        deliveryOptions.forEach(option => {
            option.addEventListener('change', function() {
                if (this.value === 'delivery') {
                    addressField.style.display = 'block';
                } else {
                    addressField.style.display = 'none';
                }
            });
        });
    }
});

// Глобальные функции для использования в HTML
window.removeFromCart = removeFromCart;
window.updateCartItemQuantity = updateCartItemQuantity;
window.showCarDetails = showCarDetails;