#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""全站所有资源链接，展开为 8 列结构"""
import json, re, os, collections, urllib.parse
from openpyxl import Workbook
from openpyxl.styles import Font, Alignment, PatternFill, Border, Side
from openpyxl.utils import get_column_letter

W = "/sandbox/workspace/wofp"
OUT = "/sandbox/workspace/output"

recs = {}
for line in open(f"{W}/full_scan.jsonl"):
    r = json.loads(line)
    if r.get("ok"):
        recs[r["url"]] = r

SE = json.load(open(f"{W}/se_monographs.json"))
SE_BY_ID = {}
for it in SE:
    m = re.search(r"/d/([\w-]{15,})", it["pdfUrl"]) or re.search(r"[?&]id=([\w-]{15,})", it["pdfUrl"])
    if m and m.group(1) not in SE_BY_ID:
        SE_BY_ID[m.group(1)] = (it["title"], it["book"].replace("BP Monograph", "BP").replace("BP Veterinary", "BP (Vet.)"))

NETDISK = [("Google Drive", r"(?:drive|docs)\.google\.com"), ("MediaFire", r"mediafire\.com"),
           ("MEGA", r"mega\.nz|mega\.co\.nz"), ("OneDrive", r"1drv\.ms|onedrive\.live\.com"),
           ("Dropbox", r"dropbox\.com|db\.tt"), ("Terabox", r"terabox|1024tera"),
           ("Pixeldrain", r"pixeldrain"), ("Gofile", r"gofile\.io"), ("Archive.org", r"archive\.org"),
           ("Yandex", r"yadi\.sk|disk\.yandex"), ("pCloud", r"pcloud"), ("Files.fm", r"files\.fm"),
           ("4shared", r"4shared\.com")]

def plat(u):
    for n, p in NETDISK:
        if re.search(p, u, re.I):
            return n
    return None

def fid(u):
    m = re.search(r"/d/([\w-]{15,})", u) or re.search(r"[?&]id=([\w-]{15,})", u)
    return m.group(1) if m else ""

def title_of(r):
    t = r.get("h1") or ""
    if not t or len(t) < 3:
        t = re.sub(r"\s*[|–-]\s*Web of Pharma\s*$", "", r.get("page_title") or "", flags=re.I)
    return re.sub(r"\s+", " ", t).strip()

def clean_title(t):
    t = re.sub(r"[\s\-–—|:,]*pdf\s*free\s*pdf\s*download", "", t, flags=re.I)
    t = re.sub(r"[\s\-–—|:,]*free\s*pdf\s*download", "", t, flags=re.I)
    t = re.sub(r"[\s\-–—|:,]*pdf\s*free\s*download", "", t, flags=re.I)
    t = re.sub(r"[\s\-–—|:,]*free\s*pdf", "", t, flags=re.I)
    t = re.sub(r"[\s\-–—|:,]*pdf\s*download", "", t, flags=re.I)
    t = re.sub(r"[\s\-–—|:,]*free\s*download(\s*pdf)?\s*$", "", t, flags=re.I)
    t = re.sub(r"[\s\-–—|:,]*(pdf\s*)?download\s*$", "", t, flags=re.I)
    t = re.sub(r"\s+pdf\s*(?=\()", " ", t, flags=re.I)
    t = re.sub(r"\s+pdf\s*$", "", t, flags=re.I)
    return re.sub(r"\s+", " ", t).strip(" -–—|:,")

PHARMA_KW = r"pharmacop|pharmacope|\busp\b|\bbp\b|\bep\b|\bip\b|\bjp\b|\biph\b|\bnf\b|\bcp\b"
CAT_ORDER = ["药典", "药典专著 (Monograph)", "SOP 标准操作规程", "表单/记录模板", "法规/指南",
             "电子书/教材", "设备/仪器资料", "工具/检索平台", "工具/模板", "其他资源"]

def category(title, text="", labels=()):
    t = title.lower(); tx = (text or "").lower()
    lb = set(l.lower() for l in labels)
    if "search engine" in t: return "工具/检索平台"
    if "monograph" in t: return "药典专著 (Monograph)"
    if re.search(PHARMA_KW, t): return "药典"
    if re.search(r"\bsops?\b|standard operating procedure", t) or "standard operating procedure" in tx[:400] \
       or lb & {"sops", "sop", "qa sop", "microbiology sops"}: return "SOP 标准操作规程"
    if lb & {"book", "bnf", "hospital pharmacy"}: return "电子书/教材"
    if re.search(r"\bform\b|\brecord\b|register|check-?\s?list|chart|\bnote\b|format|log ?book", t): return "表单/记录模板"
    if re.search(r"\bich\b|\bwho\b|\bfda\b|\bema\b|guideline|guidance|\bgmp\b|validation|qualification|deviation|\bcapa\b|audit|data integrity|inspection", t): return "法规/指南"
    if re.search(r"handbook|textbook|\bbook\b|edition|pharmaceutics|pharmacy|chemistry|dictionary|encyclopedia|manual|self-assessment|spectroscopy|crystallization|development in the", t): return "电子书/教材"
    if re.search(r"machine|mixer|compression|tablet press|equipment|instrument|\bhplc\b|\bgc\b|dissolution|coating|dryer|granulat|conveyor|polisher|blender|filter|autoclave|filling", t): return "设备/仪器资料"
    if re.search(r"tool|calculator|template", t): return "工具/模板"
    if re.search(r"in pharma|pharmaceuticals|pharma plant|plant", t): return "SOP 标准操作规程"
    return "其他资源"

ORDW = {"second": 2, "third": 3, "fourth": 4, "fifth": 5, "sixth": 6, "seventh": 7, "eighth": 8,
        "ninth": 9, "tenth": 10, "eleventh": 11, "twelfth": 12, "thirteenth": 13, "fourteenth": 14,
        "fifteenth": 15, "sixteenth": 16, "seventeenth": 17, "eighteenth": 18, "nineteenth": 19, "twentieth": 20}
def suf(n):
    n = int(n)
    if 10 <= n % 100 <= 20: return "th"
    return {1: "st", 2: "nd", 3: "rd"}.get(n % 10, "th")

def version_of(title):
    t = title; parts = []
    def add(x):
        if x and x not in parts: parts.append(x)
    m = re.search(r"USP\s*(\d{1,2})\s*[-–]\s*(?:NF\s*)?(\d{1,2})", t, re.I) or re.search(r"(\d{1,2})\s*[-–]\s*NF\s*(\d{1,2})", t, re.I)
    if m: add(f"USP {m.group(1)}-NF {m.group(2)}")
    else:
        m2 = re.search(r"(?<![A-Za-z])USP\s*(\d{1,2})\b", t, re.I)
        if m2: add(f"USP {m2.group(1)}")
    for ab in ["CP", "JP", "EP", "IP", "BP", "IPh"]:
        m = re.search(rf"\b{ab}[\s\-]*(\d{{1,2}}|20\d{{2}})\b", t, re.I)
        if m:
            v = m.group(1)
            add(f"{ab} {v}" if len(v) == 4 else f"{ab}-{v}")
    for w, n in ORDW.items():
        if re.search(rf"\b{w}\b", t, re.I):
            add(f"{n}{suf(n)} Ed."); break
    m = re.search(r"\b(\d{1,2})(?:st|nd|rd|th)\s*(?:edition|ed\.?)\b", t, re.I)
    if m: add(f"{int(m.group(1))}{suf(m.group(1))} Ed.")
    ys = sorted(set(re.findall(r"\b(?:19|20)\d{2}\b", t)))
    if ys: add(" / ".join(ys))
    return " / ".join(parts) if parts else "—"

def fmt_of(title, hrefs):
    fs = []
    for h in hrefs:
        m = re.search(r"\.(docx|doc|xlsx|xls|pptx|ppt|pdf|zip|rar|7z|csv|txt)(?:/|\?|&|$)", h.lower())
        if m:
            f = {"doc": "Word", "docx": "Word", "xls": "Excel", "xlsx": "Excel", "ppt": "PPT",
                 "pptx": "PPT", "pdf": "PDF", "zip": "压缩包", "rar": "压缩包", "7z": "压缩包",
                 "csv": "CSV", "txt": "TXT"}[m.group(1)]
            if f not in fs: fs.append(f)
    if not fs:
        t = title.lower()
        if "pdf" in t: fs.append("PDF")
        elif "docx" in t or "word" in t: fs.append("Word")
        elif "online" in t: fs.append("网页")
        else: fs.append("PDF（推定）")
    return " / ".join(fs)

PLAT_RE = r"(Google Drive|MediaFire|MEGA|OneDrive|Dropbox|Terabox|Pixeldrain|Gofile|Archive\.org|Yandex|pCloud|Files\.fm|4shared)"
def clean_anchor(t):
    t = re.sub(r"\s+", " ", t or "").strip()
    if re.search(r"\{getButton\}|\$text=|\$icon=", t): return ""
    t = re.sub(rf"^{PLAT_RE}\s*", "", t, flags=re.I)
    t = re.sub(rf"Download from {PLAT_RE}\s*$", "", t, flags=re.I)
    t = re.sub(r"^[↓⬇\s]*download\s*[:\-]?\s*", "", t, flags=re.I)
    t = t.strip(" -–—|:")
    if re.match(r"^(https?://)?(www\.)?[\w.-]+\.(com|net|org|io|nz|co)/?$", t, re.I): return ""
    if t.lower() in {"", "download", "click here", "here", "view", "open", "link", "get"}: return ""
    return t[:150]

def name_from_url(h):
    m = re.search(r"mediafire\.com/file/[^/]+/([^/]+)", h)
    if not m:
        path = urllib.parse.urlsplit(h).path
        m = re.search(r"/([^/]+\.(?:docx?|xlsx?|pptx?|pdf|zip|rar|7z|csv|txt))$", path, re.I)
    if not m: return ""
    n = urllib.parse.unquote(m.group(1))
    return re.sub(r"[_]+", " ", re.sub(r"\.(docx?|xlsx?|pptx?|pdf|zip|rar|7z|csv|txt)$", "", n, flags=re.I)).strip()[:150]

# ---------- 页面级资源属性 ----------
pages = {u: r for u, r in recs.items() if "/p/" in u}
def norm_key(t):
    t = re.sub(r"&#8211;|–|—", "-", t)
    k = re.sub(r"\s*(Alphabet|Monograph of|Monographs? of|of Alphabet)\s+(?:[A-Z]|\d+)\b.*$", "", t, flags=re.I).strip()
    k = re.sub(r"\s*Monographs?\s*(&|and)\s*Formulated.*$", "", k, flags=re.I).strip()
    k = re.sub(r"^\s*\d+\s*[-–]\s*", "", k)
    k = re.sub(r"\s+", " ", k).strip(" -–—:：")
    if not k or k.lower() in ("new", "test", "contact us", "manufacturing"):
        k = "站内页 " + t[:40]
    return k

groups = collections.OrderedDict()
for u, r in sorted(pages.items()):
    if re.search(r"contact", u, re.I):
        continue
    nd = [plat(l["href"]) for l in r["links"] if plat(l["href"])]
    if not nd:
        continue
    groups.setdefault(norm_key(title_of(r)), []).append(u)

page_res = {}
for k, us in groups.items():
    title = clean_title(k)
    if len(us) > 1 or re.search(r"pharmacop|monograph|alphabet|reagents|general chapter|dietary", title, re.I):
        title = f"{title}（专论分册{'·' + str(len(us)) + '页' if len(us) > 1 else ''}）"
    hrefs = [l["href"] for u in us for l in recs[u]["links"] if plat(l["href"])]
    r0 = recs[us[0]]
    meta = (title, category(title, r0.get("text", ""), r0.get("labels", [])),
            version_of(title), "PDF / Google Docs")
    for u in us:
        page_res[u] = meta

for u, r in recs.items():
    if u in page_res:
        continue
    nd = [l["href"] for l in r["links"] if plat(l["href"])]
    if not nd:
        continue
    t = clean_title(title_of(r)) or u
    page_res[u] = (t, category(t, r.get("text", ""), r.get("labels", [])), version_of(t), fmt_of(t, nd))

# ---------- 展开链接 ----------
files = {}
for u, r in sorted(recs.items()):
    if u not in page_res:
        continue
    ptitle, cat, ver, fmt = page_res[u]
    for l in r["links"]:
        h = l["href"]
        p = plat(h)
        if not p:
            continue
        i = fid(h) if p == "Google Drive" else ""
        key = i or h
        if key in files:
            files[key]["urls"].add(h)
            continue
        nm = clean_anchor(l["text"]) or name_from_url(h)
        book = ""
        if i and i in SE_BY_ID:
            st, sb = SE_BY_ID[i]
            nm = nm or st
            book = sb
        if not nm or nm in ("（未命名整包文件）",):
            nm = ptitle
        if book:
            nm = f"{nm}（{book}）"
        files[key] = {"name": nm, "cat": cat, "ver": ver, "fmt": fmt, "plat": p,
                      "href": h, "src": u, "urls": {h}}

fl = list(files.values())
order = ["Google Drive", "MediaFire", "MEGA", "OneDrive", "Dropbox"]
cat_idx = {c: i for i, c in enumerate(CAT_ORDER)}
fl.sort(key=lambda x: (cat_idx.get(x["cat"], 99), order.index(x["plat"]) if x["plat"] in order else 99,
                       x["name"].lower(), x["src"]))
print("files", len(fl), "urls", sum(len(f["urls"]) for f in fl))
print(collections.Counter(f["cat"] for f in fl).most_common())

# ---------- xlsx ----------
HFILL = PatternFill("solid", fgColor="1F6E5A")
HFONT = Font(bold=True, color="FFFFFF", size=10)
BFONT = Font(size=10)
THIN = Side(style="thin", color="D9E2DD")
BORDER = Border(left=THIN, right=THIN, top=THIN, bottom=THIN)
LINK_FONT = Font(size=10, color="0563C1", underline="single")

def build_sheet(ws, cols, widths, rows, linkcols=(), center=()):
    ws.append(cols)
    for r in rows:
        ws.append(r)
    for i, w in enumerate(widths, 1):
        ws.column_dimensions[get_column_letter(i)].width = w
    for c in range(1, len(cols) + 1):
        cell = ws.cell(row=1, column=c)
        cell.fill = HFILL; cell.font = HFONT
        cell.alignment = Alignment(horizontal="center", vertical="center", wrap_text=True)
        cell.border = BORDER
    ws.row_dimensions[1].height = 28
    ws.freeze_panes = "A2"
    ws.auto_filter.ref = f"A1:{get_column_letter(len(cols))}{ws.max_row}"
    for row in ws.iter_rows(min_row=2, max_row=ws.max_row, max_col=len(cols)):
        for c in row:
            c.font = BFONT; c.border = BORDER
            c.alignment = Alignment(vertical="center")
        for ci in center:
            row[ci].alignment = Alignment(horizontal="center", vertical="center")
    for ci in linkcols:
        for ri in range(2, ws.max_row + 1):
            cell = ws.cell(row=ri, column=ci + 1)
            if str(cell.value).startswith("http"):
                cell.hyperlink = cell.value; cell.font = LINK_FONT

wb = Workbook()
ws = wb.active; ws.title = "全部资源链接"
cols = ["序号", "资源名称", "类别", "版本/年份", "格式", "网盘/下载方式", "网盘链接", "原文链接"]
rows = [[i, f["name"], f["cat"], f["ver"], f["fmt"], f["plat"], f["href"], f["src"]]
        for i, f in enumerate(fl, 1)]
build_sheet(ws, cols, [6, 50, 18, 22, 12, 14, 62, 54], rows, linkcols=(6, 7), center=(0, 5))

ws2 = wb.create_sheet("全部URL含变体")
rows2 = []
j = 0
for f in fl:
    for h in sorted(f["urls"]):
        j += 1
        rows2.append([j, f["name"], f["cat"], f["ver"], f["fmt"], f["plat"], h, f["src"]])
build_sheet(ws2, cols, [6, 50, 18, 22, 12, 14, 62, 54], rows2, linkcols=(6, 7), center=(0, 5))

xlsx = f"{OUT}/WebOfPharma全站资源链接_8列.xlsx"
wb.save(xlsx)
print("saved", xlsx, round(os.path.getsize(xlsx) / 1e6, 2), "MB")
print("urls rows", len(rows2))

# ---------- md ----------
def esc(t): return str(t).replace("|", "\\|")
L = ["# Web of Pharma 全站资源链接（8 列展开）", "",
     f"> 共 **{len(fl):,}** 个网盘文件 ｜ 含 URL 变体 **{len(rows2):,}** 条 ｜ 抓取时间 2026-12-10",
     "> 每行一个文件；「资源名称」为专论名/文件名，「网盘链接」为该文件链接，「原文链接」为站内出处页面。", "",
     "| 序号 | 资源名称 | 类别 | 版本/年份 | 格式 | 网盘/下载方式 | 网盘链接 | 原文链接 |",
     "|---|---|---|---|---|---|---|---|"]
for i, f in enumerate(fl, 1):
    L.append(f"| {i} | {esc(f['name'])} | {f['cat']} | {esc(f['ver'])} | {f['fmt']} | {f['plat']} | <{f['href']}> | <{f['src']}> |")
open(f"{OUT}/WebOfPharma全站资源链接_8列.md", "w").write("\n".join(L))
print("saved md", round(os.path.getsize(f'{OUT}/WebOfPharma全站资源链接_8列.md')/1e6,1), "MB")
