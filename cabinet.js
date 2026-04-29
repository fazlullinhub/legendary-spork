const userId = localStorage.getItem('myUserId');
const userName = localStorage.getItem('myUserName');

if (!userId) {
    alert("Доступ закрыт! Сначала войдите в систему.");
    window.location.href = "login.html"; // Возвращаем на страницу логина
} else {
    // Если вошел - заполняем данные на экране
    document.getElementById('profile-name').textContent = userName;
    document.getElementById('profile-id').textContent = userId;
    
    // Подгружаем аватарку, если есть
    const savedAvatar = localStorage.getItem('myAvatar');
    if (savedAvatar) {
        document.getElementById('profile-avatar').src = `https://localhost:7265${savedAvatar}`;
    }

    // ВАЖНО: Сразу запускаем загрузку истории при открытии кабинета!
    loadHistory(userId);
}

// ==========================================
// 2. КНОПКА ВЫХОДА
// ==========================================
document.getElementById('logout-btn').addEventListener('click', () => {
    localStorage.clear(); // Чистим память
    window.location.href = "index.html"; // Выкидываем на главную
});

// ==========================================
// 3. ОТПРАВКА ФОТО НА СЕРВЕР
// ==========================================
document.getElementById('avatar-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fileInput = document.getElementById('avatar-input');
    
    if (fileInput.files.length === 0) {
        alert("Сначала выберите файл!");
        return;
    }

    const formData = new FormData();
    formData.append("file", fileInput.files[0]); 

    try {
        const response = await fetch(`https://localhost:7265/user/${userId}/avatar`, {
            method: 'POST',
            body: formData 
        });

        if (!response.ok) throw new Error("Ошибка при загрузке");

        const data = await response.json();
        
        localStorage.setItem('myAvatar', data.avatarUrl);
        document.getElementById('profile-avatar').src = `https://localhost:7265${data.avatarUrl}`;
        alert("Фото успешно обновлено!");

    } catch (error) {
        console.error("Ошибка:", error);
        alert("Не удалось загрузить фотографию.");
    }
});

// ==========================================
// 4. ЛОГИКА ВКЛАДОК (ТАБЫ)
// ==========================================
const btnHistory = document.getElementById('tab-btn-history');
const btnSettings = document.getElementById('tab-btn-settings');
const contentHistory = document.getElementById('tab-content-history');
const contentSettings = document.getElementById('tab-content-settings');

// Клик по кнопке "История"
btnHistory.addEventListener('click', () => {
    contentHistory.style.display = 'block';
    contentSettings.style.display = 'none';
    
    // Красим активную кнопку
    btnHistory.style.background = '#fff';
    btnHistory.style.borderBottom = '3px solid #007bff';
    btnSettings.style.background = 'transparent';
    btnSettings.style.borderBottom = 'none';
    
    loadHistory(userId); // Обновляем историю при клике
});

// Клик по кнопке "Настройки"
btnSettings.addEventListener('click', () => {
    contentHistory.style.display = 'none';
    contentSettings.style.display = 'block';
    
    // Красим активную кнопку
    btnSettings.style.background = '#fff';
    btnSettings.style.borderBottom = '3px solid #007bff';
    btnHistory.style.background = 'transparent';
    btnHistory.style.borderBottom = 'none';
    
    // Подставляем текущее имя в форму
    document.getElementById('set-username').value = localStorage.getItem('myUserName');
});

// ==========================================
// 5. ФУНКЦИЯ ЗАГРУЗКИ ИСТОРИИ 
// ==========================================
async function loadHistory(id) {
    const historyList = document.getElementById('history-list');
    historyList.innerHTML = '<li style="color: gray;">Загрузка истории...</li>'; 

    try {
        const response = await fetch(`https://localhost:7265/history/${id}`);
        if (!response.ok) throw new Error("Не удалось загрузить историю");
        
        const data = await response.json(); 
        historyList.innerHTML = ''; 

        if (data.length === 0) {
            historyList.innerHTML = '<li style="color: gray;">Вы еще ничего не считали.</li>';
            return;
        }

        data.forEach(item => {
            const li = document.createElement('li');
            li.style.cssText = "padding: 10px; background: #e9ecef; margin-bottom: 5px; border-radius: 5px; font-family: monospace; font-size: 16px;";
            li.textContent = `${item.expression} = ${item.result}`;
            historyList.appendChild(li);
        });
    } catch (error) {
        console.error("Ошибка загрузки истории:", error);
        historyList.innerHTML = '<li style="color: red;">Ошибка при загрузке истории</li>';
    }
}

// ==========================================
// 6. СОХРАНЕНИЕ НАСТРОЕК ПРОФИЛЯ
// ==========================================
document.getElementById('settings-form').addEventListener('submit', async (e) => {
    e.preventDefault();

    const newUsername = document.getElementById('set-username').value;
    const newEmail = document.getElementById('set-email').value;
    const newPassword = document.getElementById('set-password').value;

    try {
        const response = await fetch(`https://localhost:7265/user/${userId}`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ 
                username: newUsername, 
                email: newEmail, 
                password: newPassword 
            })
        });

        if (!response.ok) throw new Error("Ошибка при обновлении данных");

        const data = await response.json();
        
        // Обновляем имя в памяти и на экране
        localStorage.setItem('myUserName', data.username);
        document.getElementById('profile-name').textContent = data.username;
        
        alert("Настройки успешно сохранены!");
        document.getElementById('set-password').value = ''; // Очищаем поле пароля для безопасности

    } catch (error) {
        console.error("Ошибка:", error);
        alert("Не удалось обновить профиль.");
    }
});

document.getElementById('tab-btn-requests').addEventListener('click', () => {
    // Убираем активные стили
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById('tab-btn-requests').classList.add('active');

    // Показываем и скрываем содержимое
    document.querySelectorAll('#tab-content-history, #tab-content-settings, #tab-content-requests').forEach(div => div.style.display = 'none');
    document.getElementById('tab-content-requests').style.display = 'block';

    // Загрузить заявки
    loadRequests();
});

// Функция загрузки заявок (имитированная)
function loadRequests() {
    const requestsList = document.getElementById('requests-list');
    requestsList.innerHTML = '<li>Загрузка...</li>';

    // Здесь должна быть API-загрузка или получение данных
    // Например:
    setTimeout(() => {
        // Пример данных
        const requests = [
            { id: 1, description: 'Заявка на изменение данных', status: 'Обработано' },
            { id: 2, description: 'Запрос на возврат', status: 'В обработке' },
            { id: 3, description: 'Обновление пароля', status: 'Отклонено' },
        ];

        requestsList.innerHTML = '';

        requests.forEach(req => {
            const li = document.createElement('li');
            li.innerHTML = `<strong>Заявка #${req.id}:</strong> ${req.description} — <em>${req.status}</em>`;
            requestsList.appendChild(li);
        });
    }, 1000); // Эмулируем задержку загрузки
}