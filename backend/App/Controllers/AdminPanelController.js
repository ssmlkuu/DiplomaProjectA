import AdminPanelService from "../Services/AdminPanelService.js";
import AdminPanelOrderService from "../Services/AdminPanelOrderService.js";
import AdminPanelUserService from "../Services/AdminPanelUserService.js";

const AdminPanelController = {
    async productCategoryDistribution(req, res) {
        const data = await AdminPanelService.getProductCategoryDistribution();
        res.json(data);
    },
    async averageRatingByCategory(req, res) {
        const categoryId = req.query.categoryId ? parseInt(req.query.categoryId) : null;
        const data = await AdminPanelService.getAverageRatingByCategory({ categoryId });
        res.json(data);
    },
    async averagePriceByCategory(req, res) {
        const data = await AdminPanelService.getAveragePriceByCategory();
        res.json(data);
    },
    async topProductsByOrders(req, res) {
        const data = await AdminPanelService.getTopProductsByOrders();
        res.json(data);
    },
    async revenueByCategory(req, res) {
        const data = await AdminPanelService.getRevenueByCategory();
        res.json(data);
    },
    async salesOverTime(req, res) {
        const { startDate, endDate } = req.query;
        const data = await AdminPanelService.getSalesOverTime({ startDate, endDate });
        res.json(data);
    },
    async cartToOrderFunnel(req, res) {
        const data = await AdminPanelService.getCartToOrderFunnel();
        res.json(data);
    },
    async priceRangeDistribution(req, res) {
        const data = await AdminPanelService.getPriceRangeDistribution();
        res.json(data);
    },

    async updateUserAvatar(req, res) {
        try {
            const userId = Number(req.params.id);
            if (!req.file) {
                return res.status(400).json({ error: "No file uploaded" });
            }
            const avatarUrl = `/uploads/avatars/${req.file.filename}`;
            await AdminPanelService.updateUserAvatar(userId, avatarUrl);
            res.json({ avatar: avatarUrl });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    },

    async ordersList(req, res) {
        const { page = 1, perPage = 15, status, searchId } = req.query;
        try {
            const result = await AdminPanelOrderService.getOrders({
                page: Number(page),
                perPage: Number(perPage),
                status,
                searchId,
            });
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: "Failed to load orders", message: error.message });
        }
    },
    async orderShow(req, res) {
        const id = req.params.id;
        try {
            const order = await AdminPanelOrderService.getOrderById(id);
            if (!order) return res.status(404).json({ error: "Order not found" });
            res.json(order);
        } catch (error) {
            res.status(500).json({ error: "Failed to fetch order", message: error.message });
        }
    },
    async orderUpdate(req, res) {
        const id = req.params.id;
        try {
            const updated = await AdminPanelOrderService.updateOrder(id, req.body);
            res.json(updated);
        } catch (error) {
            res.status(500).json({ error: "Failed to update order", message: error.message });
        }
    },

    async usersList(req, res) {
        const { page = 1, perPage = 15, searchId } = req.query;
        try {
            const result = await AdminPanelUserService.getUsers({
                page: Number(page),
                perPage: Number(perPage),
                searchId,
            });
            res.json(result);
        } catch (error) {
            res.status(500).json({ error: "Failed to load users", message: error.message });
        }
    },
    async userShow(req, res) {
        const id = req.params.id;
        try {
            const user = await AdminPanelUserService.getUserById(id);
            if (!user) return res.status(404).json({ error: "User not found" });
            res.json(user);
        } catch (error) {
            res.status(500).json({ error: "Failed to fetch user", message: error.message });
        }
    },
    async userUpdate(req, res) {
        const id = req.params.id;
        const { name, email, avatar } = req.body;
        try {
            const updated = await AdminPanelUserService.updateUser(id, { name, email, avatar });
            res.json(updated);
        } catch (error) {
            res.status(500).json({ error: "Failed to update user", message: error.message });
        }
    },
};

export default AdminPanelController;
