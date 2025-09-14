class SeriesGallery {
  constructor() {
    this.modal = null;
    this.paintings = [];
    this.videos = [];
    this.series = [];
    this.currentFilter = 'all';
    this.init();
  }

  async init() {
    this.createModal();
    await this.loadContent();
    this.bindEvents();
    this.renderSeriesNavigation();
    this.renderGallery();
  }

  createModal() {
    this.modal = document.createElement('div');
    this.modal.className = 'modal';
    this.modal.innerHTML = `
      <div class="modal-content">
        <button class="close">&times;</button>
        <div class="modal-media"></div>
        <div class="modal-info"></div>
        <div class="modal-series-info"></div>
      </div>
    `;
    document.body.appendChild(this.modal);
  }

  async loadContent() {
    try {
      const [paintingsResponse, videosResponse, seriesResponse] = await Promise.all([
        fetch('data/paintings.json'),
        fetch('data/videos.json'),
        fetch('data/series.json')
      ]);

      this.paintings = await paintingsResponse.json();
      this.videos = await videosResponse.json();
      this.series = await seriesResponse.json();
      
      // Add series information to paintings and videos
      this.paintings = this.paintings.map(painting => {
        const series = this.series.find(s => s.id === painting.seriesId);
        return { ...painting, series };
      });

      this.videos = this.videos.map(video => {
        const series = this.series.find(s => s.id === video.seriesId);
        return { ...video, series };
      });

    } catch (error) {
      console.error('Error loading gallery content:', error);
    }
  }

  renderSeriesNavigation() {
    const galleryContainer = document.querySelector('.gallery') || document.querySelector('main .container');
    if (!galleryContainer) return;

    // Create series navigation
    const seriesNav = document.createElement('div');
    seriesNav.className = 'series-navigation';
    
    const navHTML = `
      <div class="series-filters">
        <button class="series-filter active" data-filter="all">All Works</button>
        ${this.series.map(series => 
          `<button class="series-filter" data-filter="${series.id}" style="--series-color: ${series.color}">
            ${series.title}
          </button>`
        ).join('')}
      </div>
    `;
    
    seriesNav.innerHTML = navHTML;
    
    // Insert before gallery grid
    const galleryGrid = document.querySelector('.gallery-grid');
    if (galleryGrid) {
      galleryGrid.parentNode.insertBefore(seriesNav, galleryGrid);
    }
  }

  renderGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');
    if (!galleryGrid) return;

    galleryGrid.innerHTML = '';

    // Filter items based on current filter
    let filteredPaintings = this.paintings;
    let filteredVideos = this.videos;

    if (this.currentFilter !== 'all') {
      filteredPaintings = this.paintings.filter(p => p.seriesId === parseInt(this.currentFilter));
      filteredVideos = this.videos.filter(v => v.seriesId === parseInt(this.currentFilter));
    }

    const allItems = [...filteredPaintings, ...filteredVideos];
    
    if (this.currentFilter !== 'all') {
      // Group by series and render series sections
      this.renderSeriesSections(galleryGrid, filteredPaintings, filteredVideos);
    } else {
      // Render all items grouped by series
      this.renderAllSeriesSections(galleryGrid);
    }
  }

  renderAllSeriesSections(container) {
    // Group both paintings and videos by series
    const seriesGroups = {};
    
    // Add paintings to series groups
    this.paintings.forEach(painting => {
      const seriesId = painting.seriesId || 'other';
      if (!seriesGroups[seriesId]) {
        seriesGroups[seriesId] = [];
      }
      seriesGroups[seriesId].push(painting);
    });

    // Add videos to series groups
    this.videos.forEach(video => {
      const seriesId = video.seriesId || 'other';
      if (!seriesGroups[seriesId]) {
        seriesGroups[seriesId] = [];
      }
      seriesGroups[seriesId].push(video);
    });

    // Render each series section with only the first item (representative)
    Object.keys(seriesGroups).forEach(seriesId => {
      const items = seriesGroups[seriesId];
      const series = this.series.find(s => s.id === parseInt(seriesId));
      
      if (series) {
        // Sort items by seriesOrder and show only the first one
        const sortedItems = items.sort((a, b) => (a.seriesOrder || 0) - (b.seriesOrder || 0));
        const representativeItem = [sortedItems[0]]; // Show only first item
        this.renderSeriesSection(container, series, representativeItem);
      }
    });
  }

  renderSeriesSection(container, series, paintings) {
    const seriesSection = document.createElement('div');
    seriesSection.className = 'series-section';
    seriesSection.style.setProperty('--series-color', series.color);
    
    const seriesHeader = document.createElement('div');
    seriesHeader.className = 'series-header';
    seriesHeader.innerHTML = `
      <h2 class="series-title">${series.title}</h2>
      <p class="series-description">${series.description}</p>
      <p class="series-year">${series.year}</p>
    `;
    
    const seriesGrid = document.createElement('div');
    seriesGrid.className = 'series-grid';
    
    // Sort all items (paintings and videos) by seriesOrder
    const sortedItems = paintings.sort((a, b) => (a.seriesOrder || 0) - (b.seriesOrder || 0));
    
    sortedItems.forEach(item => {
      const artworkElement = this.createArtworkElement(item);
      seriesGrid.appendChild(artworkElement);
    });

    seriesSection.appendChild(seriesHeader);
    seriesSection.appendChild(seriesGrid);
    container.appendChild(seriesSection);
  }


  renderSeriesSections(container, paintings, videos) {
    const series = this.series.find(s => s.id === parseInt(this.currentFilter));
    const allItems = [...paintings, ...videos];
    if (series && allItems.length > 0) {
      this.renderSeriesSection(container, series, allItems);
    }
  }

  createArtworkElement(item) {
    const artworkElement = document.createElement('div');
    artworkElement.className = 'artwork-item';
    artworkElement.dataset.id = item.id;
    artworkElement.dataset.type = item.video ? 'video' : 'painting';

    let mediaElement;
    let videoIndicators = '';
    
    if (item.video) {
      mediaElement = `
        <video poster="${item.poster}" muted>
          <source src="${item.video}" type="video/mp4">
        </video>
      `;
      
      videoIndicators = `
        <div class="video-indicators">
          <div class="play-button">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="white">
              <path d="M8 5v14l11-7z"/>
            </svg>
          </div>
          <div class="duration-badge">${item.duration || ''}</div>
        </div>
      `;
    } else {
      mediaElement = `<img src="${item.thumbnail || item.image}" alt="${item.title}">`;
    }

    artworkElement.innerHTML = `
      <div class="media-container">
        ${mediaElement}
        ${videoIndicators}
      </div>
      <div class="artwork-info">
        <h3>${item.title}</h3>
        <p>${item.year}${item.medium ? ` • ${item.medium}` : ''}${item.dimensions ? ` • ${item.dimensions}` : ''}</p>
      </div>
    `;

    return artworkElement;
  }

  bindEvents() {
    // Series filter events
    document.addEventListener('click', (e) => {
      if (e.target.classList.contains('series-filter')) {
        // Update active filter
        document.querySelectorAll('.series-filter').forEach(btn => btn.classList.remove('active'));
        e.target.classList.add('active');
        
        // Update current filter and re-render
        this.currentFilter = e.target.dataset.filter;
        this.renderGallery();
      }

      // Artwork click events
      if (e.target.closest('.artwork-item')) {
        const artworkItem = e.target.closest('.artwork-item');
        const itemId = parseInt(artworkItem.dataset.id);
        const itemType = artworkItem.dataset.type;
        this.openModal(itemId, itemType);
      }

      // Modal close events
      if (e.target.classList.contains('close') || e.target.classList.contains('modal')) {
        this.closeModal();
      }
    });

    // Keyboard events
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
      }
    });
  }

  openModal(itemId, itemType) {
    let item;
    if (itemType === 'video') {
      item = this.videos.find(i => i.id === itemId);
    } else {
      item = this.paintings.find(i => i.id === itemId);
    }
    if (!item) return;

    const modalMedia = this.modal.querySelector('.modal-media');
    const modalInfo = this.modal.querySelector('.modal-info');
    const modalSeriesInfo = this.modal.querySelector('.modal-series-info');

    if (item.video) {
      if (this.isYouTubeUrl(item.video)) {
        const videoId = this.extractYouTubeId(item.video);
        modalMedia.innerHTML = `
          <iframe 
            src="https://www.youtube.com/embed/${videoId}?autoplay=1" 
            frameborder="0" 
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
            allowfullscreen>
          </iframe>
        `;
      } else {
        modalMedia.innerHTML = `
          <video controls autoplay>
            <source src="${item.video}" type="video/mp4">
          </video>
        `;
      }
    } else {
      modalMedia.innerHTML = `<img src="${item.image}" alt="${item.title}">`;
    }

    modalInfo.innerHTML = `
      <h3>${item.title}</h3>
      <p>${item.year}${item.medium ? ` • ${item.medium}` : ''}${item.dimensions ? ` • ${item.dimensions}` : ''}</p>
      ${item.description ? `<p>${item.description}</p>` : ''}
    `;

    // Add series information if available
    if (item.series) {
      modalSeriesInfo.innerHTML = `
        <div class="series-badge" style="--series-color: ${item.series.color}">
          <strong>Series:</strong> ${item.series.title} (${item.series.year})
        </div>
        <p class="series-description">${item.series.description}</p>
      `;
    } else {
      modalSeriesInfo.innerHTML = '';
    }

    this.modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
  }

  isYouTubeUrl(url) {
    return url.includes('youtube.com') || url.includes('youtu.be');
  }

  extractYouTubeId(url) {
    const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
    const match = url.match(regExp);
    return (match && match[2].length === 11) ? match[2] : null;
  }

  closeModal() {
    this.modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    
    const video = this.modal.querySelector('video');
    if (video) {
      video.pause();
    }
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.gallery-grid')) {
    new SeriesGallery();
  }
});