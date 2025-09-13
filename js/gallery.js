class Gallery {
  constructor() {
    this.modal = null;
    this.currentItems = [];
    this.init();
  }

  async init() {
    this.createModal();
    await this.loadContent();
    this.bindEvents();
  }

  createModal() {
    this.modal = document.createElement('div');
    this.modal.className = 'modal';
    this.modal.innerHTML = `
      <div class="modal-content">
        <button class="close">&times;</button>
        <div class="modal-media"></div>
        <div class="modal-info"></div>
      </div>
    `;
    document.body.appendChild(this.modal);
  }

  async loadContent() {
    try {
      const [paintingsResponse, videosResponse] = await Promise.all([
        fetch('data/paintings.json'),
        fetch('data/videos.json')
      ]);

      const paintings = await paintingsResponse.json();
      const videos = await videosResponse.json();
      
      this.currentItems = [...paintings, ...videos];
      this.renderGallery();
    } catch (error) {
      console.error('Error loading gallery content:', error);
    }
  }

  renderGallery() {
    const galleryGrid = document.querySelector('.gallery-grid');
    if (!galleryGrid) return;

    galleryGrid.innerHTML = '';

    this.currentItems.forEach(item => {
      const artworkElement = document.createElement('div');
      artworkElement.className = 'artwork-item';
      artworkElement.dataset.id = item.id;

      let mediaElement;
      if (item.video) {
        mediaElement = `
          <video poster="${item.poster}" muted>
            <source src="${item.video}" type="video/mp4">
          </video>
        `;
      } else {
        mediaElement = `<img src="${item.thumbnail || item.image}" alt="${item.title}">`;
      }

      artworkElement.innerHTML = `
        ${mediaElement}
        <div class="artwork-info">
          <h3>${item.title}</h3>
          <p>${item.year}${item.medium ? ` • ${item.medium}` : ''}${item.dimensions ? ` • ${item.dimensions}` : ''}</p>
        </div>
      `;

      galleryGrid.appendChild(artworkElement);
    });
  }

  bindEvents() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.artwork-item')) {
        const artworkItem = e.target.closest('.artwork-item');
        const itemId = parseInt(artworkItem.dataset.id);
        this.openModal(itemId);
      }

      if (e.target.classList.contains('close') || e.target.classList.contains('modal')) {
        this.closeModal();
      }
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        this.closeModal();
      }
    });
  }

  openModal(itemId) {
    const item = this.currentItems.find(i => i.id === itemId);
    if (!item) return;

    const modalMedia = this.modal.querySelector('.modal-media');
    const modalInfo = this.modal.querySelector('.modal-info');

    if (item.video) {
      modalMedia.innerHTML = `
        <video controls autoplay>
          <source src="${item.video}" type="video/mp4">
        </video>
      `;
    } else {
      modalMedia.innerHTML = `<img src="${item.image}" alt="${item.title}">`;
    }

    modalInfo.innerHTML = `
      <h3>${item.title}</h3>
      <p>${item.year}${item.medium ? ` • ${item.medium}` : ''}${item.dimensions ? ` • ${item.dimensions}` : ''}</p>
      ${item.description ? `<p>${item.description}</p>` : ''}
    `;

    this.modal.style.display = 'block';
    document.body.style.overflow = 'hidden';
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
    new Gallery();
  }
});