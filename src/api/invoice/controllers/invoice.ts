/**
 * invoice controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController("api::invoice.invoice", ({ strapi }) => ({

    async execute(ctx, method) {
        try {
            const service = strapi.service("api::invoice.invoice-calculator");

            if (!service || typeof service[method] !== "function") {
            return ctx.throw(400, `Method ${method} not found in service`);
            }

            const result = await service[method](ctx.request.body);

            ctx.body = result;
        } catch (error) {
            strapi.log.error(error);
            ctx.throw(400, error.message || error);
        }
        },

        generate(ctx) {
        return this.execute(ctx, "generate");
        },

        cancelInvoice(ctx) {
        return this.execute(ctx, "cancelInvoice");
        },

        completePending(ctx) {
        return this.execute(ctx, "completePending");
        },

        cancelPending(ctx) {
        return this.execute(ctx, "cancelPending");
        },

        // finalize(ctx) {
        //   return this.execute(ctx, "finalize");
        // },

        // markAsPaid(ctx) {
        //   return this.execute(ctx, "markAsPaid");
        // },

        // addPayrollItem(ctx) {
        //   return this.execute(ctx, "addPayrollItem");
        // },

        // updatePayrollItem(ctx) {
        //   return this.execute(ctx, "updatePayrollItem");
        // },

        // deletePayrollItem(ctx) {
        //   return this.execute(ctx, "deletePayrollItem");
        // },

    })
);
