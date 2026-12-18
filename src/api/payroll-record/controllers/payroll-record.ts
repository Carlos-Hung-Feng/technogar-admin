/**
 * payroll-record controller
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreController(
  "api::payroll-record.payroll-record",
  ({ strapi }) => ({

    async execute(ctx, method) {
      try {
        const service = strapi.service("api::payroll-record.payroll-calculator");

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

    finalize(ctx) {
      return this.execute(ctx, "finalize");
    },

    markAsPaid(ctx) {
      return this.execute(ctx, "markAsPaid");
    },

    addPayrollItem(ctx) {
      return this.execute(ctx, "addPayrollItem");
    },

    updatePayrollItem(ctx) {
      return this.execute(ctx, "updatePayrollItem");
    },

    deletePayrollItem(ctx) {
      return this.execute(ctx, "deletePayrollItem");
    },

  })
);