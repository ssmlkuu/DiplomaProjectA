import express from "express";
import multer from "multer";
import path from "path";
import AdminPanelController from "../../App/Controllers/AdminPanelController.js";
import AuthMiddleware from "../../App/Middlewares/AuthMiddleware.js";
import IsAdminMiddleware from "../../App/Middlewares/IsAdminMiddleware.js";

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, path.resolve("uploads/avatars")),
    filename: (req, file, cb) => {
        const ext = path.extname(file.originalname);
        cb(null, `${Date.now()}-${file.fieldname}${ext}`);
    },
});
const upload = multer({ storage });

const router = express.Router();

router.use(AuthMiddleware, IsAdminMiddleware);

router.get("/product-category-distribution", AdminPanelController.productCategoryDistribution);
router.get("/average-rating-by-category", AdminPanelController.averageRatingByCategory);
router.get("/average-price-by-category", AdminPanelController.averagePriceByCategory);
router.get("/top-products-by-orders", AdminPanelController.topProductsByOrders);
router.get("/revenue-by-category", AdminPanelController.revenueByCategory);
router.get("/sales-over-time", AdminPanelController.salesOverTime);
router.get("/cart-to-order-funnel", AdminPanelController.cartToOrderFunnel);
router.get("/price-range-distribution", AdminPanelController.priceRangeDistribution);

router.get("/orders", AdminPanelController.ordersList);
router.get("/orders/:id", AdminPanelController.orderShow);
router.put("/orders/:id", AdminPanelController.orderUpdate);

router.get("/users", AdminPanelController.usersList);
router.get("/users/:id", AdminPanelController.userShow);
router.put("/users/:id", AdminPanelController.userUpdate);
router.post("/users/:id/avatar", upload.single("avatar"), AdminPanelController.updateUserAvatar);

export default router;
