const searchInput = document.getElementById('storeSearch');
const searchBtn = document.getElementById('search');;
const categoryButtons = document.querySelectorAll('.cat-btn');
const cards = document.querySelectorAll('.store-card');
const emptyState = document.getElementById('emptyState');
let activeCategory = 'all';

function filterStore() {
    const query = searchInput.value.trim().toLowerCase();
    let visibleCount = 0;
    cards.forEach(card => {
        const category = card.dataset.category;
        const searchableText = `${card.innerText} ${card.dataset.tags || ''}`.toLowerCase();
        const matchesCategory = activeCategory === 'all' || category === activeCategory;
        const matchesQuery = !query || searchableText.includes(query);
        const shouldShow = matchesCategory && matchesQuery;
        card.hidden = !shouldShow;
        if (shouldShow) visibleCount++;
    });
    emptyState.hidden = visibleCount > 0;
}

categoryButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        categoryButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        activeCategory = btn.dataset.category;
        filterStore();
    });
});
searchInput.addEventListener('input', filterStore);
searchBtn.addEventListener('click', filterStore);