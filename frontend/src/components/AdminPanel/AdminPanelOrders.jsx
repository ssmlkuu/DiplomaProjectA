import React, { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../context/ThemeContext.jsx";
import { Edit2 } from "lucide-react";

const STATUS_OPTIONS = [
    { value: "", label: "All statuses" },
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "cancelled", label: "Cancelled" },
];

export default function AdminPanelOrders() {
    const { themeStyles, theme } = useTheme();
    const [orders, setOrders] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [perPage] = useState(15);
    const [filters, setFilters] = useState({ searchId: "", status: "" });
    const [editingOrder, setEditingOrder] = useState(null);
    const [editData, setEditData] = useState({});

    const fetchOrders = async () => {
        const params = new URLSearchParams({
            page,
            perPage,
            ...(filters.status && { status: filters.status }),
            ...(filters.searchId && { searchId: filters.searchId }),
        });
        const res = await fetch(`/api/admin-panel/orders?${params}`);
        const json = await res.json();
        setOrders(json.orders || []);
        setTotal(json.total || 0);
    };

    useEffect(() => {
        fetchOrders();
    }, [page, filters]);

    const openEdit = (order) => {
        setEditingOrder(order);
        setEditData({
            status: order.status,
            fullName: order.fullName || "",
            street: order.street || "",
            city: order.city || "",
            postalCode: order.postalCode || "",
            phone: order.phone || "",
        });
    };

    const handleSave = async () => {
        await fetch(`/api/admin-panel/orders/${editingOrder.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(editData),
        });
        setEditingOrder(null);
        fetchOrders();
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, type: "spring", damping: 20 }}
        >
            <motion.div
                className="mb-8 flex flex-wrap gap-3 items-end"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <motion.input
                    type="text"
                    placeholder="Search by Order ID"
                    className={`
                        p-3 rounded-xl border outline-none transition 
                        ${theme === "dark"
                        ? "bg-[#191823] border-[#333] text-white placeholder-gray-400 focus:border-pink-400"
                        : "bg-white border-[#fcd5d8] text-gray-800 placeholder-gray-400 focus:border-pink-400"
                    }
                        focus:ring-2 ring-pink-300
                    `}
                    value={filters.searchId}
                    onChange={e => setFilters(f => ({ ...f, searchId: e.target.value }))}
                    whileFocus={{ scale: 1.04 }}
                />
                <motion.select
                    className={`
                        p-3 rounded-xl border outline-none transition
                        ${theme === "dark"
                        ? "bg-[#191823] border-[#333] text-white focus:border-pink-400"
                        : "bg-white border-[#fcd5d8] text-gray-800 focus:border-pink-400"
                    }
                        focus:ring-2 ring-pink-300
                    `}
                    value={filters.status}
                    onChange={e => setFilters(f => ({ ...f, status: e.target.value }))}
                    whileFocus={{ scale: 1.04 }}
                >
                    {STATUS_OPTIONS.map(opt => (
                        <option key={opt.value} value={opt.value}>{opt.label}</option>
                    ))}
                </motion.select>
            </motion.div>

            <div className="overflow-x-auto">
                <table
                    className={`
                        min-w-full rounded-2xl text-sm
                        ${theme === "dark"
                        ? "bg-[#232135] text-white"
                        : "bg-white/80 text-gray-800"}
                        shadow-lg border
                        ${theme === "dark"
                        ? "border-[#383858]"
                        : "border-[#fcd5d8]"}
                    `}
                >
                    <thead>
                    <tr>
                        <th className="px-4 py-3 font-bold">ID</th>
                        <th className="px-4 py-3 font-bold">Date</th>
                        <th className="px-4 py-3 font-bold">Status</th>
                        <th className="px-4 py-3 font-bold">Customer</th>
                        <th className="px-4 py-3 font-bold">Total</th>
                        <th className="px-4 py-3 font-bold">Address</th>
                        <th className="px-4 py-3"></th>
                    </tr>
                    </thead>
                    <tbody>
                    {orders.map(order => (
                        <motion.tr
                            key={order.id}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.27, type: "spring", damping: 20 }}
                            className={`
                                border-t
                                ${theme === "dark" ? "border-[#383858]" : "border-[#fcd5d8]"}
                                hover:bg-pink-100/10 transition
                            `}
                        >
                            <td className="px-4 py-2">{order.id}</td>
                            <td className="px-4 py-2">{order.createdAt && new Date(order.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-2 capitalize">
                                <span className={`
                                    px-3 py-1 rounded-full text-xs font-bold
                                    ${order.status === "pending" && (theme === "dark" ? "bg-yellow-700/60 text-yellow-200" : "bg-yellow-100 text-yellow-800")}
                                    ${order.status === "paid" && (theme === "dark" ? "bg-pink-600 text-white" : "bg-[#f59c9e] text-white")}
                                    ${order.status === "cancelled" && (theme === "dark" ? "bg-gray-700 text-gray-200" : "bg-gray-200 text-gray-700")}
                                `}>
                                    {order.status}
                                </span>
                            </td>
                            <td className="px-4 py-2">{order.user?.name || order.fullName || "—"}</td>
                            <td className="px-4 py-2 font-bold">
                                {order.items?.reduce((s, i) => s + i.product.price * i.quantity, 0).toFixed(2)}₴
                            </td>
                            <td className="px-4 py-2">
                                {[order.street, order.city, order.postalCode].filter(Boolean).join(", ")}
                            </td>
                            <td className="px-4 py-2">
                                <motion.button
                                    className="hover:text-pink-500 transition"
                                    whileTap={{ scale: 0.87 }}
                                    onClick={() => openEdit(order)}
                                >
                                    <Edit2 size={20} />
                                </motion.button>
                            </td>
                        </motion.tr>
                    ))}
                    {orders.length === 0 && (
                        <tr>
                            <td colSpan={7} className="text-center p-6 text-neutral-400">No orders found</td>
                        </tr>
                    )}
                    </tbody>
                </table>
            </div>

            <div className="flex justify-between items-center mt-6">
                <button
                    className={`
                        px-4 py-2 rounded-xl font-bold transition
                        ${theme === "dark"
                        ? "bg-[#23213a] text-pink-200 hover:bg-pink-700 border border-pink-400/25"
                        : "bg-[#ffeef1] text-[#e93b81] hover:bg-pink-100 border border-[#fcd5d8]"}
                    `}
                    disabled={page <= 1}
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                >Previous</button>
                <span className={`font-bold ${theme === "dark" ? "text-pink-100" : "text-pink-700"}`}>
                    {page} / {Math.ceil(total / perPage) || 1}
                </span>
                <button
                    className={`
                        px-4 py-2 rounded-xl font-bold transition
                        ${theme === "dark"
                        ? "bg-[#23213a] text-pink-200 hover:bg-pink-700 border border-pink-400/25"
                        : "bg-[#ffeef1] text-[#e93b81] hover:bg-pink-100 border border-[#fcd5d8]"}
                    `}
                    disabled={page >= Math.ceil(total / perPage)}
                    onClick={() => setPage(p => p + 1)}
                >Next</button>
            </div>

            <AnimatePresence>
                {editingOrder && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/60"
                        initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                        <motion.div
                            className={`
                                ${themeStyles.modalBg} ${themeStyles.modalBorder}
                                rounded-2xl p-8 max-w-lg w-full shadow-2xl relative transition
                            `}
                            style={{ background: theme === "dark" ? "#191823" : "#fff", opacity: 1 }}
                            initial={{ scale: 0.95, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.95, opacity: 0 }}
                        >
                            <button
                                className="absolute top-4 right-4 text-xl font-bold hover:text-pink-500 transition"
                                onClick={() => setEditingOrder(null)}
                            >×</button>
                            <h2 className={`text-2xl font-bold mb-4 ${themeStyles.headingColor}`}>Edit Order #{editingOrder.id}</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className={`block text-sm mb-1 ${theme === "dark" ? "text-pink-200" : "text-gray-700"}`}>Order Status</label>
                                    <select
                                        className={`
                                            w-full p-3 rounded-xl border outline-none
                                            ${theme === "dark"
                                            ? "bg-[#191823] border-[#333] text-white focus:border-pink-400"
                                            : "bg-white border-[#fcd5d8] text-gray-800 focus:border-pink-400"
                                        }
                                        `}
                                        value={editData.status}
                                        onChange={e => setEditData(d => ({ ...d, status: e.target.value }))}
                                    >
                                        {STATUS_OPTIONS.filter(s => s.value).map(opt => (
                                            <option key={opt.value} value={opt.value}>{opt.label}</option>
                                        ))}
                                    </select>
                                </div>
                                <InputField theme={theme} label="Full Name" value={editData.fullName} onChange={v => setEditData(d => ({ ...d, fullName: v }))} />
                                <InputField theme={theme} label="Street" value={editData.street} onChange={v => setEditData(d => ({ ...d, street: v }))} />
                                <InputField theme={theme} label="City" value={editData.city} onChange={v => setEditData(d => ({ ...d, city: v }))} />
                                <InputField theme={theme} label="Postal Code" value={editData.postalCode} onChange={v => setEditData(d => ({ ...d, postalCode: v }))} />
                                <InputField theme={theme} label="Phone" value={editData.phone} onChange={v => setEditData(d => ({ ...d, phone: v }))} />
                            </div>
                            <button
                                className={`
                                    mt-6 w-full py-3 rounded-xl font-bold text-lg transition
                                    ${theme === "dark"
                                    ? "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/10"
                                    : "bg-[#f59c9e] hover:bg-[#f9b5b6] text-white shadow"}
                                `}
                                onClick={handleSave}
                            >Save</button>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </motion.div>
    );
}

function InputField({ label, value, onChange, theme }) {
    return (
        <div>
            <label className={`block text-sm mb-1 ${theme === "dark" ? "text-pink-200" : "text-gray-700"}`}>{label}</label>
            <input
                type="text"
                className={`
                    w-full p-3 rounded-xl border outline-none
                    ${theme === "dark"
                    ? "bg-[#191823] border-[#333] text-white focus:border-pink-400"
                    : "bg-white border-[#fcd5d8] text-gray-800 focus:border-pink-400"
                }
                `}
                value={value}
                onChange={e => onChange(e.target.value)}
            />
        </div>
    );
}
