import React from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight } from "lucide-react";

const Recentregistration = ({ registrations }) => {

    const navigate = useNavigate();

    return (
        <div className="lg:col-span-2 min-w-0">

            {/* Header */}
            <div className="p-4 border-b border-slate-100 flex items-center justify-between">

                <h2 className="font-bold text-slate-800">
                    Recent Registrations
                </h2>

                <button
                    onClick={() => navigate("/members")}
                    className="flex items-center gap-1.5 text-sm font-semibold hover:text-yellow-600 transition-colors"
                >
                    View All
                    <ArrowRight size={16} />
                </button>

            </div>

            {/* Table */}
            <div className="overflow-x-auto bg-white border rounded-xl border-slate-200 shadow-md shadow-slate-100/60">

                <table className="w-full text-left min-w-[600px]">

                    <thead className="bg-slate-100">
                        <tr>
                            <th className="p-4 text-xs font-semibold text-slate-500">
                                MEMBER
                            </th>

                            <th className="p-4 text-xs font-semibold text-slate-500">
                                PHONE
                            </th>

                            <th className="p-4 text-xs font-semibold text-slate-500">
                                EMAIL
                            </th>

                            <th className="p-4 text-xs font-semibold text-slate-500">
                                PLAN
                            </th>

                            <th className="p-4 text-xs font-semibold text-slate-500 text-right">
                                JOIN DATE
                            </th>
                        </tr>
                    </thead>

                    <tbody>
                        {(registrations || []).map((m, i) => (
                            <tr
                                key={m.id || i}
                                className="border-t border-slate-100 hover:bg-slate-50 transition"
                            >
                                <td className="p-4 text-sm font-semibold text-slate-800 whitespace-nowrap">
                                    {m.name}
                                </td>

                                <td className="p-4 text-sm text-slate-600">
                                    {m.phone}
                                </td>

                                <td className="p-4 text-sm text-slate-600">
                                    {m.email}
                                </td>

                                <td className="p-4 text-sm text-slate-600">
                                    {m.plan?.name || "No Plan"}
                                </td>

                                <td className="p-4 text-sm text-right text-slate-500">
                                    {m.join_date}
                                </td>
                            </tr>
                        ))}
                    </tbody>

                </table>
            </div>
        </div>
    );
};

export default Recentregistration;