import {
  fetchTrending,
  fetchPopular,
  fetchComingSoon,
  searchMovies,
  fetchMovieDetail,
} from './config.js';

const escapeHtml = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[char]);

function injectStyles() {
  if (document.getElementById('app-styles')) return;
  const style = document.createElement('style');
  style.id = 'app-styles';
  style.textContent = `
    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #100d22;
      color: #ffffff;
      min-height: 100vh;
    }

    #app {
      display: flex;
      flex-direction: column;
      min-height: 100vh;
    }

    #navbar {
      display: flex;
      align-items: center;
      justify-content: space-between;
      padding: 16px 32px;
      background-color: #161131;
      border-bottom: 1px solid rgba(255, 255, 255, 0.08);
    }

    .nav-brand {
      font-size: 18px;
      font-weight: 700;
      letter-spacing: 0.4px;
      color: #ffffff;
    }

    .nav-links {
      display: flex;
      gap: 12px;
    }

    .nav-btn {
      background: transparent;
      border: 1px solid transparent;
      color: rgba(255, 255, 255, 0.65);
      padding: 8px 16px;
      border-radius: 999px;
      font-size: 14px;
      font-weight: 500;
      cursor: pointer;
      transition: background-color 0.2s, color 0.2s;
    }

    .nav-btn:hover {
      color: #ffffff;
      background-color: rgba(255, 255, 255, 0.08);
    }

    .nav-btn.active {
      color: #ffffff;
      background-color: rgba(255, 255, 255, 0.14);
    }

    #search-container {
      padding: 20px 32px 0;
      display: flex;
      justify-content: center;
    }

    .search-box {
      display: flex;
      width: 100%;
      max-width: 520px;
      gap: 8px;
    }

    .search-input {
      flex: 1;
      padding: 12px 18px;
      border-radius: 999px;
      border: 1px solid rgba(255, 255, 255, 0.12);
      background-color: rgba(255, 255, 255, 0.06);
      color: #ffffff;
      font-size: 14px;
      outline: none;
    }

    .search-input::placeholder {
      color: rgba(255, 255, 255, 0.45);
    }

    .search-input:focus {
      border-color: rgba(255, 255, 255, 0.35);
      background-color: rgba(255, 255, 255, 0.1);
    }

    #main-content {
      flex: 1;
      padding: 28px 32px 48px;
      max-width: 1280px;
      width: 100%;
      margin: 0 auto;
    }

    .section-block {
      margin-bottom: 36px;
    }

    .section-title {
      font-size: 20px;
      font-weight: 600;
      margin-bottom: 16px;
      color: #ffffff;
    }

    .movie-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
      gap: 20px;
    }

    .movie-card {
      background-color: rgba(255, 255, 255, 0.04);
      border-radius: 12px;
      overflow: hidden;
      cursor: pointer;
      transition: transform 0.2s, background-color 0.2s;
    }

    .movie-card:hover {
      transform: translateY(-4px);
      background-color: rgba(255, 255, 255, 0.09);
    }

    .movie-poster {
      width: 100%;
      aspect-ratio: 2 / 3;
      object-fit: cover;
      display: block;
      background-color: rgba(255, 255, 255, 0.06);
    }

    .movie-poster-fallback {
      width: 100%;
      aspect-ratio: 2 / 3;
      display: flex;
      align-items: center;
      justify-content: center;
      background-color: rgba(255, 255, 255, 0.08);
      color: rgba(255, 255, 255, 0.5);
      font-size: 12px;
    }

    .movie-info {
      padding: 10px 12px;
    }

    .movie-title {
      font-size: 14px;
      font-weight: 600;
      color: #ffffff;
      white-space: nowrap;
      overflow: hidden;
      text-overflow: ellipsis;
    }

    .movie-meta {
      margin-top: 4px;
      display: flex;
      justify-content: space-between;
      font-size: 12px;
      color: rgba(255, 255, 255, 0.6);
    }

    .status-text {
      font-size: 14px;
      color: rgba(255, 255, 255, 0.6);
    }

    .hidden {
      display: none !important;
    }

    #movie-detail {
      position: fixed;
      inset: 0;
      background-color: rgba(8, 6, 18, 0.8);
      display: none;
      align-items: center;
      justify-content: center;
      padding: 20px;
      z-index: 100;
    }

    #movie-detail.open {
      display: flex;
    }

    .detail-modal {
      background-color: #191338;
      border: 1px solid rgba(255, 255, 255, 0.12);
      border-radius: 16px;
      max-width: 720px;
      width: 100%;
      max-height: 90vh;
      overflow-y: auto;
      position: relative;
    }

    .detail-close {
      position: absolute;
      top: 14px;
      right: 14px;
      width: 32px;
      height: 32px;
      border-radius: 50%;
      border: none;
      background-color: rgba(0, 0, 0, 0.6);
      color: #ffffff;
      font-size: 18px;
      cursor: pointer;
    }

    .detail-backdrop {
      width: 100%;
      height: 240px;
      object-fit: cover;
      display: block;
      background-color: rgba(255, 255, 255, 0.05);
    }

    .detail-body {
      padding: 24px;
      display: flex;
      gap: 20px;
    }

    .detail-poster {
      width: 140px;
      border-radius: 10px;
      object-fit: cover;
      flex-shrink: 0;
    }

    .detail-title {
      font-size: 22px;
      font-weight: 700;
      margin-bottom: 8px;
    }

    .detail-stats {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      font-size: 13px;
      color: rgba(255, 255, 255, 0.7);
      margin-bottom: 12px;
    }

    .detail-genres {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin-bottom: 14px;
    }

    .detail-genre {
      font-size: 12px;
      padding: 4px 10px;
      border-radius: 999px;
      background-color: rgba(255, 255, 255, 0.1);
      color: rgba(255, 255, 255, 0.85);
    }

    .detail-overview {
      font-size: 14px;
      line-height: 1.6;
      color: rgba(255, 255, 255, 0.85);
    }

    @media (max-width: 640px) {
      #navbar,
      #search-container,
      #main-content {
        padding-left: 16px;
        padding-right: 16px;
      }

      .detail-body {
        flex-direction: column;
      }

      .detail-poster {
        width: 120px;
      }
    }
  `;
  document.head.appendChild(style);
}

function renderMovieSection(container, title, movies, onSelectMovie) {
  if (!container) return;
  container.className = 'section-block';

  const cardsHtml = movies.length
    ? movies
        .map((movie) => {
          const safeTitle = escapeHtml(movie.title);
          const poster = movie.poster
            ? `<img class="movie-poster" src="${escapeHtml(movie.poster)}" alt="${safeTitle}" loading="lazy">`
            : `<div class="movie-poster-fallback">No Image</div>`;
          const year = movie.releaseDate ? movie.releaseDate.slice(0, 4) : 'TBA';
          return `
            <article class="movie-card" data-movie-id="${movie.id}">
              ${poster}
              <div class="movie-info">
                <h3 class="movie-title">${safeTitle}</h3>
                <div class="movie-meta">
                  <span>${escapeHtml(year)}</span>
                  <span>★ ${escapeHtml(movie.rating)}</span>
                </div>
              </div>
            </article>
          `;
        })
        .join('')
    : `<p class="status-text">No movies found.</p>`;

  container.innerHTML = `
    <h2 class="section-title">${escapeHtml(title)}</h2>
    <div class="movie-grid">${cardsHtml}</div>
  `;

  container.querySelectorAll('.movie-card').forEach((card) => {
    card.addEventListener('click', () => {
      const id = card.getAttribute('data-movie-id');
      if (id) onSelectMovie(id);
    });
  });
}

function renderNavbar(navbar, activePage, onNavigate) {
  if (!navbar) return;
  navbar.innerHTML = `
    <div class="nav-brand">Movie Katalog</div>
    <div class="nav-links">
      <button id="nav-home" class="nav-btn ${activePage === 'home' ? 'active' : ''}" type="button">Home</button>
      <button id="nav-katalog" class="nav-btn ${activePage === 'katalog' ? 'active' : ''}" type="button">Movie Katalog</button>
    </div>
  `;

  document.getElementById('nav-home')?.addEventListener('click', () => onNavigate('home'));
  document.getElementById('nav-katalog')?.addEventListener('click', () => onNavigate('katalog'));
}

function renderSearchBar(container, onSearch) {
  if (!container) return;
  container.innerHTML = `
    <div class="search-box">
      <input
        id="search-input"
        class="search-input"
        type="search"
        placeholder="Search movies..."
        aria-label="Search movies"
      />
    </div>
  `;

  const input = document.getElementById('search-input');
  let timer = null;
  input?.addEventListener('input', () => {
    clearTimeout(timer);
    timer = setTimeout(() => {
      onSearch(input.value);
    }, 300);
  });
}

async function openMovieDetail(detailContainer, movieId) {
  if (!detailContainer) return;
  detailContainer.classList.add('open');
  detailContainer.innerHTML = `
    <div class="detail-modal">
      <button class="detail-close" type="button" aria-label="Close">&times;</button>
      <div class="detail-body"><p class="status-text">Loading movie detail...</p></div>
    </div>
  `;

  const close = () => {
    detailContainer.classList.remove('open');
    detailContainer.innerHTML = '';
  };

  detailContainer.querySelector('.detail-close')?.addEventListener('click', close);
  detailContainer.onclick = (e) => {
    if (e.target === detailContainer) close();
  };

  try {
    const movie = await fetchMovieDetail(movieId);
    const title = escapeHtml(movie.title);
    const backdrop = movie.backdrop
      ? `<img class="detail-backdrop" src="${escapeHtml(movie.backdrop)}" alt="${title}">`
      : '';
    const poster = movie.poster
      ? `<img class="detail-poster" src="${escapeHtml(movie.poster)}" alt="${title}">`
      : '';
    const genres = movie.genres
      .map((genre) => `<span class="detail-genre">${escapeHtml(genre)}</span>`)
      .join('');

    detailContainer.innerHTML = `
      <div class="detail-modal">
        <button class="detail-close" type="button" aria-label="Close">&times;</button>
        ${backdrop}
        <div class="detail-body">
          ${poster}
          <div>
            <h2 class="detail-title">${title}</h2>
            <div class="detail-stats">
              <span>★ ${escapeHtml(movie.rating)}</span>
              <span>${escapeHtml(movie.runtime)}</span>
              <span>${escapeHtml(movie.releaseDate)}</span>
            </div>
            <div class="detail-genres">${genres}</div>
            <p class="detail-overview">${escapeHtml(movie.overview)}</p>
          </div>
        </div>
      </div>
    `;

    detailContainer.querySelector('.detail-close')?.addEventListener('click', close);
  } catch {
    detailContainer.innerHTML = `
      <div class="detail-modal">
        <button class="detail-close" type="button" aria-label="Close">&times;</button>
        <div class="detail-body"><p class="status-text">Failed to load movie detail.</p></div>
      </div>
    `;
    detailContainer.querySelector('.detail-close')?.addEventListener('click', close);
  }
}

export default function app() {
  injectStyles();

  const navbar = document.getElementById('navbar');
  const searchContainer = document.getElementById('search-container');
  const searchSection = document.getElementById('search-section');
  const trendingSection = document.getElementById('trending-section');
  const popularSection = document.getElementById('popular-section');
  const comingSoonSection = document.getElementById('coming-soon-section');
  const detailContainer = document.getElementById('movie-detail');

  let activePage = 'home';

  const handleSelectMovie = (id) => openMovieDetail(detailContainer, id);

  const updateView = () => {
    renderNavbar(navbar, activePage, (page) => {
      activePage = page;
      updateView();
    });

    if (activePage === 'home') {
      trendingSection?.classList.remove('hidden');
      popularSection?.classList.add('hidden');
      comingSoonSection?.classList.add('hidden');
    } else {
      trendingSection?.classList.remove('hidden');
      popularSection?.classList.remove('hidden');
      comingSoonSection?.classList.remove('hidden');
    }
  };

  renderSearchBar(searchContainer, async (query) => {
    const trimmed = String(query || '').trim();
    if (!trimmed) {
      if (searchSection) {
        searchSection.innerHTML = '';
        searchSection.classList.add('hidden');
      }
      updateView();
      return;
    }

    searchSection?.classList.remove('hidden');
    trendingSection?.classList.add('hidden');
    popularSection?.classList.add('hidden');
    comingSoonSection?.classList.add('hidden');

    if (searchSection) {
      searchSection.className = 'section-block';
      searchSection.innerHTML = `<h2 class="section-title">Search Results</h2><p class="status-text">Searching...</p>`;
    }

    try {
      const results = await searchMovies(trimmed);
      renderMovieSection(searchSection, `Search Results for "${trimmed}"`, results, handleSelectMovie);
    } catch {
      if (searchSection) {
        searchSection.innerHTML = `<h2 class="section-title">Search Results</h2><p class="status-text">Failed to search movies.</p>`;
      }
    }
  });

  if (searchSection) {
    searchSection.classList.add('hidden');
  }

  updateView();

  const loadSections = async () => {
    if (trendingSection) {
      trendingSection.className = 'section-block';
      trendingSection.innerHTML = `<h2 class="section-title">Trending</h2><p class="status-text">Loading trending movies...</p>`;
    }
    if (popularSection) {
      popularSection.className = 'section-block';
      popularSection.innerHTML = `<h2 class="section-title">Popular</h2><p class="status-text">Loading popular movies...</p>`;
    }
    if (comingSoonSection) {
      comingSoonSection.className = 'section-block';
      comingSoonSection.innerHTML = `<h2 class="section-title">Coming Soon</h2><p class="status-text">Loading coming soon movies...</p>`;
    }

    const [trending, popular, comingSoon] = await Promise.allSettled([
      fetchTrending(),
      fetchPopular(),
      fetchComingSoon(),
    ]);

    if (trending.status === 'fulfilled') {
      renderMovieSection(trendingSection, 'Trending', trending.value, handleSelectMovie);
    } else if (trendingSection) {
      trendingSection.innerHTML = `<h2 class="section-title">Trending</h2><p class="status-text">Failed to load trending movies.</p>`;
    }

    if (popular.status === 'fulfilled') {
      renderMovieSection(popularSection, 'Popular', popular.value, handleSelectMovie);
    } else if (popularSection) {
      popularSection.innerHTML = `<h2 class="section-title">Popular</h2><p class="status-text">Failed to load popular movies.</p>`;
    }

    if (comingSoon.status === 'fulfilled') {
      renderMovieSection(comingSoonSection, 'Coming Soon', comingSoon.value, handleSelectMovie);
    } else if (comingSoonSection) {
      comingSoonSection.innerHTML = `<h2 class="section-title">Coming Soon</h2><p class="status-text">Failed to load coming soon movies.</p>`;
    }
  };

  loadSections();
}
