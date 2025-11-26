// State Management
const store = {
    items: [],
    user: null, // null = guest, object = logged in
    view: 'feed', // feed, dashboard, login
    filter: 'all' // all, lost, found
};

// Mock Data
const MOCK_ITEMS = [
    {
        id: 1,
        type: 'lost',
        title: 'Garrafa de Água Azul',
        description: 'Perdi minha garrafa térmica azul da marca Contigo na quadra de esportes.',
        location: 'Quadra Poliesportiva',
        date: '2023-10-25',
        category: 'Outros',
        likes: 2,
        comments: [
            { id: 101, author: 'João', text: 'Vi uma parecida na secretaria.', date: '2023-10-25' }
        ]
    },
    {
        id: 2,
        type: 'found',
        title: 'Caderno de Matemática',
        description: 'Encontrado um caderno espiral capa dura, matéria de Mat, no pátio.',
        location: 'Pátio Central',
        date: '2023-10-26',
        category: 'Material Escolar',
        likes: 0,
        comments: []
    },
    {
        id: 3,
        type: 'lost',
        title: 'Casaco Moletom Preto',
        description: 'Esqueci meu casaco da GAP preto na sala 3B.',
        location: 'Sala 3B',
        date: '2023-10-24',
        category: 'Roupas',
        likes: 5,
        comments: []
    }
];

// Initialization
document.addEventListener('DOMContentLoaded', () => {
    initApp();
});

function initApp() {
    console.log('Achados e Perdidos 2.0 Initializing...');

    // Load data from localStorage or use Mock
    const storedItems = localStorage.getItem('achados_items');
    if (storedItems) {
        store.items = JSON.parse(storedItems);
    } else {
        store.items = [...MOCK_ITEMS];
        saveData();
    }

    // Setup Event Listeners
    setupNavigation();
    setupModal();
    setupForm();

    // Initial Render
    renderView('feed');
}

function saveData() {
    localStorage.setItem('achados_items', JSON.stringify(store.items));
}

// Navigation
function setupNavigation() {
    const navBtns = document.querySelectorAll('.nav-btn');
    navBtns.forEach(btn => {
        btn.addEventListener('click', (e) => {
            // Handle Login separately for now
            if (btn.id === 'login-btn') {
                alert('Login simplificado em breve!');
                return;
            }

            const view = btn.dataset.view;
            if (view) {
                // Update active state
                navBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                renderView(view);
            }
        });
    });
}

// Rendering Views
function renderView(viewName) {
    store.view = viewName;
    const mainContent = document.getElementById('main-content');
    mainContent.innerHTML = ''; // Clear current content

    if (viewName === 'feed') {
        renderFeed(mainContent);
    } else if (viewName === 'dashboard') {
        renderDashboard(mainContent);
    }
}

// Feed Logic
function renderFeed(container) {
    // Filters
    const filterContainer = document.createElement('div');
    filterContainer.className = 'filters';
    filterContainer.innerHTML = `
        <button class="filter-chip active" data-filter="all">Todos</button>
        <button class="filter-chip" data-filter="lost">Perdidos</button>
        <button class="filter-chip" data-filter="found">Achados</button>
    `;
    container.appendChild(filterContainer);

    // Filter Logic
    filterContainer.querySelectorAll('.filter-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            filterContainer.querySelectorAll('.filter-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            store.filter = chip.dataset.filter;
            renderItems(itemsContainer);
        });
    });

    // Items Container
    const itemsContainer = document.createElement('div');
    itemsContainer.id = 'items-container';
    container.appendChild(itemsContainer);

    renderItems(itemsContainer);
}

function renderItems(container) {
    container.innerHTML = '';

    const filteredItems = store.items.filter(item => {
        if (store.filter === 'all') return true;
        return item.type === store.filter;
    });

    if (filteredItems.length === 0) {
        container.innerHTML = `
            <div style="text-align: center; padding: 2rem; color: var(--text-muted);">
                <i class="fa-solid fa-box-open" style="font-size: 3rem; margin-bottom: 1rem; opacity: 0.5;"></i>
                <p>Nenhum item encontrado nesta categoria.</p>
            </div>
        `;
        return;
    }

    filteredItems.forEach(item => {
        const card = document.createElement('div');
        card.className = 'item-card';

        // Comments HTML generation
        const commentsHtml = item.comments ? item.comments.map(c => `
            <div class="comment-card">
                <div class="comment-header">
                    <span class="comment-author">${c.author}</span>
                    <span>${formatDate(c.date)}</span>
                </div>
                <p>${c.text}</p>
            </div>
        `).join('') : '';

        card.innerHTML = `
            <div class="item-header">
                <span class="item-tag tag-${item.type}">${item.type === 'lost' ? 'Perdido' : 'Achado'}</span>
                <span style="font-size: 0.8rem; color: var(--text-light);">${formatDate(item.date)}</span>
            </div>
            <h3 class="item-title">${item.title}</h3>
            <p class="item-desc">${item.description}</p>
            <div class="item-footer">
                <span><i class="fa-solid fa-location-dot"></i> ${item.location}</span>
                <div class="item-actions">
                    <button class="action-btn" onclick="toggleLike(${item.id})">
                        <i class="fa-regular fa-heart"></i> ${item.likes}
                    </button>
                    <button class="action-btn" onclick="toggleComments(${item.id})">
                        <i class="fa-regular fa-comment"></i> ${item.comments ? item.comments.length : 0}
                    </button>
                </div>
            </div>
            
            <!-- Comments Section -->
            <div id="comments-${item.id}" class="comments-section">
                <div class="comment-list">
                    ${commentsHtml.length > 0 ? commentsHtml : '<p style="color:var(--text-light); font-size:0.9rem;">Nenhum comentário ainda.</p>'}
                </div>
                <form class="comment-form" onsubmit="handleCommentSubmit(event, ${item.id})">
                    <input type="text" name="comment" class="comment-input" placeholder="Sabe onde está? Comente..." required>
                    <button type="submit" class="comment-submit">
                        <i class="fa-solid fa-paper-plane"></i>
                    </button>
                </form>
            </div>
        `;
        container.appendChild(card);
    });
}

// Dashboard Logic
function renderDashboard(container) {
    const totalItems = store.items.length;
    const lostItems = store.items.filter(i => i.type === 'lost').length;
    const foundItems = store.items.filter(i => i.type === 'found').length;
    const recoveredItems = Math.floor(foundItems * 0.6); // Mock metric

    container.innerHTML = `
        <h2 style="margin-bottom: var(--spacing-md);">Dashboard</h2>
        <div class="stats-grid">
            <div class="stat-card">
                <span class="stat-value">${totalItems}</span>
                <span class="stat-label">Total de Itens</span>
            </div>
            <div class="stat-card">
                <span class="stat-value" style="color: var(--danger);">${lostItems}</span>
                <span class="stat-label">Perdidos</span>
            </div>
            <div class="stat-card">
                <span class="stat-value" style="color: var(--success);">${foundItems}</span>
                <span class="stat-label">Achados</span>
            </div>
            <div class="stat-card">
                <span class="stat-value" style="color: var(--accent);">${recoveredItems}</span>
                <span class="stat-label">Recuperados</span>
            </div>
        </div>
    `;
}

// Modal & Form
function setupModal() {
    const modal = document.getElementById('modal');
    const fab = document.getElementById('fab-post');
    const closeBtn = document.querySelector('.close-modal');
    const modalBody = document.getElementById('modal-body');

    fab.addEventListener('click', () => {
        renderPostForm(modalBody);
        modal.classList.remove('hidden');
    });

    closeBtn.addEventListener('click', () => {
        modal.classList.add('hidden');
    });

    // Close on outside click
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.add('hidden');
        }
    });
}

function renderPostForm(container) {
    container.innerHTML = `
        <h2 style="margin-bottom: var(--spacing-md);">Novo Item</h2>
        <form id="post-form">
            <div class="form-group">
                <label class="form-label">O que aconteceu?</label>
                <select name="type" class="form-select" required>
                    <option value="lost">Perdi algo</option>
                    <option value="found">Achei algo</option>
                </select>
            </div>
            <div class="form-group">
                <label class="form-label">O que é?</label>
                <input type="text" name="title" class="form-input" placeholder="Ex: Garrafa Azul" required>
            </div>
            <div class="form-group">
                <label class="form-label">Descrição</label>
                <textarea name="description" class="form-textarea" rows="3" placeholder="Detalhes..." required></textarea>
            </div>
            <div class="form-group">
                <label class="form-label">Local</label>
                <input type="text" name="location" class="form-input" placeholder="Ex: Pátio" required>
            </div>
            <button type="submit" class="btn btn-primary btn-block">Publicar</button>
        </form>
    `;

    document.getElementById('post-form').addEventListener('submit', handlePostSubmit);
}

function handlePostSubmit(e) {
    e.preventDefault();
    const formData = new FormData(e.target);

    const newItem = {
        id: Date.now(),
        type: formData.get('type'),
        title: formData.get('title'),
        description: formData.get('description'),
        location: formData.get('location'),
        date: new Date().toISOString().split('T')[0],
        category: 'Outros',
        likes: 0,
        comments: []
    };

    store.items.unshift(newItem); // Add to top
    saveData();

    document.getElementById('modal').classList.add('hidden');

    // Refresh view if on feed
    if (store.view === 'feed') {
        const mainContent = document.getElementById('main-content');
        renderFeed(mainContent);
    }
}

// Helpers
function formatDate(dateString) {
    if (!dateString) return '';
    const options = { day: '2-digit', month: '2-digit' };
    return new Date(dateString).toLocaleDateString('pt-BR', options);
}

function toggleLike(id) {
    const item = store.items.find(i => i.id === id);
    if (item) {
        item.likes++;
        saveData();
        // Re-render to show update (could be optimized)
        if (store.view === 'feed') {
            renderFeed(document.getElementById('main-content'));
        }
    }
}

function toggleComments(id) {
    const section = document.getElementById(`comments-${id}`);
    section.classList.toggle('active');
}

function handleCommentSubmit(e, itemId) {
    e.preventDefault();
    const input = e.target.querySelector('input');
    const text = input.value;

    if (!text.trim()) return;

    const item = store.items.find(i => i.id === itemId);
    if (item) {
        if (!item.comments) item.comments = [];

        item.comments.push({
            id: Date.now(),
            author: 'Anônimo', // For now
            text: text,
            date: new Date().toISOString().split('T')[0]
        });

        saveData();

        // Re-render to show new comment
        if (store.view === 'feed') {
            renderFeed(document.getElementById('main-content'));
            // Keep the comment section open
            setTimeout(() => {
                const section = document.getElementById(`comments-${itemId}`);
                if (section) section.classList.add('active');
            }, 50);
        }
    }
}
