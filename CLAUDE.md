# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

This is a static website for visual artist Lili Fiallo (Liliana Fiallo), featuring a series-based gallery system for showcasing paintings and digital art videos. The site is built with vanilla HTML, CSS, and JavaScript with no build process required.

## Architecture

### Series-Based Gallery System
The gallery organizes artwork into thematic series, each with its own color scheme and description. The core architecture separates data from presentation:

- **Data Layer**: JSON files in `/data/` directory define series, paintings, videos, and news
- **Series Structure**: Each artwork belongs to a series (`seriesId`) with ordering (`seriesOrder`) 
- **Gallery Controller**: `js/gallery-series.js` handles loading, filtering, and rendering of series-based content
- **Modal System**: Unified modal for viewing full-size images and videos with series context

### Key Components

**SeriesGallery Class** (`js/gallery-series.js`):
- Loads and correlates data from multiple JSON sources
- Renders series navigation filters  
- Groups and displays artworks by series with proper ordering
- Handles modal interactions for detailed viewing

**Data Structure**:
- `data/series.json`: Series metadata (title, description, color theme, years)
- `data/paintings.json`: Painting entries with series relationships
- `data/videos.json`: Video entries with series relationships  
- `data/news.json`: News/updates content

## Content Management

### Adding New Series
1. Add entry to `data/series.json` with unique `id`, title (bilingual), description, color theme
2. Add artworks to `paintings.json` and/or `videos.json` with matching `seriesId`
3. Series automatically appear in navigation and gallery

### Adding Artwork to Existing Series
Paintings require `seriesId`, `seriesOrder`, and both thumbnail + full-size images:
```json
{
  "seriesId": 1,
  "seriesOrder": 3,
  "image": "assets/images/artwork_large.jpg",
  "thumbnail": "assets/images/artwork_thumb.jpg"
}
```

Videos require `seriesId`, `seriesOrder`, video file, and poster image:
```json
{
  "seriesId": 1, 
  "seriesOrder": 4,
  "video": "assets/videos/video.mp4",
  "poster": "assets/images/video_poster.jpg"
}
```

### Image Processing
Use ImageMagick for consistent image sizing:
- Thumbnails: `convert source.jpg -resize 300x225^ -gravity center -extent 300x225 thumb.jpg`
- Large versions: `convert source.jpg -resize 800x600^ -gravity center -extent 800x600 large.jpg`

### Video Optimization  
Process videos for web delivery:
- Compress: `ffmpeg -i input.mov -c:v libx264 -crf 28 -preset medium -c:a aac -movflags +faststart output.mp4`
- Extract poster: `ffmpeg -i video.mp4 -vframes 1 -q:v 2 poster.jpg`

## Development

### Local Development
Serve with Python HTTP server: `python3 -m http.server 8000`
Access at `http://localhost:8000`

### File Organization
- Static HTML files in root directory
- All styles in single `css/style.css` file
- JavaScript modules in `js/` directory  
- Assets organized by type in `assets/images/` and `assets/videos/`
- Data files as JSON in `data/` directory

### Series Color Theming
Each series has a CSS custom property `--series-color` used throughout the interface:
- Series filter buttons
- Section headers and dividers  
- Modal series badges
- Navigation highlights

The gallery automatically applies these colors when rendering series content.

## Artist Information

The website showcases work by Lili Fiallo (Liliana Fiallo), an Argentine visual artist born in Esquel, Chubut province (1975). She studied at Universidad Nacional de Cuyo in Mendoza and has exhibited in various Argentine art institutions. Her work explores themes of identity, social conformity, and Latin American cultural narratives.
- translate all the text and descpritions to english