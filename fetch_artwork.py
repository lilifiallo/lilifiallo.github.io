#!/usr/bin/env python3
import requests
from bs4 import BeautifulSoup
import os
import json
from urllib.parse import urljoin, urlparse
import time

def download_image(url, filename):
    """Download an image from URL to filename"""
    try:
        headers = {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
        response = requests.get(url, headers=headers, timeout=10)
        response.raise_for_status()
        
        with open(filename, 'wb') as f:
            f.write(response.content)
        print(f"Downloaded: {filename}")
        return True
    except Exception as e:
        print(f"Error downloading {url}: {e}")
        return False

def scrape_artelista_fiallo():
    """Scrape Lili Fiallo's artwork from Artelista"""
    url = "https://www.artelista.com/autor/5369365195346972-fiallo.html"
    headers = {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
    }
    
    try:
        response = requests.get(url, headers=headers, timeout=15)
        response.raise_for_status()
        soup = BeautifulSoup(response.content, 'html.parser')
        
        # Look for artwork images
        artwork_images = []
        
        # Common image selectors for art websites
        img_selectors = [
            'img[src*="obra"]',  # Spanish for artwork
            'img[src*="painting"]',
            'img[src*="art"]',
            '.artwork img',
            '.obra img',
            '.painting img',
            'img[alt*="Fiallo"]',
            'img[alt*="Mundo"]',
            'img[alt*="corbata"]'
        ]
        
        for selector in img_selectors:
            images = soup.select(selector)
            for img in images:
                src = img.get('src') or img.get('data-src')
                if src:
                    full_url = urljoin(url, src)
                    alt_text = img.get('alt', '')
                    artwork_images.append({
                        'url': full_url,
                        'alt': alt_text,
                        'filename': os.path.basename(urlparse(src).path)
                    })
        
        return artwork_images
        
    except Exception as e:
        print(f"Error scraping Artelista: {e}")
        return []

def search_google_images():
    """Search for Lili Fiallo artwork images using alternative methods"""
    # Alternative sources to try
    sources = [
        "https://www.google.com/search?q=Liliana+Fiallo+pinturas+Argentina+arte&tbm=isch",
        "https://www.google.com/search?q=%22Mundo+Corbata%22+Liliana+Fiallo+pintura&tbm=isch",
        "https://www.google.com/search?q=%22Los+Reyes+del+Mambo%22+Liliana+Fiallo&tbm=isch"
    ]
    
    print("Note: Google Images requires manual search due to anti-bot measures")
    print("Alternative approach: Try searching these URLs manually:")
    for source in sources:
        print(f"- {source}")
    
    return []

def try_direct_urls():
    """Try some direct URLs that might contain artwork"""
    potential_urls = [
        # Add any direct image URLs found during research
        "https://www.artelista.com/images/obras/",  # Base path, would need specific filenames
    ]
    
    found_images = []
    for base_url in potential_urls:
        # This would need specific image filenames
        pass
    
    return found_images

def main():
    """Main function to fetch Lili Fiallo's artwork"""
    print("Fetching Lili Fiallo artwork images...")
    
    # Create assets directory if it doesn't exist
    os.makedirs('assets/images', exist_ok=True)
    
    # Try different methods
    images = []
    
    print("\n1. Trying Artelista website...")
    artelista_images = scrape_artelista_fiallo()
    images.extend(artelista_images)
    
    print(f"\nFound {len(images)} potential images")
    
    # Download images
    downloaded = 0
    for i, img_info in enumerate(images[:4]):  # Limit to 4 images
        filename = f"assets/images/painting{i+1}_real.jpg"
        if download_image(img_info['url'], filename):
            downloaded += 1
            print(f"Image {i+1}: {img_info.get('alt', 'No description')}")
        time.sleep(1)  # Be respectful with requests
    
    print(f"\nDownloaded {downloaded} images")
    
    if downloaded == 0:
        print("\nNo images were successfully downloaded.")
        print("This could be due to:")
        print("- Website anti-scraping measures")
        print("- Images being behind login/paywall")
        print("- Changed website structure")
        print("- Network connectivity issues")
        
        print("\nManual approach recommended:")
        print("1. Visit: https://www.artelista.com/autor/5369365195346972-fiallo.html")
        print("2. Right-click on artwork images and save as:")
        print("   - assets/images/painting1.jpg")
        print("   - assets/images/painting2.jpg") 
        print("   - assets/images/painting3.jpg")
        print("   - assets/images/painting4.jpg")

if __name__ == "__main__":
    main()