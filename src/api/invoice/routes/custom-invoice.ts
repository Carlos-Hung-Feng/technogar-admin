export default {
    routes: [
        {
        method: 'POST',
        path: '/invoices/generate',
        handler: 'invoice.generate',
        config: {
            policies: [],
            middlewares: [],
        },
        },
        {
        method: 'POST',
        path: '/invoices/cancelInvoice',
        handler: 'invoice.cancelInvoice',
        config: {
            policies: [],
            middlewares: [],
        },
        },
        {
        method: 'POST',
        path: '/invoices/completePending',
        handler: 'invoice.completePending',
        config: {
            policies: [],
            middlewares: [],
        },
        },
        {
        method: 'POST',
        path: '/invoices/cancelPending',
        handler: 'invoice.cancelPending',
        config: {
            policies: [],
            middlewares: [],
        },
        },
    ],
};