class News {
  constructor() {
    this.init();
  }

  async init() {
    await this.loadNews();
  }

  async loadNews() {
    try {
      const response = await fetch('data/news.json');
      const newsItems = await response.json();
      
      newsItems.sort((a, b) => new Date(b.date) - new Date(a.date));
      
      this.renderNews(newsItems);
    } catch (error) {
      console.error('Error loading news:', error);
    }
  }

  renderNews(newsItems) {
    const newsList = document.querySelector('.news-list');
    if (!newsList) return;

    newsList.innerHTML = '';

    newsItems.forEach(item => {
      const newsElement = document.createElement('article');
      newsElement.className = 'news-item';

      const date = new Date(item.date);
      const formattedDate = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });

      newsElement.innerHTML = `
        <div class="news-date">${formattedDate}</div>
        <h2 class="news-title">${item.title}</h2>
        <div class="news-content">${item.content}</div>
      `;

      newsList.appendChild(newsElement);
    });
  }
}

document.addEventListener('DOMContentLoaded', () => {
  if (document.querySelector('.news-list')) {
    new News();
  }
});