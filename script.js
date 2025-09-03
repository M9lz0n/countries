import { flags, hardFlags } from './flags.js';

// Елементи екранів
const startScreen = document.getElementById('start-screen');
const gameScreen = document.getElementById('game-screen');

// Елементи головного меню
const normalModeButton = document.getElementById('normal-mode-button');
const hardModeButton = document.getElementById('hard-mode-button');

// Елементи ігрового екрану
const livesDisplay = document.getElementById('lives-display');
const livesCountSpan = document.getElementById('lives-count');
const currentScoreDisplay = document.getElementById('current-score-display');
const currentScoreSpan = document.getElementById('current-score');
const highScoreDisplay = document.getElementById('high-score-display');
const highScoreSpan = document.getElementById('high-score');
const flagImage = document.getElementById('flag-image');
const optionsContainer = document.querySelector('.options-container');
const messageElement = document.getElementById('message');
/* const nextButton = document.getElementById('next-button'); */
const backToMenuButton = document.getElementById('back-to-menu-button');
/* const restartGameButton = document.getElementById('restart-game-button'); */
backToMenuButton.classList.add('hidden');

let countries = flags;
let correctAnswer = '';
let currentOptions = [];
let numberOfOptions = 4; // Дефолтна кількість варіантів для Звичайного режиму
let lives = 3; // Початкова кількість життів
let currentScore = 0; // Поточний рахунок гравця
let highScore = 0; // Рекорд

const localStorageKey = 'flagGuesserHighScore'; // Ключ для localStorage

// --- Функції для керування екранами ---
function showScreen(screenToShow) {
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
        screen.classList.add('hidden');
    });
    screenToShow.classList.remove('hidden');
    screenToShow.classList.add('active');
}

// Функція для оновлення відображення життів
function updateLivesDisplay() {
    livesCountSpan.textContent = lives;
}

// Функція для оновлення відображення поточного рахунку
function updateCurrentScoreDisplay() {
    currentScoreSpan.textContent = currentScore;
}

// Функція для оновлення відображення рекорду
function updateHighScoreDisplay() {
    highScoreSpan.textContent = highScore;
}

// Функція для завантаження рекорду з localStorage
function loadHighScore() {
    const storedHighScore = localStorage.getItem(localStorageKey);
    if (storedHighScore !== null) {
        highScore = parseInt(storedHighScore, 10);
    }
    updateHighScoreDisplay(); // Оновлюємо відображення рекорду при завантаженні
}

// Функція для збереження рекорду в localStorage
function saveHighScore() {
    if (currentScore > highScore) {
        highScore = currentScore;
        localStorage.setItem(localStorageKey, highScore);
        updateHighScoreDisplay();
        messageElement.textContent += " Новий рекорд! 🎉"; // Додаємо повідомлення про рекорд
    }
}

// Функція для початку нової гри (або перезапуску)
function initializeGame() {
    lives = 3; // Скидаємо життя
    currentScore = 0; // Скидаємо поточний рахунок
    updateLivesDisplay(); // Оновлюємо відображення життів
    updateCurrentScoreDisplay(); // Оновлюємо відображення рахунку
    loadHighScore(); // Завантажуємо рекорд, щоб він відображався з початку гри

    // Показуємо лічильники
    backToMenuButton.classList.remove('hidden');
    livesDisplay.classList.remove('hidden');
    currentScoreDisplay.classList.remove('hidden');
    highScoreDisplay.classList.remove('hidden'); // Рекорд також має бути видимим


    startGame(); // Починаємо перший раунд
}

// Функція для вибору випадкового прапора та варіантів відповідей
function getRandomQuestion() {
    messageElement.classList.remove('show-element');
    // restartGameButton залишається прихованою, поки не кінець гри

    // Переконуємось, що у нас є достатньо країн для вибраного режиму
    if (countries.length < numberOfOptions) {
        messageElement.textContent = `Недостатньо країн для обраного режиму (${numberOfOptions} варіантів). Додайте більше або виберіть легший режим.`;
        messageElement.classList.add('show-element');
        backToMenuButton.classList.add('show-element');
        
        livesDisplay.classList.add('hidden'); // Приховуємо лічильник життів
        currentScoreDisplay.classList.add('hidden'); // Приховуємо лічильник рахунку
        highScoreDisplay.classList.add('hidden'); // Приховуємо рекорд
        return;
    }

    const correctCountry = countries[Math.floor(Math.random() * countries.length)];
    correctAnswer = correctCountry.country;
    flagImage.src = correctCountry.imageUrl;
    flagImage.alt = `Прапор ${correctCountry.country}`;

    const wrongCountries = [];
    let availableCountries = [...countries];
    // Видаляємо правильну країну з доступних для неправильних відповідей
    availableCountries = availableCountries.filter(c => c.country !== correctAnswer);

    // Вибираємо (numberOfOptions - 1) неправильних відповідей
    while (wrongCountries.length < (numberOfOptions - 1) && availableCountries.length > 0) {
        const randomIndex = Math.floor(Math.random() * availableCountries.length);
        const randomCountry = availableCountries[randomIndex];
        wrongCountries.push(randomCountry);
        // Видаляємо вибрану країну, щоб вона не повторювалася
        availableCountries.splice(randomIndex, 1);
    }

    currentOptions = [correctCountry.country, ...wrongCountries.map(c => c.country)];
    currentOptions.sort(() => Math.random() - 0.5);

    displayOptions();
}

// Функція для відображення кнопок з варіантами відповідей
function displayOptions() {
    optionsContainer.innerHTML = ''; // Очищаємо попередні кнопки
    currentOptions.forEach(option => {
        const button = document.createElement('button');
        button.textContent = option;
        button.classList.add('option-button');
        button.addEventListener('click', () => checkAnswer(option, button));
        optionsContainer.appendChild(button);
    });
    messageElement.textContent = ''; // Очищаємо повідомлення
}

// Функція для перевірки відповіді гравця
function checkAnswer(selectedOption, button) {
    if (selectedOption === correctAnswer) {
        messageElement.textContent = 'Правильно! 🎉';
        button.classList.add('correct');
        currentScore++;
        updateCurrentScoreDisplay();
        Array.from(optionsContainer.children).forEach(btn => btn.disabled = true);
        messageElement.classList.add('show-element');
        setTimeout(() => {
            startGame(); // Завантажуємо наступне питання
        }, 1000);
    } else {
        button.classList.add('wrong');
        lives--;
        updateLivesDisplay();
        messageElement.textContent = `Неправильно. Залишилось життів: ${lives}`;
        messageElement.classList.add('show-element');
        if (lives <= 0) {
            // Гра закінчена
            Array.from(optionsContainer.children).forEach(btn => btn.disabled = true);
            // Підсвічуємо правильну відповідь
            Array.from(optionsContainer.children).forEach(btn => {
                if (btn.textContent === correctAnswer) {
                    btn.classList.add('correct');
                }
            });
            messageElement.textContent = `Гра закінчена! Життя скінчилися. Правильна відповідь була: ${correctAnswer}.`;
            saveHighScore();
            // Показуємо кнопку "Почати спочатку" (якщо вона є)
            if (typeof restartGameButton !== 'undefined') {
                restartGameButton.classList.remove('hidden');
            }
            backToMenuButton.classList.remove('hidden');
            livesDisplay.classList.add('hidden');
            currentScoreDisplay.classList.add('hidden');
        }
    }
}


        lives--; // Зменшуємо життя
        updateLivesDisplay(); // Оновлюємо відображення життів

        /*if (lives <= 0) {
            // Гра закінчена
            messageElement.textContent = `Гра закінчена! Життя скінчилися. Правильна відповідь була: ${correctAnswer}.`;
            saveHighScore(); // Зберігаємо рекорд при закінченні гри
            
            // Приховуємо кнопку "Наступний прапор"
            nextButton.classList.remove('show-element');
            // Показуємо кнопку "Почати спочатку"
            restartGameButton.classList.remove('hidden');
            backToMenuButton.classList.add('show-element');
            
            livesDisplay.classList.add('hidden'); // Приховуємо лічильник життів
            currentScoreDisplay.classList.add('hidden'); // Приховуємо лічильник рахунку
            // highScoreDisplay залишаємо видимим, щоб бачити рекорд
        } else {
            // Життя ще є, можна йти далі
            backToMenuButton.classList.add('show-element');
        } */
    
    messageElement.classList.add('show-element');


// Функція для початку нового раунду (після правильної або неправильної відповіді, якщо життя ще є)
function startGame() {
    getRandomQuestion();
    // Тільки якщо гра може початися (немає повідомлення про недостатню кількість країн)
    if (!messageElement.textContent.includes("Недостатньо країн")) {
        Array.from(optionsContainer.children).forEach(btn => btn.disabled = false); // Знову вмикаємо кнопки
    }
}

// --- Обробники подій ---

// Обробники для кнопок вибору режиму
normalModeButton.addEventListener('click', () => {
    numberOfOptions = 4;
    countries = flags;
    showScreen(gameScreen);
    initializeGame(); // Викликаємо initializeGame для нового початку
});

hardModeButton.addEventListener('click', () => {
    numberOfOptions = 4; // Залишаємо 4 варіанти відповідей, але використовуємо складні прапори
    countries = hardFlags;
    showScreen(gameScreen);
    initializeGame(); // Викликаємо initializeGame для нового початку
});


// Обробник для кнопки "До головного меню"
backToMenuButton.addEventListener('click', () => {
    saveHighScore();
    showScreen(startScreen);
    // Очищаємо ігровий екран та приховуємо елементи
    flagImage.src = '';
    optionsContainer.innerHTML = '';
    messageElement.textContent = '';
    messageElement.classList.remove('show-element');
    restartGameButton.classList.add('hidden'); // Приховуємо кнопку "Почати спочатку"
    livesDisplay.classList.add('hidden'); // Приховуємо лічильник життів у головному меню
    currentScoreDisplay.classList.add('hidden'); // Приховуємо лічильник рахунку
    highScoreDisplay.classList.add('hidden'); // Приховуємо рекорд у головному меню
    backToMenuButton.classList.add('hidden');
});

// Обробник для нової кнопки "Почати спочатку"
//restartGameButton.addEventListener('click', () => {
//    initializeGame(); // Починаємо гру знову з повними життями та нульовим рахунком
//});

// Завантажуємо рекорд при першому завантаженні сторінки та показуємо головний екран
document.addEventListener('DOMContentLoaded', () => {
    loadHighScore(); // Завантажуємо рекорд, щоб він був доступний одразу
    showScreen(startScreen); // Завжди починаємо з головного екрану
});


