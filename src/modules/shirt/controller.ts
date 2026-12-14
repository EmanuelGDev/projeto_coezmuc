import type { FastifyReply, FastifyRequest } from "fastify";
import ShirtService, { type ShirtData } from "./service.js";
import { toXlsx } from "../Subscription/utils.js";

class ShirtController {
    private service: ShirtService;

    constructor() {
        this.service = new ShirtService();
    }

    private handleError(error: unknown, reply: FastifyReply) {
        const message = error instanceof Error ? error.message : "Unexpected error";
        const lowerMessage = message.toLowerCase();

        if (lowerMessage.includes("not allowed")) {
            return reply.code(403).send({ error: message });
        }
        if (lowerMessage.includes("not found")) {
            return reply.code(404).send({ error: message });
        }
        return reply.code(400).send({ error: message });
    }

    async createShirt(request: FastifyRequest, reply: FastifyReply) {
        try {
            const shirt = await this.service.createShirt(request.body as ShirtData, request);
            return reply.code(201).send(shirt);
        } catch (error) {
            return this.handleError(error, reply);
        }
    }

    async deleteShirt(request: FastifyRequest, reply: FastifyReply) {
        try {
            const { id } = request.params as { id: string };
            await this.service.deleteShirt(id, request);
            return reply.code(204).send();
        } catch (error) {
            return this.handleError(error, reply);
        }
    }

    async updateShirt(request: FastifyRequest, reply: FastifyReply) {
        try {
            const { id } = request.params as { id: string };
            const updated = await this.service.updateShirt(id, request.body as Partial<ShirtData>, request);
            return reply.code(200).send(updated);
        } catch (error) {
            return this.handleError(error, reply);
        }
    }


    async exportShirts(request: FastifyRequest, reply: FastifyReply) {
        try {
            const orders = await this.service.getShirtsForExport(request);
            const buffer = await toXlsx(orders, "Pedidos de camisas");
            const filename = `pedidos-camisas-${new Date().toISOString().slice(0, 10)}.xlsx`;

            return reply
                .header("Content-Type", "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet")
                .header("Content-Disposition", `attachment; filename="${filename}"`)
                .code(200)
                .send(buffer);
        } catch (error) {
            return this.handleError(error, reply);
        }
    }

    async getShirts(request: FastifyRequest, reply: FastifyReply) {
        try {
            const shirts = await this.service.getShirts(request);
            return reply.code(200).send(shirts);
        } catch (error) {
            return this.handleError(error, reply);
        }
    }
}

export default ShirtController;

