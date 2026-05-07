import os
from supabase import create_client, Client
from dotenv import load_dotenv

load_dotenv()

url = os.getenv("SUPABASE_URL")
key = os.getenv("SUPABASE_ANON_KEY")

print(f"URL: {url}")
print(f"Key: {key[:10]}...")

try:
    supabase: Client = create_client(url, key)
    print("Successfully created Supabase client!")
except Exception as e:
    print(f"Error: {e}")
    import traceback
    traceback.print_exc()
