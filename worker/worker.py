import redis
import subprocess

r = redis.Redis(host="redis", port=6379)

while True:
    job = r.brpop("scan_queue")
    username = job[1].decode()

    subprocess.run(["sherlock", username])