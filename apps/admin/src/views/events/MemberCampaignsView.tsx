import React, { useState } from "react";
import { StatusBadge } from "@lemonade/ui";
import dayjs from "dayjs";
import { useSelector } from "react-redux";
import { DEFAULT_PAGE_SIZE } from "@/lib/pagination";
import PaginationComp from "@/components/global/Pagination";
import { centerNumericColumns } from "@/utils/tableAlign";
import { capitalizeWords } from "@/utils/helper";
import type { RootState } from "@/redux/store";
import { useMemberCampaignsQuery } from "@/features/events/queries";

const HEADERS = ["MEMBER", "PROMOTED", "TYPE", "DAYS", "DAILY BUDGET", "AMOUNT", "ENDS", "STATUS"];

const naira = (value: string) => `₦${Number(value).toLocaleString()}`;

// Promotions members paid for on their own posts, businesses and tribes.
const MemberCampaignsView = ({ status = "" }: { status?: string }) => {
  const { isLoggedIn } = useSelector((state: RootState) => state.auth);
  const { data, isLoading } = useMemberCampaignsQuery({ enabled: isLoggedIn, status });
  const [page, setPage] = useState(1);
  const rows = data?.campaigns ?? [];
  const totalPages = Math.max(1, Math.ceil(rows.length / DEFAULT_PAGE_SIZE));
  const pageRows = rows.slice((page - 1) * DEFAULT_PAGE_SIZE, page * DEFAULT_PAGE_SIZE);

  return (
    <>
      <table className={`min-w-full table-auto border-collapse ${centerNumericColumns(HEADERS)}`}>
        <thead>
          <tr className="bg-mid-grey">
            {HEADERS.map((header) => (
              <th
                key={header}
                className="font-semiBold text-text-grey text-meta p-4 text-left leading-normal"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {pageRows.length > 0 ? (
            pageRows.map((row) => (
              <tr key={row.id} className="border-grey-20 h-18 border-b">
                <td className="p-4 font-sans text-sm font-medium">
                  {row.owner?.name ?? "N/A"}
                  <span className="text-text-grey block text-xs">@{row.owner?.username}</span>
                </td>
                <td className="p-4 font-sans text-sm font-medium">{row.title ?? "Removed"}</td>
                <td className="p-4 font-sans text-sm font-medium">
                  {capitalizeWords(row.target_type)}
                </td>
                <td className="p-4 font-sans text-sm font-medium">{row.days}</td>
                <td className="p-4 font-sans text-sm font-medium">{naira(row.daily_budget)}</td>
                <td className="p-4 font-sans text-sm font-medium">{naira(row.amount)}</td>
                <td className="p-4 font-sans text-sm font-medium">
                  {row.ends_at ? dayjs(row.ends_at).format("DD MMM, YYYY") : "N/A"}
                </td>
                <td className="p-4 font-sans text-sm font-medium">
                  <StatusBadge status={row.status} />
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={HEADERS.length} className="p-4 text-center text-sm text-gray-500">
                {isLoading ? "Loading..." : "No member promotions yet"}
              </td>
            </tr>
          )}
        </tbody>
      </table>
      <PaginationComp
        currentPage={page}
        totalPages={totalPages}
        onPageChange={setPage}
        perPage={DEFAULT_PAGE_SIZE}
      />
    </>
  );
};

export default MemberCampaignsView;
