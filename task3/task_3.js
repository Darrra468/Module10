// Получаем элементы DOM
const input = document.querySelector('.input');
const btnMess = document.querySelector('.btn-mess');
const btnGeo = document.querySelector('.btn-geo');
const btnReconnect = document.querySelector('.btn-reconnect');
const userMessages = document.getElementById('userMessages');
const clearMessages = document.getElementById('clearMessages');
const charCounter = document.getElementById('charCounter');
const statusIndicator = document.getElementById('statusIndicator');
const statusText = document.getElementById('statusText');

// Эхо-сервер (пробуем несколько вариантов)
const wsUriOptions = [
    'wss://echo-ws-service.herokuapp.com',
    'wss://echo.websocket.org',
    'wss://ws.ifelse.io',
    'wss://echo.websocket.events'
];

let currentWsUriIndex = 0;
const wsUri = wsUriOptions[currentWsUriIndex];

// WebSocket соединение
let websocket = null;
let isConnected = false;

// Инициализация WebSocket
function initWebSocket() {
    const currentUri = wsUriOptions[currentWsUriIndex];
    console.log(`Попытка подключения к: ${currentUri}`);
    
    try {
        websocket = new WebSocket(currentUri);
        
        websocket.onopen = function() {
            isConnected = true;
            updateConnectionStatus('connected', 'Подключено');
            addSystemMessage(`Соединение установлено с ${currentUri}`, 'success');
            console.log('WebSocket подключен успешно');
        };
        
        websocket.onmessage = function(event) {
            // Проверяем, не является ли это ответом на геолокацию
            if (!event.data.includes('https://www.openstreetmap.org/')) {
                addMessage(event.data, 'server');
            }
        };
        
        websocket.onerror = function(error) {
            console.error('WebSocket error:', error);
            updateConnectionStatus('disconnected', 'Ошибка соединения');
            addSystemMessage(`Ошибка соединения с ${currentUri}`, 'error');
            
            // Пробуем следующий сервер
            setTimeout(() => {
                tryNextServer();
            }, 2000);
        };
        
        websocket.onclose = function() {
            isConnected = false;
            updateConnectionStatus('disconnected', 'Отключено');
            addSystemMessage(`Соединение закрыто с ${currentUri}`, 'warning');
            console.log('WebSocket соединение закрыто');
        };
    } catch (error) {
        console.error('Failed to initialize WebSocket:', error);
        updateConnectionStatus('disconnected', 'Ошибка инициализации');
        tryNextServer();
    }
}

// Функция для попытки подключения к следующему серверу
function tryNextServer() {
    currentWsUriIndex++;
    if (currentWsUriIndex >= wsUriOptions.length) {
        currentWsUriIndex = 0; // Начинаем сначала
        addSystemMessage('Все серверы недоступны. Попробуйте позже.', 'error');
        return;
    }
    
    addSystemMessage(`Попытка подключения к другому серверу...`, 'info');
    setTimeout(() => {
        initWebSocket();
    }, 1000);
}

// Функция для генерации уникального ID устройства
function generateDeviceId() {
    // Проверяем, есть ли уже сохраненный ID в localStorage
    let deviceId = localStorage.getItem('deviceId');
    
    if (!deviceId) {
        // Создаем новый ID на основе характеристик устройства
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        ctx.textBaseline = 'top';
        ctx.font = '14px Arial';
        ctx.fillText('Device fingerprint', 2, 2);
        
        const fingerprint = [
            navigator.userAgent,
            navigator.language,
            screen.width + 'x' + screen.height,
            new Date().getTimezoneOffset(),
            navigator.platform,
            navigator.cookieEnabled,
            typeof(Storage) !== 'undefined',
            canvas.toDataURL()
        ].join('|');
        
        // Создаем хеш из отпечатка устройства
        deviceId = btoa(fingerprint).replace(/[^a-zA-Z0-9]/g, '').substring(0, 16);
        
        // Сохраняем ID в localStorage
        localStorage.setItem('deviceId', deviceId);
    }
    
    return deviceId;
}

// Функция для получения информации об устройстве
function getDeviceInfo() {
    const userAgent = navigator.userAgent;
    
    // Генерируем уникальный ID устройства
    const deviceId = generateDeviceId();
    
    // Определение браузера
    let browser = 'Неизвестный браузер';
    if (userAgent.includes('Chrome')) browser = 'Google Chrome';
    else if (userAgent.includes('Firefox')) browser = 'Mozilla Firefox';
    else if (userAgent.includes('Safari') && !userAgent.includes('Chrome')) browser = 'Safari';
    else if (userAgent.includes('Edge')) browser = 'Microsoft Edge';
    else if (userAgent.includes('Opera')) browser = 'Opera';
    
    // Определение операционной системы
    let os = 'Неизвестная ОС';
    if (userAgent.includes('Windows')) os = 'Windows';
    else if (userAgent.includes('Mac OS')) os = 'macOS';
    else if (userAgent.includes('Linux')) os = 'Linux';
    else if (userAgent.includes('Android')) os = 'Android';
    else if (userAgent.includes('iOS')) os = 'iOS';
    
    // Определение типа устройства
    let deviceType = 'Desktop';
    if (/Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(userAgent)) {
        deviceType = 'Mobile';
    } else if (/iPad/i.test(userAgent)) {
        deviceType = 'Tablet';
    }
    
    // Получение разрешения экрана
    const screenResolution = `${screen.width}x${screen.height}`;
    
    // Получение языка браузера
    const language = navigator.language || navigator.userLanguage;
    
    // Получение временной зоны
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    
    return {
        deviceId,
        browser,
        os,
        deviceType,
        screenResolution,
        language,
        timezone,
        userAgent: userAgent.substring(0, 100) + '...' // Ограничиваем длину
    };
}

// Обновление статуса соединения
function updateConnectionStatus(status, text) {
    statusIndicator.className = `status-indicator ${status}`;
    statusText.textContent = text;
}

// Добавление системного сообщения
function addSystemMessage(text, type = 'info') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message system ${type}`;
    messageDiv.innerHTML = `
        <div>${text}</div>
        <div class="timestamp">${getCurrentTime()}</div>
    `;
    userMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Добавление сообщения в чат
function addMessage(text, type = 'user') {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;
    messageDiv.innerHTML = `
        <div>${text}</div>
        <div class="timestamp">${getCurrentTime()}</div>
    `;
    userMessages.appendChild(messageDiv);
    scrollToBottom();
}

// Получение текущего времени
function getCurrentTime() {
    return new Date().toLocaleTimeString('ru-RU', { 
        hour: '2-digit', 
        minute: '2-digit' 
    });
}

// Прокрутка к последнему сообщению
function scrollToBottom() {
    userMessages.scrollTop = userMessages.scrollHeight;
}

// Отправка сообщения
function sendMessage(message) {
    if (!isConnected) {
        addSystemMessage('Нет соединения с сервером', 'error');
        return;
    }
    
    if (!message.trim()) {
        addSystemMessage('Сообщение не может быть пустым', 'warning');
        return;
    }
    
    try {
        websocket.send(message);
        addMessage(`Вы: ${message}`, 'user');
    } catch (error) {
        console.error('Failed to send message:', error);
        addSystemMessage('Ошибка отправки сообщения', 'error');
    }
}

// Обработка геолокации
function handleGeolocation() {
    if (!navigator.geolocation) {
        addSystemMessage('Геолокация не поддерживается вашим браузером', 'error');
        return;
    }
    
    addSystemMessage('Получение геолокации и информации об устройстве...', 'info');
    
const success = (position) => {
    const latitude = position.coords.latitude;
    const longitude = position.coords.longitude;
    const geoLink = `https://www.openstreetmap.org/#map=18/${latitude}/${longitude}`;
        
        // Получаем информацию об устройстве
        const deviceInfo = getDeviceInfo();
        
        // Создаем детальное сообщение с информацией об устройстве
        const deviceMessage = `
            <div class="geo-message">
                <div class="geo-link">
                    <a href="${geoLink}" target="_blank">📍 Моя геолокация</a>
                </div>
                <div class="device-info">
                    <strong>Информация об устройстве:</strong><br>
                    🆔 <strong>ID устройства:</strong> ${deviceInfo.deviceId}<br>
                    📱 <strong>Устройство:</strong> ${deviceInfo.deviceType}<br>
                    💻 <strong>ОС:</strong> ${deviceInfo.os}<br>
                    🌐 <strong>Браузер:</strong> ${deviceInfo.browser}<br>
                    📺 <strong>Разрешение:</strong> ${deviceInfo.screenResolution}<br>
                    🗣️ <strong>Язык:</strong> ${deviceInfo.language}<br>
                    🕐 <strong>Часовой пояс:</strong> ${deviceInfo.timezone}<br>
                    📍 <strong>Координаты:</strong> ${latitude.toFixed(6)}, ${longitude.toFixed(6)}
                </div>
            </div>
        `;
        
        addMessage(deviceMessage, 'geo');
        
        // Отправляем геолокацию и информацию об устройстве на сервер
        if (isConnected) {
            const serverMessage = `Геолокация: ${latitude}, ${longitude} | ID: ${deviceInfo.deviceId} | Устройство: ${deviceInfo.deviceType} (${deviceInfo.os}) | Браузер: ${deviceInfo.browser}`;
            websocket.send(serverMessage);
        }
    };
    
    const error = (error) => {
        let errorMessage = 'Невозможно получить ваше местоположение';
        
        switch(error.code) {
            case error.PERMISSION_DENIED:
                errorMessage = 'Доступ к геолокации запрещен';
                break;
            case error.POSITION_UNAVAILABLE:
                errorMessage = 'Информация о местоположении недоступна';
                break;
            case error.TIMEOUT:
                errorMessage = 'Время ожидания геолокации истекло';
                break;
        }
        
        addSystemMessage(errorMessage, 'error');
    };
    
    navigator.geolocation.getCurrentPosition(success, error, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 300000
    });
}

// Обновление счетчика символов
function updateCharCounter() {
    const length = input.value.length;
    charCounter.textContent = `${length}/500`;
    
    if (length > 450) {
        charCounter.style.color = '#dc3545';
    } else if (length > 400) {
        charCounter.style.color = '#ffc107';
    } else {
        charCounter.style.color = '#666';
    }
}

// Очистка сообщений
function clearAllMessages() {
    userMessages.innerHTML = '';
    addSystemMessage('История сообщений очищена', 'info');
}

// Обработчики событий
input.addEventListener('input', updateCharCounter);

input.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        if (input.value.trim()) {
            sendMessage(input.value.trim());
            input.value = '';
            updateCharCounter();
        }
    }
});

btnMess.addEventListener('click', (e) => {
    e.preventDefault();
    if (input.value.trim()) {
        sendMessage(input.value.trim());
        input.value = '';
        updateCharCounter();
    }
});

btnGeo.addEventListener('click', (e) => {
    e.preventDefault();
    handleGeolocation();
});

btnReconnect.addEventListener('click', (e) => {
    e.preventDefault();
    addSystemMessage('Попытка переподключения...', 'info');
    if (websocket) {
        websocket.close();
    }
    setTimeout(() => {
        initWebSocket();
    }, 500);
});

clearMessages.addEventListener('click', clearAllMessages);

clearMessages.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        clearAllMessages();
    }
});

// Инициализация при загрузке страницы
document.addEventListener('DOMContentLoaded', () => {
    initWebSocket();
    updateCharCounter();
    
    // Автоматическое переподключение при потере соединения
    setInterval(() => {
        if (!isConnected && websocket && websocket.readyState === WebSocket.CLOSED) {
            addSystemMessage('Попытка переподключения...', 'info');
            initWebSocket();
        }
    }, 5000);
});