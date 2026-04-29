// 游戏配置
const config = {
    mapWidth: 20,
    mapHeight: 15,
    cellSize: 30,
    cellGap: 1,
    mapPadding: 8,
    startGold: 100,
    startLives: 20,
    maxWaves: 10
};

// 计算格子的实际位置（考虑padding和gap）
function getCellPosition(x, y) {
    const actualX = config.mapPadding + x * (config.cellSize + config.cellGap) + config.cellSize / 2;
    const actualY = config.mapPadding + y * (config.cellSize + config.cellGap) + config.cellSize / 2;
    return { x: actualX, y: actualY };
}

// 防御塔配置
const towerTypes = {
    scarecrow: {
        name: '稻草人',
        cost: 50,
        damage: 10,
        range: 3,
        attackSpeed: 1.0,
        icon: '🌾',
        description: '基础防御，攻速适中',
        upgradeCost: 30,
        damagePerLevel: 5,
        rangePerLevel: 0,
        speedPerLevel: 0.1,
        special: 'none'
    },
    net: {
        name: '捕虫网',
        cost: 80,
        damage: 8,
        range: 2,
        attackSpeed: 0.8,
        icon: '🕸️',
        description: '范围攻击，可减速敌人',
        upgradeCost: 50,
        damagePerLevel: 4,
        rangePerLevel: 0.5,
        speedPerLevel: 0.1,
        special: 'slow'
    },
    sprayer: {
        name: '喷药器',
        cost: 120,
        damage: 25,
        range: 4,
        attackSpeed: 0.6,
        icon: '🧪',
        description: '高伤害，可穿透护甲',
        upgradeCost: 80,
        damagePerLevel: 15,
        rangePerLevel: 0.5,
        speedPerLevel: 0.05,
        special: 'pierce'
    }
};

// 敌人配置
const enemyTypes = {
    small: {
        name: '小虫子',
        health: 30,
        speed: 1.0,
        reward: 10,
        armor: 0,
        icon: '🐛',
        color: '#7CB342'
    },
    medium: {
        name: '中等虫子',
        health: 60,
        speed: 0.8,
        reward: 20,
        armor: 0,
        icon: '🐛',
        color: '#558B2F'
    },
    fast: {
        name: '快速虫子',
        health: 40,
        speed: 1.5,
        reward: 15,
        armor: 0,
        icon: '🐛',
        color: '#33691E'
    },
    armored: {
        name: '带护甲大虫',
        health: 150,
        speed: 0.5,
        reward: 50,
        armor: 10,
        icon: '🪲',
        color: '#5D4037'
    },
    boss: {
        name: 'Boss',
        health: 500,
        speed: 0.3,
        reward: 200,
        armor: 20,
        icon: '🦗',
        color: '#3E2723'
    }
};

// 波次配置
const waveConfigs = [
    { enemies: [{ type: 'small', count: 5 }], interval: 2000 },
    { enemies: [{ type: 'small', count: 8 }], interval: 1800 },
    { enemies: [{ type: 'small', count: 5 }, { type: 'medium', count: 3 }], interval: 1600 },
    { enemies: [{ type: 'medium', count: 5 }, { type: 'fast', count: 3 }], interval: 1400 },
    { enemies: [{ type: 'small', count: 8 }, { type: 'medium', count: 5 }, { type: 'armored', count: 1 }], interval: 1200 },
    { enemies: [{ type: 'medium', count: 10 }, { type: 'fast', count: 5 }], interval: 1000 },
    { enemies: [{ type: 'fast', count: 8 }, { type: 'armored', count: 3 }], interval: 900 },
    { enemies: [{ type: 'medium', count: 10 }, { type: 'armored', count: 5 }], interval: 800 },
    { enemies: [{ type: 'fast', count: 10 }, { type: 'armored', count: 5 }, { type: 'boss', count: 1 }], interval: 700 },
    { enemies: [{ type: 'armored', count: 10 }, { type: 'boss', count: 3 }], interval: 600 }
];

// 游戏状态
let gameState = {
    gold: config.startGold,
    lives: config.startLives,
    currentWave: 0,
    isWaveActive: false,
    isPaused: false,
    isGameOver: false,
    selectedTower: null,
    towers: [],
    enemies: [],
    projectiles: [],
    map: [],
    path: []
};

// DOM元素
let gameMapEl;
let goldEl;
let livesEl;
let waveEl;
let enemiesEl;
let towerPanelEl;
let gameOverEl;
let startWaveBtn;
let pauseBtn;
let waveNotificationEl;
let notificationTitleEl;
let notificationMessageEl;

// 游戏循环变量
let gameLoopId;
let lastTime = 0;

// 初始化游戏
function initGame() {
    // 获取DOM元素
    gameMapEl = document.getElementById('gameMap');
    goldEl = document.getElementById('gold');
    livesEl = document.getElementById('lives');
    waveEl = document.getElementById('wave');
    enemiesEl = document.getElementById('enemies');
    towerPanelEl = document.getElementById('towerPanel');
    gameOverEl = document.getElementById('gameOver');
    startWaveBtn = document.getElementById('startWaveBtn');
    pauseBtn = document.getElementById('pauseBtn');
    waveNotificationEl = document.getElementById('waveNotification');
    notificationTitleEl = document.getElementById('notificationTitle');
    notificationMessageEl = document.getElementById('notificationMessage');

    // 重置游戏状态
    resetGameState();

    // 创建地图
    createMap();

    // 设置事件监听器
    setupEventListeners();

    // 更新UI
    updateUI();

    // 启动游戏循环
    startGameLoop();
}

// 重置游戏状态
function resetGameState() {
    gameState = {
        gold: config.startGold,
        lives: config.startLives,
        currentWave: 0,
        isWaveActive: false,
        isPaused: false,
        isGameOver: false,
        selectedTower: null,
        towers: [],
        enemies: [],
        projectiles: [],
        map: [],
        path: []
    };
}

// 创建地图
function createMap() {
    // 清空地图
    gameMapEl.innerHTML = '';

    // 初始化地图数据
    gameState.map = [];
    for (let y = 0; y < config.mapHeight; y++) {
        gameState.map[y] = [];
        for (let x = 0; x < config.mapWidth; x++) {
            gameState.map[y][x] = {
                type: 'grass',
                tower: null
            };
        }
    }

    // 定义路径 - 根据截图中的实际路径
    gameState.path = [
        { x: 0, y: 6 }, { x: 1, y: 6 }, { x: 2, y: 6 }, { x: 3, y: 6 }, { x: 4, y: 6 },
        { x: 4, y: 5 }, { x: 4, y: 4 }, { x: 4, y: 3 }, { x: 4, y: 2 },
        { x: 5, y: 2 }, { x: 6, y: 2 }, { x: 7, y: 2 }, { x: 8, y: 2 },
        { x: 8, y: 3 }, { x: 8, y: 4 }, { x: 8, y: 5 }, { x: 8, y: 6 }, { x: 8, y: 7 }, { x: 8, y: 8 },
        { x: 9, y: 8 }, { x: 10, y: 8 }, { x: 11, y: 8 }, { x: 12, y: 8 },
        { x: 12, y: 7 }, { x: 12, y: 6 }, { x: 12, y: 5 },
        { x: 13, y: 5 }, { x: 14, y: 5 }, { x: 15, y: 5 }, { x: 16, y: 5 },
        { x: 16, y: 6 }, { x: 16, y: 7 }, { x: 16, y: 8 }, { x: 16, y: 9 }, { x: 16, y: 10 }, { x: 16, y: 11 },
        { x: 17, y: 11 }, { x: 18, y: 11 }, { x: 19, y: 11 }
    ];

    // 设置路径格子
    gameState.path.forEach((point, index) => {
        gameState.map[point.y][point.x].type = 'path';
        
        // 标记起点和终点
        if (index === 0) {
            gameState.map[point.y][point.x].type = 'start';
        } else if (index === gameState.path.length - 1) {
            gameState.map[point.y][point.x].type = 'end';
        }
    });

    // 渲染地图格子
    for (let y = 0; y < config.mapHeight; y++) {
        for (let x = 0; x < config.mapWidth; x++) {
            const cell = document.createElement('div');
            cell.className = 'cell ' + gameState.map[y][x].type;
            cell.dataset.x = x;
            cell.dataset.y = y;
            
            // 如果是草地，添加麦子
            if (gameState.map[y][x].type === 'grass') {
                const wheat = document.createElement('div');
                wheat.className = 'wheat';
                wheat.textContent = '🌾';
                cell.appendChild(wheat);
            }
            
            // 添加点击事件
            cell.addEventListener('click', () => handleCellClick(x, y));
            
            gameMapEl.appendChild(cell);
        }
    }
}

// 设置事件监听器
function setupEventListeners() {
    // 塔选择
    document.querySelectorAll('.tower-item').forEach(item => {
        item.addEventListener('click', () => {
            const towerType = item.dataset.tower;
            selectTowerType(towerType, item);
        });
    });

    // 开始下一波
    startWaveBtn.addEventListener('click', startNextWave);

    // 暂停/继续
    pauseBtn.addEventListener('click', togglePause);

    // 塔面板操作
    document.getElementById('closePanel').addEventListener('click', hideTowerPanel);
    document.getElementById('upgradeBtn').addEventListener('click', upgradeSelectedTower);
    document.getElementById('sellBtn').addEventListener('click', sellSelectedTower);

    // 重新开始
    document.getElementById('restartBtn').addEventListener('click', restartGame);
}

// 选择塔类型
function selectTowerType(type, element) {
    // 移除之前的选中状态
    document.querySelectorAll('.tower-item').forEach(item => {
        item.classList.remove('selected');
    });

    // 如果点击的是已选中的塔，则取消选中
    if (gameState.selectedTower && gameState.selectedTower.type === type) {
        gameState.selectedTower = null;
        return;
    }

    // 检查金币是否足够
    const towerConfig = towerTypes[type];
    if (gameState.gold < towerConfig.cost) {
        // 金币不足，可以添加视觉反馈
        return;
    }

    // 设置选中状态
    gameState.selectedTower = {
        type: type,
        placing: true
    };

    element.classList.add('selected');
}

// 处理格子点击
function handleCellClick(x, y) {
    const cell = gameState.map[y][x];

    // 如果格子上已经有塔
    if (cell.tower) {
        showTowerPanel(cell.tower, x, y);
        return;
    }

    // 如果没有选中要放置的塔
    if (!gameState.selectedTower || !gameState.selectedTower.placing) {
        hideTowerPanel();
        return;
    }

    // 如果是路径格子，不能放置塔
    if (cell.type === 'path' || cell.type === 'start' || cell.type === 'end') {
        return;
    }

    // 放置塔
    placeTower(x, y, gameState.selectedTower.type);
}

// 放置塔
function placeTower(x, y, type) {
    const towerConfig = towerTypes[type];
    
    // 检查金币
    if (gameState.gold < towerConfig.cost) {
        return;
    }

    // 扣除金币
    gameState.gold -= towerConfig.cost;

    // 创建塔对象
    const tower = {
        id: Date.now(),
        type: type,
        x: x,
        y: y,
        level: 1,
        damage: towerConfig.damage,
        range: towerConfig.range,
        attackSpeed: towerConfig.attackSpeed,
        lastAttackTime: 0,
        totalCost: towerConfig.cost
    };

    // 添加到塔列表和地图
    gameState.towers.push(tower);
    gameState.map[y][x].tower = tower;

    // 更新DOM
    const cellEl = gameMapEl.children[y * config.mapWidth + x];
    cellEl.classList.add('has-tower');
    
    // 移除麦子
    const wheat = cellEl.querySelector('.wheat');
    if (wheat) {
        wheat.remove();
    }
    
    // 添加塔图标
    const towerEl = document.createElement('div');
    towerEl.className = 'tower';
    towerEl.textContent = towerConfig.icon;
    towerEl.dataset.towerId = tower.id;
    cellEl.appendChild(towerEl);

    // 重置选中状态
    gameState.selectedTower = null;
    document.querySelectorAll('.tower-item').forEach(item => {
        item.classList.remove('selected');
    });

    // 更新UI
    updateUI();
}

// 显示塔面板
function showTowerPanel(tower, x, y) {
    const towerConfig = towerTypes[tower.type];
    
    // 更新面板内容
    document.getElementById('panelTowerName').textContent = towerConfig.name;
    document.getElementById('panelTowerLevel').textContent = '等级 ' + tower.level;
    document.getElementById('panelDamage').textContent = tower.damage;
    document.getElementById('panelRange').textContent = tower.range.toFixed(1);
    document.getElementById('panelSpeed').textContent = tower.attackSpeed.toFixed(1);
    
    // 计算升级和出售价格
    const upgradeCost = towerConfig.upgradeCost * tower.level;
    const sellValue = Math.floor(tower.totalCost * 0.5);
    
    document.getElementById('upgradeBtn').textContent = '升级 💰 ' + upgradeCost;
    document.getElementById('sellBtn').textContent = '出售 💰 ' + sellValue;
    
    // 存储当前选中的塔
    gameState.selectedTower = {
        tower: tower,
        placing: false
    };
    
    // 定位面板
    const cellEl = gameMapEl.children[y * config.mapWidth + x];
    const rect = cellEl.getBoundingClientRect();
    const mapRect = gameMapEl.getBoundingClientRect();
    
    // 计算面板位置（避免超出地图范围）
    let panelX = rect.right - mapRect.left + 10;
    let panelY = rect.top - mapRect.top;
    
    // 检查是否超出右侧
    const panelWidth = 200;
    if (panelX + panelWidth > gameMapEl.offsetWidth) {
        panelX = rect.left - mapRect.left - panelWidth - 10;
    }
    
    // 检查是否超出上下
    const panelHeight = 200;
    if (panelY + panelHeight > gameMapEl.offsetHeight) {
        panelY = gameMapEl.offsetHeight - panelHeight - 10;
    }
    
    towerPanelEl.style.left = panelX + 'px';
    towerPanelEl.style.top = panelY + 'px';
    
    // 显示面板
    towerPanelEl.classList.add('active');
}

// 隐藏塔面板
function hideTowerPanel() {
    towerPanelEl.classList.remove('active');
    gameState.selectedTower = null;
}

// 升级选中的塔
function upgradeSelectedTower() {
    if (!gameState.selectedTower || gameState.selectedTower.placing) {
        return;
    }
    
    const tower = gameState.selectedTower.tower;
    const towerConfig = towerTypes[tower.type];
    const upgradeCost = towerConfig.upgradeCost * tower.level;
    
    // 检查金币
    if (gameState.gold < upgradeCost) {
        return;
    }
    
    // 扣除金币
    gameState.gold -= upgradeCost;
    tower.totalCost += upgradeCost;
    
    // 升级塔属性
    tower.level++;
    tower.damage += towerConfig.damagePerLevel;
    tower.range += towerConfig.rangePerLevel;
    tower.attackSpeed += towerConfig.speedPerLevel;
    
    // 更新面板
    showTowerPanel(tower, tower.x, tower.y);
    
    // 更新UI
    updateUI();
}

// 出售选中的塔
function sellSelectedTower() {
    if (!gameState.selectedTower || gameState.selectedTower.placing) {
        return;
    }
    
    const tower = gameState.selectedTower.tower;
    const sellValue = Math.floor(tower.totalCost * 0.5);
    
    // 增加金币
    gameState.gold += sellValue;
    
    // 从塔列表中移除
    const index = gameState.towers.findIndex(t => t.id === tower.id);
    if (index > -1) {
        gameState.towers.splice(index, 1);
    }
    
    // 更新地图
    gameState.map[tower.y][tower.x].tower = null;
    gameState.map[tower.y][tower.x].type = 'grass';
    
    // 更新DOM
    const cellEl = gameMapEl.children[tower.y * config.mapWidth + tower.x];
    cellEl.classList.remove('has-tower');
    cellEl.classList.add('grass');
    
    // 移除塔图标
    const towerEl = cellEl.querySelector('.tower');
    if (towerEl) {
        towerEl.remove();
    }
    
    // 添加麦子
    const wheat = document.createElement('div');
    wheat.className = 'wheat';
    wheat.textContent = '🌾';
    cellEl.appendChild(wheat);
    
    // 隐藏面板
    hideTowerPanel();
    
    // 更新UI
    updateUI();
}

// 开始下一波
function startNextWave() {
    if (gameState.isWaveActive || gameState.isGameOver) {
        return;
    }
    
    // 增加波次数
    gameState.currentWave++;
    
    // 检查是否达到最大波次
    if (gameState.currentWave > config.maxWaves) {
        gameVictory();
        return;
    }
    
    // 显示波次开始提示
    showWaveNotification('波次开始', '第 ' + gameState.currentWave + ' 波来袭！');
    
    // 标记波次开始
    gameState.isWaveActive = true;
    
    // 获取波次配置
    const waveConfig = waveConfigs[gameState.currentWave - 1];
    
    // 计算总敌人数
    let totalEnemies = 0;
    waveConfig.enemies.forEach(enemyGroup => {
        totalEnemies += enemyGroup.count;
    });
    
    // 更新剩余敌人显示
    enemiesEl.textContent = totalEnemies;
    
    // 生成敌人
    let enemyIndex = 0;
    let enemyGroupIndex = 0;
    let enemyInGroupIndex = 0;
    
    const spawnEnemy = () => {
        if (gameState.isGameOver || gameState.isPaused) {
            return;
        }
        
        // 获取当前敌人类型
        let enemyType = waveConfig.enemies[enemyGroupIndex].type;
        let enemyCount = waveConfig.enemies[enemyGroupIndex].count;
        
        // 创建敌人
        createEnemy(enemyType);
        
        // 更新索引
        enemyInGroupIndex++;
        
        if (enemyInGroupIndex >= enemyCount) {
            enemyInGroupIndex = 0;
            enemyGroupIndex++;
        }
        
        enemyIndex++;
        
        // 如果还有敌人，继续生成
        if (enemyIndex < totalEnemies) {
            setTimeout(spawnEnemy, waveConfig.interval);
        }
    };
    
    // 开始生成敌人
    spawnEnemy();
    
    // 更新UI
    updateUI();
}

// 创建敌人
function createEnemy(type) {
    const enemyConfig = enemyTypes[type];
    const startPoint = gameState.path[0];
    const startPos = getCellPosition(startPoint.x, startPoint.y);
    
    // 创建敌人对象
    const enemy = {
        id: Date.now() + Math.random(),
        type: type,
        health: enemyConfig.health,
        maxHealth: enemyConfig.health,
        speed: enemyConfig.speed,
        reward: enemyConfig.reward,
        armor: enemyConfig.armor,
        x: startPos.x,
        y: startPos.y,
        pathIndex: 0,
        slowed: false,
        slowTimer: 0
    };
    
    // 添加到敌人列表
    gameState.enemies.push(enemy);
    
    // 创建DOM元素
    const enemyEl = document.createElement('div');
    enemyEl.className = 'enemy';
    enemyEl.id = 'enemy-' + enemy.id;
    enemyEl.style.left = enemy.x - 12 + 'px';
    enemyEl.style.top = enemy.y - 12 + 'px';
    enemyEl.style.backgroundColor = enemyConfig.color;
    enemyEl.textContent = enemyConfig.icon;
    
    // 添加血条
    const healthBar = document.createElement('div');
    healthBar.className = 'health-bar';
    
    const healthFill = document.createElement('div');
    healthFill.className = 'health-fill';
    healthFill.style.width = '100%';
    
    healthBar.appendChild(healthFill);
    enemyEl.appendChild(healthBar);
    
    // 添加到地图
    gameMapEl.appendChild(enemyEl);
}

// 游戏循环
function gameLoop(timestamp) {
    if (gameState.isGameOver) {
        return;
    }
    
    // 计算时间差
    const deltaTime = timestamp - lastTime;
    lastTime = timestamp;
    
    if (!gameState.isPaused) {
        // 更新敌人
        updateEnemies(deltaTime);
        
        // 更新塔攻击
        updateTowers(timestamp);
        
        // 更新投射物
        updateProjectiles(deltaTime);
        
        // 检查波次结束
        checkWaveEnd();
    }
    
    // 继续循环
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 更新敌人
function updateEnemies(deltaTime) {
    for (let i = gameState.enemies.length - 1; i >= 0; i--) {
        const enemy = gameState.enemies[i];
        const enemyConfig = enemyTypes[enemy.type];
        
        // 处理减速效果
        if (enemy.slowed) {
            enemy.slowTimer -= deltaTime;
            if (enemy.slowTimer <= 0) {
                enemy.slowed = false;
            }
        }
        
        // 计算实际速度
        let actualSpeed = enemy.speed;
        if (enemy.slowed) {
            actualSpeed *= 0.5; // 减速50%
        }
        
        // 计算移动距离
        const moveDistance = actualSpeed * (deltaTime / 1000) * 60; // 像素/秒
        
        // 获取当前路径点和下一个路径点
        if (enemy.pathIndex < gameState.path.length - 1) {
            const currentPathPoint = gameState.path[enemy.pathIndex];
            const nextPathPoint = gameState.path[enemy.pathIndex + 1];
            
            // 计算目标位置
            const targetPos = getCellPosition(nextPathPoint.x, nextPathPoint.y);
            const targetX = targetPos.x;
            const targetY = targetPos.y;
            
            // 计算方向和距离
            const dx = targetX - enemy.x;
            const dy = targetY - enemy.y;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance < moveDistance) {
                // 到达下一个路径点
                enemy.pathIndex++;
                enemy.x = targetX;
                enemy.y = targetY;
            } else {
                // 向目标移动
                const moveX = (dx / distance) * moveDistance;
                const moveY = (dy / distance) * moveDistance;
                
                enemy.x += moveX;
                enemy.y += moveY;
            }
            
            // 更新DOM位置
            const enemyEl = document.getElementById('enemy-' + enemy.id);
            if (enemyEl) {
                enemyEl.style.left = enemy.x - 12 + 'px';
                enemyEl.style.top = enemy.y - 12 + 'px';
            }
        } else {
            // 敌人到达终点，扣除生命值
            gameState.lives--;
            
            // 移除敌人
            removeEnemy(enemy, i);
            
            // 更新UI
            updateUI();
            
            // 检查游戏结束
            if (gameState.lives <= 0) {
                gameOver();
            }
        }
    }
}

// 更新塔攻击
function updateTowers(timestamp) {
    gameState.towers.forEach(tower => {
        const towerConfig = towerTypes[tower.type];
        
        // 计算攻击间隔（毫秒）
        const attackInterval = 1000 / tower.attackSpeed;
        
        // 检查是否可以攻击
        if (timestamp - tower.lastAttackTime >= attackInterval) {
            // 查找范围内的敌人
            let target = findTarget(tower);
            
            if (target) {
                // 执行攻击
                attackEnemy(tower, target);
                tower.lastAttackTime = timestamp;
                
                // 添加攻击动画
                const towerEl = gameMapEl.querySelector(`[data-tower-id="${tower.id}"]`);
                if (towerEl) {
                    towerEl.classList.add('attacking');
                    setTimeout(() => {
                        towerEl.classList.remove('attacking');
                    }, 300);
                }
            }
        }
    });
}

// 查找目标敌人
function findTarget(tower) {
    const towerConfig = towerTypes[tower.type];
    const rangeInPixels = tower.range * (config.cellSize + config.cellGap);
    
    // 塔的中心位置
    const towerPos = getCellPosition(tower.x, tower.y);
    const towerX = towerPos.x;
    const towerY = towerPos.y;
    
    let closestEnemy = null;
    let closestDistance = Infinity;
    
    // 遍历所有敌人，找到范围内最近的敌人
    gameState.enemies.forEach(enemy => {
        const dx = enemy.x - towerX;
        const dy = enemy.y - towerY;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance <= rangeInPixels && distance < closestDistance) {
            closestDistance = distance;
            closestEnemy = enemy;
        }
    });
    
    return closestEnemy;
}

// 攻击敌人
function attackEnemy(tower, target) {
    const towerConfig = towerTypes[tower.type];
    
    // 计算伤害
    let damage = tower.damage;
    
    // 如果不是穿透攻击，减去护甲
    if (towerConfig.special !== 'pierce') {
        damage = Math.max(1, damage - target.armor);
    }
    
    // 创建投射物
    createProjectile(tower, target, damage);
    
    // 如果是捕虫网（减速效果）
    if (towerConfig.special === 'slow') {
        // 找到范围内所有敌人
        const towerX = tower.x * config.cellSize + config.cellSize / 2;
        const towerY = tower.y * config.cellSize + config.cellSize / 2;
        const rangeInPixels = tower.range * config.cellSize;
        
        gameState.enemies.forEach(enemy => {
            const dx = enemy.x - towerX;
            const dy = enemy.y - towerY;
            const distance = Math.sqrt(dx * dx + dy * dy);
            
            if (distance <= rangeInPixels) {
                // 应用减速效果
                enemy.slowed = true;
                enemy.slowTimer = 2000; // 减速2秒
            }
        });
    }
}

// 创建投射物
function createProjectile(tower, target, damage) {
    const towerPos = getCellPosition(tower.x, tower.y);
    const towerX = towerPos.x;
    const towerY = towerPos.y;
    
    const projectile = {
        id: Date.now() + Math.random(),
        x: towerX,
        y: towerY,
        targetId: target.id,
        damage: damage,
        speed: 300, // 像素/秒
        towerType: tower.type
    };
    
    gameState.projectiles.push(projectile);
    
    // 创建DOM元素
    const projectileEl = document.createElement('div');
    projectileEl.className = 'projectile';
    projectileEl.id = 'projectile-' + projectile.id;
    projectileEl.style.left = projectile.x - 4 + 'px';
    projectileEl.style.top = projectile.y - 4 + 'px';
    
    // 根据塔类型设置颜色
    const towerConfig = towerTypes[tower.type];
    if (tower.type === 'scarecrow') {
        projectileEl.style.backgroundColor = '#FF9800';
        projectileEl.style.boxShadow = '0 0 5px rgba(255, 152, 0, 0.8)';
    } else if (tower.type === 'net') {
        projectileEl.style.backgroundColor = '#9C27B0';
        projectileEl.style.boxShadow = '0 0 5px rgba(156, 39, 176, 0.8)';
    } else if (tower.type === 'sprayer') {
        projectileEl.style.backgroundColor = '#03A9F4';
        projectileEl.style.boxShadow = '0 0 5px rgba(3, 169, 244, 0.8)';
    }
    
    gameMapEl.appendChild(projectileEl);
}

// 更新投射物
function updateProjectiles(deltaTime) {
    for (let i = gameState.projectiles.length - 1; i >= 0; i--) {
        const projectile = gameState.projectiles[i];
        
        // 查找目标敌人
        const target = gameState.enemies.find(e => e.id === projectile.targetId);
        
        if (!target) {
            // 目标已死亡，移除投射物
            removeProjectile(projectile, i);
            continue;
        }
        
        // 计算移动距离
        const moveDistance = projectile.speed * (deltaTime / 1000);
        
        // 计算方向
        const dx = target.x - projectile.x;
        const dy = target.y - projectile.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        
        if (distance < moveDistance) {
            // 命中目标
            hitEnemy(target, projectile.damage);
            removeProjectile(projectile, i);
        } else {
            // 向目标移动
            const moveX = (dx / distance) * moveDistance;
            const moveY = (dy / distance) * moveDistance;
            
            projectile.x += moveX;
            projectile.y += moveY;
            
            // 更新DOM位置
            const projectileEl = document.getElementById('projectile-' + projectile.id);
            if (projectileEl) {
                projectileEl.style.left = projectile.x - 4 + 'px';
                projectileEl.style.top = projectile.y - 4 + 'px';
            }
        }
    }
}

// 命中敌人
function hitEnemy(enemy, damage) {
    // 扣除生命值
    enemy.health -= damage;
    
    // 更新血条
    const enemyEl = document.getElementById('enemy-' + enemy.id);
    if (enemyEl) {
        const healthFill = enemyEl.querySelector('.health-fill');
        if (healthFill) {
            const healthPercent = Math.max(0, (enemy.health / enemy.maxHealth) * 100);
            healthFill.style.width = healthPercent + '%';
            
            // 根据血量改变颜色
            if (healthPercent > 50) {
                healthFill.style.backgroundColor = '#4CAF50';
            } else if (healthPercent > 25) {
                healthFill.style.backgroundColor = '#FF9800';
            } else {
                healthFill.style.backgroundColor = '#F44336';
            }
        }
    }
    
    // 检查是否死亡
    if (enemy.health <= 0) {
        // 获得金币
        gameState.gold += enemy.reward;
        
        // 移除敌人
        const index = gameState.enemies.findIndex(e => e.id === enemy.id);
        if (index > -1) {
            removeEnemy(enemy, index);
        }
        
        // 更新UI
        updateUI();
    }
}

// 移除敌人
function removeEnemy(enemy, index) {
    // 从数组中移除
    gameState.enemies.splice(index, 1);
    
    // 移除DOM元素
    const enemyEl = document.getElementById('enemy-' + enemy.id);
    if (enemyEl) {
        enemyEl.remove();
    }
    
    // 更新剩余敌人计数
    enemiesEl.textContent = gameState.enemies.length;
}

// 移除投射物
function removeProjectile(projectile, index) {
    // 从数组中移除
    gameState.projectiles.splice(index, 1);
    
    // 移除DOM元素
    const projectileEl = document.getElementById('projectile-' + projectile.id);
    if (projectileEl) {
        projectileEl.remove();
    }
}

// 检查波次结束
function checkWaveEnd() {
    if (gameState.isWaveActive && gameState.enemies.length === 0) {
        // 波次结束
        gameState.isWaveActive = false;
        
        // 检查是否达到最大波次
        if (gameState.currentWave >= config.maxWaves) {
            gameVictory();
        } else {
            // 显示波次结束提示
            showWaveNotification('波次完成', '第 ' + gameState.currentWave + ' 波已清除！获得 20 金币奖励！');
            
            // 可以添加波次奖励
            gameState.gold += 20; // 波次奖励
            updateUI();
        }
    }
}

// 游戏结束
function gameOver() {
    gameState.isGameOver = true;
    
    // 停止游戏循环
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    
    // 显示游戏结束界面
    document.getElementById('gameOverTitle').textContent = '游戏结束';
    document.getElementById('gameOverMessage').textContent = '虫子吃光了所有麦子！你坚持了 ' + gameState.currentWave + ' 波。';
    gameOverEl.classList.add('active');
}

// 游戏胜利
function gameVictory() {
    gameState.isGameOver = true;
    
    // 停止游戏循环
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    
    // 显示胜利界面
    document.getElementById('gameOverTitle').textContent = '恭喜你！';
    document.getElementById('gameOverMessage').textContent = '你成功保卫了麦田，消灭了所有虫子！';
    gameOverEl.classList.add('active');
}

// 切换暂停
function togglePause() {
    gameState.isPaused = !gameState.isPaused;
    pauseBtn.textContent = gameState.isPaused ? '继续' : '暂停';
}

// 显示波次提示
function showWaveNotification(title, message) {
    if (!waveNotificationEl || !notificationTitleEl || !notificationMessageEl) {
        return;
    }
    
    // 设置提示内容
    notificationTitleEl.textContent = title;
    notificationMessageEl.textContent = message;
    
    // 显示提示
    waveNotificationEl.classList.add('active');
    
    // 2秒后自动隐藏
    setTimeout(() => {
        waveNotificationEl.classList.remove('active');
    }, 2000);
}

// 重新开始游戏
function restartGame() {
    // 隐藏游戏结束界面
    gameOverEl.classList.remove('active');
    
    // 重新初始化游戏
    initGame();
}

// 启动游戏循环
function startGameLoop() {
    if (gameLoopId) {
        cancelAnimationFrame(gameLoopId);
    }
    lastTime = performance.now();
    gameLoopId = requestAnimationFrame(gameLoop);
}

// 更新UI
function updateUI() {
    goldEl.textContent = gameState.gold;
    livesEl.textContent = gameState.lives;
    waveEl.textContent = gameState.currentWave;
    
    // 更新塔选择项的可点击状态
    document.querySelectorAll('.tower-item').forEach(item => {
        const towerType = item.dataset.tower;
        const towerConfig = towerTypes[towerType];
        
        if (gameState.gold < towerConfig.cost) {
            item.style.opacity = '0.5';
            item.style.cursor = 'not-allowed';
        } else {
            item.style.opacity = '1';
            item.style.cursor = 'pointer';
        }
    });
}

// 当DOM加载完成后初始化游戏
document.addEventListener('DOMContentLoaded', initGame);