export default {
  routes: [
    {
      method: 'POST',
      path: '/payroll-records/generate',
      handler: 'payroll-record.generate',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/payroll-records/finalize',
      handler: 'payroll-record.finalize',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/payroll-records/markAsPaid',
      handler: 'payroll-record.markAsPaid',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/payroll-records/addPayrollItem',
      handler: 'payroll-record.addPayrollItem',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'PUT',
      path: '/payroll-records/updatePayrollItem',
      handler: 'payroll-record.updatePayrollItem',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/payroll-records/deletePayrollItem',
      handler: 'payroll-record.deletePayrollItem',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};