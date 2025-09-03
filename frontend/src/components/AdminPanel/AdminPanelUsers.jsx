import React, { useEffect, useState, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../context/ThemeContext.jsx";
import { Edit2, User as UserIcon, Mail } from "lucide-react";

export default function AdminPanelUsers() {
    const { themeStyles, theme } = useTheme();
    const [users, setUsers] = useState([]);
    const [total, setTotal] = useState(0);
    const [page, setPage] = useState(1);
    const [perPage] = useState(15);
    const [filters, setFilters] = useState({ searchId: "" });
    const [editingUser, setEditingUser] = useState(null);
    const [editData, setEditData] = useState({});
    const [avatarFile, setAvatarFile] = useState(null);
    const avatarInputRef = useRef();

    const fetchUsers = async () => {
        const params = new URLSearchParams({
            page,
            perPage,
            ...(filters.searchId && { searchId: filters.searchId }),
        });
        const res = await fetch(`/api/admin-panel/users?${params}`);
        const json = await res.json();
        setUsers(json.users || []);
        setTotal(json.total || 0);
    };

    useEffect(() => {
        fetchUsers();
    }, [page, filters]);

    const openEdit = (user) => {
        setEditingUser(user);
        setEditData({
            name: user.name || "",
            email: user.email || "",
            avatar: user.avatar || "",
        });
        setAvatarFile(null);
    };

    const handleAvatarChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setAvatarFile(e.target.files[0]);
            const reader = new FileReader();
            reader.onload = () => {
                setEditData(d => ({ ...d, avatar: reader.result }));
            };
            reader.readAsDataURL(e.target.files[0]);
        }
    };

    const handleSave = async () => {
        let avatarUrl = editData.avatar;
        if (avatarFile) {
            const formData = new FormData();
            formData.append("avatar", avatarFile);
            const res = await fetch(`/api/users/avatar`, {
                method: "POST",
                body: formData,
                credentials: "include"
            });
            const json = await res.json();
            // json.avatar возвращает путь типа /uploads/avatars/xxx.jpg
            avatarUrl = json.avatar || avatarUrl;
        }
        await fetch(`/api/admin-panel/users/${editingUser.id}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...editData, avatar: avatarUrl }),
        });
        setEditingUser(null);
        fetchUsers();
    };

    const getAvatarSrc = (avatar) => {
        if (!avatar) return "/default-avatar.png";
        if (avatar.startsWith("http")) return avatar;
        return `http://localhost:5000${avatar}`;
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, type: "spring", damping: 20 }}
        >
            <motion.div
                className="mb-6 flex flex-wrap gap-3 items-end"
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
            >
                <motion.input
                    type="text"
                    placeholder="Search by User ID"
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
                        <th className="px-4 py-3 font-bold">Avatar</th>
                        <th className="px-4 py-3 font-bold">Name</th>
                        <th className="px-4 py-3 font-bold">Email</th>
                        <th className="px-4 py-3 font-bold">Admin</th>
                        <th className="px-4 py-3 font-bold">Created</th>
                        <th className="px-4 py-3"></th>
                    </tr>
                    </thead>
                    <tbody>
                    {users.map(user => (
                        <motion.tr
                            key={user.id}
                            initial={{ opacity: 0, y: 14 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.27, type: "spring", damping: 20 }}
                            className={`
                                border-t
                                ${theme === "dark" ? "border-[#383858]" : "border-[#fcd5d8]"}
                                hover:bg-pink-100/10 transition
                            `}
                        >
                            <td className="px-4 py-2">{user.id}</td>
                            <td className="px-4 py-2">
                                <img
                                    src={getAvatarSrc(user.avatar)}
                                    alt="avatar"
                                    className="w-10 h-10 rounded-full object-cover border"
                                />
                            </td>
                            <td className="px-4 py-2">{user.name}</td>
                            <td className="px-4 py-2">{user.email}</td>
                            <td className="px-4 py-2">
                                {user.isAdmin ? (
                                    <span className="inline-block px-2 py-0.5 bg-pink-200 text-pink-900 rounded text-xs font-bold dark:bg-pink-600 dark:text-white">Yes</span>
                                ) : (
                                    <span className="inline-block px-2 py-0.5 bg-gray-200 text-gray-800 rounded text-xs font-bold dark:bg-gray-600 dark:text-gray-100">No</span>
                                )}
                            </td>
                            <td className="px-4 py-2">{user.createdAt && new Date(user.createdAt).toLocaleDateString()}</td>
                            <td className="px-4 py-2">
                                <motion.button
                                    className={`hover:text-pink-500 transition`}
                                    whileTap={{ scale: 0.87 }}
                                    onClick={() => openEdit(user)}
                                >
                                    <Edit2 size={20} />
                                </motion.button>
                            </td>
                        </motion.tr>
                    ))}
                    {users.length === 0 && (
                        <tr>
                            <td colSpan={7} className="text-center p-6 text-neutral-400">No users found</td>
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
                        : "bg-[#ffeef1] text-[#e93b81] hover:bg-pink-200 border border-[#fcd5d8]"}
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
                        : "bg-[#ffeef1] text-[#e93b81] hover:bg-pink-200 border border-[#fcd5d8]"}
                    `}
                    disabled={page >= Math.ceil(total / perPage)}
                    onClick={() => setPage(p => p + 1)}
                >Next</button>
            </div>

            <AnimatePresence>
                {editingUser && (
                    <motion.div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/70"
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
                                onClick={() => setEditingUser(null)}
                            >×</button>
                            <h2 className={`text-2xl font-bold mb-4 ${themeStyles.headingColor}`}>Edit User #{editingUser.id}</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className={`block text-sm mb-1 ${theme === "dark" ? "text-pink-200" : "text-gray-700"}`}>Name</label>
                                    <div className="relative flex items-center">
                                        <input
                                            type="text"
                                            className={`
                                                w-full p-3 rounded-xl border pl-9 outline-none
                                                ${theme === "dark"
                                                ? "bg-[#191823] border-[#333] text-white focus:border-pink-400"
                                                : "bg-white border-[#fcd5d8] text-gray-800 focus:border-pink-400"
                                            }
                                            `}
                                            value={editData.name}
                                            onChange={e => setEditData(d => ({ ...d, name: e.target.value }))}
                                        />
                                        <UserIcon size={18} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className={`block text-sm mb-1 ${theme === "dark" ? "text-pink-200" : "text-gray-700"}`}>Email</label>
                                    <div className="relative flex items-center">
                                        <input
                                            type="email"
                                            className={`
                                                w-full p-3 rounded-xl border pl-9 outline-none
                                                ${theme === "dark"
                                                ? "bg-[#191823] border-[#333] text-white focus:border-pink-400"
                                                : "bg-white border-[#fcd5d8] text-gray-800 focus:border-pink-400"
                                            }
                                            `}
                                            value={editData.email}
                                            onChange={e => setEditData(d => ({ ...d, email: e.target.value }))}
                                        />
                                        <Mail size={18} className="absolute left-2 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none" />
                                    </div>
                                </div>
                                <div>
                                    <label className={`block text-sm mb-1 ${theme === "dark" ? "text-pink-200" : "text-gray-700"}`}>Avatar</label>
                                    <div className="flex items-center gap-4">
                                        <img
                                            src={getAvatarSrc(editData.avatar)}
                                            alt="avatar"
                                            className="w-14 h-14 rounded-full border object-cover"
                                        />
                                        <input
                                            type="file"
                                            accept="image/*"
                                            ref={avatarInputRef}
                                            className="hidden"
                                            onChange={handleAvatarChange}
                                        />
                                        <button
                                            className={`
                                                px-4 py-2 rounded-xl font-semibold transition
                                                ${theme === "dark"
                                                ? "bg-pink-600 text-white hover:bg-pink-500"
                                                : "bg-pink-100 text-pink-800 hover:bg-pink-200"}
                                            `}
                                            onClick={() => avatarInputRef.current.click()}
                                        >
                                            Change Avatar
                                        </button>
                                    </div>
                                </div>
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
