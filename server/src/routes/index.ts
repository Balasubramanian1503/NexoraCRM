import { Router } from "express";
import { login, logout, me, signup } from "../controllers/auth.controller";
import {
  createCustomer, deleteCustomer, dashboard, getCustomer, listCustomers, updateCustomer
} from "../controllers/customer.controller";
import { createUser, listUsers } from "../controllers/user.controller";
import { createQuery, listQueries, respondToQuery } from "../controllers/query.controller";
import { requireAdmin, requireAuth } from "../middleware/auth";
import { validateBody } from "../middleware/validate";
import { loginSchema, signupSchema, createCustomerSchema, updateCustomerSchema, createUserSchema } from "../validation/schemas";
import { rateLimit } from "express-rate-limit";

const router = Router();
const loginLimiter = rateLimit({ windowMs: 15 * 60 * 1000, limit: 10, standardHeaders: "draft-7", legacyHeaders: false });

router.post("/auth/login", loginLimiter, validateBody(loginSchema), login);
router.post("/auth/signup", loginLimiter, validateBody(signupSchema), signup);
router.post("/auth/logout", logout);
router.get("/auth/me", requireAuth, me);

router.use(requireAuth);
router.get("/dashboard", dashboard);
router.get("/customers", listCustomers);
router.get("/customers/:id", getCustomer);
router.post("/customers", validateBody(createCustomerSchema), createCustomer);
router.patch("/customers/:id", validateBody(updateCustomerSchema), updateCustomer);
router.delete("/customers/:id", deleteCustomer);

router.get("/queries", listQueries);
router.post("/queries", createQuery);
router.patch("/queries/:id/respond", requireAdmin, respondToQuery);

router.get("/users", requireAdmin, listUsers);
router.post("/users", requireAdmin, validateBody(createUserSchema), createUser);

export default router;
