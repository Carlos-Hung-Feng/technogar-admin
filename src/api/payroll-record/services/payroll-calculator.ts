
export default ({ strapi }) => ({
    async getPayrollRecord(
        payrollRecordId: number,
        populate: any = {},
        trx?: any,
    ) {

        const payrollRecord = await strapi.entityService.findOne(
            "api::payroll-record.payroll-record",
            payrollRecordId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!payrollRecord) {
            throw new Error("Payroll record not found.");
        }

        return payrollRecord;

    },

    async getPayrollItem(
        payrollItemId: number,
        populate: any = {},
        trx?: any,
    ) {

        const payrollItem = await strapi.entityService.findOne(
            "api::payroll-item.payroll-item",
            payrollItemId,
            {
                populate,
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        if (!payrollItem) {
            throw new Error("Payroll item not found.");
        }

        return payrollItem;

    },

    validateDraft(payrollRecord: any) {
        if (payrollRecord.Status !== "draft") {
            throw new Error(
                "Payroll record is no longer editable."
            );
        }
    },
    validatePending(payrollRecord: any) {
        if (payrollRecord.Status !== "pending") {
            throw new Error(
                "Only pending Payroll Records can be marked as paid."
            );
        }
    },

    async recalculatePayrollTotal(
        payrollRecordId: number,
        trx?: any,
    ) {

        const payrollItems = await strapi.entityService.findMany(
            "api::payroll-item.payroll-item",
            {
                filters: {
                    Payroll_Record: payrollRecordId,
                },
                fields: [
                    "ItemType",
                    "Amount",
                ],
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        let totalEarnings = 0;
        let totalDeductions = 0;

        for (const item of payrollItems) {

            const amount = Number(item.Amount);

            if (isNaN(amount)) {
                continue;
            }

            if (item.ItemType === "earning") {
                totalEarnings += amount;
            }
            else if (item.ItemType === "deduction") {
                totalDeductions += amount;
            }

        }

        const totalAmount = totalEarnings - totalDeductions;

        await strapi.entityService.update(
            "api::payroll-record.payroll-record",
            payrollRecordId,
            {
                data: {
                    TotalAmount: totalAmount,
                },
                ...(trx ? { transacting: trx } : {}),
            } as any
        );

        return {
            payrollRecordId,
            totalEarnings,
            totalDeductions,
            totalAmount,
        };

    },

    async addPayrollItem(data: any) {

        const {
            payrollRecordId,
            itemType,
            category,
            amount,
            description,
            note,
        } = data;

        // Validaciones básicas
        if (!payrollRecordId) {
            throw new Error("Payroll Record is required.");
        }

        if (!itemType) {
            throw new Error("Item Type is required.");
        }

        if (!category) {
            throw new Error("Category is required.");
        }

        if (amount == null) {
            throw new Error("Amount is required.");
        }

        return await strapi.db.connection.transaction(async (trx) => {

            // Buscar la nómina
            const payrollRecord = await this.getPayrollRecord(
                payrollRecordId,
                {},
                trx
            );

            // Validar que aún pueda editarse
            this.validateDraft(payrollRecord);

            // Crear el Payroll Item
            const payrollItem = await strapi.entityService.create(
                "api::payroll-item.payroll-item",
                {
                    data: {
                        Payroll_Record: payrollRecordId,
                        ItemType: itemType,
                        Category: category,
                        SourceType: "manual",
                        Description: description,
                        Amount: amount,
                        Note: note,
                        publishedAt: new Date(),
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

            // Recalcular total
            const totals = await this.recalculatePayrollTotal(
                payrollRecordId,
                trx
            );

            return {
                message: "Payroll Item added successfully.",
                payrollItem,
                totals,
            };

        });

    },

    async updatePayrollItem(data: any) {

        const {
            payrollItemId,
            payrollRecordId,
            itemType,
            category,
            amount,
            description,
            note,
        } = data;

        // Validaciones básicas
        if (!payrollItemId) {
            throw new Error("Payroll Item is required.");
        }

        if (!payrollRecordId) {
            throw new Error("Payroll Record is required.");
        }

        if (!itemType) {
            throw new Error("Item Type is required.");
        }

        if (!category) {
            throw new Error("Category is required.");
        }

        if (amount == null) {
            throw new Error("Amount is required.");
        }

        return await strapi.db.connection.transaction(async (trx) => {

            // Buscar la nómina
            const payrollRecord = await this.getPayrollRecord(
                payrollRecordId,
                {},
                trx
            );

            // Validar que aún pueda editarse
            this.validateDraft(payrollRecord);

            // Buscar el Payroll Item
            const payrollItem = await this.getPayrollItem(
                payrollItemId,
                {
                    Payroll_Record: true,
                },
                trx
            );

            // Validar que pertenezca a la nómina indicada
            if (payrollItem.Payroll_Record?.id !== payrollRecordId) {
                throw new Error("Payroll Item does not belong to this Payroll Record.");
            }

            // Actualizar el Payroll Item
            const updatedPayrollItem = await strapi.entityService.update(
                "api::payroll-item.payroll-item",
                payrollItemId,
                {
                    data: {
                        ItemType: itemType,
                        Category: category,
                        SourceType: "manual",
                        Description: description,
                        Amount: amount,
                        Note: note,
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

            // Recalcular total
            const totals = await this.recalculatePayrollTotal(
                payrollRecordId,
                trx
            );

            return {
                message: "Payroll Item updated successfully.",
                payrollItem: updatedPayrollItem,
                totals,
            };

        });

    },

    async deletePayrollItem(data: any) {

        const {
            payrollItemId,
            payrollRecordId,
        } = data;

        // Validaciones básicas
        if (!payrollItemId) {
            throw new Error("Payroll Item is required.");
        }

        if (!payrollRecordId) {
            throw new Error("Payroll Record is required.");
        }

        return await strapi.db.connection.transaction(async (trx) => {

            // Buscar la nómina
            const payrollRecord = await this.getPayrollRecord(
                payrollRecordId,
                {},
                trx
            );

            // Validar que aún pueda editarse
            this.validateDraft(payrollRecord);

            // Buscar el Payroll Item
            const payrollItem = await this.getPayrollItem(
                payrollItemId,
                {
                    Payroll_Record: true,
                },
                trx
            );

            // Validar que pertenezca a la nómina indicada
            if (payrollItem.Payroll_Record?.id !== payrollRecordId) {
                throw new Error("Payroll Item does not belong to this Payroll Record.");
            }

            // Eliminar el Payroll Item
            const deletedPayrollItem = await strapi.entityService.delete(
                "api::payroll-item.payroll-item",
                payrollItemId,
                {
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

            // Recalcular total
            const totals = await this.recalculatePayrollTotal(
                payrollRecordId,
                trx
            );

            return {
                message: "Payroll Item deleted successfully.",
                payrollItem: deletedPayrollItem,
                totals,
            };

        });

    },

    async generate(data: any) {

        const {
            employeeId,
            payrollType,
            periodStart,
            periodEnd,
            note,
        } = data;

        // 1. Validaciones básicas
        if (!employeeId || !payrollType || !periodStart || !periodEnd) {
            throw new Error("Missing required fields.");
        }

        if (new Date(periodStart) > new Date(periodEnd)) {
            throw new Error("PeriodStart cannot be greater than PeriodEnd.");
        }

        // 2. Verificar que el período no se solape con otra nómina ordinaria
        // (Las nóminas "extra" pueden coexistir con cualquier otra nómina)
        if (payrollType !== "extra") {

            // Normalizar fechas para ignorar la hora
            const start = new Date(periodStart);
            start.setHours(0, 0, 0, 0);

            const end = new Date(periodEnd);
            end.setHours(23, 59, 59, 999);

            const overlappingPayroll = await strapi.entityService.findMany(
                "api::payroll-record.payroll-record",
                {
                    filters: {
                        Employee: employeeId,
                        PayrollType: {
                            $ne: "extra",
                        },
                        PeriodStart: {
                            $lte: end.toISOString(),
                        },
                        PeriodEnd: {
                            $gte: start.toISOString(),
                        },
                    },
                    limit: 1,
                }
            );

            if (overlappingPayroll.length > 0) {
                throw new Error(
                    "The selected period overlaps with an existing payroll."
                );
            }

        }

        // 3. Obtener empleado
        const employee = await strapi.entityService.findOne(
            "api::employee.employee",
            employeeId
        );

        if (!employee) {
            throw new Error("Employee not found.");
        }

        return await strapi.db.connection.transaction(async (trx) => {

            // 4. Crear Payroll Record
            const payrollRecord = await strapi.entityService.create(
                "api::payroll-record.payroll-record",
                {
                    data: {
                        Employee: employeeId,
                        PayrollType: payrollType,
                        PeriodStart: periodStart,
                        PeriodEnd: periodEnd,
                        Note: note,
                        Status: "draft",
                        TotalAmount: 0,
                        publishedAt: new Date(),
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

            // 5. Calcular sueldo base
            let salaryAmount = 0;

            switch (payrollType) {
                case "biweekly":
                    salaryAmount = employee.BaseSalary_Monthly / 2;
                    break;

                case "monthly":
                    salaryAmount = employee.BaseSalary_Monthly;
                    break;

                case "extra":
                    salaryAmount = 0;
                    break;
            }

            // Crear Payroll Item de sueldo
            if (salaryAmount > 0) {

                await strapi.entityService.create(
                    "api::payroll-item.payroll-item",
                    {
                        data: {
                            Payroll_Record: payrollRecord.id,
                            ItemType: "earning",
                            Category: "salary",
                            Description: "Base Salary",
                            Amount: salaryAmount,
                            SourceType: "automatic",
                            publishedAt: new Date(),
                        },
                        ...(trx ? { transacting: trx } : {}),
                    } as any
                );

            }

            const periodStartDate = new Date(`${periodStart}T00:00:00`);
            const periodEndDate = new Date(`${periodEnd}T00:00:00`);

            const isSecondHalf =
                periodStartDate.getDate() >= 15 &&
                periodEndDate.getDate() >= 28;

            const shouldCalculateCommissions =
                payrollType === "monthly" ||
                (payrollType === "biweekly" && isSecondHalf);

            // Temporalmente puedes usar if (true) para probar.
            if (shouldCalculateCommissions) {
            //if (true) {

                // 1. Buscar comisiones aprobadas pendientes de nómina
                const commissions = await strapi.entityService.findMany(
                "api::commission.commission",
                {
                    filters: {
                        Employees: employeeId,
                        Status: "approved",
                        Payroll_Item: {
                            id: {
                                $null: true,
                            },
                        },
                    },
                    populate: {
                        Commission_Configuration: true,
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any);

                console.log("Comision-prueba", commissions)

                    
                // 2. Agrupar comisiones por Commission_Configuration
                const commissionGroups = new Map<string, any>();

                for (const commission of commissions) {

                    const config = commission.Commission_Configuration;

                    if (!config?.id) {
                        throw new Error(
                            `Commission ${commission.id} has no Commission_Configuration.`
                        );
                    }

                    const calculationMethod = config.CalculationMethod;

                    if (
                        calculationMethod !== "Percentage" &&
                        calculationMethod !== "Fixed_Amount"
                    ) {
                        throw new Error(
                            `Unsupported CalculationMethod: ${calculationMethod}`
                        );
                    }

                    // Validar PriceType para Percentage
                    if (
                        calculationMethod === "Percentage" &&
                        !["Retail", "Wholesale"].includes(config.PriceType)
                    ) {
                        throw new Error(
                            `Invalid PriceType in Commission_Configuration ${config.id}.`
                        );
                    }

                    const base = Number(commission.CalculationBase);

                    if (
                        calculationMethod === "Percentage" &&
                        (!Number.isFinite(base) || base < 0)
                    ) {
                        throw new Error(
                            `Invalid CalculationBase in commission ${commission.id}.`
                        );
                    }

                    // Cada configuración tiene su propio grupo
                    const groupKey = String(config.id);

                    if (!commissionGroups.has(groupKey)) {
                        commissionGroups.set(groupKey, {
                            config,
                            calculationMethod,
                            commissions: [],
                            totalBase: 0,
                        });
                    }

                    const group = commissionGroups.get(groupKey);

                    group.commissions.push(commission);
                    group.totalBase += calculationMethod === "Percentage" ? base : 0;
                }


                // 3. Calcular y crear Payroll Items
                for (const group of commissionGroups.values()) {

                    const config = group.config;

                    const baseValue = Number(config.BaseValue);

                    if (!Number.isFinite(baseValue) || baseValue < 0) {
                        throw new Error(
                            `Invalid BaseValue for Commission_Configuration ${config.id}.`
                        );
                    }

                    let groupCommission = 0;

                    // PERCENTAGE
                    if (group.calculationMethod === "Percentage") {

                        const target = Number(config.Target);
                        const targetValue = Number(config.TargetValue);

                        if (
                            !Number.isFinite(target) ||
                            !Number.isFinite(targetValue) ||
                            target < 0 ||
                            targetValue < 0
                        ) {
                            throw new Error(
                                `Invalid commission configuration ${config.Name}.`
                            );
                        }

                        const reachedTarget = group.totalBase >= target;

                        const appliedValue = reachedTarget
                            ? targetValue
                            : baseValue;

                        groupCommission =
                            group.totalBase * appliedValue / 100;
                    }

                    // FIXED_AMOUNT
                    else if (group.calculationMethod === "Fixed_Amount") {

                        groupCommission =
                            group.commissions.length * baseValue;
                    }

                    // Redondear a dos decimales
                    groupCommission =
                        Math.round(
                            (groupCommission + Number.EPSILON) * 100
                        ) / 100;

                    if (groupCommission > 0) {

                        const description =
                            group.calculationMethod === "Percentage"
                                ? `Sales Commission: ${config.PriceType}`
                                : `Commission - ${config.Name}`;

                        const commissionItem = await strapi.entityService.create(
                            "api::payroll-item.payroll-item",
                            {
                                data: {
                                    Payroll_Record: payrollRecord.id,
                                    ItemType: "earning",
                                    Category: "commission",
                                    Description: description,
                                    Amount: groupCommission,
                                    SourceType: "automatic",
                                    publishedAt: new Date(),
                                },
                                ...(trx ? { transacting: trx } : {}),
                            } as any
                        );

                        // Vincular comisiones al Payroll Item
                        await Promise.all(
                            group.commissions.map((commission: any) =>
                                strapi.entityService.update(
                                    "api::commission.commission",
                                    commission.id,
                                    {
                                        data: {
                                            Payroll_Item: commissionItem.id,
                                            Status: "pending_payment",
                                        },
                                        ...(trx ? { transacting: trx } : {}),
                                    } as any
                                )
                            )
                        );
                    }
                }
            }

            // 9. Recalcular total
            await this.recalculatePayrollTotal(
                payrollRecord.id,
                trx
            );

            // 10. Retornar Payroll Record actualizado
            return await this.getPayrollRecord(
                payrollRecord.id,
                {
                    Payroll_Items: true,
                },
                trx
            );

        });

    },

    async finalize (data: any){
        const {
            payrollRecordId,
        } = data;

        if(! payrollRecordId) {
            throw new Error("Payroll Record is required");
        }
        

        return await strapi.db.connection.transaction(async (trx) => {

            // Buscar la nómina
            const payrollRecord = await this.getPayrollRecord(
                payrollRecordId,
                {Payroll_Items: true,},
                trx
            );

            
            // Validar que aún pueda editarse
            this.validateDraft(payrollRecord);

            // Validar cantidad de conceptos
            if (!payrollRecord.Payroll_Items?.length) {
                throw new Error(
                    "Payroll Record must have at least one Payroll Item."
                );
            }

            // Actualizar el Payroll Record
            const updatedPayrollRecord = await strapi.entityService.update(
                "api::payroll-record.payroll-record",
                payrollRecordId,
                {
                    data: {
                        Status: "pending",
                        PaymentDate: new Date(),
                    },
                    ...(trx ? { transacting: trx } : {}),
                } as any
            );

            return {
                message: "Payroll Record finalized successfully.",
                payrollRecord: updatedPayrollRecord,
            };

        });
    },

    
    async markAsPaid(data: any) {
        const { payrollRecordId } = data;

        if (!payrollRecordId) {
            throw new Error("Payroll Record is required");
        }

        return await strapi.db.connection.transaction(async (trx) => {

            // 1. Buscar la nómina y sus Payroll Items
            const payrollRecord = await this.getPayrollRecord(
                payrollRecordId,
                { Payroll_Items: true },
                trx
            );

            // 2. Validar que puede marcarse como pagada
            this.validatePending(payrollRecord);

            // 3. Actualizar el Payroll Record
            const updatedPayrollRecord = await strapi.entityService.update(
                "api::payroll-record.payroll-record",
                payrollRecordId,
                {
                    data: {
                        Status: "paid",
                        PaymentDate: new Date(),
                    },
                    transacting: trx,
                } as any
            );

            // 4. Obtener los IDs de los Payroll Items
            const payrollItemIds = (payrollRecord.Payroll_Items ?? [])
                .map((item: any) =>
                    typeof item === "object" ? item.id : item
                )
                .filter(Boolean);

            // 5. Buscar las comisiones vinculadas a esos Payroll Items
            if (payrollItemIds.length > 0) {
                const commissions = await strapi.entityService.findMany(
                    "api::commission.commission",
                    {
                        filters: {
                            Payroll_Item: {
                                id: {
                                    $in: payrollItemIds,
                                },
                            },
                            Status: "pending_payment",
                        },
                        fields: ["id"],
                        transacting: trx,
                    } as any
                );

                // 6. Actualizar las comisiones a paid
                for (const commission of commissions) {
                    await strapi.entityService.update(
                        "api::commission.commission",
                        commission.id,
                        {
                            data: {
                                Status: "paid",
                            },
                            transacting: trx,
                        } as any
                    );
                }
            }

            return {
                message: "Payroll Record marked as paid successfully.",
                payrollRecord: updatedPayrollRecord,
            };
        });
    },

});