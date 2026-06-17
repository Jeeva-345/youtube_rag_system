import sys
sys.path.insert(0, 'D:\\youtube_rag\\python-service')
from core.downloader import extract_video_id, download_audio

video_id = extract_video_id('https://www.youtube.com/watch?v=0GX8LFlp3m0')
print(f'ID: {video_id}')
result = download_audio('https://www.youtube.com/watch?v=0GX8LFlp3m0')
print(f'Title: {result["title"]}, Duration: {result["duration"]}')
