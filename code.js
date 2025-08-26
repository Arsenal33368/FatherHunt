document.addEventListener('DOMContentLoaded', () => {
    // Элементы интерфейса
    const gameArea = document.getElementById('game-area');
    const startScreen = document.getElementById('start-screen');
    const endScreen = document.getElementById('end-screen');
    const pauseScreen = document.getElementById('pause-screen');
    const playBtn = document.getElementById('play-btn');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resumeBtn = document.getElementById('resume-btn');
    const restartBtn = document.getElementById('restart-btn');
    const scoreDisplay = document.getElementById('score');
    const timerDisplay = document.getElementById('timer');
    const livesDisplay = document.getElementById('lives');
    const levelDisplay = document.getElementById('level');
    const finalScoreDisplay = document.getElementById('final-score');
    const finalLevelDisplay = document.getElementById('final-level');
    const endMessage = document.getElementById('end-message');
    const difficultySelect = document.getElementById('difficulty');
    const levelUpDisplay = document.createElement('div');
    levelUpDisplay.className = 'level-up';
    gameArea.appendChild(levelUpDisplay);
    
    // Звуковые эффекты
    const clickSound = document.getElementById('click-sound');
    const successSound = document.getElementById('success-sound');
    const errorSound = document.getElementById('error-sound');
    
    // Игровые переменные
    let score = 0;
    let timeLeft = 30;
    let lives = 3;
    let level = 1;
    let gameTimer;
    let targetTimer;
    let bonusTimer;
    let gameActive = false;
    let paused = false;
    let difficulty = 'medium';
    
    // Настройки сложности
    const difficultySettings = {
        easy: { targetInterval: 1500, targetSpeed: 4000, bonusChance: 0.1 },
        medium: { targetInterval: 1000, targetSpeed: 3000, bonusChance: 0.07 },
        hard: { targetInterval: 700, targetSpeed: 2000, bonusChance: 0.05 }
    };
    
    // Начало игры
    playBtn.addEventListener('click', startGame);
    startBtn.addEventListener('click', startGame);
    restartBtn.addEventListener('click', startGame);
    resumeBtn.addEventListener('click', resumeGame);
    pauseBtn.addEventListener('click', pauseGame);
    difficultySelect.addEventListener('change', updateDifficulty);
    
    function startGame() {
        // Сброс игры
        score = 0;
        timeLeft = 30;
        lives = 3;
        level = 1;
        updateDifficulty();
        
        // Обновление интерфейса
        scoreDisplay.textContent = score;
        timerDisplay.textContent = timeLeft;
        livesDisplay.textContent = lives;
        levelDisplay.textContent = level;
        
        // Скрыть экраны
        startScreen.classList.add('hidden');
        endScreen.classList.add('hidden');
        pauseScreen.classList.add('hidden');
        
        // Активировать кнопку паузы
        pauseBtn.disabled = false;
        
        // Очистить игровое поле
        const existingTargets = document.querySelectorAll('.target, .bonus');
        existingTargets.forEach(target => target.remove());
        
        // Запуск игры
        gameActive = true;
        paused = false;
        
        // Запуск таймера
        gameTimer = setInterval(updateTimer, 1000);
        
        // Создание целей
        createTarget();
        targetTimer = setInterval(createTarget, difficultySettings[difficulty].targetInterval);
        
        // Создание бонусов
        bonusTimer = setInterval(createBonus, 5000);
    }
    
    function updateDifficulty() {
        difficulty = difficultySelect.value;
    }
    
    function createTarget() {
        if (!gameActive || paused) return;
        
        const target = document.createElement('div');
        target.classList.add('target');
        
        // Определяем тип цели (80% шанс появления отца Спрайка)
        const isSpriteDad = Math.random() < 0.8;
        
        if (isSpriteDad) {
            target.classList.add('sprite-dad');
        } else {
            target.classList.add('fake-target');
        }
        
        // Случайная позиция в пределах игровой области
        const maxX = gameArea.offsetWidth - 70;
        const maxY = gameArea.offsetHeight - 90;
        const randomX = Math.floor(Math.random() * maxX);
        const randomY = Math.floor(Math.random() * maxY);
        
        target.style.left = `${randomX}px`;
        target.style.top = `${randomY}px`;
        
        // Анимация движения
        const moveX = Math.random() > 0.5 ? 1 : -1;
        const moveY = Math.random() > 0.5 ? 1 : -1;
        const speed = difficultySettings[difficulty].targetSpeed;
        
        let posX = randomX;
        let posY = randomY;
        let velocityX = moveX * (50 + Math.random() * 50);
        let velocityY = moveY * (50 + Math.random() * 50);
        
        const moveInterval = setInterval(() => {
            if (!gameActive || paused) return;
            
            posX += velocityX / 60;
            posY += velocityY / 60;
            
            // Проверка границ
            if (posX <= 0 || posX >= maxX) {
                velocityX = -velocityX;
                posX = posX <= 0 ? 0 : maxX;
            }
            
            if (posY <= 0 || posY >= maxY) {
                velocityY = -velocityY;
                posY = posY <= 0 ? 0 : maxY;
            }
            
            target.style.left = `${posX}px`;
            target.style.top = `${posY}px`;
        }, 1000/60);
        
        // Обработчик клика
        target.addEventListener('click', () => {
            if (!gameActive || paused) return;
            
            clearInterval(moveInterval);
            target.classList.add('caught');
            
            if (isSpriteDad) {
                // Правильная цель
                playSound(successSound);
                score++;
                scoreDisplay.textContent = score;
                
                // Проверка уровня
                if (score % 5 === 0) {
                    levelUp();
                }
                
                // Победа при 10 пойманных отцах
                if (score >= 10) {
                    endGame(true);
                }
            } else {
                // Неправильная цель
                playSound(errorSound);
                lives--;
                livesDisplay.textContent = lives;
                
                // Поражение при потере всех жизней
                if (lives <= 0) {
                    endGame(false);
                }
            }
            
            // Удаление после анимации
            setTimeout(() => {
                target.remove();
            }, 500);
        });
        
        // Удаление через некоторое время, если не пойман
        setTimeout(() => {
            if (target.parentNode) {
                clearInterval(moveInterval);
                target.remove();
            }
        }, 4000);
        
        gameArea.appendChild(target);
    }
    
    function createBonus() {
        if (!gameActive || paused) return;
        if (Math.random() > difficultySettings[difficulty].bonusChance) return;
        
        const bonus = document.createElement('div');
        bonus.classList.add('target', 'bonus');
        
        // Случайная позиция
        const maxX = gameArea.offsetWidth - 50;
        const maxY = gameArea.offsetHeight - 50;
        const randomX = Math.floor(Math.random() * maxX);
        const randomY = Math.floor(Math.random() * maxY);
        
        bonus.style.left = `${randomX}px`;
        bonus.style.top = `${randomY}px`;
        
        // Обработчик клика
        bonus.addEventListener('click', () => {
            if (!gameActive || paused) return;
            
            playSound(successSound);
            bonus.classList.add('caught');
            
            // Случайный бонус: время или жизнь
            if (Math.random() > 0.5) {
                // Бонус времени
                timeLeft += 5;
                timerDisplay.textContent = timeLeft;
                showBonusEffect('+5 секунд', bonus);
            } else if (lives < 3) {
                // Бонус жизни
                lives++;
                livesDisplay.textContent = lives;
                showBonusEffect('+1 жизнь', bonus);
            } else {
                // Альтернативный бонус, если жизни полные
                score++;
                scoreDisplay.textContent = score;
                showBonusEffect('+1 очко', bonus);
            }
            
            // Удаление после анимации
            setTimeout(() => {
                bonus.remove();
            }, 500);
        });
        
        // Удаление через некоторое время
        setTimeout(() => {
            if (bonus.parentNode) {
                bonus.remove();
            }
        }, 3000);
        
        gameArea.appendChild(bonus);
    }
    
    function showBonusEffect(text, element) {
        const effect = document.createElement('div');
        effect.textContent = text;
        effect.style.position = 'absolute';
        effect.style.left = element.style.left;
        effect.style.top = element.style.top;
        effect.style.color = '#2ecc71';
        effect.style.fontSize = '12px';
        effect.style.fontWeight = 'bold';
        effect.style.textShadow = '1px 1px 0 #000';
        effect.style.zIndex = '25';
        effect.style.pointerEvents = 'none';
        effect.style.animation = 'bonusFloat 1.5s ease-out forwards';
        
        const keyframes = `
            @keyframes bonusFloat {
                0% { transform: translateY(0); opacity: 1; }
                100% { transform: translateY(-50px); opacity: 0; }
            }
        `;
        
        // Добавляем keyframes, если их еще нет
        if (!document.getElementById('bonusKeyframes')) {
            const style = document.createElement('style');
            style.id = 'bonusKeyframes';
            style.textContent = keyframes;
            document.head.appendChild(style);
        }
        
        gameArea.appendChild(effect);
        
        // Удаление после анимации
        setTimeout(() => {
            effect.remove();
        }, 1500);
    }
    
    function updateTimer() {
        if (!gameActive || paused) return;
        
        timeLeft--;
        timerDisplay.textContent = timeLeft;
        
        if (timeLeft <= 0) {
            endGame(false);
        }
    }
    
    function levelUp() {
        level++;
        levelDisplay.textContent = level;
        
        // Визуальный эффект повышения уровня
        levelUpDisplay.textContent = `Уровень ${level}!`;
        levelUpDisplay.style.display = 'block';
        
        // Увеличиваем сложность с каждым уровнем
        clearInterval(targetTimer);
        const newInterval = Math.max(300, difficultySettings[difficulty].targetInterval - (level * 100));
        targetTimer = setInterval(createTarget, newInterval);
        
        // Скрываем эффект через 1.5 секунды
        setTimeout(() => {
            levelUpDisplay.style.display = 'none';
        }, 1500);
    }
    
    function pauseGame() {
        if (!gameActive) return;
        
        paused = true;
        pauseScreen.classList.remove('hidden');
        pauseBtn.disabled = true;
        startBtn.disabled = false;
    }
    
    function resumeGame() {
        paused = false;
        pauseScreen.classList.add('hidden');
        pauseBtn.disabled = false;
        startBtn.disabled = true;
    }
    
    function endGame(isWin) {
        gameActive = false;
        paused = false;
        clearInterval(gameTimer);
        clearInterval(targetTimer);
        clearInterval(bonusTimer);
        
        // Показать конечный экран
        finalScoreDisplay.textContent = score;
        finalLevelDisplay.textContent = level;
        
        if (isWin) {
            endMessage.textContent = 'Поздравляем! Вы поймали всех отцов Спрайка!';
            playSound(successSound);
        } else {
            endMessage.textContent = 'Игра окончена! Попробуйте ещё раз.';
            playSound(errorSound);
        }
        
        endScreen.classList.remove('hidden');
        pauseBtn.disabled = true;
        startBtn.disabled = false;
    }
    
    function playSound(sound) {
        sound.currentTime = 0;
        sound.play().catch(e => console.log("Audio play failed:", e));
    }
    
    // Инициализация игры
    startScreen.classList.remove('hidden');
});