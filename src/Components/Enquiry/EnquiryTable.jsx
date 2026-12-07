
import React from "react";
import { Trash2 } from "lucide-react";

const EnquiryTable = ({
    enquiries = [],
    loading = false,
    onDelete,
    userRole,
}) => {
    // Get role from props or logged-in user
    let storedRole = "";

    try {
        const adminUser = JSON.parse(
            localStorage.getItem("adminUser") || "{}"
        );
        storedRole = adminUser.role || "";
    } catch (error) {
        console.error("Error reading adminUser:", error);
    }

    const role = userRole || storedRole;

    // Branch column only for Tenant Admin
    const showBranch = role === "TENANT_ADMIN";

    // Delete permission
    const canManageActions =
        role === "TENANT_ADMIN" ||
        role === "BRANCH_ADMIN";

    const columnCount =
        4 +
        (showBranch ? 1 : 0) +
        (canManageActions ? 1 : 0);

    return (
        <div className="bg-white rounded-xl border border-slate-100 shadow-sm overflow-x-auto">
            <table className="w-full min-w-[800px]">
                <thead className="bg-slate-100 border-b border-slate-200">
                    <tr>
                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-600">
                            NAME
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-600">
                            PHONE
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-600">
                            PLAN
                        </th>

                        <th className="px-6 py-4 text-left text-xs font-bold text-slate-600">
                            DATE
                        </th>

                        {showBranch && (
                            <th className="px-6 py-4 text-left text-xs font-bold text-slate-600">
                                BRANCH
                            </th>
                        )}

                        {canManageActions && (
                            <th className="px-6 py-4 text-center text-xs font-bold text-slate-600">
                                ACTION
                            </th>
                        )}
                    </tr>
                </thead>

                <tbody>
                    {loading ? (
                        <tr>
                            <td
                                colSpan={columnCount}
                                className="px-6 py-4 text-center text-slate-500"
                            >
                                Loading...
                            </td>
                        </tr>
                    ) : enquiries.length > 0 ? (
                        enquiries.map((enquiry) => (
                            <tr
                                key={enquiry.id}
                                className="hover:bg-slate-50 border-b border-slate-100"
                            >
                                <td className="px-6 py-4">
                                    {enquiry.name}
                                </td>

                                <td className="px-6 py-4">
                                    {enquiry.phone}
                                </td>

                                <td className="px-6 py-4">
                                    {enquiry.plan_name ||
                                        enquiry.plan ||
                                        "-"}
                                </td>

                                <td className="px-6 py-4">
                                    {enquiry.date || "-"}
                                </td>

                                {showBranch && (
                                    <td className="px-6 py-4">
                                        {enquiry.branch_name ||
                                            enquiry.branch?.name ||
                                            "-"}
                                    </td>
                                )}

                                {canManageActions && (
                                    <td className="px-6 py-4 text-center">
                                        <button
                                            type="button"
                                            onClick={() => onDelete?.(enquiry)}
                                            disabled={!onDelete}
                                            className="p-2 rounded-md hover:bg-red-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                            title="Delete enquiry"
                                            aria-label={`Delete enquiry for ${enquiry.name}`}
                                        >
                                            <Trash2
                                                size={16}
                                                className="text-red-600"
                                            />
                                        </button>
                                    </td>
                                )}
                            </tr>
                        ))
                    ) : (
                        <tr>
                            <td
                                colSpan={columnCount}
                                className="px-6 py-4 text-center text-slate-500"
                            >
                                No enquiries found.
                            </td>
                        </tr>
                    )}
                </tbody>
            </table>
        </div>
    );
};

export default EnquiryTable;
