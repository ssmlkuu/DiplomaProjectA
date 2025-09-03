import React, { useEffect, useState } from "react";
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, LineChart, Line, CartesianGrid, ResponsiveContainer } from "recharts";
import { motion, AnimatePresence } from "framer-motion";
import { useTheme } from "../../context/ThemeContext.jsx";
import { useAuth } from "../../context/AuthContext.jsx";

const COLORS = ["#f59c9e", "#84cc16", "#38bdf8", "#facc15", "#c084fc", "#ec4899", "#34d399", "#f97316"];

const endpointMap = [
    { url: "/api/admin-panel/product-category-distribution", key: "categoryData" },
    { url: "/api/admin-panel/average-rating-by-category", key: "ratingData", withParams: true },
    { url: "/api/admin-panel/average-price-by-category", key: "priceData" },
    { url: "/api/admin-panel/top-products-by-orders", key: "topProducts" },
    { url: "/api/admin-panel/revenue-by-category", key: "revenueData" },
    { url: "/api/admin-panel/sales-over-time", key: "salesData", withParams: true },
    { url: "/api/admin-panel/cart-to-order-funnel", key: "funnelData" },
    { url: "/api/admin-panel/price-range-distribution", key: "priceRange" },
];

export default function AnalyticsDashboard() {
    const { theme, themeStyles } = useTheme();
    const { user } = useAuth();
    const [data, setData] = useState({});
    const [filters, setFilters] = useState({ categoryId: "", startDate: "", endDate: "" });

    useEffect(() => {
        if (!user?.isAdmin) return;
        const fetchAll = async () => {
            const results = {};
            for (const { url, key, withParams } of endpointMap) {
                let fetchUrl = url;
                if (withParams) {
                    const params = new URLSearchParams();
                    if (filters.categoryId) params.append("categoryId", filters.categoryId);
                    if (filters.startDate && filters.endDate) {
                        params.append("startDate", filters.startDate);
                        params.append("endDate", filters.endDate);
                    }
                    fetchUrl += `?${params.toString()}`;
                }
                const res = await fetch(fetchUrl);
                const json = await res.json();
                results[key] = json;
            }
            setData(results);
        };
        fetchAll();
    }, [filters, user]);

    return (
        <motion.div
            initial="hidden"
            animate="visible"
            variants={{
                hidden: { opacity: 0, y: 25 },
                visible: { opacity: 1, y: 0, transition: { staggerChildren: 0.08, delayChildren: 0.12 } }
            }}
        >
            <motion.div
                className="max-w-4xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 mb-10"
                initial={{ opacity: 0, y: 20, scale: 0.96 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ duration: 0.5, type: "spring" }}
            >
                <motion.select
                    className={`
                        p-3 rounded-xl border w-full transition-all duration-300 outline-none
                        ${theme === "dark"
                        ? "bg-[#232136] border-[#383858] text-gray-100 focus:shadow-pink-500/10 focus:border-pink-300"
                        : "bg-white border-[#fcd5d8] text-gray-800 focus:shadow-pink-300/40 focus:border-pink-300"}
                    `}
                    value={filters.categoryId}
                    onChange={e => setFilters(prev => ({ ...prev, categoryId: e.target.value }))}
                    whileFocus={{ scale: 1.03 }}
                >
                    <option value="">All Categories</option>
                    <option value="1">Manga</option>
                    <option value="2">Figure</option>
                    <option value="3">Poster</option>
                    <option value="4">Badge</option>
                    <option value="5">Clothing</option>
                    <option value="6">Accessories</option>
                    <option value="7">Funko Pop! Anime</option>
                    <option value="8">Stationery</option>
                </motion.select>
                <motion.input
                    type="date"
                    className={`
                        p-3 rounded-xl border w-full transition-all duration-300 outline-none
                        ${theme === "dark"
                        ? "bg-[#232136] border-[#383858] text-gray-100 focus:shadow-pink-500/10 focus:border-pink-300"
                        : "bg-white border-[#fcd5d8] text-gray-800 focus:shadow-pink-300/40 focus:border-pink-300"}
                    `}
                    value={filters.startDate}
                    onChange={e => setFilters(prev => ({ ...prev, startDate: e.target.value }))}
                    whileFocus={{ scale: 1.03 }}
                />
                <motion.input
                    type="date"
                    className={`
                        p-3 rounded-xl border w-full transition-all duration-300 outline-none
                        ${theme === "dark"
                        ? "bg-[#232136] border-[#383858] text-gray-100 focus:shadow-pink-500/10 focus:border-pink-300"
                        : "bg-white border-[#fcd5d8] text-gray-800 focus:shadow-pink-300/40 focus:border-pink-300"}
                    `}
                    value={filters.endDate}
                    onChange={e => setFilters(prev => ({ ...prev, endDate: e.target.value }))}
                    whileFocus={{ scale: 1.03 }}
                />
            </motion.div>

            <motion.div
                className="grid grid-cols-1 lg:grid-cols-2 gap-10"
                variants={{
                    hidden: {},
                    visible: { transition: { staggerChildren: 0.13, delayChildren: 0.13 } }
                }}
            >
                <ChartCard title="Products by Category">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <PieChart>
                                <Pie data={data.categoryData} dataKey="productCount" nameKey="category" outerRadius={100}>
                                    {data.categoryData?.map((_, index) => (
                                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Average Rating by Category">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={data.ratingData}>
                                <XAxis dataKey="category" />
                                <YAxis domain={[0, 5]} />
                                <Tooltip />
                                <Bar dataKey="averageRating">
                                    {data.ratingData?.map((_, index) => (
                                        <Cell key={`bar-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                </Bar>
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Average Price by Category">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={data.priceData}>
                                <XAxis dataKey="category" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="averagePrice" fill="#38bdf8" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Top Products by Orders">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={data.topProducts} layout="vertical">
                                <XAxis type="number" />
                                <YAxis type="category" dataKey="name" width={120} />
                                <Tooltip />
                                <Bar dataKey="orderCount" fill="#f97316" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Revenue by Category">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={data.revenueData}>
                                <XAxis dataKey="category" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="revenue" fill="#84cc16" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Sales Over Time">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <LineChart data={data.salesData}>
                                <XAxis dataKey="date" />
                                <YAxis />
                                <Tooltip />
                                <CartesianGrid stroke={theme === "dark" ? "#383858" : "#ccc"} strokeDasharray="5 5" />
                                <Line type="monotone" dataKey="revenue" stroke="#c084fc" strokeWidth={2} />
                            </LineChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Cart to Order Funnel">
                    <ChartAppear>
                        <div className="text-lg px-4">
                            <p>Items in Cart: <motion.strong initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45 }}>{data.funnelData?.cartItems}</motion.strong></p>
                            <p>Items Ordered: <motion.strong initial={{ scale: 0.85, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} transition={{ duration: 0.45, delay: 0.13 }}>{data.funnelData?.orderItems}</motion.strong></p>
                        </div>
                    </ChartAppear>
                </ChartCard>

                <ChartCard title="Price Range Distribution">
                    <ChartAppear>
                        <ResponsiveContainer width="100%" height={250}>
                            <BarChart data={data.priceRange}>
                                <XAxis dataKey="range" />
                                <YAxis />
                                <Tooltip />
                                <Bar dataKey="count" fill="#ec4899" />
                            </BarChart>
                        </ResponsiveContainer>
                    </ChartAppear>
                </ChartCard>
            </motion.div>
        </motion.div>
    );
}

function ChartCard({ title, children }) {
    const { theme, themeStyles } = useTheme();
    return (
        <motion.div
            className={`
                p-6 rounded-2xl border transition-all duration-300
                ${theme === "dark"
                ? "bg-[#232136] border-[#383858] text-gray-100"
                : "bg-white border-[#fcd5d8] text-gray-800"}
            `}
            initial={{ opacity: 0, y: 25, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 10, scale: 0.97 }}
            transition={{ duration: 0.55, type: "spring", damping: 20 }}
            whileHover={{ scale: 1.018 }}
        >
            <motion.h3
                className={`text-xl font-semibold mb-4 ${themeStyles.headingColor}`}
                initial={{ opacity: 0, x: -15 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.44 }}
            >
                {title}
            </motion.h3>
            {children}
        </motion.div>
    );
}

function ChartAppear({ children }) {
    return (
        <motion.div
            initial={{ opacity: 0, y: 22, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.5, type: "spring", damping: 18 }}
        >
            {children}
        </motion.div>
    );
}
