// ページの読み込みが完了したら実行する
document.addEventListener('DOMContentLoaded', () => {

    // HTMLの要素を取得
    const diaryInput = document.getElementById('diary-input');
    const saveButton = document.getElementById('save-button');
    const logArea = document.getElementById('log-area');
    const messageArea = document.getElementById('message-area');

    // LocalStorageからデータを読み込むキー
    const STORAGE_KEY = 'diaryLogs';

    /**
     * LocalStorageからログを取得する関数
     */
    function getLogs() {
        const logsJson = localStorage.getItem(STORAGE_KEY);
        // データがなければ空の配列、あればJSONをパースして返す
        return logsJson ? JSON.parse(logsJson) : [];
    }

    /**
     * LocalStorageにログを保存する関数
     * @param {Array} logs - 保存するログの配列
     */
    function saveLogs(logs) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(logs));
    }

    /**
     * YYYY-MM-DD形式の今日の日付を取得する関数
     */
    function getTodayDate() {
        const now = new Date();
        const year = now.getFullYear();
        // 月は0から始まるため+1する。padStartで "1" -> "01" のように2桁にする
        const month = String(now.getMonth() + 1).padStart(2, '0');
        const day = String(now.getDate()).padStart(2, '0');
        return `${year}-${month}-${day}`;
    }

    /**
     * ログを画面に表示する関数
     */
    function displayLogs() {
        // ログエリアを一旦空にする
        logArea.innerHTML = '';
        
        const logs = getLogs();

        // ログを新しい順（降順）に並び替えて表示
        logs.sort((a, b) => new Date(b.date) - new Date(a.date));

        if (logs.length === 0) {
            logArea.innerHTML = '<p>まだログはありません。</p>';
            return;
        }

        // 各ログをHTML要素として構築
        logs.forEach(log => {
            const entryDiv = document.createElement('div');
            entryDiv.className = 'log-entry'; // CSSクラスを適用

            const dateP = document.createElement('p');
            dateP.className = 'log-date';
            dateP.textContent = log.date;

            const textP = document.createElement('p');
            textP.className = 'log-text';
            textP.textContent = log.text; // テキストとして挿入（改行も保持）

            entryDiv.appendChild(dateP);
            entryDiv.appendChild(textP);
            logArea.appendChild(entryDiv);
        });
    }

    /**
     * 今日すでに投稿したかチェックする関数
     */
    function hasPostedToday() {
        const today = getTodayDate();
        const logs = getLogs();
        // ログの中に今日の日付(date)を持つものが存在するか(some)チェック
        return logs.some(log => log.date === today);
    }
    
    /**
     * 投稿済みかどうかに応じて入力欄の状態を更新する関数
     */
    function updateInputArea() {
        if (hasPostedToday()) {
            diaryInput.value = '今日は投稿済みです。';
            diaryInput.disabled = true; // 入力欄を無効化
            saveButton.disabled = true; // ボタンを無効化
            saveButton.textContent = '投稿済み';
            messageArea.textContent = ''; // メッセージをクリア
        }
    }


    /**
     * 保存ボタンがクリックされたときの処理
     */
    saveButton.addEventListener('click', () => {
        const text = diaryInput.value.trim(); // 入力内容の前後の空白を削除
        const today = getTodayDate();

        // 入力チェック
        if (text === '') {
            messageArea.textContent = '何か入力してください。';
            return;
        }

        // 1日1回チェック
        if (hasPostedToday()) {
            messageArea.textContent = '今日のログはすでに保存されています。';
            return;
        }

        // 保存処理
        const logs = getLogs();
        const newLog = { date: today, text: text };
        logs.push(newLog); // 新しいログを追加
        saveLogs(logs); // LocalStorageに保存

        // 画面を更新
        messageArea.textContent = 'ログを保存しました！';
        displayLogs(); // ログ一覧を再描画
        updateInputArea(); // 入力欄を「投稿済み」状態にする
        
        // 2秒後に成功メッセージを消す
        setTimeout(() => {
            messageArea.textContent = '';
        }, 2000);
    });


    // --- メインの実行処理 ---
    
    // ページ読み込み時にログを表示
    displayLogs();
    
    // ページ読み込み時に「今日投稿済みか」をチェックし、入力欄の状態を更新
    updateInputArea();

});