document.addEventListener('DOMContentLoaded', () => {
    const cells = document.querySelectorAll('.cell');
    const statusDisplay = document.querySelector('.status');
    const restartButton = document.querySelector('#restartButton');
    const resultPopup = document.querySelector('#resultPopup');
    const gameBoard = document.querySelector('#gameBoard');
    
    let gameActive = true;
    let currentPlayer = 'X';
    let gameState = ['', '', '', '', '', '', '', '', ''];
    let waitingForComputer = false;
    
    const winningConditions = [
        [0, 1, 2], [3, 4, 5], [6, 7, 8], // горизонтали
        [0, 3, 6], [1, 4, 7], [2, 5, 8], // вертикали
        [0, 4, 8], [2, 4, 6]             // диагонали
    ];
    
    // Всплывающее сообщение с результатом
    function showResult(message) {
        resultPopup.textContent = message;
        resultPopup.style.display = 'block';
        
        setTimeout(() => {
            resultPopup.style.display = 'none';
        }, 2000);
    }
    
    // Блокировка/разблокировка игрового поля
    function setBoardEnabled(enabled) {
        if (enabled) {
            gameBoard.style.pointerEvents = 'auto';
            cells.forEach(cell => cell.classList.remove('disabled'));
        } else {
            gameBoard.style.pointerEvents = 'none';
            cells.forEach(cell => cell.classList.add('disabled'));
        }
    }
    
    // Обработчик клика по ячейке
    function handleCellClick(clickedCellEvent) {
        if (waitingForComputer || !gameActive) return;
        
        const clickedCell = clickedCellEvent.target;
        const clickedCellIndex = parseInt(clickedCell.getAttribute('data-index'));
        
        // Если ячейка занята, игнорируем клик
        if (gameState[clickedCellIndex] !== '') return;
        
        // Ход игрока
        handleCellPlayed(clickedCell, clickedCellIndex);
        checkResult();
        
        // Если игра продолжается и поле забитое, то ничья
        if (gameActive && !gameState.includes('')) {
            showResult('Ничья!');
            statusDisplay.textContent = 'Ничья!';
            gameActive = false;
            return;
        }
        
        // Ход компьютера
        if (gameActive) {
            waitingForComputer = true;
            setBoardEnabled(false);
            setTimeout(computerMove, 400);
        }
    }
    
    // Ход компьютера
    function computerMove() {
        // Находим все свободные ячейки
        const emptyCells = gameState
            .map((cell, index) => cell === '' ? index : null)
            .filter(index => index !== null);
        
        // Случайный выбор ячейки
        const randomIndex = Math.floor(Math.random() * emptyCells.length);
        const computerChoice = emptyCells[randomIndex];
        
        // Ход компьютера
        const computerCell = document.querySelector(`.cell[data-index="${computerChoice}"]`);
        handleCellPlayed(computerCell, computerChoice);
        
        waitingForComputer = false;
        setBoardEnabled(true);
        checkResult();
    }
    
    // Обработка хода
    function handleCellPlayed(cell, index, player = currentPlayer) {
        gameState[index] = player;
        cell.textContent = player;
        cell.classList.add(player.toLowerCase());
    }
    
    // Проверка результата
    function checkResult() {
        let roundWon = false;
        
        // Проверяем все выигрышные комбинации
        for (let i = 0; i < winningConditions.length; i++) {
            const winCondition = winningConditions[i];
            const a = gameState[winCondition[0]];
            const b = gameState[winCondition[1]];
            const c = gameState[winCondition[2]];
            
            if (a === '' || b === '' || c === '') {
                continue;
            }
            
            if (a === b && b === c) {
                roundWon = true;
                break;
            }
        }
        
        // Если есть победитель
        if (roundWon) {
            const winner = currentPlayer === 'X' ? 'Игрок' : 'Компьютер';
            showResult(`${winner} победил!`);
            statusDisplay.textContent = `${winner} победил!`;
            gameActive = false;
            return;
        }
        
        // Если ничья
        if (!gameState.includes('')) {
            showResult('Ничья!');
            statusDisplay.textContent = 'Ничья!';
            gameActive = false;
            return;
        }
        
        // Смена игрока
        currentPlayer = currentPlayer === 'X' ? 'O' : 'X';
        statusDisplay.textContent = currentPlayer === 'X' ? 'Ваш ход (X)' : 'Ход компьютера (O)...';
    }
    
    // Перезапуск игры
    function restartGame() {
        gameActive = true;
        currentPlayer = 'X';
        gameState = ['', '', '', '', '', '', '', '', ''];
        statusDisplay.textContent = 'Ваш ход (X)';
        waitingForComputer = false;
        
        cells.forEach(cell => {
            cell.textContent = '';
            cell.classList.remove('x', 'o', 'disabled');
        });
        
        setBoardEnabled(true);
    }
    
    // Назначение обработчиков событий
    cells.forEach(cell => cell.addEventListener('click', handleCellClick));
    restartButton.addEventListener('click', restartGame);
});