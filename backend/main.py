from fastapi import FastAPI
import redis

app = FastAPI()

r = redis.Redis(host="redis", port=6379)

@app.post("/scan/username/{username}")
def scan_username(username: str):
    r.lpush("scan_queue", username)
    return {"status": "queued"}