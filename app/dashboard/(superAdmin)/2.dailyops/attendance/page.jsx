"use client";

import React, { useMemo, useState } from "react";
import {
  CalendarDays,
  Users,
  CheckCircle2,
  XCircle,
  Clock,
  ClipboardList,
  Search,
  RefreshCw,
  AlertCircle,
  GraduationCap,
  Layers,
  CalendarRange,
} from "lucide-react";

import useAssets from "@/API/useAssets";

// ============================================================
// HELPERS
// ============================================================

const getLocalDate = () => {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const getCurrentMonth = () => getLocalDate().slice(0, 7);

const getId = (item) =>
  String(item?.id || item?._id || item?.data?.id || item?.data?._id || "");

const getBatchName = (batch) =>
  batch?.data?.batchName || batch?.data?.name || "Unnamed batch";

const getClassName = (batch) =>
  batch?.data?.className || "Unassigned class";

const getStudentName = (record, student) =>
  record?.studentName ||
  student?.data?.studentNameEn ||
  student?.data?.studentNameBn ||
  student?.data?.name ||
  "Unnamed student";

const getStudentCode = (record, student) =>
  record?.studentCode ||
  student?.data?.serialNumber ||
  student?.data?.studentCode ||
  student?.data?.studentId ||
  "—";

const STATUS_CONFIG = {
  present: {
    label: "Present",
    color: "bg-green-50 text-green-700 border-green-200",
    icon: CheckCircle2,
  },
  absent: {
    label: "Absent",
    color: "bg-red-50 text-red-700 border-red-200",
    icon: XCircle,
  },
  late: {
    label: "Late",
    color: "bg-amber-50 text-amber-700 border-amber-200",
    icon: Clock,
  },
  excused: {
    label: "Excused",
    color: "bg-blue-50 text-blue-700 border-blue-200",
    icon: ClipboardList,
  },
};

const REPORT_TYPES = [
  { value: "daily", label: "Daily", icon: CalendarDays },
  { value: "monthly", label: "Monthly", icon: CalendarRange },
  { value: "class", label: "Class-wise", icon: GraduationCap },
  { value: "batch", label: "Batch-wise", icon: Layers },
];

// ============================================================
// ATTENDANCE CALCULATIONS
// ============================================================

const getAttendanceStats = (records) => {
  const total = records.length;

  const present = records.filter(
    (record) => record.status === "present",
  ).length;

  const absent = records.filter(
    (record) => record.status === "absent",
  ).length;

  const late = records.filter(
    (record) => record.status === "late",
  ).length;

  const excused = records.filter(
    (record) => record.status === "excused",
  ).length;

  return {
    total,
    present,
    absent,
    late,
    excused,
    attendanceRate:
      total > 0
        ? Math.round(((present + late) / total) * 100)
        : 0,
  };
};

const groupAttendance = (records, key) => {
  const groups = new Map();

  records.forEach((record) => {
    const groupKey = String(record[key] || "Unknown");

    if (!groups.has(groupKey)) {
      groups.set(groupKey, {
        key: groupKey,
        name: groupKey,
        records: [],
        dates: new Set(),
        students: new Set(),
      });
    }

    const group = groups.get(groupKey);

    group.records.push(record);
    group.dates.add(record.date);
    group.students.add(record.studentId);
  });

  return Array.from(groups.values()).map((group) => ({
    ...group,
    ...getAttendanceStats(group.records),
    sessions: group.dates.size,
    studentsCount: group.students.size,
  }));
};

// ============================================================
// COMPONENT
// ============================================================

const Attendance = () => {
  // ----------------------------------------------------------
  // STATE
  // ----------------------------------------------------------

  const [reportType, setReportType] = useState("daily");
  const [selectedDate, setSelectedDate] = useState(getLocalDate);
  const [selectedMonth, setSelectedMonth] = useState(getCurrentMonth);
  const [selectedBatch, setSelectedBatch] = useState("all");
  const [selectedClass, setSelectedClass] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [search, setSearch] = useState("");

  // ----------------------------------------------------------
  // FETCH DATA
  // ----------------------------------------------------------

  const {
    assets: batches = [],
    loading,
    error,
    getAssets: refreshBatches,
  } = useAssets({
    type: "batches",
    pagination: { page: 1, limit: 1000 },
  });

  const {
    assets: students = [],
    loading: studentsLoading,
    error: studentsError,
    getAssets: refreshStudents,
  } = useAssets({
    type: "student",
    pagination: { page: 1, limit: 1000 },
  });

  // ----------------------------------------------------------
  // REFRESH
  // ----------------------------------------------------------

  const handleRefresh = () => {
    refreshBatches();
    refreshStudents();
  };

  // ----------------------------------------------------------
  // STUDENT LOOKUP
  // ----------------------------------------------------------

  const studentById = useMemo(() => {
    const lookup = new Map();

    students.forEach((student) => {
      lookup.set(getId(student), student);
    });

    return lookup;
  }, [students]);

  // ----------------------------------------------------------
  // ALL ATTENDANCE RECORDS
  // ----------------------------------------------------------

  const allAttendanceRecords = useMemo(() => {
    const records = [];

    batches.forEach((batch) => {
      const batchId = getId(batch);
      const attendanceDays = batch?.data?.attendance || [];

      attendanceDays.forEach((day) => {
        if (!day?.date || !day?.records) return;

        Object.entries(day.records).forEach(([studentId, record]) => {
          const student = studentById.get(String(studentId));

          records.push({
            studentId: String(studentId),
            student,
            studentName: getStudentName(record, student),
            studentCode: getStudentCode(record, student),
            status: String(record?.status || "").toLowerCase(),
            batchId,
            batchName: getBatchName(batch),
            className: getClassName(batch),
            date: day.date,
            updatedAt: day.updatedAt || "",
          });
        });
      });
    });

    return records;
  }, [batches, studentById]);

  // ----------------------------------------------------------
  // DATE / REPORT FILTER
  // ----------------------------------------------------------

  const reportRecords = useMemo(() => {
    if (reportType === "daily") {
      return allAttendanceRecords.filter(
        (record) => record.date === selectedDate,
      );
    }

    if (reportType === "monthly") {
      return allAttendanceRecords.filter(
        (record) => record.date.startsWith(selectedMonth),
      );
    }

    return allAttendanceRecords;
  }, [
    allAttendanceRecords,
    reportType,
    selectedDate,
    selectedMonth,
  ]);

  // ----------------------------------------------------------
  // FILTER RECORDS
  // ----------------------------------------------------------

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    return reportRecords.filter((record) => {
      if (
        selectedBatch !== "all" &&
        record.batchId !== selectedBatch
      ) {
        return false;
      }

      if (
        selectedClass !== "all" &&
        record.className !== selectedClass
      ) {
        return false;
      }

      if (
        selectedStatus !== "all" &&
        record.status !== selectedStatus
      ) {
        return false;
      }

      if (query) {
        const searchable = [
          record.studentName,
          record.studentCode,
          record.batchName,
          record.className,
          record.studentId,
        ]
          .filter(Boolean)
          .join(" ")
          .toLowerCase();

        if (!searchable.includes(query)) return false;
      }

      return true;
    });
  }, [
    reportRecords,
    selectedBatch,
    selectedClass,
    selectedStatus,
    search,
  ]);

  // ----------------------------------------------------------
  // STATISTICS
  // ----------------------------------------------------------

  const statistics = useMemo(
    () => getAttendanceStats(filteredRecords),
    [filteredRecords],
  );

  // ----------------------------------------------------------
  // CLASS-WISE REPORT
  // ----------------------------------------------------------

  const classReports = useMemo(() => {
    return groupAttendance(filteredRecords, "className").sort(
      (a, b) => a.name.localeCompare(b.name),
    );
  }, [filteredRecords]);

  // ----------------------------------------------------------
  // BATCH-WISE REPORT
  // ----------------------------------------------------------

  const batchReports = useMemo(() => {
    return groupAttendance(filteredRecords, "batchId")
      .map((group) => {
        const batch = batches.find(
          (item) => getId(item) === group.key,
        );

        return {
          ...group,
          batchName: batch ? getBatchName(batch) : "Unknown batch",
          className: batch ? getClassName(batch) : "—",
        };
      })
      .sort((a, b) => a.batchName.localeCompare(b.batchName));
  }, [filteredRecords, batches]);

  // ----------------------------------------------------------
  // AVAILABLE FILTER OPTIONS
  // ----------------------------------------------------------

  const availableClasses = useMemo(() => {
    return [
      ...new Set(
        allAttendanceRecords
          .map((record) => record.className)
          .filter(Boolean),
      ),
    ].sort();
  }, [allAttendanceRecords]);

  const availableBatches = useMemo(() => {
    return batches.filter((batch) => {
      const hasAttendance = (batch?.data?.attendance || []).length > 0;

      if (!hasAttendance) return false;

      if (
        selectedClass !== "all" &&
        getClassName(batch) !== selectedClass
      ) {
        return false;
      }

      return true;
    });
  }, [batches, selectedClass]);

  // ----------------------------------------------------------
  // RESET FILTERS WHEN REPORT CHANGES
  // ----------------------------------------------------------

  const handleReportChange = (value) => {
    setReportType(value);
    setSelectedBatch("all");
    setSelectedClass("all");
    setSelectedStatus("all");
    setSearch("");
  };

  // ----------------------------------------------------------
  // LOADING / ERROR
  // ----------------------------------------------------------

  if (loading || studentsLoading) {
    return (
      <div className="flex min-h-[400px] items-center justify-center">
        <RefreshCw className="h-6 w-6 animate-spin text-zinc-400" />
      </div>
    );
  }

  if (error || studentsError) {
    const currentError = error || studentsError;

    return (
      <div className="rounded-xl border border-red-200 bg-white p-6">
        <div className="flex items-center gap-2 text-sm text-red-600">
          <AlertCircle size={18} />
          {currentError?.message || "Could not load attendance data."}
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="mt-4 rounded-lg bg-zinc-900 px-4 py-2 text-sm text-white"
        >
          Try again
        </button>
      </div>
    );
  }

  // ============================================================
  // RENDER
  // ============================================================

  return (
    <div className="space-y-6">
      {/* PAGE HEADER */}

      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900">
            Attendance
          </h1>

          <p className="mt-1 text-sm text-zinc-500">
            Monitor attendance across all classes and batches.
          </p>
        </div>

        <button
          type="button"
          onClick={handleRefresh}
          className="flex items-center justify-center gap-2 rounded-lg border border-zinc-200 bg-white px-4 py-2.5 text-sm font-medium text-zinc-700 hover:bg-zinc-50"
        >
          <RefreshCw size={15} />
          Refresh
        </button>
      </div>

      {/* REPORT TYPE */}

      <div className="flex flex-wrap gap-2 rounded-xl border border-zinc-200 bg-white p-2">
        {REPORT_TYPES.map((report) => {
          const Icon = report.icon;
          const active = reportType === report.value;

          return (
            <button
              key={report.value}
              type="button"
              onClick={() => handleReportChange(report.value)}
              className={`flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition ${
                active
                  ? "bg-zinc-900 text-white"
                  : "text-zinc-600 hover:bg-zinc-100"
              }`}
            >
              <Icon size={16} />
              {report.label}
            </button>
          );
        })}
      </div>

      {/* REPORT PERIOD */}

      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4 sm:flex-row sm:items-center">
        {reportType === "daily" && (
          <>
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
              <CalendarDays size={17} />
              Attendance date
            </div>

            <input
              type="date"
              value={selectedDate}
              onChange={(event) => setSelectedDate(event.target.value)}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-500"
            />

            <button
              type="button"
              onClick={() => setSelectedDate(getLocalDate())}
              className="text-sm font-medium text-zinc-600 hover:text-zinc-900"
            >
              Today
            </button>
          </>
        )}

        {reportType === "monthly" && (
          <>
            <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
              <CalendarRange size={17} />
              Attendance month
            </div>

            <input
              type="month"
              value={selectedMonth}
              onChange={(event) => setSelectedMonth(event.target.value)}
              className="rounded-lg border border-zinc-200 px-3 py-2 text-sm outline-none focus:border-zinc-500"
            />

            <span className="text-xs text-zinc-500">
              Based on recorded attendance sessions.
            </span>
          </>
        )}

        {reportType === "class" && (
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
            <GraduationCap size={18} />
            Class-wise attendance report
          </div>
        )}

        {reportType === "batch" && (
          <div className="flex items-center gap-2 text-sm font-medium text-zinc-700">
            <Layers size={18} />
            Batch-wise attendance report
          </div>
        )}
      </div>

      {/* FILTERS */}

      <div className="flex flex-col gap-3 rounded-xl border border-zinc-200 bg-white p-4">
        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search student, ID, class or batch..."
            className="w-full rounded-lg border border-zinc-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-zinc-500"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <select
            value={selectedClass}
            onChange={(event) => {
              setSelectedClass(event.target.value);
              setSelectedBatch("all");
            }}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-500"
          >
            <option value="all">All classes</option>

            {availableClasses.map((className) => (
              <option key={className} value={className}>
                {className}
              </option>
            ))}
          </select>

          <select
            value={selectedBatch}
            onChange={(event) => setSelectedBatch(event.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-500"
          >
            <option value="all">All batches</option>

            {availableBatches.map((batch) => (
              <option key={getId(batch)} value={getId(batch)}>
                {getBatchName(batch)}
              </option>
            ))}
          </select>

          <select
            value={selectedStatus}
            onChange={(event) => setSelectedStatus(event.target.value)}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-500"
          >
            <option value="all">All statuses</option>
            <option value="present">Present</option>
            <option value="absent">Absent</option>
            <option value="late">Late</option>
            <option value="excused">Excused</option>
          </select>
        </div>
      </div>

      {/* STATISTICS */}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard
          label="Total marked"
          value={statistics.total}
          icon={Users}
          color="zinc"
        />

        <StatCard
          label="Present"
          value={statistics.present}
          icon={CheckCircle2}
          color="green"
        />

        <StatCard
          label="Absent"
          value={statistics.absent}
          icon={XCircle}
          color="red"
        />

        <StatCard
          label="Late"
          value={statistics.late}
          icon={Clock}
          color="amber"
        />

        <StatCard
          label="Excused"
          value={statistics.excused}
          icon={ClipboardList}
          color="blue"
        />
      </div>

      {/* ATTENDANCE RATE */}

      <div className="rounded-xl border border-zinc-200 bg-white p-5">
        <div className="flex items-center justify-between gap-3">
          <div>
            <p className="text-sm font-medium text-zinc-700">
              Attendance rate
            </p>

            <p className="mt-1 text-xs text-zinc-500">
              Present and late records divided by all marked records.
            </p>
          </div>

          <span className="text-2xl font-semibold tabular-nums text-zinc-900">
            {statistics.attendanceRate}%
          </span>
        </div>

        <div className="mt-4 h-2 overflow-hidden rounded-full bg-zinc-100">
          <div
            className="h-full rounded-full bg-green-500 transition-all"
            style={{ width: `${statistics.attendanceRate}%` }}
          />
        </div>
      </div>

      {/* CLASS-WISE REPORT */}

      {reportType === "class" && (
        <ReportTable
          title="Class-wise attendance"
          subtitle="Attendance summary grouped by class."
          count={classReports.length}
          emptyMessage="No class attendance records found."
        >
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3 font-medium">Sessions</th>
                <th className="px-5 py-3 font-medium">Present</th>
                <th className="px-5 py-3 font-medium">Absent</th>
                <th className="px-5 py-3 font-medium">Late</th>
                <th className="px-5 py-3 font-medium">Excused</th>
                <th className="px-5 py-3 font-medium">Rate</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {classReports.map((report) => (
                <tr key={report.key} className="hover:bg-zinc-50">
                  <td className="px-5 py-3.5 font-medium text-zinc-800">
                    {report.name}
                  </td>

                  <td className="px-5 py-3.5 text-zinc-600">
                    {report.studentsCount}
                  </td>

                  <td className="px-5 py-3.5 text-zinc-600">
                    {report.sessions}
                  </td>

                  <td className="px-5 py-3.5 text-green-700">
                    {report.present}
                  </td>

                  <td className="px-5 py-3.5 text-red-700">
                    {report.absent}
                  </td>

                  <td className="px-5 py-3.5 text-amber-700">
                    {report.late}
                  </td>

                  <td className="px-5 py-3.5 text-blue-700">
                    {report.excused}
                  </td>

                  <td className="px-5 py-3.5 font-semibold text-zinc-800">
                    {report.attendanceRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ReportTable>
      )}

      {/* BATCH-WISE REPORT */}

      {reportType === "batch" && (
        <ReportTable
          title="Batch-wise attendance"
          subtitle="Attendance summary grouped by batch."
          count={batchReports.length}
          emptyMessage="No batch attendance records found."
        >
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500">
              <tr>
                <th className="px-5 py-3 font-medium">Batch</th>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Students</th>
                <th className="px-5 py-3 font-medium">Sessions</th>
                <th className="px-5 py-3 font-medium">Present</th>
                <th className="px-5 py-3 font-medium">Absent</th>
                <th className="px-5 py-3 font-medium">Late</th>
                <th className="px-5 py-3 font-medium">Excused</th>
                <th className="px-5 py-3 font-medium">Rate</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {batchReports.map((report) => (
                <tr key={report.key} className="hover:bg-zinc-50">
                  <td className="px-5 py-3.5 font-medium text-zinc-800">
                    {report.batchName}
                  </td>

                  <td className="px-5 py-3.5 text-zinc-600">
                    {report.className}
                  </td>

                  <td className="px-5 py-3.5 text-zinc-600">
                    {report.studentsCount}
                  </td>

                  <td className="px-5 py-3.5 text-zinc-600">
                    {report.sessions}
                  </td>

                  <td className="px-5 py-3.5 text-green-700">
                    {report.present}
                  </td>

                  <td className="px-5 py-3.5 text-red-700">
                    {report.absent}
                  </td>

                  <td className="px-5 py-3.5 text-amber-700">
                    {report.late}
                  </td>

                  <td className="px-5 py-3.5 text-blue-700">
                    {report.excused}
                  </td>

                  <td className="px-5 py-3.5 font-semibold text-zinc-800">
                    {report.attendanceRate}%
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </ReportTable>
      )}

      {/* DAILY / MONTHLY RECORDS */}

      {(reportType === "daily" || reportType === "monthly") && (
        <ReportTable
          title={
            reportType === "daily"
              ? "Daily attendance records"
              : "Monthly attendance records"
          }
          subtitle={
            reportType === "daily"
              ? selectedDate
              : `Attendance for ${selectedMonth}`
          }
          count={filteredRecords.length}
          emptyMessage="No attendance records found for the selected period and filters."
        >
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-zinc-50 text-xs text-zinc-500">
              <tr>
                {reportType === "monthly" && (
                  <th className="px-5 py-3 font-medium">Date</th>
                )}

                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Student ID</th>
                <th className="px-5 py-3 font-medium">Class</th>
                <th className="px-5 py-3 font-medium">Batch</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-zinc-100">
              {filteredRecords
                .slice()
                .sort((a, b) => {
                  if (a.date !== b.date) {
                    return b.date.localeCompare(a.date);
                  }

                  return a.studentName.localeCompare(b.studentName);
                })
                .map((record, index) => (
                  <tr
                    key={`${record.batchId}-${record.studentId}-${record.date}-${index}`}
                    className="hover:bg-zinc-50"
                  >
                    {reportType === "monthly" && (
                      <td className="px-5 py-3.5 text-zinc-600">
                        {record.date}
                      </td>
                    )}

                    <td className="px-5 py-3.5">
                      <span className="font-medium text-zinc-800">
                        {record.studentName}
                      </span>
                    </td>

                    <td className="px-5 py-3.5 text-zinc-500">
                      {record.studentCode}
                    </td>

                    <td className="px-5 py-3.5 text-zinc-600">
                      {record.className}
                    </td>

                    <td className="px-5 py-3.5 text-zinc-600">
                      {record.batchName}
                    </td>

                    <td className="px-5 py-3.5">
                      <StatusBadge status={record.status} />
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </ReportTable>
      )}
    </div>
  );
};

// ============================================================
// STAT CARD
// ============================================================

const STAT_COLORS = {
  zinc: "bg-zinc-100 text-zinc-700",
  green: "bg-green-50 text-green-700",
  red: "bg-red-50 text-red-700",
  amber: "bg-amber-50 text-amber-700",
  blue: "bg-blue-50 text-blue-700",
};

const StatCard = ({ label, value, icon: Icon, color }) => (
  <div className="rounded-xl border border-zinc-200 bg-white p-4">
    <div className="flex items-center justify-between">
      <span className="text-sm text-zinc-500">{label}</span>

      <div className={`rounded-lg p-2 ${STAT_COLORS[color]}`}>
        <Icon size={17} />
      </div>
    </div>

    <p className="mt-3 text-2xl font-semibold tabular-nums text-zinc-900">
      {value}
    </p>
  </div>
);

// ============================================================
// REPORT TABLE WRAPPER
// ============================================================

const ReportTable = ({
  title,
  subtitle,
  count,
  emptyMessage,
  children,
}) => {
  const isEmpty = count === 0;

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-200 bg-white">
      <div className="flex flex-col justify-between gap-2 border-b border-zinc-200 p-4 sm:flex-row sm:items-center">
        <div>
          <h2 className="font-semibold text-zinc-900">{title}</h2>

          <p className="mt-1 text-xs text-zinc-500">{subtitle}</p>
        </div>

        <span className="text-xs text-zinc-500">
          {count} {count === 1 ? "record" : "records"}
        </span>
      </div>

      {isEmpty ? (
        <div className="flex flex-col items-center justify-center px-4 py-16 text-center">
          <ClipboardList size={32} className="text-zinc-300" />

          <h3 className="mt-3 text-sm font-semibold text-zinc-700">
            No attendance records found
          </h3>

          <p className="mt-1 max-w-sm text-xs text-zinc-500">
            {emptyMessage}
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">{children}</div>
      )}
    </div>
  );
};

// ============================================================
// STATUS BADGE
// ============================================================

const StatusBadge = ({ status }) => {
  const config = STATUS_CONFIG[status];

  if (!config) {
    return (
      <span className="rounded-full border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs text-zinc-600">
        {status || "Unknown"}
      </span>
    );
  }

  const Icon = config.icon;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-medium ${config.color}`}
    >
      <Icon size={13} />
      {config.label}
    </span>
  );
};

export default Attendance;