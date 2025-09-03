import prisma from "../../prisma/client.js";

const AdminPanelOrderService = {
    async getOrders({ page = 1, perPage = 15, status, searchId }) {
        const where = {};
        if (status) where.status = status;
        if (searchId) where.id = Number(searchId);

        const [orders, total] = await Promise.all([
            prisma.order.findMany({
                where,
                orderBy: { createdAt: "desc" },
                skip: (page - 1) * perPage,
                take: perPage,
                include: {
                    items: { include: { product: true } },
                    user: true,
                },
            }),
            prisma.order.count({ where }),
        ]);
        return { orders, total };
    },

    async getOrderById(id) {
        return prisma.order.findUnique({
            where: { id: Number(id) },
            include: {
                items: { include: { product: true } },
                user: true,
            },
        });
    },

    async updateOrder(id, data) {
        return prisma.order.update({
            where: { id: Number(id) },
            data,
        });
    }
};

export default AdminPanelOrderService;
