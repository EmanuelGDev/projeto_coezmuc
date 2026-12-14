import type { FastifyRequest } from "fastify";
import mongoose from "mongoose";
import { ShirtOrderModel } from "../../lib/scheema.js";

export type ShirtData = {
    name: string;
    phone: string;
    size: string;
    gola: string;
};

type AuthenticatedUser = {
    userId?: string;
    isAdmin?: boolean;
};

const ALLOWED_SHIRT_SIZES = [
    "P",
    "M",
    "G",
    "GG",
    "EGG",
    "Baby Look P",
    "Baby Look M",
    "Baby Look G",
    "Baby Look GG",
] as const;
const ALLOWED_GOLA_TYPES = ["Gola normal", "Gola V"] as const;

class ShirtService {
    private getUser(request: FastifyRequest): AuthenticatedUser {
        const user = (request as any).user as AuthenticatedUser | undefined;
        if (!user?.userId) throw new Error("User not found");
        return user;
    }

    private validateShirtData(data: Partial<ShirtData>, partial = false) {
        if (!data || typeof data !== "object") throw new Error("Shirt order data is required");

        if (!partial || data.name !== undefined) {
            if (typeof data.name !== "string" || !data.name.trim()) {
                throw new Error("Name is required");
            }
        }

        if (!partial || data.phone !== undefined) {
            if (typeof data.phone !== "string" || !data.phone.trim()) {
                throw new Error("Phone is required");
            }
            const phoneDigits = data.phone.replace(/\D/g, "");
            if (phoneDigits.length < 8 || phoneDigits.length > 15) {
                throw new Error("Phone must contain between 8 and 15 digits");
            }
        }

        if (!partial || data.size !== undefined) {
            if (typeof data.size !== "string" || !ALLOWED_SHIRT_SIZES.includes(data.size as typeof ALLOWED_SHIRT_SIZES[number])) {
                throw new Error(`Size must be one of: ${ALLOWED_SHIRT_SIZES.join(", ")}`);
            }
        }

        if (!partial || data.gola !== undefined) {
            if (typeof data.gola !== "string" || !ALLOWED_GOLA_TYPES.includes(data.gola as typeof ALLOWED_GOLA_TYPES[number])) {
                throw new Error(`Gola must be one of: ${ALLOWED_GOLA_TYPES.join(", ")}`);
            }
        }
    }

    private async getAccessibleOrder(id: string, user: AuthenticatedUser) {
        if (!mongoose.isValidObjectId(id)) throw new Error("Invalid shirt order ID");

        const order = await ShirtOrderModel.findById(id);
        if (!order) throw new Error("Shirt order not found");
        if (!user.isAdmin && order.userId.toString() !== user.userId) {
            throw new Error("You are not allowed to access this shirt order");
        }
        return order;
    }

    async createShirt(data: ShirtData, request: FastifyRequest) {
        const user = this.getUser(request);
        this.validateShirtData(data);

        return ShirtOrderModel.create({
            userId: user.userId,
            name: data.name.trim(),
            phone: data.phone.trim(),
            size: data.size,
            gola: data.gola,
        });
    }

    async deleteShirt(id: string, request: FastifyRequest) {
        const user = this.getUser(request);
        await this.getAccessibleOrder(id, user);
        await ShirtOrderModel.findByIdAndDelete(id);
    }

    async updateShirt(id: string, data: Partial<ShirtData>, request: FastifyRequest) {
        const user = this.getUser(request);
        await this.getAccessibleOrder(id, user);
        this.validateShirtData(data, true);

        const update: Partial<ShirtData> = {};
        if (data.name !== undefined) update.name = data.name.trim();
        if (data.phone !== undefined) update.phone = data.phone.trim();
        if (data.size !== undefined) update.size = data.size;
        if (data.gola !== undefined) update.gola = data.gola;

        if (Object.keys(update).length === 0) throw new Error("At least one field must be provided");
        return ShirtOrderModel.findByIdAndUpdate(id, update, { new: true, runValidators: true });
    }


    async getShirtsForExport(request: FastifyRequest) {
        const user = this.getUser(request);
        if (!user.isAdmin) throw new Error("You are not allowed to export shirt orders");

        const orders = await ShirtOrderModel.find().sort({ orderDate: -1 }).lean();
        return orders.map((order) => ({
            Nome: order.name,
            Telefone: order.phone,
            Tamanho: order.size,
            Gola: order.gola,
            Data: order.orderDate,
        }));
    }

    async getShirts(request: FastifyRequest) {
        const user = this.getUser(request);
        const filter = user.isAdmin ? {} : { userId: user.userId };
        return ShirtOrderModel.find(filter).sort({ orderDate: -1 });
    }
}

export default ShirtService;


