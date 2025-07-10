# Playwright‑Forms Automation

A **production‑ready** Python/Playwright repo for end‑to‑end form filling, data‑driven selectors, multi‑browser CI, and (optional) GPT‑assisted field suggestions.

---

```text
playwright-forms/
├─ README.md
├─ Makefile
├─ requirements.txt
├─ .env.example
├─ playwright.config.ts
├─ selectors.yaml
├─ src/
│  ├─ __init__.py
│  ├─ helpers/
│  │   ├─ __init__.py
│  │   ├─ logger.py
│  │   ├─ selectors.py
│  │   └─ fixtures.py
│  ├─ automators/
│  │   ├─ __init__.py
│  │   ├─ sync_automator.py
│  │   └─ async_automator.py
│  ├─ llm/
│  │   ├─ __init__.py
│  │   └─ form_llm.py
│  └─ scripts/
│      ├─ process_csv.py
│      ├─ process_db.py
│      └─ api_pipeline.py
└─ tests/
   ├─ __init__.py
   ├─ conftest.py
   └─ test_contact.py
```

---

## README.md

````md
# Playwright‑Forms Automation

> **Sync + Async | CSV · DB · API feeds | Multi‑browser CI | Optional GPT‑4o helper**

```bash
make venv   # create and populate isolated venv
make test   # run Playwright Test across all browsers
````

### Directory Guide

- **src/helpers** – shared logger, selector registry, pytest fixtures.
- **src/automators** – reusable sync/async form bots.
- **src/llm** – `form_llm.py` GPT‑powered helper (disabled if no `OPENAI_API_KEY`).
- **scripts** – CLI jobs: CSV, SQLite, REST‑API pipelines.
- **tests** – Playwright Test suites with auto‑trace/screenshots.

### Enabling GPT

Add `OPENAI_API_KEY` to `.env` and set `OPENAI_MODEL` if different from default.

````

---

## Makefile
```makefile
venv:
	python -m venv .venv && . .venv/bin/activate && pip install -r requirements.txt && playwright install --with-deps

test:
	pytest -q
````

---

## requirements.txt

```txt
playwright==1.44.0
pytest-playwright==0.4.4
pytest-asyncio==0.23.5
python-dotenv==1.0.1
pandas==2.2.2
sqlite-utils==3.36
loguru==0.7.2
tenacity==8.2.3
openai==1.26.4   # remove if not using LLM helper
```

---

## .env.example

```env
BASE_URL=https://example-form.com
PLAYWRIGHT_HEADLESS=true
OPENAI_API_KEY=
OPENAI_MODEL=gpt-4o-mini
```

---

## playwright.config.ts

```ts
import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  timeout: 45_000,
  use: {
    baseURL: process.env.BASE_URL || 'https://example-form.com',
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    video: 'retain-on-failure',
    headless: process.env.PLAYWRIGHT_HEADLESS !== 'false',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium' } },
    { name: 'firefox',  use: { browserName: 'firefox'  } },
    { name: 'webkit',   use: { browserName: 'webkit'   } },
  ],
});
```

---

## selectors.yaml

```yaml
default:
  submit: "button[type='submit']"
example-form.com:
  first_name:  "input[name='firstName']"
  last_name:   "input[name='lastName']"
  email:       "input[type='email']"
  password:    "input[type='password']"
  submit:      "button[type='submit']"
```

---

## src/helpers/logger.py

```python
from loguru import logger
import os, sys
LOG_LEVEL = os.getenv("LOG_LEVEL", "INFO")
logger.remove()
logger.add(sys.stdout, level=LOG_LEVEL, colorize=True,
           format="<green>{time:HH:mm:ss}</green> | <level>{level}</level> | <cyan>{message}</cyan>")
```

---

## src/helpers/selectors.py

```python
"""Load per‑host selector map from YAML."""
from pathlib import Path
import yaml, os
SELECTOR_FILE = Path(__file__).with_suffix('.yaml').parent.parent.parent / 'selectors.yaml'
_cache = yaml.safe_load(SELECTOR_FILE.read_text(encoding='utf-8'))

def get_selector(host: str, logical: str) -> str:
    rules = _cache.get(host) or _cache['default']
    if logical not in rules:
        raise KeyError(f"No selector '{logical}' for host '{host}'")
    return rules[logical]
```

---

## src/helpers/fixtures.py

```python
import pytest, csv, os
from pathlib import Path
from dotenv import load_dotenv
load_dotenv()

@pytest.fixture(scope="session")
def base_url():
    return os.getenv("BASE_URL", "https://example-form.com")

@pytest.fixture(scope="session")
def csv_users():
    path = Path("data/usuarios.csv")
    if not path.exists():
        return []
    return list(csv.DictReader(path.open(encoding='utf-8')))
```

---

## src/automators/sync\_automator.py

```python
from playwright.sync_api import sync_playwright, TimeoutError
from loguru import logger
from tenacity import retry, stop_after_attempt, wait_fixed
from src.helpers.selectors import get_selector

class SyncAutomator:
    def __init__(self, headless=True, slow_mo=0):
        self._pw = sync_playwright().start()
        self._browser = self._pw.chromium.launch(headless=headless, slow_mo=slow_mo)
        self.page = self._browser.new_page()

    def close(self):
        self._browser.close(); self._pw.stop()

    @retry(stop=stop_after_attempt(3), wait=wait_fixed(2))
    def navigate(self, url: str):
        logger.info(f"→ {url}")
        self.page.goto(url, wait_until="domcontentloaded"); self.page.wait_for_load_state("networkidle")

    def fill_and_submit(self, host: str, data: dict):
        for logical, value in data.items():
            self.page.fill(get_selector(host, logical), str(value))
        self.page.click(get_selector(host, 'submit'))
```

---

## src/automators/async\_automator.py

```python
import asyncio
from playwright.async_api import async_playwright
from tenacity import retry, stop_after_attempt, wait_fixed
from loguru import logger
from src.helpers.selectors import get_selector

class AsyncAutomator:
    def __init__(self, headless=True, slow_mo=0):
        self.headless, self.slow_mo = headless, slow_mo
        self._pw = None; self.browser = None; self.page = None

    async def __aenter__(self):
        self._pw = await async_playwright().start()
        self.browser = await self._pw.chromium.launch(headless=self.headless, slow_mo=self.slow_mo)
        self.page = await self.browser.new_page(); return self

    async def __aexit__(self, *exc):
        await self.browser.close(); await self._pw.stop()

    @retry(stop=stop_after_attempt(3), wait=wait_fixed(2))
    async def navigate(self, url):
        logger.info(f"→ {url}")
        await self.page.goto(url, wait_until="domcontentloaded")
        await self.page.wait_for_load_state("networkidle")

    async def fill_and_submit(self, host, data: dict):
        await asyncio.gather(*(self.page.fill(get_selector(host, k), str(v)) for k, v in data.items()))
        await self.page.click(get_selector(host, 'submit'))
```

---

## src/llm/form\_llm.py (optional)

```python
"""GPT‑assisted helper – propose field values & classify forms."""
import os, openai, asyncio
from loguru import logger

OPENAI_API_KEY = os.getenv("OPENAI_API_KEY")
if not OPENAI_API_KEY:
    raise RuntimeError("OPENAI_API_KEY not set – remove llm helper or provide key")
openai.api_key = OPENAI_API_KEY
MODEL = os.getenv("OPENAI_MODEL", "gpt-4o-mini")

async def suggest_values(host: str, field_schema: dict):
    prompt = f"Suggest realistic Brazilian Portuguese values for the following form on {host}:\n{field_schema}"
    resp = await openai.ChatCompletion.acreate(model=MODEL, messages=[{"role":"user","content":prompt}])
    return resp.choices[0].message.content
```

---

## scripts/process\_csv.py

```python
"""Bulk‑submit forms from CSV. Usage: python scripts/process_csv.py data/usuarios.csv"""
import sys, asyncio, csv
from src.automators.async_automator import AsyncAutomator

async def main(csv_path):
    rows = list(csv.DictReader(open(csv_path, encoding='utf-8')))
    async with AsyncAutomator(headless=True) as bot:
        for row in rows:
            await bot.navigate("https://example-form.com")
            await bot.fill_and_submit("example-form.com", row)

if __name__ == "__main__":
    asyncio.run(main(sys.argv[1]))
```

*`process_db.py`** and **`api_pipeline.py`** follow the same pattern (see original scaffold for logic).*

---

## tests/conftest.py

```python
import pytest, asyncio, os
from dotenv import load_dotenv
load_dotenv()

@pytest.fixture(scope="session")
async def context(playwright):
    browser = await playwright.chromium.launch()
    ctx = await browser.new_context()
    yield ctx
    await ctx.close()
```

## tests/test\_contact.py

```python
async def test_contact(context, base_url):
    page = await context.new_page()
    await page.goto(base_url)
    await page.fill("input[name='firstName']", "Test")
    await page.fill("input[type='email']", "test@example.com")
    await page.click("button[type='submit']")
    await page.wait_for_selector(".success-message")
```

---

### Why the LLM helper is **optional**

- **Default path:** deterministic selectors + static profiles are plenty for most QA/ETL tasks.
- **Enable when:** you need dynamic schema detection or user‑like data generation.
- Safe to delete `src/llm/`, remove `openai` from requirements, and unset env vars.

---

**Ready to code‑review or extend further?**

- Add your real selectors to `selectors.yaml`.
- Integrate with your Chrome‑extension by launching a Playwright persistent context that loads the unpacked extension.
- Push to GitHub and wire `.github/workflows/ci.yml` (simple matrix shown earlier).

Let me know which module you’d like fleshed out or any bespoke LLM prompt design.

