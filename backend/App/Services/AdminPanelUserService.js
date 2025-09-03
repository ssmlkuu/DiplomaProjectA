import prisma from "../../prisma/client.js";

const AdminPanelUserService = {
    async getUsers({ page = 1, perPage = 15, searchId }) {
        const where = {};
        if (searchId) where.id = Number(searchId);

        const [users, total] = await Promise.all([
            prisma.user.findMany({
                where,
                skip: (page - 1) * perPage,
                take: perPage,
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    name: true,
                    email: true,
                    avatar: true,
                    isAdmin: true,
                    createdAt: true,
                },
            }),
            prisma.user.count({ where }),
        ]);
        return { users, total };
    },

    async getUserById(id) {
        return prisma.user.findUnique({
            where: { id: Number(id) },
            select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                isAdmin: true,
                createdAt: true,
            },
        });
    },

    async updateUser(id, data) {
        const update = { name: data.name, email: data.email, avatar: data.avatar };
        return prisma.user.update({
            where: { id: Number(id) },
            data: update,
            select: {
                id: true,
                name: true,
                email: true,
                avatar: true,
                isAdmin: true,
                createdAt: true,
            },
        });
    }
};

export default AdminPanelUserService;
