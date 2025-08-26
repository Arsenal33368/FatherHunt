document.addEventListener('DOMContentLoaded', () => {
    // Элементы интерфейса
    const gameArea = document.getElementById('game-area');
    const startScreen = document.getElementById('start-screen');
    const endScreen = document.getElementById('end-screen');
    const pauseScreen = document.getElementById('pause-screen');
    const shopScreen = document.getElementById('shop-screen');
    const upgradesScreen = document.getElementById('upgrades-screen');
    const playBtn = document.getElementById('play-btn');
    const startBtn = document.getElementById('start-btn');
    const pauseBtn = document.getElementById('pause-btn');
    const resumeBtn = document.getElementById('resume-btn');
    const restartBtn = document.getElementById('restart-btn');
    const menuBtn = document.getElementById('menu-btn');
    const quitBtn = document.getElementById('quit-btn');
    const shopBtn = document.getElementById('shop-btn');
    const upgradesBtn = document.getElementById('upgrades-btn');
    const closeShopBtn = document.getElementById('close-shop');
    const closeUpgradesBtn = document.getElementById('close-upgrades');
    const abilityBtn = document.getElementById('ability-btn');
    const scoreDisplay = document.getElementById('score');
    const targetScoreDisplay = document.getElementById('target-score');
    const timerDisplay = document.getElementById('timer');
    const livesDisplay = document.getElementById('lives');
    const levelDisplay = document.getElementById('level');
    const coinsDisplay = document.getElementById('coins');
    const finalScoreDisplay = document.getElementById('final-score');
    const finalTargetDisplay = document.getElementById('final-target');
    const finalLevelDisplay = document.getElementById('final-level');
    const earnedCoinsDisplay = document.getElementById('earned-coins');
    const endMessage = document.getElementById('end-message');
    const difficultySelect = document.getElementById('difficulty');
    const abilityProgress = document.querySelector('.ability-progress');
    const levelUpDisplay = document.createElement('div');
    levelUpDisplay.className = 'level-up';
    gameArea.appendChild(levelUpDisplay);
    
    // Игровые переменные
    let score = 0;
    let targetScore = 10;
    let timeLeft = 30;
    let lives = 3;
    let level = 1;
    let coins = 0;
    let gameTimer;
    let targetTimer;
    let bonusTimer;
    let abilityTimer;
    let gameActive = false;
    let paused = false;
    let abilityCooldown = false;
    let abilityDuration = 0;
    let abilityMaxDuration = 5;
    let abilityRechargeSpeed = 0.5;
    let activeSkins = {
        spriteDad: 'default',
        attack: 'default'
    };
    let upgrades = {
        speed: { level: 1, cost: 30 },
        time: { level: 1, cost: 40 },
        ability: { level: 1, cost: 50 }
    };
    
    // Настройки сложности
    const difficultySettings = {
        easy: { 
            targetInterval: 1500, 
            targetSpeed: 4000, 
            bonusChance: 0.1,
            shelterCount: 3,
            hidingTime: 2
        },
        medium: { 
            targetInterval: 1000, 
            targetSpeed: 3000, 
            bonusChance: 0.07,
            shelterCount: 4,
            hidingTime: 1.5
        },
        hard: { 
            targetInterval: 700, 
            targetSpeed: 2000, 
            bonusChance: 0.05,
            shelterCount: 5,
            hidingTime: 1
        },
        extreme: { 
            targetInterval: 500, 
            targetSpeed: 1500, 
            bonusChance: 0.03,
            shelterCount: 6,
            hidingTime: 0.7
        }
    };
    let difficulty = 'medium';
    
    // Инициализация игры
    loadGameData();
    setupEventListeners();
    
    function setupEventListeners() {
        // Кнопки управления
        playBtn.addEventListener('click', startGame);
        startBtn.addEventListener('click', startGame);
        restartBtn.addEventListener('click', startGame);
        menuBtn.addEventListener('click', showMainMenu);
        resumeBtn.addEventListener('click', resumeGame);
        pauseBtn.addEventListener('click', pauseGame);
        quitBtn.addEventListener('click', quitGame);
        shopBtn.addEventListener('click', showShop);
        upgradesBtn.addEventListener('click', showUpgrades);
        closeShopBtn.addEventListener('click', hideShop);
        closeUpgradesBtn.addEventListener('click', hideUpgrades);
        abilityBtn.addEventListener('click', activateAbility);
        difficultySelect.addEventListener('change', updateDifficulty);
        
        // Обработчики магазина и улучшений
        document.querySelectorAll('.buy-btn').forEach(btn => {
            btn.addEventListener('click', handlePurchase);
        });
        
        document.querySelectorAll('.upgrade-btn').forEach(btn => {
            btn.addEventListener('click', handleUpgrade);
        });
        
        // Глобальные обработчики клавиш
        document.addEventListener('keydown', handleKeyPress);
    }
    
    function handleKeyPress(e) {
        if (!gameActive) return;
        
        switch(e.key) {
            case 'E':
            case 'e':
                if (!abilityCooldown) activateAbility();
                break;
            case 'P':
            case 'p':
                if (paused) resumeGame();
                else pauseGame();
                break;
            case 'Escape':
                if (paused) resumeGame();
                else pauseGame();
                break;
        }
    }
    
    function startGame() {
        // Сброс игры
        score = 0;
        targetScore = 10 + (level - 1) * 2;
        timeLeft = 30 + upgrades.time.level * 5;
        lives = 3;
        updateDifficulty();
        
        // Обновление интерфейса
        scoreDisplay.textContent = score;
        targetScoreDisplay.textContent = targetScore;
        timerDisplay.textContent = timeLeft;
        livesDisplay.textContent = lives;
        levelDisplay.textContent = level;
        abilityProgress.style.width = '0%';
        abilityBtn.disabled = true;
        
        // Скрыть экраны
        startScreen.classList.add('hidden');
        endScreen.classList.add('hidden');
        pauseScreen.classList.add('hidden');
        shopScreen.classList.add('hidden');
        upgradesScreen.classList.add('hidden');
        
        // Активировать кнопки
        pauseBtn.disabled = false;
        abilityBtn.disabled = false;
        
        // Очистить игровое поле
        const existingElements = document.querySelectorAll('.target, .bonus, .shelter, .attack-effect');
        existingElements.forEach(el => el.remove());
        
        // Создать укрытия
        createShelters();
        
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
        
        // Обновление способности
        abilityTimer = setInterval(updateAbility, 100);
    }
    
    function updateDifficulty() {
        difficulty = difficultySelect.value;
    }
    
    function createShelters() {
        const shelterCount = difficultySettings[difficulty].shelterCount;
        
        for (let i = 0; i < shelterCount; i++) {
            const shelter = document.createElement('div');
            shelter.classList.add('shelter');
            
            // Случайный тип укрытия
            const shelterType = Math.random() > 0.5 ? 'bread-shelf' : 'bread-stand';
            shelter.classList.add(shelterType);
            
            if (shelterType === 'bread-shelf') {
                shelter.style.width = '120px';
                shelter.style.height = '20px';
            } else {
                shelter.style.width = '80px';
                shelter.style.height = '80px';
                shelter.innerHTML = '🍞';
            }
            
            // Случайная позиция
            const maxX = gameArea.offsetWidth - parseInt(shelter.style.width);
            const maxY = gameArea.offsetHeight - parseInt(shelter.style.height);
            const randomX = Math.floor(Math.random() * maxX);
            const randomY = Math.floor(Math.random() * maxY);
            
            shelter.style.left = `${randomX}px`;
            shelter.style.top = `${randomY}px`;
            
            gameArea.appendChild(shelter);
        }
    }
    
    function createTarget() {
        if (!gameActive || paused) return;
        
        const target = document.createElement('div');
        target.classList.add('target');
        
        // Определяем тип цели (70% шанс появления отца Спрайка)
        const isSpriteDad = Math.random() < 0.7;
        
        if (isSpriteDad) {
            target.classList.add('sprite-dad');
            // Применяем выбранный скин
            if (activeSkins.spriteDad !== 'default') {
                target.classList.add(activeSkins.spriteDad);
            }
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
        const speed = difficultySettings[difficulty].targetSpeed / (1 + upgrades.speed.level * 0.1);
        
        let posX = randomX;
        let posY = randomY;
        let velocityX = moveX * (50 + Math.random() * 50);
        let velocityY = moveY * (50 + Math.random() * 50);
        
        // Состояние укрытия
        let isHidden = false;
        let hideTimer = null;
        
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
            
            // Случайное прятание в укрытии
            if (!isHidden && Math.random() < 0.01) {
                hideTarget();
            }
        }, 1000/60);
        
        function hideTarget() {
            isHidden = true;
            target.classList.add('hidden');
            
            // Через некоторое время появиться снова
            hideTimer = setTimeout(() => {
                isHidden = false;
                target.classList.remove('hidden');
            }, difficultySettings[difficulty].hidingTime * 1000);
        }
        
        // Обработчик клика
        target.addEventListener('click', () => {
            if (!gameActive || paused || isHidden) return;
            
            clearInterval(moveInterval);
            clearTimeout(hideTimer);
            target.classList.add('caught');
            
            // Создать эффект атаки
            createAttackEffect(posX + 35, posY + 45);
            
            if (isSpriteDad) {
                // Правильная цель
                score++;
                scoreDisplay.textContent = score;
                
                // Проверка уровня
                if (score % 5 === 0) {
                    levelUp();
                }
                
                // Победа при достижении целевого количества
                if (score >= targetScore) {
                    endGame(true);
                }
            } else {
                // Неправильная цель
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
                clearTimeout(hideTimer);
                target.remove();
            }
        }, 4000);
        
        gameArea.appendChild(target);
    }
    
    function createAttackEffect(x, y) {
        const effect = document.createElement('div');
        effect.classList.add('attack-effect');
        
        // Применяем выбранный эффект атаки
        if (activeSkins.attack !== 'default') {
            effect.classList.add(activeSkins.attack);
        } else {
            effect.classList.add('effect1');
        }
        
        effect.style.left = `${x - 50}px`;
        effect.style.top = `${y - 50}px`;
        
        gameArea.appendChild(effect);
        
        // Удаление после анимации
        setTimeout(() => {
            effect.remove();
        }, 500);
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
            
            bonus.classList.add('caught');
            
            // Случайный бонус: время, жизнь или монеты
            const bonusType = Math.random();
            
            if (bonusType < 0.4) {
                // Бонус времени
                timeLeft += 5;
                timerDisplay.textContent = timeLeft;
                showBonusEffect('+5 секунд', bonus);
            } else if (bonusType < 0.7 && lives < 3) {
                // Бонус жизни
                lives++;
                livesDisplay.textContent = lives;
                showBonusEffect('+1 жизнь', bonus);
            } else {
                // Бонус монет
                const coinBonus = 10 + level * 2;
                coins += coinBonus;
                coinsDisplay.textContent = coins;
                showBonusEffect(`+${coinBonus} монет`, bonus);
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
    
    function updateAbility() {
        if (!gameActive || paused) return;
        
        if (abilityCooldown) {
            abilityDuration -= 0.1;
            
            if (abilityDuration <= 0) {
                abilityCooldown = false;
                abilityDuration = 0;
                gameArea.classList.remove('slow-motion');
                abilityBtn.disabled = false;
            }
        } else {
            abilityDuration += abilityRechargeSpeed;
            
            if (abilityDuration >= abilityMaxDuration) {
                abilityDuration = abilityMaxDuration;
            }
        }
        
        // Обновление полосы способности
        const percentage = (abilityDuration / abilityMaxDuration) * 100;
        abilityProgress.style.width = `${percentage}%`;
    }
    
    function activateAbility() {
        if (abilityCooldown || abilityDuration < abilityMaxDuration / 2) return;
        
        abilityCooldown = true;
        abilityBtn.disabled = true;
        gameArea.classList.add('slow-motion');
        
        // Длительность способности зависит от уровня улучшения
        const duration = 3 + upgrades.ability.level;
        
        setTimeout(() => {
            if (gameActive && !paused) {
                abilityCooldown = false;
                gameArea.classList.remove('slow-motion');
            }
        }, duration * 1000);
    }
    
    function levelUp() {
        level++;
        levelDisplay.textContent = level;
        
        // Визуальный эффект повышения уровня
        levelUpDisplay.textContent = `Уровень ${level}!`;
        levelUpDisplay.style.display = 'block';
        
        // Увеличиваем сложность с каждым уровнем
        clearInterval(targetTimer);
        const newInterval = Math.max(300, difficultySettings[difficulty].targetInterval - (level * 50));
        targetTimer = setInterval(createTarget, newInterval);
        
        // Увеличиваем целевое количество отцов
        targetScore = 10 + (level - 1) * 2;
        targetScoreDisplay.textContent = targetScore;
        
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
    
    function quitGame() {
        clearInterval(gameTimer);
        clearInterval(targetTimer);
        clearInterval(bonusTimer);
        clearInterval(abilityTimer);
        
        gameActive = false;
        paused = false;
        
        showMainMenu();
    }
    
    function showMainMenu() {
        startScreen.classList.remove('hidden');
        endScreen.classList.add('hidden');
        pauseScreen.classList.add('hidden');
        shopScreen.classList.add('hidden');
        upgradesScreen.classList.add('hidden');
    }
    
    function showShop() {
        shopScreen.classList.remove('hidden');
        startScreen.classList.add('hidden');
    }
    
    function hideShop() {
        shopScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
    }
    
    function showUpgrades() {
        upgradesScreen.classList.remove('hidden');
        startScreen.classList.add('hidden');
        
        // Обновляем информацию об улучшениях
        document.querySelectorAll('.upgrade-item').forEach(item => {
            const upgradeType = item.dataset.upgrade;
            const levelEl = item.querySelector('.level');
            const costEl = item.querySelector('.cost');
            
            levelEl.textContent = upgrades[upgradeType].level;
            costEl.textContent = upgrades[upgradeType].cost;
        });
    }
    
    function hideUpgrades() {
        upgradesScreen.classList.add('hidden');
        startScreen.classList.remove('hidden');
    }
    
    function handlePurchase(e) {
        const item = e.target.closest('.shop-item').dataset.item;
        let cost = 0;
        
        switch(item) {
            case 'skin1':
                cost = 50;
                break;
            case 'skin2':
                cost = 75;
                break;
            case 'attack1':
                cost = 100;
                break;
        }
        
        if (coins >= cost) {
            coins -= cost;
            coinsDisplay.textContent = coins;
            
            // Применяем купленный предмет
            if (item.startsWith('skin')) {
                activeSkins.spriteDad = item;
            } else if (item.startsWith('attack')) {
                activeSkins.attack = item;
            }
            
            // Сохраняем данные
            saveGameData();
            
            // Обновляем отображение
            alert('Покупка успешна!');
        } else {
            alert('Недостаточно монет!');
        }
    }
    
    function handleUpgrade(e) {
        const upgradeType = e.target.closest('.upgrade-item').dataset.upgrade;
        const cost = upgrades[upgradeType].cost;
        
        if (coins >= cost) {
            coins -= cost;
            coinsDisplay.textContent = coins;
            
            // Улучшаем характеристику
            upgrades[upgradeType].level++;
            upgrades[upgradeType].cost = Math.floor(cost * 1.5);
            
            // Применяем улучшение
            switch(upgradeType) {
                case 'speed':
                    // Уже применяется при создании целей
                    break;
                case 'time':
                    // Уже применяется при старте игры
                    break;
                case 'ability':
                    abilityMaxDuration = 5 + upgrades.ability.level;
                    abilityRechargeSpeed = 0.5 + upgrades.ability.level * 0.1;
                    break;
            }
            
            // Сохраняем данные
            saveGameData();
            
            // Обновляем отображение
            showUpgrades();
        } else {
            alert('Недостаточно монет!');
        }
    }
    
    function endGame(isWin) {
        gameActive = false;
        paused = false;
        clearInterval(gameTimer);
        clearInterval(targetTimer);
        clearInterval(bonusTimer);
        clearInterval(abilityTimer);
        
        // Начисление монет за игру
        let earnedCoins = 0;
        if (isWin) {
            earnedCoins = level * 20 + score * 2;
            endMessage.textContent = 'ПОБЕДА!';
        } else {
            earnedCoins = Math.floor(score * 1.5);
            endMessage.textContent = 'ПОРАЖЕНИЕ!';
        }
        
        coins += earnedCoins;
        coinsDisplay.textContent = coins;
        
        // Показать конечный экран
        finalScoreDisplay.textContent = score;
        finalTargetDisplay.textContent = targetScore;
        finalLevelDisplay.textContent = level;
        earnedCoinsDisplay.textContent = earnedCoins;
        
        endScreen.classList.remove('hidden');
        pauseBtn.disabled = true;
        startBtn.disabled = false;
        
        // Сохраняем данные
        saveGameData();
    }
    
    function saveGameData() {
        const gameData = {
            coins: coins,
            level: level,
            activeSkins: activeSkins,
            upgrades: upgrades
        };
        
        localStorage.setItem('spriteDadGame', JSON.stringify(gameData));
    }
    
    function loadGameData() {
        const savedData = localStorage.getItem('spriteDadGame');
        
        if (savedData) {
            const gameData = JSON.parse(savedData);
            coins = gameData.coins || 0;
            level = gameData.level || 1;
            activeSkins = gameData.activeSkins || { spriteDad: 'default', attack: 'default' };
            upgrades = gameData.upgrades || {
                speed: { level: 1, cost: 30 },
                time: { level: 1, cost: 40 },
                ability: { level: 1, cost: 50 }
            };
            
            coinsDisplay.textContent = coins;
            levelDisplay.textContent = level;
        }
    }
});