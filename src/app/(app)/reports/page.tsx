"use client";

import React, { useMemo } from "react";
import { Download, FileSpreadsheet, FileText } from "lucide-react";
import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { usePmsStore } from "@/lib/store/usePmsStore";
import { addDaysToDate, formatDateDisplay, formatPKR } from "@/lib/format";
import { calculateFolioTotals } from "@/lib/domain/folio";
import { isRoomAvailable } from "@/lib/domain/availability";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";

export default function ReportsPage() {
  const { toast } = useToast();
  const properties = usePmsStore((s) => s.properties);
  const rooms = usePmsStore((s) => s.rooms);
  const reservations = usePmsStore((s) => s.reservations);
  const folios = usePmsStore((s) => s.folios);
  const guests = usePmsStore((s) => s.guests);
  const selectedPropertyId = usePmsStore((s) => s.selectedPropertyId);
  const selectedStartDate = usePmsStore((s) => s.selectedStartDate);

  const report = useMemo(() => {
    const filterProp = (pid: string) =>
      selectedPropertyId === "ALL" || pid === selectedPropertyId;

    const scopedRooms = rooms.filter((r) => filterProp(r.propertyId));
    const scopedRes = reservations.filter((r) => filterProp(r.propertyId));
    const nextDay = addDaysToDate(selectedStartDate, 1);

    const availCount = scopedRooms.filter(
      (rm) => isRoomAvailable(rm, scopedRes, selectedStartDate, nextDay).available
    ).length;
    const occupancyPct =
      scopedRooms.length > 0
        ? Math.round(
            ((scopedRooms.length - availCount) / scopedRooms.length) * 100
          )
        : 0;

    const arrivals = scopedRes.filter(
      (r) => r.checkIn === selectedStartDate && r.status === "Confirmed"
    ).length;
    const departures = scopedRes.filter(
      (r) => r.checkOut === selectedStartDate && r.status === "CheckedIn"
    ).length;
    const inHouse = scopedRes.filter((r) => r.status === "CheckedIn").length;

    const folioRows = scopedRes.map((r) => {
      const f = folios.find((x) => x.reservationId === r.id);
      const g = guests.find((x) => x.id === r.guestId);
      const p = properties.find((x) => x.id === r.propertyId);
      const totals = f ? calculateFolioTotals(f) : null;
      return {
        ref: r.ref,
        property: p?.city ?? "",
        guest: g?.name ?? "",
        checkIn: r.checkIn,
        checkOut: r.checkOut,
        source: r.source,
        status: r.status,
        total: totals?.total ?? 0,
        tax: totals?.taxAmount ?? 0,
        balance: totals?.balance ?? 0,
      };
    });

    const activeFolioRows = folioRows.filter(
      (r) => r.status !== "Cancelled" && r.status !== "NoShow"
    );
    const revenue = activeFolioRows.reduce((sum, r) => sum + r.total, 0);
    const taxCollected = activeFolioRows.reduce((sum, r) => sum + r.tax, 0);

    const sourceBreakdown = new Map<string, number>();
    for (const r of scopedRes) {
      if (r.status === "Cancelled" || r.status === "NoShow") continue;
      sourceBreakdown.set(r.source, (sourceBreakdown.get(r.source) ?? 0) + 1);
    }

    return {
      occupancyPct,
      arrivals,
      departures,
      inHouse,
      revenue,
      taxCollected,
      folioRows,
      sourceBreakdown: Array.from(sourceBreakdown.entries()),
    };
  }, [
    properties,
    rooms,
    reservations,
    folios,
    guests,
    selectedPropertyId,
    selectedStartDate,
  ]);

  const handleExportExcel = () => {
    const ws = XLSX.utils.json_to_sheet(
      report.folioRows.map((r) => ({
        Reference: r.ref,
        Property: r.property,
        Guest: r.guest,
        CheckIn: r.checkIn,
        CheckOut: r.checkOut,
        Source: r.source,
        Status: r.status,
        "Total (PKR)": r.total,
        "Sample Tax (PKR)": r.tax,
        "Balance (PKR)": r.balance,
      }))
    );
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Paramount_PMS_Report");
    XLSX.writeFile(wb, `paramount-pms-report-${selectedStartDate}.xlsx`);
    toast({
      title: "Excel Exported",
      description: `Downloaded paramount-pms-report-${selectedStartDate}.xlsx`,
      type: "success",
    });
  };

  const handleExportPdf = () => {
    const doc = new jsPDF();
    doc.setFontSize(16);
    doc.text("Paramount PMS — Operations Report", 14, 18);
    doc.setFontSize(10);
    doc.text(
      `Focus Date: ${formatDateDisplay(selectedStartDate)} | Occupancy: ${report.occupancyPct}% | Revenue: ${formatPKR(report.revenue)}`,
      14,
      26
    );

    autoTable(doc, {
      startY: 34,
      head: [["Ref", "Property", "Guest", "Dates", "Source", "Status", "Total"]],
      body: report.folioRows.map((r) => [
        r.ref,
        r.property,
        r.guest,
        `${r.checkIn} to ${r.checkOut}`,
        r.source,
        r.status,
        formatPKR(r.total),
      ]),
    });

    doc.save(`paramount-pms-report-${selectedStartDate}.pdf`);
    toast({
      title: "PDF Exported",
      description: `Downloaded paramount-pms-report-${selectedStartDate}.pdf`,
      type: "success",
    });
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-semibold text-slate-900">Reports</h1>
          <p className="text-sm text-slate-500">
            Occupancy, revenue, Sample tax, and booking source breakdown.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={handleExportExcel}>
            <FileSpreadsheet className="h-4 w-4 text-emerald-700" />
            Export Excel (.xlsx)
          </Button>
          <Button onClick={handleExportPdf}>
            <FileText className="h-4 w-4" />
            Export PDF
          </Button>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Occupancy</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {report.occupancyPct}%
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Arrivals</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {report.arrivals}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Departures</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {report.departures}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">In-house</div>
          <div className="mt-1 text-xl font-bold text-slate-900">
            {report.inHouse}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Revenue</div>
          <div className="mt-1 text-lg font-bold text-[#0E9AA7]">
            {formatPKR(report.revenue)}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-4">
          <div className="text-xs text-slate-500">Sample Tax</div>
          <div className="mt-1 text-lg font-bold text-slate-900">
            {formatPKR(report.taxCollected)}
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-5">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold text-slate-900">
            Booking Source Breakdown
          </h2>
          <span className="inline-flex items-center gap-1 text-xs text-slate-400">
            <Download className="h-3.5 w-3.5" />
            Ready for export
          </span>
        </div>
        <div className="mt-3 flex flex-wrap gap-3">
          {report.sourceBreakdown.map(([src, count]) => (
            <div
              key={src}
              className="rounded-lg border border-slate-200 bg-slate-50 px-4 py-2 text-xs"
            >
              <span className="font-semibold text-slate-800">{src}:</span>{" "}
              <span className="text-[#0E9AA7] font-bold">{count}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
