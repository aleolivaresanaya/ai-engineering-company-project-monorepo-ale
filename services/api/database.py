from pathlib import Path

from tinydb import TinyDB


BASE_DIR = Path(__file__).resolve().parent

DATA_DIR = BASE_DIR / "data"
DATA_DIR.mkdir(parents=True, exist_ok=True)

DB_PATH = DATA_DIR / "suppliers.json"

db = TinyDB(DB_PATH)

suppliers_table = db.table("suppliers")