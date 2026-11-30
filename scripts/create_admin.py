import argparse
import getpass
import json
import os
import sys
import urllib.error
import urllib.request

MIN_PASSWORD_LENGTH = 8


def main():
    args = parse_args()
    token = args.token or os.environ.get("ADMIN_SETUP_TOKEN")
    if not token:
        sys.exit("Set ADMIN_SETUP_TOKEN (the same value as on the server) or pass --token.")
    password = read_password()
    status, body = post_admin(args.url, token, {"name": args.name, "email": args.email, "password": password})
    if status == 201:
        print(f"Created admin {body['email']} (id {body['id']}). They can now log in at {args.url}/login.")
        return
    print(describe_error(status, body), file=sys.stderr)
    sys.exit(1)


def parse_args():
    parser = argparse.ArgumentParser(
        description="Create an RFP Response Team admin. Does nothing if an account with the email already exists."
    )
    parser.add_argument("--email", required=True, help="Admin's login email")
    parser.add_argument("--name", required=True, help="Admin's display name")
    parser.add_argument("--url", default="http://localhost:3000", help="App base URL (default: http://localhost:3000)")
    parser.add_argument("--token", help="Admin setup token (default: the ADMIN_SETUP_TOKEN environment variable)")
    return parser.parse_args()


def read_password() -> str:
    password = os.environ.get("ADMIN_PASSWORD")
    if password:
        return password
    password = getpass.getpass("Password: ")
    if len(password) < MIN_PASSWORD_LENGTH:
        sys.exit(f"Password must be at least {MIN_PASSWORD_LENGTH} characters.")
    if getpass.getpass("Confirm password: ") != password:
        sys.exit("Passwords do not match.")
    return password


def post_admin(base_url: str, token: str, admin: dict) -> tuple[int, dict]:
    request = urllib.request.Request(
        f"{base_url.rstrip('/')}/api/admins",
        data=json.dumps(admin).encode("utf-8"),
        method="POST",
        headers={"Content-Type": "application/json", "Authorization": f"Bearer {token}"},
    )
    try:
        with urllib.request.urlopen(request) as response:
            return response.status, json.load(response)
    except urllib.error.HTTPError as error:
        return error.code, parse_body(error.read())
    except urllib.error.URLError as error:
        sys.exit(f"Could not reach {base_url}: {error.reason}. Is the app running?")


def parse_body(raw: bytes) -> dict:
    try:
        return json.loads(raw)
    except ValueError:
        return {"error": raw.decode("utf-8", "replace")}


def describe_error(status: int, body: dict) -> str:
    if status == 409:
        return f"{body.get('error', 'Account already exists')}. Nothing was changed."
    details = "; ".join(f"{e['field']} {e['message']}" for e in body.get("errors", []))
    message = body.get("error", "Request failed")
    return f"HTTP {status}: {message}" + (f" ({details})" if details else "")


if __name__ == "__main__":
    main()
