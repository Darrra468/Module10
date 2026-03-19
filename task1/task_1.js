const btn = document.querySelector('.j-btn-test');

btn.addEventListener('click', () => {
    const isActive = btn.classList.contains('btn--active');
    btn.classList.toggle('btn--active');
    
    // Отладочная информация
    console.log('Кнопка нажата!');
    console.log('Было активно:', isActive);
    console.log('Стало активно:', !isActive);
    console.log('Классы кнопки:', btn.className);
    
    // Обновляем aria-pressed для доступности
    btn.setAttribute('aria-pressed', !isActive);
    
    // Добавляем визуальную обратную связь
    btn.style.transform = 'scale(0.95)';
    setTimeout(() => {
        btn.style.transform = '';
    }, 150);
});