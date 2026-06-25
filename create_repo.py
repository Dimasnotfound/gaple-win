import subprocess, json, sys

# Get token
proc = subprocess.run(
    ["git", "credential", "fill"],
    input="url=https://github.com\n\n",
    capture_output=True, text=True
)
lines = proc.stdout.strip().split("\n")
token_line = [l for l in lines if l.startswith("password=")]
token = token_line[0].split("=", 1)[1].strip() if token_line else ""
print(f"Token length: {len(token)}")

if len(token) < 10:
    print("BAD TOKEN")
    sys.exit(1)

# Create repo
auth_header = f"Authorization: token ***body = json.dumps({
    "name": "gaple-win",
    "description": "Gaple Assist — asisten taktis permainan gaple",
    "private": False
})

cmd = ["curl", "-s", "-w", "\n%{http_code}", "-X", "POST",
       "-H", auth_header,
       "-H", "Content-Type: application/json",
       "https://api.github.com/user/repos",
       "-d", body]

result = subprocess.run(cmd, capture_output=True, text=True)

parts = result.stdout.rsplit("\n", 2)
status_code = parts[-1] if len(parts) > 1 else "???"
resp_body = parts[0] if len(parts) > 1 else result.stdout

print(f"HTTP {status_code}")

try:
    data = json.loads(resp_body)
    if "html_url" in data:
        print(f"SUCCESS: {data['html_url']}")
        print(f"clone: {data['clone_url']}")
        
        # Set remote
        subprocess.run(["git", "-C", r"D:\PRIMACODES (ME)\gaple-win", "remote", "add", "origin", data["clone_url"]], capture_output=True)
        subprocess.run(["git", "-C", r"D:\PRIMACODES (ME)\gaple-win", "remote", "set-url", "origin", data["clone_url"]], capture_output=True)
        print("Remote set to origin")
    else:
        print(f"Error: {data.get('message', data)}")
except Exception as e:
    print(f"Parse error: {e}")
    print(resp_body[:500])
