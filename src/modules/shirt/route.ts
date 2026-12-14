import authenticate from "../../lib/jwt.js";
import ShirtController from "./controller.js";
import type { FastifyInstance } from "fastify";

async function shirtRoutes(fastify: FastifyInstance) {
    const shirtController = new ShirtController();

    fastify.post('/create', { preHandler: [authenticate] }, async (request, reply) => {
        return shirtController.createShirt(request, reply);
    });
    fastify.delete('/delete/:id', { preHandler: [authenticate] }, async (request, reply) => {
        return shirtController.deleteShirt(request, reply);
    });
    fastify.put('/update/:id', { preHandler: [authenticate] }, async (request, reply) => {
        return shirtController.updateShirt(request, reply);
    });
    fastify.get('/export', { preHandler: [authenticate] }, async (request, reply) => {
        return shirtController.exportShirts(request, reply);
    });
    fastify.get('/', { preHandler: [authenticate] }, async (request, reply) => {
        return shirtController.getShirts(request, reply);
    });
}

export { shirtRoutes };

