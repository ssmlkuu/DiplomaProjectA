import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../context/ThemeContext";
import { useAuth } from "../context/AuthContext";
import { Navigate } from "react-router-dom";
import Header from "../components/Header.jsx";
import Footer from "../components/Footer.jsx";
import AnalyticsDashboard from "../components/AdminPanel/AdminPanelAnalytics.jsx";
import AdminPanelOrders from "../components/AdminPanel/AdminPanelOrders.jsx";
import AdminPanelUsers from "../components/AdminPanel/AdminPanelUsers.jsx";

const ADMIN_SECTIONS = [
    { key: "analytics", label: "Analytics", icon: "📊", color: "from-pink-400 to-pink-600" },
    { key: "orders", label: "Order management", icon: "📦", color: "from-blue-400 to-blue-600" },
    { key: "users", label: "User management", icon: "👥", color: "from-green-400 to-green-600" },
];

export default function AdminPanelPage() {
    const { themeStyles, theme } = useTheme();
    const { user, loading } = useAuth();
    const [section, setSection] = useState(null);

    if (!loading && !user?.isAdmin) return <Navigate to="/" replace />;

    return (
        <div
            className={`
                min-h-screen flex flex-col transition-colors duration-300
                ${theme === "dark"
                ? "bg-gradient-to-br from-[#181924] via-[#191725] to-[#23242a]"
                : "bg-gradient-to-br from-[#fdf6fa] via-[#fff] to-[#ffeaf3]"}
            `}
        >
            <Header />
            <main className="flex-grow container mx-auto p-6">
                <motion.h1
                    className={`text-4xl font-extrabold text-center mb-12 tracking-tight ${themeStyles.headingColor}`}
                    initial={{ opacity: 0, y: -30, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    transition={{ duration: 0.7, type: "spring", stiffness: 110 }}
                >
                    <span
                        className={`
                            bg-gradient-to-br from-[#f59c9e] via-pink-500 to-purple-400 bg-clip-text text-transparent
                            drop-shadow-[0_3px_15px_rgba(245,156,158,0.12)]
                        `}
                    >
                        Admin Panel
                    </span>
                </motion.h1>

                {!section && (
                    <motion.div
                        className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-8"
                        initial={{ opacity: 0, scale: 0.92 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.4 }}
                    >
                        {ADMIN_SECTIONS.map(({ key, label, icon, color }) => (
                            <motion.button
                                key={key}
                                whileHover={{
                                    scale: 1.06,
                                    boxShadow: theme === "dark"
                                        ? "0 6px 24px 0 #a84d5f22,0 1.5px 8px 0 #f59c9e16"
                                        : "0 6px 24px 0 #f59c9e26,0 1.5px 8px 0 #fbcfe8"
                                }}
                                whileTap={{ scale: 0.98 }}
                                className={`
                                    group flex flex-col items-center p-8 rounded-3xl border
                                    transition text-xl font-semibold cursor-pointer select-none
                                    shadow-lg ring-0 outline-none focus:ring-2 ring-pink-400
                                    ${theme === "dark"
                                    ? "bg-gradient-to-b from-[#1e1c28]/80 to-[#2b2838]/90 border-[#383858]"
                                    : "bg-gradient-to-b from-[#ffeef6]/60 to-[#fff] border-[#fcd5d8]"}
                                    hover:scale-105 active:scale-98
                                `}
                                onClick={() => setSection(key)}
                            >
                                <span
                                    className={`
                                        text-5xl mb-3 transition group-hover:scale-110
                                        bg-gradient-to-br ${color} bg-clip-text text-transparent
                                    `}
                                >
                                    {icon}
                                </span>
                                <span
                                    className={`
                                        text-lg font-bold ${theme === "dark" ? "text-white" : "text-[#de2878]"}
                                    `}
                                >
                                    {label}
                                </span>
                            </motion.button>
                        ))}
                    </motion.div>
                )}

                <AnimatePresence mode="wait">
                    {section === "analytics" && (
                        <motion.div
                            key="analytics"
                            initial={{ opacity: 0, y: 40, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 30, scale: 0.97 }}
                            transition={{ duration: 0.5, type: "spring", damping: 18 }}
                        >
                            <SectionHeader
                                title={ADMIN_SECTIONS.find(s => s.key === section).label}
                                onBack={() => setSection(null)}
                                theme={theme}
                            />
                            <AnalyticsDashboard />
                        </motion.div>
                    )}

                    {section === "orders" && (
                        <motion.div
                            key="orders"
                            initial={{ opacity: 0, y: 40, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 30, scale: 0.97 }}
                            transition={{ duration: 0.5, type: "spring", damping: 18 }}
                        >
                            <SectionHeader title="Order management" onBack={() => setSection(null)} theme={theme} />
                            <AdminPanelOrders />
                        </motion.div>
                    )}

                    {section === "users" && (
                        <motion.div
                            key="users"
                            initial={{ opacity: 0, y: 40, scale: 0.98 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: 30, scale: 0.97 }}
                            transition={{ duration: 0.5, type: "spring", damping: 18 }}
                        >
                            <SectionHeader title="User Management" onBack={() => setSection(null)} theme={theme} />
                            <AdminPanelUsers />
                        </motion.div>
                    )}
                </AnimatePresence>
            </main>
            <Footer />
        </div>
    );
}

function SectionHeader({ title, onBack, theme }) {
    return (
        <motion.div
            className="mb-8 flex items-center gap-5"
            initial={{ opacity: 0, x: -24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, type: "spring", stiffness: 70 }}
        >
            <button
                className={`
                    px-5 py-2 rounded-xl font-bold transition
                    ${theme === "dark"
                    ? "bg-[#181824] text-pink-200 hover:bg-[#31213f] border border-pink-400/25"
                    : "bg-[#ffeef1] text-[#e93b81] hover:bg-pink-100 border border-[#fcd5d8]"}
                `}
                onClick={onBack}
            >
                ← Back to menu
            </button>
            <span
                className={`
                    text-3xl font-extrabold tracking-tight
                    bg-gradient-to-r from-pink-400 to-purple-400 bg-clip-text text-transparent
                    drop-shadow-[0_2px_10px_rgba(245,156,158,0.12)]
                `}
            >
                {title}
            </span>
        </motion.div>
    );
}
