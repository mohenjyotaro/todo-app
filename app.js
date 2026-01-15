// TODO App - Main Application Logic

class TodoApp {
    constructor() {
        this.todos = [];
        this.currentFilter = 'all';
        this.editingId = null;

        // DOM要素の取得
        this.form = document.getElementById('todo-form');
        this.input = document.getElementById('todo-input');
        this.list = document.getElementById('todo-list');
        this.countEl = document.getElementById('todo-count');
        this.emptyState = document.getElementById('empty-state');
        this.clearCompletedBtn = document.getElementById('clear-completed');
        this.filterBtns = document.querySelectorAll('.filter-btn');

        // イベントリスナーの設定
        this.bindEvents();

        // ローカルストレージからデータを読み込み
        this.loadFromStorage();

        // 初期レンダリング
        this.render();
    }

    bindEvents() {
        // フォーム送信
        this.form.addEventListener('submit', (e) => {
            e.preventDefault();
            this.addTodo();
        });

        // フィルターボタン
        this.filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                this.setFilter(btn.dataset.filter);
            });
        });

        // 完了済み削除ボタン
        this.clearCompletedBtn.addEventListener('click', () => {
            this.clearCompleted();
        });

        // キーボードショートカット
        document.addEventListener('keydown', (e) => {
            // Escapeで編集キャンセル
            if (e.key === 'Escape' && this.editingId) {
                this.cancelEdit();
            }
        });
    }

    // 一意のIDを生成
    generateId() {
        return Date.now().toString(36) + Math.random().toString(36).substr(2);
    }

    // TODO追加
    addTodo() {
        const text = this.input.value.trim();
        if (!text) return;

        const todo = {
            id: this.generateId(),
            text: text,
            completed: false,
            createdAt: new Date().toISOString()
        };

        this.todos.unshift(todo);
        this.input.value = '';
        this.saveToStorage();
        this.render();
        this.input.focus();
    }

    // TODO削除
    deleteTodo(id) {
        this.todos = this.todos.filter(todo => todo.id !== id);
        this.saveToStorage();
        this.render();
    }

    // 完了状態の切り替え
    toggleTodo(id) {
        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.completed = !todo.completed;
            this.saveToStorage();
            this.render();
        }
    }

    // 編集モードの開始
    startEdit(id) {
        this.editingId = id;
        this.render();

        // 編集入力欄にフォーカス
        const editInput = this.list.querySelector('.todo-edit-input');
        if (editInput) {
            editInput.focus();
            editInput.select();
        }
    }

    // 編集の保存
    saveEdit(id, newText) {
        const text = newText.trim();
        if (!text) {
            this.deleteTodo(id);
            return;
        }

        const todo = this.todos.find(t => t.id === id);
        if (todo) {
            todo.text = text;
            this.saveToStorage();
        }
        this.editingId = null;
        this.render();
    }

    // 編集のキャンセル
    cancelEdit() {
        this.editingId = null;
        this.render();
    }

    // フィルターの設定
    setFilter(filter) {
        this.currentFilter = filter;

        this.filterBtns.forEach(btn => {
            btn.classList.toggle('active', btn.dataset.filter === filter);
        });

        this.render();
    }

    // フィルタリングされたTODOを取得
    getFilteredTodos() {
        switch (this.currentFilter) {
            case 'active':
                return this.todos.filter(t => !t.completed);
            case 'completed':
                return this.todos.filter(t => t.completed);
            default:
                return this.todos;
        }
    }

    // 完了済みを全て削除
    clearCompleted() {
        this.todos = this.todos.filter(todo => !todo.completed);
        this.saveToStorage();
        this.render();
    }

    // ローカルストレージに保存
    saveToStorage() {
        try {
            localStorage.setItem('todos', JSON.stringify(this.todos));
        } catch (e) {
            console.error('ローカルストレージへの保存に失敗しました:', e);
        }
    }

    // ローカルストレージから読み込み
    loadFromStorage() {
        try {
            const stored = localStorage.getItem('todos');
            if (stored) {
                this.todos = JSON.parse(stored);
            }
        } catch (e) {
            console.error('ローカルストレージからの読み込みに失敗しました:', e);
            this.todos = [];
        }
    }

    // TODOアイテムのHTML生成
    createTodoElement(todo) {
        const li = document.createElement('li');
        li.className = `todo-item${todo.completed ? ' completed' : ''}`;
        li.dataset.id = todo.id;

        if (this.editingId === todo.id) {
            // 編集モード
            li.innerHTML = `
                <input
                    type="text"
                    class="todo-edit-input"
                    value="${this.escapeHtml(todo.text)}"
                >
            `;

            const editInput = li.querySelector('.todo-edit-input');

            editInput.addEventListener('blur', () => {
                this.saveEdit(todo.id, editInput.value);
            });

            editInput.addEventListener('keydown', (e) => {
                if (e.key === 'Enter') {
                    e.preventDefault();
                    this.saveEdit(todo.id, editInput.value);
                } else if (e.key === 'Escape') {
                    this.cancelEdit();
                }
            });
        } else {
            // 通常モード
            li.innerHTML = `
                <div class="todo-checkbox" title="完了/未完了を切り替え"></div>
                <span class="todo-text">${this.escapeHtml(todo.text)}</span>
                <div class="todo-actions">
                    <button class="edit-btn" title="編集">編集</button>
                    <button class="delete-btn" title="削除">削除</button>
                </div>
            `;

            // チェックボックス
            li.querySelector('.todo-checkbox').addEventListener('click', () => {
                this.toggleTodo(todo.id);
            });

            // 編集ボタン
            li.querySelector('.edit-btn').addEventListener('click', () => {
                this.startEdit(todo.id);
            });

            // 削除ボタン
            li.querySelector('.delete-btn').addEventListener('click', () => {
                this.deleteTodo(todo.id);
            });

            // ダブルクリックで編集
            li.querySelector('.todo-text').addEventListener('dblclick', () => {
                this.startEdit(todo.id);
            });
        }

        return li;
    }

    // HTMLエスケープ
    escapeHtml(text) {
        const div = document.createElement('div');
        div.textContent = text;
        return div.innerHTML;
    }

    // カウント表示の更新
    updateCount() {
        const activeCount = this.todos.filter(t => !t.completed).length;
        const totalCount = this.todos.length;

        if (totalCount === 0) {
            this.countEl.textContent = '0件のタスク';
        } else {
            this.countEl.textContent = `${activeCount}件の未完了 / 全${totalCount}件`;
        }

        // 完了済みがあれば削除ボタンを表示
        const hasCompleted = this.todos.some(t => t.completed);
        this.clearCompletedBtn.classList.toggle('hidden', !hasCompleted);
    }

    // レンダリング
    render() {
        const filteredTodos = this.getFilteredTodos();

        // リストをクリア
        this.list.innerHTML = '';

        // 各TODOを追加
        filteredTodos.forEach(todo => {
            this.list.appendChild(this.createTodoElement(todo));
        });

        // 空状態の表示切り替え
        this.emptyState.classList.toggle('hidden', filteredTodos.length > 0);
        this.list.classList.toggle('hidden', filteredTodos.length === 0);

        // カウント更新
        this.updateCount();
    }
}

// アプリケーションの初期化
document.addEventListener('DOMContentLoaded', () => {
    new TodoApp();
});
