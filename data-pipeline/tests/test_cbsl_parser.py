from pathlib import Path
from reportlab.lib.pagesizes import letter
from reportlab.platypus import Paragraph, SimpleDocTemplate, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.lib import colors

from pipeline.cbsl_parser import parse_cbsl_pdf


def _build_table_pdf(path: Path, title: str, data: list[list[str]]) -> None:
    doc = SimpleDocTemplate(str(path), pagesize=letter)
    styles = getSampleStyleSheet()
    tbl = Table(data)
    tbl.setStyle(
        TableStyle(
            [
                ("GRID", (0, 0), (-1, -1), 0.5, colors.grey),
                ("BACKGROUND", (0, 0), (-1, 0), colors.lightgrey),
            ]
        )
    )
    doc.build([Paragraph(title, styles["Title"]), tbl])


def test_cbsl_parser_golden_three_layouts(tmp_path: Path) -> None:
    # 1. 2018-era bordered wide table layout
    p2018 = tmp_path / "price_report_20180614_e.pdf"
    _build_table_pdf(
        p2018,
        "Central Bank of Sri Lanka - Daily Price Report (14 June 2018)",
        [
            ["Item", "Unit", "Pettah Wholesale", "Pettah Retail", "Dambulla Wholesale", "Dambulla Retail"],
            ["Carrot", "Rs/kg", "185.00", "240.00", "165.00", "210.00"],
            ["Beans", "Rs/kg", "220.00", "280.00", "195.00", "n.a."],
            ["Rice (Samba)", "Rs/kg", "98.50", "108.00", "96.00", "105.00"],
        ],
    )
    dt1, rows1, w1 = parse_cbsl_pdf(p2018)
    assert dt1 == "2018-06-14"
    assert not w1
    assert any(r["crop"] == "Carrot" and r["market"] == "pettah" and r["priceType"] == "wholesale" and r["price"] == 185.0 for r in rows1)
    assert any(r["crop"] == "Rice (Samba)" and r["market"] == "dambulla" and r["priceType"] == "retail" and r["price"] == 105.0 for r in rows1)

    # 2. 2022-era bordered market column table layout
    p2022 = tmp_path / "price_report_20220905_e.pdf"
    _build_table_pdf(
        p2022,
        "CBSL Price Report - 2022-09-05",
        [
            ["Commodity", "Unit", "Pettah Wholesale", "Dambulla Wholesale", "Narahenpita Retail"],
            ["Tomato", "Rs/kg", "310.00", "285.00", "410.00"],
            ["Potatoes (Local)", "Rs/kg", "420.00", "395.00", "490.00"],
        ],
    )
    dt2, rows2, _ = parse_cbsl_pdf(p2022)
    assert dt2 == "2022-09-05"
    assert len(rows2) == 6
    assert any(r["crop"] == "Tomato" and r["market"] == "narahenpita" and r["priceType"] == "retail" and r["price"] == 410.0 for r in rows2)

    # 3. 2026-era modern unified line/text layout
    p2026 = tmp_path / "price_report_20261015_e.pdf"
    doc = SimpleDocTemplate(str(p2026), pagesize=letter)
    styles = getSampleStyleSheet()
    lines = [
        Paragraph("Central Bank of Sri Lanka Daily Price Report - 15/10/2026", styles["Normal"]),
        Paragraph("Wholesale Prices", styles["Normal"]),
        Paragraph("Item Unit Pettah Dambulla Peliyagoda", styles["Normal"]),
        Paragraph("Cabbage Rs/kg 140.00 120.00 145.00", styles["Normal"]),
        Paragraph("Big Onion Rs/kg 310.00 295.00 315.00", styles["Normal"]),
        Paragraph("Retail Prices", styles["Normal"]),
        Paragraph("Item Unit Pettah Dambulla Narahenpita", styles["Normal"]),
        Paragraph("Carrot Rs/kg 290.00 265.00 320.00", styles["Normal"]),
    ]
    doc.build(lines)
    dt3, rows3, _ = parse_cbsl_pdf(p2026)
    assert dt3 == "2026-10-15"
    assert any(r["crop"] == "Cabbage" and r["market"] == "pettah" and r["priceType"] == "wholesale" and r["price"] == 140.0 for r in rows3)
    assert any(r["crop"] == "Carrot" and r["market"] == "narahenpita" and r["priceType"] == "retail" and r["price"] == 320.0 for r in rows3)
