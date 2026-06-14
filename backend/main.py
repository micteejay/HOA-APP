import os
import sys
import tempfile
import time
import asyncio
from typing import Optional, List
from fastapi import FastAPI, HTTPException, Request, Depends, UploadFile, File, Form, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import RedirectResponse, JSONResponse, HTMLResponse
from pydantic import BaseModel
from dotenv import load_dotenv

# Google Client Library imports
import google.oauth2.credentials
import google_auth_oauthlib.flow
from googleapiclient.discovery import build
from googleapiclient.errors import HttpError
from googleapiclient.http import MediaFileUpload, MediaIoBaseUpload

# Load environment variables
load_dotenv()

PORT = int(os.getenv("PORT", 8000))
YOUTUBE_API_KEY = os.getenv("YOUTUBE_API_KEY", "AIzaSyDRp-PFmAq1NvkeGnifghPdO2OipxLp1yk")
CHANNEL_ID = os.getenv("CHANNEL_ID", "UCfP6uthYyTTHaQwM_EQwzHQ")
CLIENT_SECRETS_FILE = os.getenv("CLIENT_SECRETS_FILE", "client_secret.json")
CREDENTIALS_FILE = "credentials.json"

# Dynamic App configuration wrapper
APP_CONFIG = {
    "CHANNEL_ID": CHANNEL_ID,
    "YOUTUBE_API_KEY": YOUTUBE_API_KEY
}

# OAuth Scopes
SCOPES = [
    "https://www.googleapis.com/auth/youtube",
    "https://www.googleapis.com/auth/youtube.force-ssl",
    "https://www.googleapis.com/auth/youtube.readonly",
    "https://www.googleapis.com/auth/youtube.upload",
    "https://www.googleapis.com/auth/yt-analytics.readonly",
    "https://www.googleapis.com/auth/yt-analytics-monetization.readonly"
]

app = FastAPI(title="YouTube API Gateway Server", version="1.0.0")

# Setup CORS for the React Native / Expo Frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Enable insecure transport for local development oauth
os.environ["OAUTHLIB_INSECURE_TRANSPORT"] = "1"

# --- Credentials & Authentication Helpers ---

def get_stored_credentials() -> Optional[google.oauth2.credentials.Credentials]:
    """Load credentials from local credentials.json if it exists."""
    if os.path.exists(CREDENTIALS_FILE):
        try:
            return google.oauth2.credentials.Credentials.from_authorized_user_file(
                CREDENTIALS_FILE, SCOPES
            )
        except Exception:
            return None
    return None

def save_stored_credentials(credentials: google.oauth2.credentials.Credentials):
    """Save credentials to local credentials.json."""
    with open(CREDENTIALS_FILE, "w") as f:
        f.write(credentials.to_json())

def get_youtube_client(use_oauth: bool = False):
    """
    Constructs the Google YouTube discovery client.
    If use_oauth is True, attempts to use stored OAuth credentials.
    Otherwise, uses the API key (which only works for public read-only requests).
    """
    if use_oauth:
        creds = get_stored_credentials()
        if not creds:
            raise HTTPException(
                status_code=401,
                detail="Authentication required. Please visit /api/youtube/auth/login to authenticate."
            )
        # Refresh credentials if expired and refresh token is available
        if creds.expired and creds.refresh_token:
            from google.auth.transport.requests import Request as GoogleRequest
            creds.refresh(GoogleRequest())
            save_stored_credentials(creds)
        
        return build("youtube", "v3", credentials=creds)
    else:
        return build("youtube", "v3", developerKey=APP_CONFIG["YOUTUBE_API_KEY"])

def get_analytics_client():
    """Constructs the Google YouTube Analytics v2 client using OAuth."""
    creds = get_stored_credentials()
    if not creds:
        raise HTTPException(
            status_code=401,
            detail="Authentication required. Please visit /api/youtube/auth/login to authenticate."
        )
    if creds.expired and creds.refresh_token:
        from google.auth.transport.requests import Request as GoogleRequest
        creds.refresh(GoogleRequest())
        save_stored_credentials(creds)
    
    return build("youtubeAnalytics", "v2", credentials=creds)

# --- 1. Authentication Routes ---

@app.get("/api/youtube/auth/login")
def auth_login(request: Request):
    """Start the Google OAuth 2.0 Auth Grant Flow."""
    if not os.path.exists(CLIENT_SECRETS_FILE):
        raise HTTPException(
            status_code=500,
            detail=f"Missing {CLIENT_SECRETS_FILE} client secret file in backend directory."
        )
    
    flow = google_auth_oauthlib.flow.Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE, scopes=SCOPES
    )
    # Redirect uri should match registered callback
    # We dynamically construct it from host, or fallback
    host = request.headers.get("host", f"localhost:{PORT}")
    scheme = "https" if request.url.scheme == "https" else "http"
    
    # Check if host is a raw non-loopback IP (e.g. 10.x.x.x, 192.168.x.x, 172.x.x.x)
    import re
    is_ip = re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', host)
    is_loopback = host.startswith("127.0.0.1") or host.startswith("localhost")
    
    if is_ip and not is_loopback and scheme == "http":
        flow.redirect_uri = f"http://localhost:{PORT}/api/youtube/auth/callback"
    else:
        flow.redirect_uri = f"{scheme}://{host}/api/youtube/auth/callback"
    
    authorization_url, state = flow.authorization_url(
        access_type="offline",
        include_granted_scopes="true",
        prompt="consent"
    )
    return RedirectResponse(authorization_url)

@app.get("/api/youtube/auth/callback")
def auth_callback(request: Request, code: str, state: str):
    """Callback route that exchanges code for access & refresh tokens."""
    if not os.path.exists(CLIENT_SECRETS_FILE):
        raise HTTPException(status_code=500, detail="Missing client_secret.json")
    
    flow = google_auth_oauthlib.flow.Flow.from_client_secrets_file(
        CLIENT_SECRETS_FILE, scopes=SCOPES, state=state
    )
    host = request.headers.get("host", f"localhost:{PORT}")
    scheme = "https" if request.url.scheme == "https" else "http"
    
    import re
    is_ip = re.match(r'^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}', host)
    is_loopback = host.startswith("127.0.0.1") or host.startswith("localhost")
    
    if is_ip and not is_loopback and scheme == "http":
        flow.redirect_uri = f"http://localhost:{PORT}/api/youtube/auth/callback"
    else:
        flow.redirect_uri = f"{scheme}://{host}/api/youtube/auth/callback"
    
    # Fetch token
    auth_response = str(request.url)
    if is_ip and not is_loopback and scheme == "http":
        auth_response = auth_response.replace(f"http://{host}", f"http://localhost:{PORT}")
        
    flow.fetch_token(authorization_response=auth_response)
    credentials = flow.credentials
    save_stored_credentials(credentials)
    
    return {"status": "success", "message": "Authentication completed successfully. You can close this window."}

@app.get("/api/youtube/auth/status")
def auth_status():
    """Check if backend has active OAuth credentials stored."""
    creds = get_stored_credentials()
    if not creds:
        return {"authenticated": False, "message": "No credentials stored."}
    
    return {
        "authenticated": True,
        "expired": creds.expired,
        "scopes": creds.scopes
    }

# Simple In-Memory Cache to prevent YouTube API Quota/Rate Limit Exhaustion
cache_store = {}
CACHE_TTL_DEFAULT = 300  # Cache duration: 5 minutes (300 seconds)

def get_cached(key: str, check_expiry: bool = True) -> Optional[dict]:
    """Retrieve items from cache if it exists."""
    now = time.time()
    if key in cache_store:
        expiration, data = cache_store[key]
        if not check_expiry or now < expiration:
            return data
    return None

def set_cached(key: str, data: dict, ttl: int = CACHE_TTL_DEFAULT):
    """Save items in cache with an expiration timestamp."""
    cache_store[key] = (time.time() + ttl, data)

async def youtube_cache_updater():
    """Background task that fetches YouTube feeds periodically and caches them."""
    # Give the server a few seconds to boot before the first update cycle
    await asyncio.sleep(3)
    while True:
        channel_id = APP_CONFIG["CHANNEL_ID"]
        print(f"[Cache Updater] Starting background refresh for channel: {channel_id}")
        loop = asyncio.get_running_loop()
        
        # 1. Update Live cache
        try:
            youtube = get_youtube_client(use_oauth=False)
            def fetch_live():
                return youtube.search().list(
                    part="snippet",
                    channelId=channel_id,
                    eventType="live",
                    type="video"
                ).execute()
            response = await loop.run_in_executor(None, fetch_live)
            set_cached(f"live_{channel_id}", response)
            print("[Cache Updater] Live cache refreshed.")
        except Exception as e:
            print(f"[Cache Updater] Error refreshing Live cache: {e}")
            
        await asyncio.sleep(2)
        
        # 2. Update Past cache (max_results=20 is default for frontend)
        try:
            youtube = get_youtube_client(use_oauth=False)
            def fetch_past():
                return youtube.search().list(
                    part="snippet",
                    channelId=channel_id,
                    eventType="completed",
                    type="video",
                    order="date",
                    maxResults=20
                ).execute()
            response = await loop.run_in_executor(None, fetch_past)
            set_cached(f"past_{channel_id}_20", response)
            print("[Cache Updater] Past cache refreshed.")
        except Exception as e:
            print(f"[Cache Updater] Error refreshing Past cache: {e}")
            
        await asyncio.sleep(2)
        
        # 3. Update Upcoming cache (max_results=20 is default for frontend)
        try:
            youtube = get_youtube_client(use_oauth=False)
            def fetch_upcoming():
                return youtube.search().list(
                    part="snippet",
                    channelId=channel_id,
                    eventType="upcoming",
                    type="video",
                    order="date",
                    maxResults=20
                ).execute()
            response = await loop.run_in_executor(None, fetch_upcoming)
            set_cached(f"upcoming_{channel_id}_20", response)
            print("[Cache Updater] Upcoming cache refreshed.")
        except Exception as e:
            print(f"[Cache Updater] Error refreshing Upcoming cache: {e}")
            
        print("[Cache Updater] Refresh cycle complete. Sleeping for 300 seconds.")
        await asyncio.sleep(300)

@app.on_event("startup")
async def startup_event():
    # Start cache updater loop as a background asyncio task
    asyncio.create_task(youtube_cache_updater())

# --- 2. Search & Channel Feed Routes (Read-only, API Key fallback) ---

@app.get("/api/youtube/search")
def youtube_search(q: str = "Google", max_results: int = 25):
    """General YouTube search matching search.py functionality."""
    cache_key = f"search_{q}_{max_results}"
    cached_response = get_cached(cache_key, check_expiry=False)
    if cached_response is not None:
        return cached_response

    try:
        youtube = get_youtube_client(use_oauth=False)
        response = youtube.search().list(
            q=q,
            part="id,snippet",
            maxResults=max_results
        ).execute()
        
        videos = []
        channels = []
        playlists = []
        
        for item in response.get("items", []):
            kind = item["id"].get("kind")
            snippet = item.get("snippet", {})
            title = snippet.get("title")
            desc = snippet.get("description")
            thumb = snippet.get("thumbnails", {}).get("high", {}).get("url")
            
            video_item = {
                "title": title,
                "description": desc,
                "thumbnail": thumb,
                "publishedAt": snippet.get("publishedAt")
            }
            
            if kind == "youtube#video":
                video_item["videoId"] = item["id"]["videoId"]
                videos.append(video_item)
            elif kind == "youtube#channel":
                video_item["channelId"] = item["id"]["channelId"]
                channels.append(video_item)
            elif kind == "youtube#playlist":
                video_item["playlistId"] = item["id"]["playlistId"]
                playlists.append(video_item)
                
        result = {
            "videos": videos,
            "channels": channels,
            "playlists": playlists,
            "raw": response
        }
        set_cached(cache_key, result)
        return result
    except HttpError as e:
        if e.resp.status in (403, 429):
            return {"videos": [], "channels": [], "playlists": [], "raw": {}}
        raise HTTPException(status_code=e.resp.status, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/api/youtube/live")
def get_live_broadcast(channel_id: Optional[str] = None):
    """Get active live video for the channel (replaces useYouTube live query)."""
    if not channel_id:
        channel_id = APP_CONFIG["CHANNEL_ID"]
    cache_key = f"live_{channel_id}"
    # Pass check_expiry=False so that user requests read the cached values directly without hitting Google API
    cached_response = get_cached(cache_key, check_expiry=False)
    if cached_response is not None:
        return cached_response

    try:
        youtube = get_youtube_client(use_oauth=False)
        response = youtube.search().list(
            part="snippet",
            channelId=channel_id,
            eventType="live",
            type="video"
        ).execute()
        set_cached(cache_key, response)
        return response
    except HttpError as e:
        if e.resp.status in (403, 429):
            return {"kind": "youtube#searchListResponse", "etag": "", "items": []}
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.get("/api/youtube/past")
def get_past_broadcasts(channel_id: Optional[str] = None, max_results: int = 20):
    """Get completed live stream recordings for the channel (replaces useYouTube past query)."""
    if not channel_id:
        channel_id = APP_CONFIG["CHANNEL_ID"]
    cache_key = f"past_{channel_id}_{max_results}"
    cached_response = get_cached(cache_key, check_expiry=False)
    if cached_response is not None:
        return cached_response

    try:
        youtube = get_youtube_client(use_oauth=False)
        response = youtube.search().list(
            part="snippet",
            channelId=channel_id,
            eventType="completed",
            type="video",
            order="date",
            maxResults=max_results
        ).execute()
        set_cached(cache_key, response)
        return response
    except HttpError as e:
        if e.resp.status in (403, 429):
            return {"kind": "youtube#searchListResponse", "etag": "", "items": []}
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.get("/api/youtube/upcoming")
def get_upcoming_broadcasts(channel_id: Optional[str] = None, max_results: int = 20):
    """Get upcoming live stream broadcasts for the channel."""
    if not channel_id:
        channel_id = APP_CONFIG["CHANNEL_ID"]
    cache_key = f"upcoming_{channel_id}_{max_results}"
    cached_response = get_cached(cache_key, check_expiry=False)
    if cached_response is not None:
        return cached_response

    try:
        youtube = get_youtube_client(use_oauth=False)
        response = youtube.search().list(
            part="snippet",
            channelId=channel_id,
            eventType="upcoming",
            type="video",
            order="date",
            maxResults=max_results
        ).execute()
        set_cached(cache_key, response)
        return response
    except HttpError as e:
        if e.resp.status in (403, 429):
            return {"kind": "youtube#searchListResponse", "etag": "", "items": []}
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 3. Live Broadcasts & Streams management (OAuth required, list_broadcasts.py & list_streams.py) ---

@app.get("/api/youtube/broadcasts")
def list_broadcasts(status: str = "all"):
    """List authenticated user's broadcasts (all, active, completed, upcoming)."""
    if status not in ("all", "active", "completed", "upcoming"):
        raise HTTPException(status_code=400, detail="Invalid status option.")
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.liveBroadcasts().list(
            broadcastStatus=status,
            part="id,snippet",
            maxResults=50
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

class BroadcastCreateBody(BaseModel):
    title: str
    description: str
    scheduled_start_time: str # ISO string: YYYY-MM-DDTHH:MM:SSZ

@app.post("/api/youtube/broadcasts")
def create_broadcast(body: BroadcastCreateBody):
    """Create a new live broadcast corresponding to create_broadcast.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        # Create broadcast resource
        broadcast_response = youtube.liveBroadcasts().insert(
            part="snippet,status",
            body={
                "snippet": {
                    "title": body.title,
                    "description": body.description,
                    "scheduledStartTime": body.scheduled_start_time
                },
                "status": {
                    "privacyStatus": "private"
                }
            }
        ).execute()
        return broadcast_response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.get("/api/youtube/streams")
def list_streams():
    """List authenticated user's live streams (list_streams.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.liveStreams().list(
            part="id,snippet",
            mine=True,
            maxResults=50
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 4. Subscriptions & Likes (OAuth required, add_subscription.py & like_video.py) ---

@app.post("/api/youtube/subscriptions")
def add_subscription(channel_id: str = Query(..., description="ID of channel to subscribe to")):
    """Subscribe to a YouTube channel corresponding to add_subscription.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.subscriptions().insert(
            part="snippet",
            body={
                "snippet": {
                    "resourceId": {
                        "kind": "youtube#channel",
                        "channelId": channel_id
                    }
                }
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/videos/{video_id}/like")
def like_video(video_id: str):
    """Rate a video as 'like' corresponding to like_video.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        youtube.videos().rate(
            id=video_id,
            rating="like"
        ).execute()
        return {"status": "success", "message": f"Liked video {video_id}"}
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 5. Comments Handling & Threads (OAuth/API Key, comment_handling.py & comment_threads.py) ---

@app.get("/api/youtube/comments")
def list_comments(video_id: str):
    """List comments threads on a video."""
    try:
        youtube = get_youtube_client(use_oauth=False)
        response = youtube.commentThreads().list(
            part="snippet,replies",
            videoId=video_id,
            maxResults=100
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

class CommentCreateBody(BaseModel):
    video_id: str
    text: str

@app.post("/api/youtube/comments")
def create_comment_thread(body: CommentCreateBody):
    """Create comment thread on a video (comment_threads.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.commentThreads().insert(
            part="snippet",
            body={
                "snippet": {
                    "videoId": body.video_id,
                    "topLevelComment": {
                        "snippet": {
                            "textOriginal": body.text
                        }
                    }
                }
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

class ReplyCreateBody(BaseModel):
    parent_id: str
    text: str

@app.post("/api/youtube/comments/reply")
def reply_to_comment(body: ReplyCreateBody):
    """Reply to an existing comment (comment_handling.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.comments().insert(
            part="snippet",
            body={
                "snippet": {
                    "parentId": body.parent_id,
                    "textOriginal": body.text
                }
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 6. Uploads (OAuth required, upload_video.py, upload_thumbnail.py, upload_banner.py, my_uploads.py) ---

@app.post("/api/youtube/videos/upload")
async def upload_video(
    title: str = Form("New Upload"),
    description: str = Form(""),
    category: str = Form("22"), # Default category: People & Blogs
    privacy: str = Form("private"),
    file: UploadFile = File(...)
):
    """Uploads a video to YouTube corresponding to upload_video.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        
        # Write file contents to a temp file
        with tempfile.NamedTemporaryFile(delete=False, suffix=".mp4") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
            
        media = MediaFileUpload(
            tmp_path,
            mimetype="video/*",
            resumable=True
        )
        
        body = {
            "snippet": {
                "title": title,
                "description": description,
                "categoryId": category
            },
            "status": {
                "privacyStatus": privacy
            }
        }
        
        request = youtube.videos().insert(
            part="snippet,status",
            body=body,
            media_body=media
        )
        
        response = None
        while response is None:
            status, response = request.next_chunk()
            
        # Cleanup
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
            
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.post("/api/youtube/videos/{video_id}/thumbnail")
async def upload_thumbnail(video_id: str, file: UploadFile = File(...)):
    """Uploads a custom video thumbnail corresponding to upload_thumbnail.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
            
        media = MediaFileUpload(tmp_path, mimetype="image/jpeg")
        response = youtube.thumbnails().set(
            videoId=video_id,
            media_body=media
        ).execute()
        
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
            
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/videos/banner")
async def upload_banner(file: UploadFile = File(...)):
    """Uploads a channel banner corresponding to upload_banner.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        with tempfile.NamedTemporaryFile(delete=False, suffix=".jpg") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
            
        media = MediaFileUpload(tmp_path, mimetype="image/jpeg")
        response = youtube.channelBanners().insert(
            media_body=media
        ).execute()
        
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
            
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.get("/api/youtube/videos/my_uploads")
def get_my_uploads():
    """Retrieve my uploaded videos corresponding to my_uploads.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        channels_response = youtube.channels().list(
            mine=True,
            part="contentDetails"
        ).execute()
        
        uploads_playlist_id = channels_response["items"][0]["contentDetails"]["relatedPlaylists"]["uploads"]
        
        playlist_items_response = youtube.playlistItems().list(
            playlistId=uploads_playlist_id,
            part="snippet",
            maxResults=50
        ).execute()
        
        return playlist_items_response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 7. Captions management (OAuth required, captions.py) ---

@app.get("/api/youtube/videos/{video_id}/captions")
def list_captions(video_id: str):
    """List captions track for a video (captions.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.captions().list(
            part="snippet",
            videoId=video_id
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/videos/{video_id}/captions")
async def upload_caption(
    video_id: str,
    name: str = Form("English caption"),
    language: str = Form("en"),
    file: UploadFile = File(...)
):
    """Upload a caption track draft for a video."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        with tempfile.NamedTemporaryFile(delete=False, suffix=".srt") as tmp:
            tmp.write(await file.read())
            tmp_path = tmp.name
            
        media = MediaFileUpload(tmp_path, mimetype="*/*")
        
        response = youtube.captions().insert(
            part="snippet",
            body={
                "snippet": {
                    "videoId": video_id,
                    "language": language,
                    "name": name,
                    "isDraft": True
                }
            },
            media_body=media
        ).execute()
        
        if os.path.exists(tmp_path):
            os.remove(tmp_path)
            
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.put("/api/youtube/captions/{caption_id}")
def publish_caption(caption_id: str):
    """Publish a caption track draft by marking isDraft=False."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.captions().update(
            part="snippet",
            body={
                "id": caption_id,
                "snippet": {
                    "isDraft": False
                }
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.delete("/api/youtube/captions/{caption_id}")
def delete_caption(caption_id: str):
    """Delete an existing caption track."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        youtube.captions().delete(id=caption_id).execute()
        return {"status": "success", "message": f"Deleted caption {caption_id}"}
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 8. Playlist & Channel Localizations / Sections (add_channel_section.py, shuffle_channel_sections.py, channel_bulletin.py) ---

@app.post("/api/youtube/channel/sections")
def add_channel_section(title: str = Query(...), playlist_id: str = Query(...)):
    """Add a channel section (add_channel_section.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.channelSections().insert(
            part="snippet,contentDetails",
            body={
                "snippet": {
                    "type": "singlePlaylist",
                    "title": title
                },
                "contentDetails": {
                    "playlists": [playlist_id]
                }
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/playlists/featured")
def add_featured_video(playlist_id: str = Query(...), video_id: str = Query(...)):
    """Add a video to a playlist (add_featured_video.py / playlist_updates.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        response = youtube.playlistItems().insert(
            part="snippet",
            body={
                "snippet": {
                    "playlistId": playlist_id,
                    "resourceId": {
                        "kind": "youtube#video",
                        "videoId": video_id
                    }
                }
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/channel/bulletin")
def post_channel_bulletin(message: str = Form(...), video_id: Optional[str] = Form(None), playlist_id: Optional[str] = Form(None)):
    """Post channel bulletin activity corresponding to channel_bulletin.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        body = {
            "snippet": {
                "description": message
            }
        }
        if video_id:
            body["contentDetails"] = {
                "bulletin": {
                    "resourceId": {
                        "kind": "youtube#video",
                        "videoId": video_id
                    }
                }
            }
        elif playlist_id:
            body["contentDetails"] = {
                "bulletin": {
                    "resourceId": {
                        "kind": "youtube#playlist",
                        "playlistId": playlist_id
                    }
                }
            }
            
        response = youtube.activities().insert(
            part="snippet,contentDetails",
            body=body
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# Localizations
class LocalizationBody(BaseModel):
    language: str
    title: str
    description: str

@app.post("/api/youtube/channel/localizations")
def set_channel_localizations(body: LocalizationBody):
    """Set channel localized title and description corresponding to channel_localizations.py."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        # First retrieve the default language settings
        channel_response = youtube.channels().list(
            part="snippet,localizations",
            mine=True
        ).execute()
        
        channel = channel_response["items"][0]
        snippet = channel["snippet"]
        localizations = channel.get("localizations", {})
        
        localizations[body.language] = {
            "title": body.title,
            "description": body.description
        }
        
        response = youtube.channels().update(
            part="snippet,localizations",
            body={
                "id": channel["id"],
                "snippet": snippet,
                "localizations": localizations
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/playlists/{playlist_id}/localizations")
def set_playlist_localizations(playlist_id: str, body: LocalizationBody):
    """Set playlist localized title and description (playlist_localizations.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        playlist_response = youtube.playlists().list(
            part="snippet,localizations",
            id=playlist_id
        ).execute()
        
        playlist = playlist_response["items"][0]
        snippet = playlist["snippet"]
        localizations = playlist.get("localizations", {})
        
        localizations[body.language] = {
            "title": body.title,
            "description": body.description
        }
        
        response = youtube.playlists().update(
            part="snippet,localizations",
            body={
                "id": playlist_id,
                "snippet": snippet,
                "localizations": localizations
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

@app.post("/api/youtube/videos/{video_id}/localizations")
def set_video_localizations(video_id: str, body: LocalizationBody):
    """Set video localized title and description (video_localizations.py)."""
    try:
        youtube = get_youtube_client(use_oauth=True)
        video_response = youtube.videos().list(
            part="snippet,localizations",
            id=video_id
        ).execute()
        
        video = video_response["items"][0]
        snippet = video["snippet"]
        localizations = video.get("localizations", {})
        
        localizations[body.language] = {
            "title": body.title,
            "description": body.description
        }
        
        response = youtube.videos().update(
            part="snippet,localizations",
            body={
                "id": video_id,
                "snippet": snippet,
                "localizations": localizations
            }
        ).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))

# --- 9. Analytics reporting (OAuth required, yt_analytics_report.py & yt_analytics_v2.py) ---

@app.get("/api/youtube/analytics")
def get_analytics_report(
    start_date: str = Query(..., description="YYYY-MM-DD"),
    end_date: str = Query(..., description="YYYY-MM-DD"),
    metrics: str = Query("views,likes,comments", description="Comma separated metrics"),
    dimensions: Optional[str] = Query(None, description="Comma separated dimensions, e.g. day,country")
):
    """Retrieve Analytics report for the channel."""
    try:
        analytics = get_analytics_client()
        
        # Retrieve channel ID
        youtube = get_youtube_client(use_oauth=True)
        channel_response = youtube.channels().list(mine=True, part="id").execute()
        my_channel_id = channel_response["items"][0]["id"]
        
        params = {
            "ids": f"channel=={my_channel_id}",
            "startDate": start_date,
            "endDate": end_date,
            "metrics": metrics
        }
        if dimensions:
            params["dimensions"] = dimensions
            
        response = analytics.reports().query(**params).execute()
        return response
    except HttpError as e:
        raise HTTPException(status_code=e.resp.status, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

# --- 10. Admin Dashboard Routes & Cache Control ---

class AdminConfigBody(BaseModel):
    channel_id: str

@app.get("/api/admin/config")
def get_admin_config():
    """Retrieve app settings and server statistics."""
    # Obfuscate API key for security
    api_key = APP_CONFIG["YOUTUBE_API_KEY"]
    obfuscated_key = api_key[:6] + "..." + api_key[-4:] if len(api_key) > 10 else api_key
    
    # Check OAuth status
    oauth_info = auth_status()
    # Add has_client_secrets to the response
    oauth_info["has_client_secrets"] = os.path.exists(CLIENT_SECRETS_FILE)
    
    return {
        "channel_id": APP_CONFIG["CHANNEL_ID"],
        "youtube_api_key": obfuscated_key,
        "oauth_status": oauth_info,
        "cache_entries_count": len(cache_store),
        "cache_keys": list(cache_store.keys())
    }

@app.post("/api/admin/config")
def update_admin_config(body: AdminConfigBody):
    """Update active channel ID dynamically and clear the cache."""
    channel_id = body.channel_id.strip()
    if not channel_id:
        raise HTTPException(status_code=400, detail="Channel ID cannot be empty.")
    
    # Update configuration
    APP_CONFIG["CHANNEL_ID"] = channel_id
    
    # Clear cache since the channel changed
    cache_store.clear()
    
    return {"status": "success", "message": f"Channel ID updated to {channel_id} and cache cleared."}

@app.post("/api/admin/cache/clear")
def clear_cache():
    """Manually purge all entries in the in-memory cache."""
    cache_store.clear()
    return {"status": "success", "message": "In-memory cache cleared successfully."}

@app.get("/admin", response_class=HTMLResponse)
def get_admin_dashboard():
    """Serves the Admin Panel Single Page Application."""
    template_path = os.path.join(os.path.dirname(__file__), "templates", "admin.html")
    if not os.path.exists(template_path):
        raise HTTPException(status_code=404, detail="Admin template file templates/admin.html not found.")
    with open(template_path, "r", encoding="utf-8") as f:
        html_content = f.read()
    return HTMLResponse(content=html_content, status_code=200)

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=PORT, reload=True)
