import csv
import io
from datetime import datetime
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4, landscape
from reportlab.lib.styles import getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle

from app.services.sales_service import REPORTING_TZ

MAX_EXPORT_ROWS = 5000


def sanitize_csv_cell(value) -> str | int | float:
    """Protect text cells against spreadsheet formula injection without altering numbers."""
    if isinstance(value, (int, float)):
        return value
    text = str(value if value is not None else "")
    if text and text[0] in ("=", "+", "-", "@", "\t", "\r"):
        return f"'{text}"
    return text


def generate_csv_bytes(headers: list[str], rows: list[list]) -> bytes:
    if len(rows) > MAX_EXPORT_ROWS:
        raise ValueError(
            f"Export exceeds the {MAX_EXPORT_ROWS}-row limit. Please narrow your date or filter criteria."
        )
    buf = io.StringIO()
    writer = csv.writer(buf)
    writer.writerow(headers)
    for row in rows:
        writer.writerow([sanitize_csv_cell(cell) for cell in row])
    return buf.getvalue().encode("utf-8-sig")


def generate_pdf_bytes(
    title: str,
    range_label: str,
    summary_lines: list[str],
    headers: list[str],
    rows: list[list],
    disclaimer: str = "",
) -> bytes:
    if len(rows) > MAX_EXPORT_ROWS:
        raise ValueError(
            f"Export exceeds the {MAX_EXPORT_ROWS}-row limit. Please narrow your date or filter criteria."
        )

    buf = io.BytesIO()
    doc = SimpleDocTemplate(
        buf,
        pagesize=landscape(A4),
        leftMargin=28,
        rightMargin=28,
        topMargin=32,
        bottomMargin=32,
    )
    styles = getSampleStyleSheet()
    elements = []

    elements.append(Paragraph(f"<b>StockPilot AI — {title}</b>", styles["Title"]))
    generated_str = datetime.now(REPORTING_TZ).strftime("%Y-%m-%d %H:%M IST")
    elements.append(
        Paragraph(
            f"Period: {range_label} | Generated: {generated_str}",
            styles["Normal"],
        )
    )
    elements.append(Spacer(1, 10))

    if summary_lines:
        for line in summary_lines:
            elements.append(Paragraph(line, styles["Normal"]))
        elements.append(Spacer(1, 12))

    table_data = [headers] + [
        [str(cell if cell is not None else "")[:60] for cell in r] for r in rows
    ]
    if len(table_data) == 1:
        table_data.append(["No records found"] + [""] * (len(headers) - 1))

    table = Table(table_data, repeatRows=1)
    table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#4F46E5")),
                ("TEXTCOLOR", (0, 0), (-1, 0), colors.white),
                ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                ("FONTSIZE", (0, 0), (-1, -1), 8),
                ("GRID", (0, 0), (-1, -1), 0.4, colors.HexColor("#E2E8F0")),
                ("ROWBACKGROUNDS", (0, 1), (-1, -1), [colors.white, colors.HexColor("#F8FAFC")]),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("LEFTPADDING", (0, 0), (-1, -1), 5),
                ("RIGHTPADDING", (0, 0), (-1, -1), 5),
                ("TOPPADDING", (0, 0), (-1, -1), 4),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 4),
            ]
        )
    )
    elements.append(table)

    if disclaimer:
        elements.append(Spacer(1, 12))
        elements.append(Paragraph(f"<i>{disclaimer}</i>", styles["Normal"]))

    doc.build(elements)
    return buf.getvalue()
