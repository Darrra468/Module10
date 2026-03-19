// Получаем элементы DOM
const btn = document.querySelector('.j-btn-test');
const screenInfo = document.getElementById('screenInfo');
const screenSizeEl = document.getElementById('screenSize');
const windowSizeEl = document.getElementById('windowSize');
const clientSizeEl = document.getElementById('clientSize');
const pageSizeEl = document.getElementById('pageSize');

// Функция для получения размеров экрана
function getScreenDimensions() {
    return {
        screenWidth: window.screen.width,
        screenHeight: window.screen.height,
        windowInnerWidth: window.innerWidth,
        windowInnerHeight: window.innerHeight,
        clientWidth: document.documentElement.clientWidth,
        clientHeight: document.documentElement.clientHeight,
        pageWidth: document.documentElement.scrollWidth,
        pageHeight: document.documentElement.scrollHeight
    };
}

// Функция для форматирования размеров
function formatDimensions(width, height) {
    return `${width} × ${height} пикселей`;
}

// Функция для отображения информации
function displayScreenInfo() {
    const dimensions = getScreenDimensions();
    
    screenSizeEl.textContent = formatDimensions(dimensions.screenWidth, dimensions.screenHeight);
    windowSizeEl.textContent = formatDimensions(dimensions.windowInnerWidth, dimensions.windowInnerHeight);
    clientSizeEl.textContent = formatDimensions(dimensions.clientWidth, dimensions.clientHeight);
    pageSizeEl.textContent = formatDimensions(dimensions.pageWidth, dimensions.pageHeight);
    
    screenInfo.style.display = 'block';
}

// Обработчик клика на кнопку
btn.addEventListener('click', () => {
    displayScreenInfo();
});

// Обновление информации при изменении размера окна
window.addEventListener('resize', () => {
    if (screenInfo.style.display === 'block') {
        displayScreenInfo();
    }
});