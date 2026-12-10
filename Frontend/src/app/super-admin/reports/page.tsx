
"use client";

import { useEffect, useState } from "react";
import api from "../../../lib/api";
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  Legend,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
} from "recharts";

import * as XLSX from "xlsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
interface ReportData {
  summary: {
    totalBookings: number;
    totalRevenue: number;
    pendingRevenue: number;
    totalHotels: number;
    activeHotels: number;
    totalRooms: number;
    occupiedPercentage: number;
  };
  bookingStatus: Record<string, number>;
  paymentStatus: Record<string, number>;
  occupancy: Record<string, number>;
  hotelPerformance: {
    hotelId: string;
    hotelName?: string;
    hotelCode?: string;
    totalBookings: number;
    revenue: number;
  }[];
  bookingTrend: {
    _id: string;
    totalBookings: number;
  }[];
}

const COLORS = ["#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6"];

export default function ReportsPage() {
  const [report, setReport] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");

  const fetchReports = async () => {
    try {
      setLoading(true);
      setError("");

      const token = localStorage.getItem("token");

      const response = await api.get("/reports", {
        params: {
          ...(startDate && { startDate }),
          ...(endDate && { endDate }),
        },
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setReport(response.data.data);
    } catch (err: any) {
      setError(
        err.response?.data?.message || "Unable to fetch reports"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, []);

  const formatCurrency = (amount: number) =>
    new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      maximumFractionDigits: 0,
    }).format(amount);

const handleExportExcel = () => {
  if (!report) return;

  const workbook = XLSX.utils.book_new();

  // 1. Summary Sheet
  const summaryData = [
    ["StayEase - Reports Summary"],
    ["Report Period", startDate || "All Time", endDate || "All Time"],
    [],
    ["Metric", "Value"],
    ["Total Bookings", report.summary.totalBookings],
    ["Total Revenue", report.summary.totalRevenue],
    ["Pending Revenue", report.summary.pendingRevenue],
    ["Total Hotels", report.summary.totalHotels],
    ["Active Hotels", report.summary.activeHotels],
    ["Total Rooms", report.summary.totalRooms],
    ["Room Occupancy (%)", report.summary.occupiedPercentage],
  ];

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.aoa_to_sheet(summaryData),
    "Summary"
  );

  // 2. Booking Status Sheet
  const bookingData = Object.entries(report.bookingStatus).map(
    ([status, count]) => ({
      Status: formatLabel(status),
      Bookings: count,
    })
  );

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(bookingData),
    "Booking Status"
  );

  // 3. Payment Status Sheet
  const paymentData = Object.entries(report.paymentStatus).map(
    ([status, count]) => ({
      Status: formatLabel(status),
      Bookings: count,
    })
  );

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(paymentData),
    "Payment Status"
  );

  // 4. Room Occupancy Sheet
  const occupancyData = Object.entries(report.occupancy).map(
    ([status, count]) => ({
      Status: formatLabel(status),
      Rooms: count,
    })
  );

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(occupancyData),
    "Room Occupancy"
  );

  // 5. Hotel Performance Sheet
  const hotelData = report.hotelPerformance.map((hotel) => ({
    "Hotel Name": hotel.hotelName || "Hotel not found",
    "Hotel Code": hotel.hotelCode || "-",
    "Total Bookings": hotel.totalBookings,
    Revenue: hotel.revenue,
  }));

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(hotelData),
    "Hotel Performance"
  );

  // 6. Booking Trend Sheet
  const trendData = report.bookingTrend.map((item) => ({
    Date: item._id,
    "Total Bookings": item.totalBookings,
  }));

  XLSX.utils.book_append_sheet(
    workbook,
    XLSX.utils.json_to_sheet(trendData),
    "Booking Trend"
  );

  const fileName = `StayEase_Report_${new Date()
    .toISOString()
    .slice(0, 10)}.xlsx`;

  XLSX.writeFile(workbook, fileName);
};

const handleExportPDF = () => {
  if (!report) return;

  const doc = new jsPDF();

  // Header
  doc.setFontSize(20);
  doc.setTextColor(30, 41, 59);
  doc.text("StayEase - Hotel Management System", 14, 20);

  doc.setFontSize(15);
  doc.text("Business Reports", 14, 30);

  doc.setFontSize(10);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Report Period: ${startDate || "All Time"} to ${endDate || "All Time"}`,
    14,
    38
  );
  doc.text(`Generated: ${new Date().toLocaleDateString("en-IN")}`, 14, 44);

  // Summary
  autoTable(doc, {
    startY: 52,
    head: [["Metric", "Value"]],
    body: [
      ["Total Bookings", String(report.summary.totalBookings)],
      ["Total Revenue", formatCurrency(report.summary.totalRevenue)],
      ["Pending Revenue", formatCurrency(report.summary.pendingRevenue)],
      ["Total Hotels", String(report.summary.totalHotels)],
      ["Active Hotels", String(report.summary.activeHotels)],
      ["Total Rooms", String(report.summary.totalRooms)],
      ["Room Occupancy", `${report.summary.occupiedPercentage}%`],
    ],
    theme: "grid",
    headStyles: { fillColor: [30, 41, 59] },
  });

  // Booking Status
  autoTable(doc, {
    head: [["Booking Status", "Total Bookings"]],
    body: Object.entries(report.bookingStatus).map(([status, count]) => [
      formatLabel(status),
      String(count),
    ]),
    theme: "grid",
    headStyles: { fillColor: [37, 99, 235] },
  });

  // Payment Status
  autoTable(doc, {
    head: [["Payment Status", "Total Bookings"]],
    body: Object.entries(report.paymentStatus).map(([status, count]) => [
      formatLabel(status),
      String(count),
    ]),
    theme: "grid",
    headStyles: { fillColor: [79, 70, 229] },
  });

  // Room Occupancy
  autoTable(doc, {
    head: [["Room Status", "Total Rooms"]],
    body: Object.entries(report.occupancy).map(([status, count]) => [
      formatLabel(status),
      String(count),
    ]),
    theme: "grid",
    headStyles: { fillColor: [5, 150, 105] },
  });

  // Hotel Performance
  autoTable(doc, {
    head: [["Hotel", "Code", "Bookings", "Revenue"]],
    body: report.hotelPerformance.map((hotel) => [
      hotel.hotelName || "Hotel not found",
      hotel.hotelCode || "-",
      String(hotel.totalBookings),
      formatCurrency(hotel.revenue),
    ]),
    theme: "grid",
    headStyles: { fillColor: [124, 58, 237] },
  });

  // Booking Trend
  autoTable(doc, {
    head: [["Date", "Total Bookings"]],
    body: report.bookingTrend.map((item) => [
      item._id,
      String(item.totalBookings),
    ]),
    theme: "grid",
    headStyles: { fillColor: [217, 119, 6] },
  });

  // Page Number
  const pageCount = doc.getNumberOfPages();

  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    doc.text(
      `StayEase | Page ${i} of ${pageCount}`,
      14,
      doc.internal.pageSize.height - 10
    );
  }

  doc.save(
    `StayEase_Report_${new Date().toISOString().slice(0, 10)}.pdf`
  );
};

  const formatLabel = (value: string) =>
    value
      .split("_")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");

  const bookingChartData = report
    ? Object.entries(report.bookingStatus).map(([name, value]) => ({
        name: formatLabel(name),
        value,
      }))
    : [];

  const occupancyChartData = report
    ? Object.entries(report.occupancy).map(([name, value]) => ({
        name: formatLabel(name),
        value,
      }))
    : [];

  const paymentChartData = report
    ? Object.entries(report.paymentStatus).map(([name, value]) => ({
        name: formatLabel(name),
        value,
      }))
    : [];

  const stats = report
    ? [
        {
          title: "Total Bookings",
          value: report.summary.totalBookings,
          icon: "📋",
          color: "bg-blue-50 text-blue-600",
        },
        {
          title: "Total Revenue",
          value: formatCurrency(report.summary.totalRevenue),
          icon: "₹",
          color: "bg-green-50 text-green-600",
        },
        {
          title: "Pending Revenue",
          value: formatCurrency(report.summary.pendingRevenue),
          icon: "◷",
          color: "bg-yellow-50 text-yellow-600",
        },
        {
          title: "Total Hotels",
          value: report.summary.totalHotels,
          icon: "🏨",
          color: "bg-purple-50 text-purple-600",
        },
        {
          title: "Total Rooms",
          value: report.summary.totalRooms,
          icon: "🛏️",
          color: "bg-indigo-50 text-indigo-600",
        },
        {
          title: "Room Occupancy",
          value: `${report.summary.occupiedPercentage}%`,
          icon: "📊",
          color: "bg-orange-50 text-orange-600",
        },
      ]
    : [];

  if (loading) {
    return (
      <div className="py-24 text-center text-slate-500">
        Loading reports...
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-white rounded-2xl p-10 text-center">
        <p className="text-red-600 font-medium">{error}</p>
        <button
          onClick={fetchReports}
          className="mt-4 px-5 py-2 bg-slate-900 text-white rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  if (!report) return null;

  return (
    <div className="space-y-7">
      {/* Date Filters */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm">
        <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-slate-800">
              Reports Overview
            </h2>
            <p className="text-sm text-slate-500 mt-1">
              Analyze your hotel's business performance
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3">
            <div>
              <label className="block text-xs text-slate-500 mb-1">
                Start Date
              </label>
              <input
                type="date"
                value={startDate}
                max={endDate || undefined}
                onChange={(e) => setStartDate(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs text-slate-500 mb-1">
                End Date
              </label>
              <input
                type="date"
                value={endDate}
                min={startDate || undefined}
                onChange={(e) => setEndDate(e.target.value)}
                className="border border-slate-200 rounded-xl px-3 py-2.5 text-sm"
              />
            </div>

            <button
              onClick={fetchReports}
              className="bg-slate-900 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-700"
            >
              Apply Filter
            </button>

            <button
              onClick={() => {
                setStartDate("");
                setEndDate("");
                setTimeout(fetchReports, 0);
              }}
              className="border border-slate-200 px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-slate-50"
            >
              Reset
            </button>
            <button
  onClick={handleExportExcel}
  className="bg-green-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-green-700"
>
  ↓ Export Excel
</button>
<button
  onClick={handleExportPDF}
  className="bg-red-600 text-white px-5 py-2.5 rounded-xl text-sm font-semibold hover:bg-red-700"
>
  ↓ Export PDF
</button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
        {stats.map((item) => (
          <div
            key={item.title}
            className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
          >
            <div className="flex justify-between items-center">
              <div>
                <p className="text-sm text-slate-500 font-medium">
                  {item.title}
                </p>
                <h3 className="text-2xl font-bold text-slate-800 mt-2">
                  {item.value}
                </h3>
              </div>
              <div
                className={`w-12 h-12 rounded-xl flex items-center justify-center text-xl font-bold ${item.color}`}
              >
                {item.icon}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking and Occupancy Charts */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 text-lg">
            Booking Status
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Booking distribution by status
          </p>

          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={bookingChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {bookingChartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <h3 className="font-bold text-slate-800 text-lg">
            Room Occupancy
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Current room status distribution
          </p>

          <div className="h-72 mt-4">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={occupancyChartData}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  outerRadius={95}
                  label
                >
                  {occupancyChartData.map((entry, index) => (
                    <Cell
                      key={entry.name}
                      fill={COLORS[index % COLORS.length]}
                    />
                  ))}
                </Pie>
                <Tooltip />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Booking Trend */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 text-lg">
          Booking Trend
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Daily booking activity
        </p>

        <div className="h-80 mt-5">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={report.bookingTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="_id" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Line
                type="monotone"
                dataKey="totalBookings"
                name="Bookings"
                stroke="#3B82F6"
                strokeWidth={3}
                activeDot={{ r: 7 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Hotel Performance */}
      <div className="bg-white border border-slate-200 rounded-2xl shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="font-bold text-slate-800 text-lg">
            Hotel Performance
          </h3>
          <p className="text-sm text-slate-500 mt-1">
            Booking and revenue comparison by hotel
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[650px] text-left">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-6 py-4">Hotel</th>
                <th className="px-6 py-4">Hotel Code</th>
                <th className="px-6 py-4">Bookings</th>
                <th className="px-6 py-4">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {report.hotelPerformance.map((hotel) => (
                <tr key={hotel.hotelId} className="hover:bg-slate-50">
                  <td className="px-6 py-4 font-semibold text-slate-800">
                    {hotel.hotelName || "Hotel not found"}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-500">
                    {hotel.hotelCode || "-"}
                  </td>
                  <td className="px-6 py-4 text-sm text-slate-700">
                    {hotel.totalBookings}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-green-700">
                    {formatCurrency(hotel.revenue)}
                  </td>
                </tr>
              ))}

              {report.hotelPerformance.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-10 text-center text-slate-500">
                    No hotel performance data found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Payment Status */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
        <h3 className="font-bold text-slate-800 text-lg">
          Payment Status
        </h3>
        <p className="text-sm text-slate-500 mt-1">
          Payment distribution across bookings
        </p>

        <div className="h-72 mt-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={paymentChartData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Legend />
              <Bar
                dataKey="value"
                name="Bookings"
                fill="#6366F1"
                radius={[8, 8, 0, 0]}
              />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
