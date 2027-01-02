import { Download, FileText, Printer } from 'lucide-react'
import { Button } from '../ui'

export default function ReportExportButtons({ exporting, onExportCsv, onExportPdf }) {
  return (
    <div className="print:hidden flex flex-wrap items-center gap-2">
      <Button
        variant="outline"
        size="sm"
        loading={exporting}
        onClick={onExportCsv}
      >
        <Download className="w-4 h-4" aria-hidden="true" />
        Export CSV
      </Button>
      <Button
        variant="outline"
        size="sm"
        loading={exporting}
        onClick={onExportPdf}
      >
        <FileText className="w-4 h-4" aria-hidden="true" />
        Download PDF
      </Button>
      <Button variant="outline" size="sm" onClick={() => window.print()}>
        <Printer className="w-4 h-4" aria-hidden="true" />
        Print Report
      </Button>
    </div>
  )
}
