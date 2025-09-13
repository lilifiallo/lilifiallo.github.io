# Artist Website

A minimal, static website for a visual artist showcasing paintings and digital art videos.

## Features

- **Gallery**: Responsive grid layout for paintings and videos with modal lightbox
- **Homepage**: Featured works preview
- **About**: Artist biography and statement
- **News**: Updates and announcements
- **Contact**: Contact information and social links

## Adding New Content

### Adding Paintings

Edit `data/paintings.json` and add a new entry:

```json
{
  "id": 3,
  "title": "New Painting Title",
  "year": "2024",
  "medium": "Oil on canvas",
  "dimensions": "100 x 80 cm",
  "image": "assets/images/painting3.jpg",
  "thumbnail": "assets/images/painting3_thumb.jpg",
  "description": "Brief description of the artwork"
}
```

Then add your image files to:
- `assets/images/painting3.jpg` (full size)
- `assets/images/painting3_thumb.jpg` (thumbnail)

### Adding Videos

Edit `data/videos.json` and add a new entry:

```json
{
  "id": 3,
  "title": "New Video Title",
  "year": "2024",
  "duration": "4:20",
  "video": "assets/videos/video3.mp4",
  "poster": "assets/images/video3_poster.jpg",
  "description": "Brief description of the video artwork"
}
```

Then add your files to:
- `assets/videos/video3.mp4` (video file)
- `assets/images/video3_poster.jpg` (poster/thumbnail)

### Adding News

Edit `data/news.json` and add a new entry at the beginning of the array:

```json
{
  "id": 3,
  "date": "2024-10-01",
  "title": "News Title",
  "content": "Your news content here. Can include HTML for links: <a href='#'>link</a>",
  "featured": false
}
```

### Updating About Page

Edit `about.html` directly to update your biography and artist statement.

### Updating Contact Information

Edit `contact.html` to update your contact details, studio address, and social media links.

## File Structure

```
/
├── index.html          # Homepage
├── gallery.html        # Full gallery
├── about.html          # Artist biography
├── news.html           # News section
├── contact.html        # Contact information
├── css/
│   └── style.css       # All styles
├── js/
│   ├── gallery.js      # Gallery functionality
│   └── news.js         # News loading
├── data/
│   ├── paintings.json  # Painting data
│   ├── videos.json     # Video data
│   └── news.json       # News data
└── assets/
    ├── images/         # Image files
    └── videos/         # Video files
```

## Customization

### Changing Colors
Edit `css/style.css` - main colors are defined at the top of the file.

### Changing Fonts
The site uses Inter font from Google Fonts. To change, update the font link in all HTML files and the font-family in CSS.

### Artist Name
Replace "Artist Name" in all HTML files with the actual artist name.

## Hosting

This is a static website that can be hosted on:
- **Netlify** (recommended - drag & drop the folder)
- **GitHub Pages**
- **Vercel**
- Any web server

## Browser Support

Works in all modern browsers (Chrome, Firefox, Safari, Edge).

## Tips

- Keep image file sizes reasonable (under 2MB for web)
- Use consistent aspect ratios for thumbnails
- Test the site on mobile devices
- Back up your data files before making changes