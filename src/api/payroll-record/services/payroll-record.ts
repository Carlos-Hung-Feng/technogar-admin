/**
 * payroll-record service
 */

import { factories } from '@strapi/strapi';

export default factories.createCoreService(
  'api::payroll-record.payroll-record'
);

// export default factories.createCoreService(
//   'api::payroll-record.payroll-record',
//   ({ strapi }) => ({
//     async generate(data) {
//       const {
//         employeeId,
//         payrollType,
//         periodStart,
//         periodEnd,
//         note
//       } = data;

//       // 1. Validaciones básicas
//       if (!employeeId || !payrollType || !periodStart || !periodEnd) {
//         throw new Error('Missing required fields');
//       }

//       if (new Date(periodStart) > new Date(periodEnd)) {
//         throw new Error('PeriodStart cannot be greater than PeriodEnd');
//       }

//       // 2. Verificar duplicados
//       const existingPayroll = await strapi.entityService.findMany(
//         'api::payroll-record.payroll-record',
//         {
//           filters: {
//             Employee: employeeId,
//             PeriodStart: periodStart,
//             PeriodEnd: periodEnd,
//           },
//           limit: 1,
//         }
//       );

//       if (existingPayroll.length > 0) {
//         throw new Error('A payroll already exists for this period');
//       }

//       // 3. Obtener empleado
//       const employee = await strapi.entityService.findOne(
//         'api::employee.employee',
//         employeeId
//       );

//       if (!employee) {
//         throw new Error('Employee not found');
//       }

//       return await strapi.db.connection.transaction(async (trx) => {
//         let totalAmount = 0;

//         // 4. Crear PayrollRecord
//         const payrollRecord = await strapi.entityService.create(
//           'api::payroll-record.payroll-record',
//           {
//             data: {
//               Employee: employeeId,
//               PayrollType: payrollType,
//               PeriodStart: periodStart,
//               PeriodEnd: periodEnd,
//               Note: note,
//               Status: 'draft',
//               TotalAmount: 0,
//               publishedAt: new Date(), // 🔥 esto lo publica
//             },
//             transacting: trx,
//           } as any
//         );

//         // 5. Calcular sueldo base
//         let salaryAmount = 0;

//         switch (payrollType) {
//           case 'biweekly':
//             salaryAmount = employee.BaseSalary_Monthly / 2;
//             break;

//           case 'monthly':
//             salaryAmount = employee.BaseSalary_Monthly;
//             break;

//           case 'extra':
//             salaryAmount = 0;
//             break;
//         }

//         // Crear PayrollItem de sueldo
//         if (salaryAmount > 0) {
//           await strapi.entityService.create(
//             'api::payroll-item.payroll-item',
//             {
//               data: {
//                 Payroll_Record: payrollRecord.id,
//                 ItemType: 'earning',
//                 Category: 'salary',
//                 Description: 'Base Salary',
//                 Amount: salaryAmount,
//                 SourceType: 'automatic',
//                 publishedAt: new Date(), // 🔥 esto lo publica
//               },
//               transacting: trx,
//             } as any
//           );

//           totalAmount += salaryAmount;
//         }

//         // 6. Buscar comisiones pendientes
//         const commissions = await strapi.entityService.findMany(
//           'api::commission.commission',
//           {
//             filters: {
//               Employees: employeeId,
//               Payroll_Item: {
//                 id: {
//                   $null: true,
//                 },
//               },
//               createdAt: {
//                 $between: [periodStart, periodEnd],
//               },
//             },
//             fields: ['CalculationBase'],
//             transacting: trx,
//           }
//         );

//         const commissionAmount = commissions.reduce(
//           (sum, commission) => sum + commission.CalculationBase,
//           0
//         );

//         // 7. Crear PayrollItem de comisiones
//         if (commissionAmount > 0) {
//           const commissionItem = await strapi.entityService.create(
//             'api::payroll-item.payroll-item',
//             {
//               data: {
//                 Payroll_Record: payrollRecord.id,
//                 ItemType: 'earning',
//                 Category: 'commission',
//                 Description: 'Sales Commissions',
//                 Amount: commissionAmount,
//                 SourceType: 'automatic',
//                 publishedAt: new Date(), // 🔥 esto lo publica
//               },
//               transacting: trx,
//             } as any
//           );

//           totalAmount += commissionAmount;

//           // 8. Relacionar commissions → payrollItem
//           await Promise.all(
//             commissions.map((commission) =>
//               strapi.entityService.update(
//                 'api::commission.commission',
//                 commission.id,
//                 {
//                   data: {
//                     Payroll_Item: commissionItem.id,
//                   },
//                   transacting: trx,
//                 }
//               )
//             )
//           );
//         }

//         // 9. Actualizar total
//         const updatedPayroll = await strapi.entityService.update(
//           'api::payroll-record.payroll-record',
//           payrollRecord.id,
//           {
//             data: {
//               TotalAmount: totalAmount,
//             },
//             populate: {
//               Payroll_Items: true,
//             },
//             transacting: trx,
//           }
//         );

//         return updatedPayroll;
//       });
//     },
//   })
// );